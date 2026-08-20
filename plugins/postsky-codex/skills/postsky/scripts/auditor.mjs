#!/usr/bin/env node
/* ============================================================
   PostSky — auditor.mjs

   Abre cada slide-*.html num navegador real, mede o DOM
   renderizado e reprova o que não pode chegar ao usuário.

   A garantia do motor antigo era estrutural: o slide não podia
   vazar porque não existia posicionamento livre. O preço era
   composição sempre igual. Aqui a garantia é por medição: a
   composição é livre e o auditor confere o resultado.

   Uso:
     node auditor.mjs <pasta>            audita e exporta PNG
     node auditor.mjs <pasta> --so-audita   não exporta PNG
     node auditor.mjs <pasta> --json     relatório em JSON

   Sai com código 1 se algum slide reprovar.
   ============================================================ */

import { inflateSync } from 'node:zlib';
import { readdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

/* O Playwright é procurado a partir da PASTA DE TRABALHO, não da
   pasta deste arquivo.

   Import comum resolveria a partir daqui, e uma skill costuma
   viver numa pasta compartilhada, sem node_modules. O resultado
   seria "Cannot find package 'playwright'" apontando para a pasta
   da skill, que é o lugar errado para instalar qualquer coisa.

   Ordem: pasta de trabalho, depois o caminho normal (que pega
   instalação global e o caso de a skill ter as dependências ao
   lado). */
async function abrirNavegador() {
  const tentativas = [
    () => createRequire(join(process.cwd(), 'noop.js'))('playwright'),
    () => createRequire(import.meta.url)('playwright')
  ];
  for (const tentar of tentativas) {
    try { return tentar().chromium; } catch { /* tenta a próxima */ }
  }
  try { return (await import('playwright')).chromium; } catch { /* último recurso */ }

  console.error(`
  Playwright não encontrado.

  Instale uma vez, na pasta onde você produz os carrosséis:

    npm install playwright
    npx playwright install chromium
`);
  process.exit(2);
}

const chromium = await abrirNavegador();

/* ---------------------------------------------------------- limites */

const LIMITES = {
  corpoMin: 30,        // abaixo disso não se lê no celular
  mancheteMin: 52,     // abaixo disso a manchete perde peso visual
  sobretituloMin: 18,
  capturaMin: 16,      // interface dentro de print simulado, ver base.css
  contrasteNormal: 4.5,   // WCAG AA, texto abaixo de 48px
  contrasteGrande: 3.0,   // WCAG AA, texto de 48px ou mais
  textoGrande: 48,
  palavrasMax: 95,     // por slide
  corteGrade: 135      // faixa que o Instagram come na grade do perfil
};

/* ---------------------------------------------------------- PNG cru
   Decodificador mínimo: 8 bits por canal, sem entrelaçamento,
   cor tipo 2 (RGB) ou 6 (RGBA). É o que o Playwright produz.
   Existe para medir o contraste contra o fundo REAL, incluindo
   gradiente e fotografia, em vez de adivinhar pelo CSS.       */

function lerPNG(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('não é PNG');
  let p = 8, larg = 0, alt = 0, prof = 0, tipo = 0;
  const partes = [];

  while (p < buf.length) {
    const tam = buf.readUInt32BE(p);
    const nome = buf.toString('ascii', p + 4, p + 8);
    const dados = buf.subarray(p + 8, p + 8 + tam);
    if (nome === 'IHDR') {
      larg = dados.readUInt32BE(0);
      alt = dados.readUInt32BE(4);
      prof = dados[8];
      tipo = dados[9];
      if (prof !== 8 || (tipo !== 2 && tipo !== 6) || dados[12] !== 0) {
        throw new Error(`PNG fora do previsto (prof ${prof}, tipo ${tipo})`);
      }
    } else if (nome === 'IDAT') partes.push(dados);
    else if (nome === 'IEND') break;
    p += 12 + tam;
  }

  const canais = tipo === 6 ? 4 : 3;
  const bruto = inflateSync(Buffer.concat(partes));
  const linha = larg * canais;
  const saida = Buffer.alloc(alt * linha);

  /* Desfaz os cinco filtros por varredura do PNG. */
  for (let y = 0; y < alt; y++) {
    const filtro = bruto[y * (linha + 1)];
    const orig = y * (linha + 1) + 1;
    const dest = y * linha;
    for (let x = 0; x < linha; x++) {
      const cru = bruto[orig + x];
      const a = x >= canais ? saida[dest + x - canais] : 0;
      const b = y > 0 ? saida[dest - linha + x] : 0;
      const c = x >= canais && y > 0 ? saida[dest - linha + x - canais] : 0;
      let v;
      switch (filtro) {
        case 0: v = cru; break;
        case 1: v = cru + a; break;
        case 2: v = cru + b; break;
        case 3: v = cru + ((a + b) >> 1); break;
        case 4: {
          const pa = Math.abs(b - c), pb = Math.abs(a - c),
                pc = Math.abs(a + b - 2 * c);
          v = cru + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
          break;
        }
        default: throw new Error(`filtro PNG desconhecido: ${filtro}`);
      }
      saida[dest + x] = v & 0xff;
    }
  }
  return { larg, alt, canais, dados: saida };
}

const pixel = (img, x, y) => {
  const px = Math.min(img.larg - 1, Math.max(0, Math.round(x)));
  const py = Math.min(img.alt - 1, Math.max(0, Math.round(y)));
  const i = (py * img.larg + px) * img.canais;
  return [img.dados[i], img.dados[i + 1], img.dados[i + 2]];
};

/* ---------------------------------------------------------- cor */

const canalLinear = (v) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};
const luminancia = ([r, g, b]) =>
  0.2126 * canalLinear(r) + 0.7152 * canalLinear(g) + 0.0722 * canalLinear(b);

