#!/usr/bin/env node
/* ============================================================
   imagem.mjs — gera imagem por API, quando o usuário conectou

   Dois provedores por chave própria. O Higgsfield não passa por
   aqui: quando existe, ele é MCP, e quem chama é o modelo.

     node imagem.mjs --provedor openai     --prompt "..." --saida foto.png
     node imagem.mjs --provedor openrouter --prompt "..." --saida foto.png
                     [--modelo <id>] [--tamanho 1024x1536]

     node imagem.mjs --sondar     diz o que está configurado, sem gerar

   A chave nunca é argumento de linha de comando: argumento fica
   no histórico do shell e vaza. Vem de OPENAI_API_KEY ou
   OPENROUTER_API_KEY, via .env ou .postsky-chaves.json.
   ============================================================ */

import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { carregarSegredos, final4 } from './segredos.mjs';

const arg = (nome, padrao = null) => {
  const i = process.argv.indexOf(nome);
  return i > -1 ? process.argv[i + 1] : padrao;
};

const MODELO_PADRAO = {
  openai: 'gpt-image-1',
  openrouter: 'google/gemini-2.5-flash-image-preview'
};

async function viaOpenAI({ prompt, modelo, tamanho, chave }) {
  const r = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${chave}` },
    body: JSON.stringify({ model: modelo, prompt, size: tamanho, n: 1 })
  });

  const corpo = await r.json().catch(() => null);
  if (!r.ok) throw new Error(`OpenAI recusou: ${corpo?.error?.message || `HTTP ${r.status}`}`);

  const item = corpo?.data?.[0];
  if (item?.b64_json) return Buffer.from(item.b64_json, 'base64');
  if (item?.url) return Buffer.from(await (await fetch(item.url)).arrayBuffer());
  throw new Error('OpenAI respondeu sem imagem reconhecível.');
}

async function viaOpenRouter({ prompt, modelo, chave }) {
  const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${chave}` },
    body: JSON.stringify({
      model: modelo,
      messages: [{ role: 'user', content: prompt }],
      modalities: ['image', 'text']
    })
  });

  const corpo = await r.json().catch(() => null);
  if (!r.ok) throw new Error(`OpenRouter recusou: ${corpo?.error?.message || `HTTP ${r.status}`}`);

  const uri = corpo?.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  if (!uri) {
    throw new Error(
      'OpenRouter respondeu sem imagem. Nem todo modelo do catálogo gera imagem: ' +
        'confira o id em openrouter.ai/models com filtro de saída em imagem.'
    );
  }
  return Buffer.from(uri.split(',')[1] || uri, 'base64');
}

async function main() {
  carregarSegredos();

  if (process.argv.includes('--sondar')) {
    const o = process.env.OPENAI_API_KEY;
    const r = process.env.OPENROUTER_API_KEY;
    console.log('\nPostSky · geração de imagem por chave própria\n');
    console.log(`  OpenAI      ${o ? `configurada (...${final4(o)})` : 'não configurada'}`);
    console.log(`  OpenRouter  ${r ? `configurada (...${final4(r)})` : 'não configurada'}`);
    console.log('\n  Higgsfield é MCP: não aparece aqui, quem enxerga é o modelo.\n');
    return;
  }

  const provedor = arg('--provedor');
  const prompt = arg('--prompt');
  const saida = arg('--saida');
  const tamanho = arg('--tamanho', '1024x1536');
  const modelo = arg('--modelo', MODELO_PADRAO[provedor]);

  if (!MODELO_PADRAO[provedor]) return falhar('Use --provedor openai ou --provedor openrouter.');
  if (!prompt) return falhar('Faltou --prompt "<descrição da imagem>".');
  if (!saida) return falhar('Faltou --saida <arquivo.png>.');

  const nomeChave = provedor === 'openai' ? 'OPENAI_API_KEY' : 'OPENROUTER_API_KEY';
  const chave = process.env[nomeChave];
  if (!chave) {
    return falhar(
      `${nomeChave} não encontrada. Configure em .env ou .postsky-chaves.json na pasta de trabalho.`
    );
  }

  console.log(`\nPostSky · gerando via ${provedor} (${modelo})`);

  try {
    const bytes =
      provedor === 'openai'
        ? await viaOpenAI({ prompt, modelo, tamanho, chave })
        : await viaOpenRouter({ prompt, modelo, chave });

    await mkdir(dirname(resolve(saida)), { recursive: true });
    await writeFile(saida, bytes);
    console.log(`  salvo em ${saida} (${Math.round(bytes.length / 1024)} KB)\n`);
  } catch (e) {
    falhar(e.message);
  }
}

function falhar(msg) {
  console.error(`\n  ${msg}\n`);
  process.exit(1);
}

main();