function contraste(c1, c2) {
  const a = luminancia(c1), b = luminancia(c2);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/* O navegador devolve a cor computada em mais de um formato, e o
   que decide qual é a sintaxe usada na folha:

     rgb(17, 17, 17)          o caso comum
     rgba(17, 17, 17, 0.6)    com alfa
     color(srgb 0.94 0.4 0.4) o que color-mix() produz

   Ler só o primeiro fazia o auditor devolver um array onde o
   resto do código espera { rgb, alfa }, e a diferença de formato
   estourava lá adiante, longe da causa. Qualquer estilo que use
   color-mix em cor de TEXTO cai nesse caminho. */
function corDeTexto(css) {
  const PRETO = { rgb: [0, 0, 0], alfa: 1 };
  if (typeof css !== 'string') return PRETO;

  const srgb = css.match(/color\(\s*srgb\s+([^)]+)\)/i);
  if (srgb) {
    const [canais, alfa = '1'] = srgb[1].split('/');
    const n = canais.trim().split(/\s+/).map(parseFloat);
    if (n.length < 3 || n.some(Number.isNaN)) return PRETO;
    return { rgb: n.slice(0, 3).map((v) => Math.round(v * 255)), alfa: parseFloat(alfa) };
  }

  const m = css.match(/rgba?\(([^)]+)\)/i);
  if (!m) return PRETO;
  /* aceita tanto "r, g, b, a" quanto a sintaxe moderna "r g b / a" */
  const [canais, alfaBarra] = m[1].split('/');
  const n = canais.trim().split(/[,\s]+/).filter(Boolean).map(parseFloat);
  if (n.length < 3 || n.slice(0, 3).some(Number.isNaN)) return PRETO;
  const alfa = alfaBarra !== undefined ? parseFloat(alfaBarra) : (n[3] ?? 1);
  return { rgb: n.slice(0, 3), alfa: Number.isNaN(alfa) ? 1 : alfa };
}

/* ---------------------------------------------------------- medição no DOM */

const MEDIR = () => {
  const slide = document.querySelector('.slide');
  if (!slide) return { erro: 'nenhum elemento .slide no documento' };

  const cs = getComputedStyle(slide);
  const varNum = (nome, padrao) => {
    const v = cs.getPropertyValue(nome).trim();
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : padrao;
  };

  const canvas = { w: slide.offsetWidth, h: slide.offsetHeight };
  const base = slide.getBoundingClientRect();
  const seguro = {
    topo: varNum('--safe-topo', 84),
    lado: varNum('--safe-lado', 78),
    base: varNum('--safe-base', 96) + varNum('--zona-morta', 0)
  };

  /* Só folhas de texto entram na auditoria: um contêiner que
     embrulha dois parágrafos não é texto, é caixa. */
  const ehFolhaDeTexto = (el) => {
    if (!el.textContent.trim()) return false;
    return ![...el.children].some((f) => f.textContent.trim());
  };

  const decorativo = (el) =>
    el.closest('.numeral, .fundo, [aria-hidden="true"], [data-decorativo]') !== null;

  const alvos = [...slide.querySelectorAll('*')].filter(
    (el) => ehFolhaDeTexto(el) && !decorativo(el)
  );

  /* Medir a CAIXA do elemento mente sobre onde o texto está: um
     parágrafo de largura total cuja última linha tem três palavras
     reporta um retângulo que cobre área vazia. Range.getClientRects
     devolve o retângulo de cada linha renderizada, que é onde os
     glifos realmente estão. Margem, transbordo e contraste são
     medidos linha a linha. */
  const linhasDe = (el) => {
    const faixa = document.createRange();
    faixa.selectNodeContents(el);
    return [...faixa.getClientRects()]
      .filter((r) => r.width > 1 && r.height > 1)
      .map((r) => ({ x: r.x - base.x, y: r.y - base.y, w: r.width, h: r.height }));
  };

  const textos = alvos.map((el) => {
    const r = el.getBoundingClientRect();
    const e = getComputedStyle(el);
    const papel =
      el.closest('[data-papel]')?.getAttribute('data-papel') || 'corpo';
    let linhas = linhasDe(el);

    /* Com transform, os rects do Range saem no lugar de antes do
       giro. A caixa do elemento já vem transformada, então ela é a
       medida honesta aqui. */
    const girado = e.transform && e.transform !== 'none';
    if (girado) linhas = [{ x: r.x - base.x, y: r.y - base.y, w: r.width, h: r.height }];

    const caixa = linhas.length
      ? {
          x: Math.min(...linhas.map((l) => l.x)),
          y: Math.min(...linhas.map((l) => l.y)),
          w: Math.max(...linhas.map((l) => l.x + l.w)) - Math.min(...linhas.map((l) => l.x)),
          h: Math.max(...linhas.map((l) => l.y + l.h)) - Math.min(...linhas.map((l) => l.y))
        }
      : { x: r.x - base.x, y: r.y - base.y, w: r.width, h: r.height };
    /* Faixa que sangra de propósito e carrega fundo próprio
       (coluna lateral, faixa de cor, cartela) tem área segura
       própria: o texto dentro dela é medido contra a caixa dela,
       não contra a margem do slide. Declarada com
       data-area-propria. */
    const dono = el.closest('[data-area-propria]');
    let limite = null;
    if (dono && dono !== slide) {
      const rd = dono.getBoundingClientRect();
      limite = { x: rd.x - base.x, y: rd.y - base.y, w: rd.width, h: rd.height };
    }

    /* Um elemento em fluxo normal não pode se sobrepor a outro em
       fluxo normal: o navegador empilha. O risco real de colisão
       vem de posicionamento fora do fluxo. */
    let flutuante = false;
    for (let n = el; n && n !== slide; n = n.parentElement) {
      const pos = getComputedStyle(n).position;
      if (pos === 'absolute' || pos === 'fixed') { flutuante = true; break; }
    }

    /* Texto vazado tem color:transparent e é lido pelo contorno.
       Medir a cor de preenchimento daria 1:1 sempre. */
    const traco = parseFloat(e.webkitTextStrokeWidth) || 0;
    const corEfetiva = traco > 0 && e.color.includes('rgba(0, 0, 0, 0)')
      ? e.webkitTextStrokeColor
      : e.color;

    return {
      papel,
      texto: el.textContent.trim().replace(/\s+/g, ' '),
      cor: corEfetiva,
      tamanho: parseFloat(e.fontSize),
      peso: e.fontWeight,
      flutuante,
      limite,
      ...caixa,
      linhas,
      tag: el.tagName.toLowerCase()
    };
  });

  const fotos = [...slide.querySelectorAll('.foto-fundo, .foto-faixa, .foto-lado')]
    .map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x - base.x, y: r.y - base.y, w: r.width, h: r.height };
    });

  const palco = slide.querySelector('.palco');
  const rolagem = palco
    ? { conteudo: palco.scrollHeight, visivel: palco.clientHeight }
    : null;

  return {
    canvas, seguro, textos, rolagem,
    capa: slide.hasAttribute('data-capa'),
    fotos,
    temFoto: fotos.length > 0,
    temScrim: !!slide.querySelector('.scrim'),
    palavras: slide.innerText.trim().split(/\s+/).filter(Boolean).length
  };
};

/* ---------------------------------------------------------- auditoria */

function interseccao(a, b) {
  const x = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return x * y;
}

const exigidoDe = (t) =>
  t.tamanho >= LIMITES.textoGrande ? LIMITES.contrasteGrande : LIMITES.contrasteNormal;

function auditar(m, fundo, copy) {
  const problemas = [];
  const erro = (tipo, msg, correcao) =>
    problemas.push({ nivel: 'erro', tipo, msg, correcao });
  const aviso = (tipo, msg, correcao) =>
    problemas.push({ nivel: 'aviso', tipo, msg, correcao });

  const trecho = (t) => (t.length > 52 ? t.slice(0, 52) + '…' : t);

  /* 1. transbordo do canvas ------------------------------------- */
  for (const t of m.textos) {
    for (const l of (t.linhas.length ? t.linhas : [t])) {
      if (l.x < -1 || l.y < -1 || l.x + l.w > m.canvas.w + 1 || l.y + l.h > m.canvas.h + 1) {
        erro('transbordo', `"${trecho(t.texto)}" ultrapassa o canvas`,
          'cortar texto ou reduzir o tamanho de projeto da manchete');
        break;
      }
    }
  }

  /* 2. área segura ---------------------------------------------- */
  const lim = {
    esq: m.seguro.lado, dir: m.canvas.w - m.seguro.lado,
    topo: m.seguro.topo, base: m.canvas.h - m.seguro.base
  };
  const RESPIRO_PROPRIO = 20;   // respiro mínimo dentro de faixa que sangra
  for (const t of m.textos) {
    const fora = new Set();
    const b = t.limite
      ? { esq: t.limite.x + RESPIRO_PROPRIO, dir: t.limite.x + t.limite.w - RESPIRO_PROPRIO,
          topo: t.limite.y + RESPIRO_PROPRIO, base: t.limite.y + t.limite.h - RESPIRO_PROPRIO }
      : lim;
    for (const l of (t.linhas.length ? t.linhas : [t])) {
      if (l.x < b.esq - 1) fora.add('esquerda');
      if (l.x + l.w > b.dir + 1) fora.add('direita');
      if (l.y < b.topo - 1) fora.add('topo');
      if (l.y + l.h > b.base + 1) fora.add('base');
    }
    if (fora.size) {
      erro('margem',
        `"${trecho(t.texto)}" invade a ${t.limite ? 'borda da faixa' : 'margem segura'} (${[...fora].join(', ')})`,
        t.limite
          ? 'aumentar o respiro interno da faixa ou encurtar o texto'
          : 'reduzir o texto ou aumentar o espaço da composição');
    }
  }

  /* 3. sobreposição ---------------------------------------------
     Só entre pares em que ao menos um está fora do fluxo. Dois
     elementos em fluxo normal são empilhados pelo navegador e não
     podem colidir; medi-los aqui só gera ruído, porque a caixa
     métrica da fonte é maior que o glifo quando a entrelinha é
     apertada — que é justamente o caso de toda manchete de display. */
  const visual = (t) => {
    const altoReal = Math.min(t.h, t.tamanho * 1.2 * Math.max(1, t.linhas.length));
    return { x: t.x, y: t.y + (t.h - altoReal) / 2, w: t.w, h: altoReal };
  };
  for (let i = 0; i < m.textos.length; i++) {
    for (let j = i + 1; j < m.textos.length; j++) {
      const a = m.textos[i], b = m.textos[j];
      if (!a.flutuante && !b.flutuante) continue;
      const va = visual(a), vb = visual(b);
      const inter = interseccao(va, vb);
      const menor = Math.min(va.w * va.h, vb.w * vb.h);
      if (menor > 0 && inter / menor > 0.16) {
        erro('sobreposicao',
          `"${trecho(a.texto)}" se sobrepõe a "${trecho(b.texto)}"`,
          'um dos dois está posicionado fora do fluxo e caiu em cima do outro');
      }
    }
  }

  /* 4. piso tipográfico ----------------------------------------- */
  for (const t of m.textos) {
    const piso =
      t.papel === 'manchete' || t.papel === 'numero' ? LIMITES.mancheteMin
      : t.papel === 'sobretitulo' || t.papel === 'fonte' ? LIMITES.sobretituloMin
      : t.papel === 'captura' ? LIMITES.capturaMin
      : LIMITES.corpoMin;
    if (t.tamanho < piso) {
      erro('legibilidade',
        `${t.papel} em ${Math.round(t.tamanho)}px (piso ${piso}px): "${trecho(t.texto)}"`,
        'cortar texto até caber no tamanho legível, não reduzir a fonte');
    }
  }

  /* 5. rolagem --------------------------------------------------- */
  if (m.rolagem && m.rolagem.conteudo > m.rolagem.visivel + 2) {
    erro('overflow',
      `o conteúdo do palco tem ${m.rolagem.conteudo}px e o espaço é ${m.rolagem.visivel}px`,
      'cortar texto. O motor nunca corta sozinho: cortar é decisão editorial');
  }

  /* 6. contraste medido contra o fundo real ---------------------- */
  if (fundo) {
    for (const t of m.textos) {
      const { rgb, alfa } = corDeTexto(t.cor);
      if (alfa < 0.999) {
        /* texto translúcido: mistura com o fundo antes de medir */
      }
      /* Amostra dentro de cada linha de texto, com recuo de 12% para
         não pegar a borda do bloco de destaque nem o antialias. */
      let pior = Infinity, piorFundo = null;
      let amostras = 0, ruins = 0;
      const px = fundo.escala;
      for (const l of (t.linhas.length ? t.linhas : [t])) {
        for (let gx = 0; gx <= 4; gx++) {
          for (let gy = 0; gy <= 4; gy++) {
            const amostra = pixel(
              fundo.img,
              (l.x + l.w * (0.12 + 0.76 * (gx / 4))) * px,
              (l.y + l.h * (0.28 + 0.44 * (gy / 4))) * px
            );
            const efetiva = alfa < 0.999
              ? rgb.map((c, i) => c * alfa + amostra[i] * (1 - alfa))
              : rgb;
            const c = contraste(efetiva, amostra);
            amostras++;
            if (c < exigidoDe(t)) ruins++;
            if (c < pior) { pior = c; piorFundo = amostra; }
          }
        }
      }
      const exigido = exigidoDe(t);
      /* Um quarto das amostras ruins é o limiar: texto sobre foto
         clara reprova quase tudo, canto de marca-texto reprova uma
         ou duas. */
      if (ruins / Math.max(1, amostras) > 0.25) {
        const hex = '#' + piorFundo.map((v) => v.toString(16).padStart(2, '0')).join('');
        erro('contraste',
          `"${trecho(t.texto)}" tem contraste ${pior.toFixed(2)}:1 contra ${hex} (mínimo ${exigido}:1)`,
          m.temFoto
            ? 'escurecer o scrim ou mover o texto para área calma da foto'
            : 'clarear o texto ou escurecer o fundo sob ele');
      }
    }
  }

  /* 7. foto sem véu ----------------------------------------------
     Só conta quando algum texto cai dentro da área da imagem. Texto
     ao lado ou acima de uma faixa não corre risco de contraste, e a
     faixa existe justamente para isso. */
  if (m.temFoto && !m.temScrim) {
    const sobrepoe = m.textos.some((t) =>
      (m.fotos || []).some((f) => interseccao(t, f) / Math.max(1, t.w * t.h) > 0.25)
    );
    if (sobrepoe) {
      erro('scrim', 'há texto caindo sobre a foto sem nenhum .scrim no slide',
        'adicionar <div class="scrim"></div> entre a foto e o palco, ou mover o texto para fora da imagem');
    }
  }

  /* 8. capa decapitada na grade ---------------------------------- */
  if (m.capa) {
    const alto = m.canvas.h - LIMITES.corteGrade;
    for (const t of m.textos.filter((t) => t.papel === 'manchete')) {
      if (t.y < LIMITES.corteGrade || t.y + t.h > alto) {
        erro('corte-na-grade',
          `a manchete da capa cai na faixa que o perfil recorta (y ${Math.round(t.y)}–${Math.round(t.y + t.h)}, seguro ${LIMITES.corteGrade}–${alto})`,
          'usar .ancora-centro na capa: a grade do perfil corta 135px de cada ponta');
      }
    }
  }

  /* 9. densidade -------------------------------------------------- */
  if (m.palavras > LIMITES.palavrasMax) {
    aviso('densidade', `${m.palavras} palavras no slide (teto ${LIMITES.palavrasMax})`,
      'quebrar em dois slides ou cortar um ponto inteiro');
  }

  /* 10. fidelidade à copy aprovada -------------------------------- */
  if (copy) {
    const normal = (s) => s.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    const base = normal(copy);
    for (const t of m.textos) {
      const alvo = normal(t.texto);
      if (alvo.length > 24 && !base.includes(alvo)) {
        aviso('fidelidade', `texto que não existe na copy aprovada: "${trecho(t.texto)}"`,
          'o design não reescreve copy. Ajustar o HTML ou atualizar a copy antes');
      }
    }
  }

  return problemas;
}

/* ---------------------------------------------------------- execução */

async function principal() {
  const args = process.argv.slice(2);
  const pasta = resolve(args.find((a) => !a.startsWith('--')) || '.');
  const soAudita = args.includes('--so-audita');
  const comoJson = args.includes('--json');

  const arquivos = readdirSync(pasta)
    .filter((f) => /^slide-\d+\.html$/.test(f))
    .sort();

  if (!arquivos.length) {
    console.error(`nenhum slide-NN.html em ${pasta}`);
    process.exit(1);
  }

  const caminhoCopy = join(pasta, 'copy.md');
  const copy = existsSync(caminhoCopy) ? readFileSync(caminhoCopy, 'utf8') : null;

  const navegador = await chromium.launch();
  const ctxMedida = await navegador.newContext({ deviceScaleFactor: 1 });
  const ctxExport = await navegador.newContext({ deviceScaleFactor: 2 });

  const relatorio = [];

  for (const arquivo of arquivos) {
    const url = pathToFileURL(join(pasta, arquivo)).href;
    const pag = await ctxMedida.newPage();
    await pag.setViewportSize({ width: 1080, height: 1920 });
    await pag.goto(url, { waitUntil: 'networkidle' });
    await pag.evaluate(() => document.fonts.ready);
    await pag.waitForTimeout(250);

    const m = await pag.evaluate(MEDIR);
    if (m.erro) {
      relatorio.push({ arquivo, problemas: [{ nivel: 'erro', tipo: 'estrutura', msg: m.erro }] });
      await pag.close();
      continue;
    }

    /* Fundo puro: some com o texto e fotografa o que sobra.
       É contra esse pixel que o contraste é medido.           */
    let fundo = null;
    if (m.textos.length) {
      await pag.evaluate(() => {
        const marcados = [];
        document.querySelectorAll('.slide *').forEach((el) => {
          if (!el.textContent.trim()) return;
          if (el.closest('.numeral, .fundo, [aria-hidden="true"], [data-decorativo]')) return;
          /* Vale para contêiner também: um h2 que embrulha um span
             tem texto solto próprio, e ele precisa sumir da foto do
             fundo como qualquer outro. */
          const folha = true;
          /* Apaga a tinta, não o elemento. Um destaque marca-texto
             carrega o próprio fundo: escondê-lo inteiro faria o
             auditor medir contra a cor errada. */
          if (folha) {
            el.style.color = 'transparent';
            el.style.webkitTextStrokeColor = 'transparent';  // texto vazado
            el.style.textShadow = 'none';                    // relevo desenha o glifo
            marcados.push(el);
          }
        });
        window.__psMarcados = marcados;
      });
      const buf = await pag.locator('.slide').screenshot({ type: 'png' });
      fundo = { img: lerPNG(buf), escala: 1 };
      await pag.evaluate(() => {
        (window.__psMarcados || []).forEach((el) => {
          el.style.color = '';
          el.style.webkitTextStrokeColor = '';
          el.style.textShadow = '';
        });
      });
    }

    const problemas = auditar(m, fundo, copy);
    relatorio.push({ arquivo, problemas, palavras: m.palavras });

    const reprovado = problemas.some((p) => p.nivel === 'erro');
    if (!reprovado && !soAudita) {
      const pagX = await ctxExport.newPage();
      await pagX.setViewportSize({ width: 1080, height: 1920 });
      await pagX.goto(url, { waitUntil: 'networkidle' });
      await pagX.evaluate(() => document.fonts.ready);
      await pagX.waitForTimeout(250);
      await pagX.locator('.slide').screenshot({
        path: join(pasta, arquivo.replace('.html', '.png')),
        type: 'png'
      });
      await pagX.close();
    }
    await pag.close();
  }

  await navegador.close();

  /* ------------------------------------------------------ saída */

  if (comoJson) {
    console.log(JSON.stringify(relatorio, null, 2));
  } else {
    for (const r of relatorio) {
      const erros = r.problemas.filter((p) => p.nivel === 'erro');
      const avisos = r.problemas.filter((p) => p.nivel === 'aviso');
      const marca = erros.length ? 'REPROVADO' : avisos.length ? 'com ressalva' : 'ok';
      console.log(`\n${basename(r.arquivo)}  ${marca}${r.palavras ? `  (${r.palavras} palavras)` : ''}`);
      for (const p of [...erros, ...avisos]) {
        console.log(`  ${p.nivel === 'erro' ? '×' : '!'} [${p.tipo}] ${p.msg}`);
        if (p.correcao) console.log(`      → ${p.correcao}`);
      }
    }
    const totalErros = relatorio.reduce(
      (n, r) => n + r.problemas.filter((p) => p.nivel === 'erro').length, 0);
    console.log(
      totalErros
        ? `\n${totalErros} erro(s). Slide reprovado não vira PNG.`
        : `\n${relatorio.length} slide(s) aprovados.${soAudita ? '' : ' PNGs exportados em 2x.'}`
    );
  }

  writeFileSync(join(pasta, 'auditoria.json'), JSON.stringify(relatorio, null, 2));
  process.exit(relatorio.some((r) => r.problemas.some((p) => p.nivel === 'erro')) ? 1 : 0);
}

principal().catch((e) => { console.error(e); process.exit(1); });
