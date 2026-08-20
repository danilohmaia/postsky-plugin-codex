# Composições — a biblioteca estrutural

Cada composição é um **arranjo de espaço**, não uma variação de cor. Trocar a paleta
de um carrossel muda a temperatura; trocar a composição muda o que a pessoa vê ao
deslizar. É a variação de composição que separa carrossel de estúdio de carrossel
de template.

Você escreve o HTML. O kit garante canvas, área segura e papéis tipográficos; o
auditor confere o resultado. Entre os dois, a composição é livre: pode inventar
arranjo que não está aqui, desde que respeite o boilerplate e as regras de ritmo.

---

## Boilerplate

Um arquivo por slide, `slide-NN.html`. Sempre esta casca:

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="../../kit/base.css">
  <link rel="stylesheet" href="../../kit/estilos.css">
  <style>
    /* CSS específico deste slide. Composição mora aqui. */
  </style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <filter id="ps-grao">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" stitchTiles="stitch"/>
  </filter>
</svg>

<div class="slide f-45 e-bloco-cromatico tem-rodape" data-capa>
  <!-- camada de fundo: texturas, foto, halo -->
  <div class="grao"></div>

  <!-- camada de conteúdo -->
  <div class="palco ancora-centro">
    ...
  </div>

  <!-- a capa assina: só o @, sem contador -->
  <div class="rodape" data-papel="sobretitulo">
    <span class="perfil"></span>
  </div>

  <div class="progresso" style="--avanco:10%"></div>
</div>
</body>
</html>
```

**`data-capa` só no slide 1.** Ele liga a checagem de recorte da grade do perfil.

Repare que a capa já vem com `tem-rodape` e o bloco `.rodape`. É de propósito: a
capa é o slide que mais circula solto (grade do perfil, print, repost sem o
carrossel), e assinatura é o que traz esse alcance de volta para a conta. Na capa
o rodapé leva **só o @**, sem contador, para não competir com a manchete.

**Rodapé.** Slides de miolo levam `.rodape` com o @ da conta mais o contador, e a
classe `tem-rodape` no slide para abrir o respiro embaixo:

```html
<div class="slide f-45 e-editorial-severo tem-rodape">
  ...
  <div class="rodape" data-papel="sobretitulo">
    <span class="perfil"></span>
    <span class="contador">03 <b>/</b> 09</span>
  </div>
</div>
```

O `data-papel="sobretitulo"` no rodapé é obrigatório: sem ele o auditor cobra do
@ o piso de 30px do corpo, e rodapé com 30px compete com o texto.

O `.perfil` lê `--handle` de `marca.css`: não digite o @ à mão. O `.contador`
só entra se o usuário pediu numeração, e nunca entra na capa. O CTA dispensa o
rodapé inteiro (`.sem-rodape`), porque já assina de forma mais forte.

**Marcação obrigatória.** Todo texto visível leva `data-papel`
(`sobretitulo`, `manchete`, `corpo`, `numero`, `legenda`, `fonte`). O auditor usa
o papel para saber qual piso de tamanho cobrar. Texto sem papel é tratado como
corpo e cobra piso de 30px.

**Faixa que sangra leva `data-area-propria`.** Coluna lateral, faixa de cor e
cartela têm fundo próprio e encostam na borda de propósito. O atributo diz ao
auditor para medir o texto contra a caixa da faixa, com respiro de 20px, em vez
da margem do slide. Sem ele, todo texto dentro de uma faixa que sangra reprova
por margem invadida.

**Decoração leva `aria-hidden="true"`.** Numeral de fundo, aspas gigantes e
qualquer glifo que exista como textura. Sem isso o auditor cobra área segura de um
elemento que deveria vazar de propósito.

---

## 1. Editorial

Manchete no terço inferior, muito respiro em cima. O arranjo mais sóbrio da
biblioteca e o mais difícil de estragar. Bom para capa e para virada.

```html
<div class="palco ancora-base">
  <p data-papel="sobretitulo">Infoprodutos / o que a IA levou</p>
  <h1 data-papel="manchete" style="margin-top:36px">
    Os que mais vendiam foram os primeiros a <span class="d-fundo">morrer</span>
  </h1>
  <div class="regua"></div>
  <p data-papel="legenda">Tem um padrão claro nos quatro casos</p>
</div>
```

Na capa use `.ancora-centro`: a grade do perfil recorta 135px de cada ponta e
manchete ancorada na base sai decapitada. O auditor reprova.

---

## 2. Bloco partido

Uma faixa de cor sólida ocupa 30–45% do canvas e o resto é texto. A divisão é o
design: não precisa de textura nenhuma. Bom para abrir um tópico numerado.

```html
<div class="slide f-45 e-bloco-cromatico" style="display:flex;flex-direction:column">
  <div class="faixa">
    <p data-papel="sobretitulo">Tipo 02</p>
    <h2 data-papel="manchete" style="--manchete:74px">O pack de arquivo pronto</h2>
    <div class="numeral-faixa" aria-hidden="true">02</div>
  </div>
  <div class="palco ancora-centro" style="flex:1">
    <p data-papel="corpo">...</p>
  </div>
</div>
```

```css
.faixa {
  position: relative; height: 520px;
  background: var(--ink-suave); color: var(--bg);
  padding: 64px var(--safe-lado);
  display: flex; flex-direction: column; justify-content: space-between;
}
.numeral-faixa {
  position: absolute; right: 70px; top: 48px;
  font-family: var(--font-display); font-weight: var(--peso-display);
  font-size: 190px; line-height: .8; letter-spacing: -.06em; opacity: .9;
}
```

Quando o bloco usa `--ink-suave` como fundo, o texto dentro dele vai em `--bg`.
Inverter a dupla é o que faz a faixa parecer intencional em vez de acidental.

---

## 3. Número soberano

Um número carrega o slide inteiro. O contexto vem depois, em corpo pequeno. Só
funciona quando o número **é** a notícia; usado em dado morno, vira enfeite.

```html
<div class="palco ancora-centro">
  <p data-papel="sobretitulo">Outubro de 2025</p>
  <div data-papel="numero">45%</div>
  <p data-papel="legenda" class="com-fio">do time da Chegg cortado de uma vez</p>
  <p data-papel="corpo" style="margin-top:64px">...</p>
  <p data-papel="fonte">Fonte: CNBC, 2025</p>
</div>
```

```css
.com-fio { border-left: 5px solid var(--ink-suave); padding-left: 26px; margin-top: 22px; }
```

Um número por slide. Dois números grandes no mesmo slide brigam e nenhum vence.

---

## 4. Cartelas

Dois a quatro blocos lado a lado ou em grade. Serve quando os itens são
**paralelos** — mesma natureza, mesmo peso. Se um item é mais importante que os
outros, este arranjo mente sobre a hierarquia: use lista.

```html
<div class="cartelas">
  <div class="cartela">
    <div data-papel="numero" style="--numero:128px">33%</div>
    <p data-papel="legenda">a menos de vagas de escrita</p>
  </div>
  <div class="cartela">
    <div data-papel="numero" style="--numero:128px">19%</div>
    <p data-papel="legenda">a menos de vagas de tradução</p>
  </div>
</div>
```

```css
.cartelas { display: flex; gap: 26px; }
.cartela {
  flex: 1; padding: 34px 30px;
  border-left: 7px solid var(--destaque);
  background: color-mix(in srgb, var(--ink) 7%, transparent);
  border-radius: 0 12px 12px 0;
}
```

---

## 5. Fio condutor

Lista com numerais grandes na lateral. É o arranjo certo para sequência real
(passo 1, 2, 3) e para enumeração fechada ("as quatro coisas"). Numerar o que não
é sequência é um dos sinais mais claros de design gerado por máquina.

```html
<div class="palco ancora-centro">
  <h2 data-papel="manchete" style="--manchete:76px">Ninguém baixa isso de um chat</h2>
  <div class="fios">
    <div class="fio-item">
      <span class="fio-num" aria-hidden="true">01</span>
      <p data-papel="corpo"><b>Seu olho</b> no caso específico dela</p>
    </div>
    ...
  </div>
</div>
```

```css
.fios { display: flex; flex-direction: column; gap: 22px; margin-top: 54px; }
.fio-item {
  display: flex; align-items: flex-start; gap: 26px;
  border-left: 7px solid var(--destaque); padding: 26px 30px;
  background: color-mix(in srgb, var(--ink) 6%, transparent);
}
.fio-num {
  font-family: var(--font-display); font-weight: var(--peso-display);
  font-size: 40px; color: var(--destaque); line-height: 1; min-width: 56px;
}
```

Quatro itens é o teto confortável em 4:5. Cinco cabem apertados; seis pedem dois
slides.

---

## 6. Citação

Aspas gigantes como textura, frase em display. Quebra o ritmo no meio de uma
sequência densa e dá respiro sem gastar slide de conteúdo.

```html
<div class="aspas" aria-hidden="true">&ldquo;</div>
<div class="palco ancora-centro">
  <h2 data-papel="manchete">Todo infoproduto cobra pela <span class="d-fundo">distância</span></h2>
  <p data-papel="corpo" style="margin-top:44px">...</p>
</div>
```

```css
.aspas {
  position: absolute; top: 60px; left: 40px; z-index: 1;
  font-family: var(--font-display); font-size: 520px; line-height: .8;
  color: var(--ink); opacity: .09;
}
```

---

## 7. Coluna lateral

Uma barra vertical estreita com numeral ou rótulo, conteúdo ao lado. Dá
verticalidade a um carrossel que ficou horizontal demais.

```html
<div class="slide f-45 e-suico-tenso" style="display:flex">
  <div class="coluna" data-area-propria><span>04 / 07</span></div>
  <div class="palco ancora-base" style="flex:1">...</div>
</div>
```

```css
.coluna {
  width: 132px; flex-shrink: 0;
  background: var(--destaque); color: var(--destaque-ink);
  display: flex; align-items: center; justify-content: center;
}
.coluna span {
  writing-mode: vertical-rl; transform: rotate(180deg);
  font-weight: 700; letter-spacing: .3em; text-transform: uppercase; font-size: 24px;
}
```

---

## 8. Manifesto

Texto enorme, duas ou três palavras por linha, nada mais no slide. Máximo impacto,
uso raro: um por carrossel, na virada. Dois manifestos seguidos anulam o efeito.

```html
<div class="palco ancora-centro">
  <h2 data-papel="manchete" style="--manchete:112px;--leading-display:.92">
    O conteúdo virou <span class="d-fundo">isca</span>.<br>
    O produto é o que vem depois.
  </h2>
</div>
```

---

## 9. Comparativo

Duas colunas, rótulo em cima, conteúdo embaixo. Antes e depois, A contra B. Exige
que os dois lados tenham peso parecido: comparação desequilibrada vira propaganda.

```html
<div class="comparativo">
  <div class="lado">
    <p data-papel="sobretitulo">Antes</p>
    <p data-papel="corpo">...</p>
  </div>
  <div class="lado destaque">
    <p data-papel="sobretitulo">Depois</p>
    <p data-papel="corpo">...</p>
  </div>
</div>
```

```css
.comparativo { display: flex; gap: 0; border-top: 3px solid var(--ink-tenue); }
.lado { flex: 1; padding: 40px 34px; }
.lado + .lado { border-left: 3px solid var(--ink-tenue); }
.lado.destaque { background: color-mix(in srgb, var(--destaque) 14%, transparent); }
```

---

## 10. Faixa de imagem

Foto ocupando 40–50% na base, texto na parte limpa. **É o arranjo mais seguro com
foto**: não há texto sobre imagem, então não há risco de contraste.

```html
<img class="foto-faixa base" src="imagens/foto.jpg" alt="" style="--faixa-h:46%">
<div class="palco ancora-topo">...</div>
```

Prefira esta à imagem imersiva sempre que a foto não for o conteúdo em si.

---

## 11. Imersivo

Foto ocupando tudo, texto por cima do véu. O arranjo mais fácil de errar.

```html
<img class="foto-fundo" src="imagens/foto.jpg" alt="" style="--foto-pos:left center">
<div class="scrim"></div>
<div class="palco ancora-base">...</div>
```

O `.scrim` é obrigatório e o auditor reprova sem ele. Mesmo com véu, ele mede o
contraste contra o pixel real da foto: se a área sob o texto for clara demais,
reprova de novo. A correção é escurecer o véu ou mover o texto, nunca aumentar a
fonte.

---

## 12. Fechamento

O CTA é o único slide que pode inverter a paleta inteira. Essa quebra sinaliza
"acabou" sem precisar escrever "acabou".

```html
<div class="slide f-45 e-bloco-cromatico" style="--bg:var(--destaque);--ink:var(--destaque-ink)">
  <div class="palco ancora-centro">
    <h2 data-papel="manchete" style="--manchete:82px">O teste de quatro segundos</h2>
    <div class="caixa-teste">
      <p data-papel="corpo">Pergunte ao ChatGPT exatamente aquilo que você vende.</p>
      <p data-papel="legenda">Se a resposta chegar perto, sua oferta precisa de outra camada.</p>
    </div>
    <div class="assinatura"><span data-papel="manchete" style="--manchete:52px">Me segue</span><i></i></div>
  </div>
</div>
```

Ao inverter, confira que `--ink` novo tem contraste contra o `--bg` novo. O
auditor confere junto, mas descobrir isso na régua é mais caro que decidir certo.

---

## 13. Post social

Só com o estilo `e-tweet`. Reproduz a leitura de um post de rede social: a
pessoa já sabe ler esse formato, então a atenção vai inteira para o texto.

**Sem elementos interativos.** Nada de curtir, responder, repostar, contador de
visualização, data ou hora. Aquilo é interface de aplicativo, não é conteúdo: num
carrossel só ocupa espaço e denuncia a simulação. Ficam a identidade (avatar,
nome, @, selo) e a mensagem.

```html
<div class="slide f-45 e-tweet tem-rodape">
  <div class="palco ancora-topo">

    <div class="tw-topo">
      <div class="tw-avatar"><img src="../../../../marca/avatar.png" alt=""></div>
      <div class="tw-quem">
        <div class="tw-nome">
          <span class="tw-nome-txt">Nome do Perfil</span>
          <span class="tw-selo" aria-hidden="true"></span>
        </div>
        <div class="tw-handle" data-papel="sobretitulo">@perfil</div>
      </div>
    </div>

    <p class="tw-texto" data-papel="corpo">
      O texto do post. <b>Negrito</b> é o único destaque, como num post real.
    </p>

    <img class="tw-midia" src="../imagens/anexo.png" alt="">
  </div>
  <div class="rodape" data-papel="sobretitulo"><span class="perfil"></span></div>
</div>
```

**Modo escuro:** acrescente `noturno` na classe do slide.

```html
<div class="slide f-45 e-tweet noturno tem-rodape">
```

Nada mais muda: avatar, selo, @ e a cor da marca seguem iguais nos dois modos.

### As quatro regras deste componente

**1. O nome vai dentro de `.tw-nome-txt`, sempre.** Texto solto em `.tw-nome`, ao
lado do selo, faz o auditor incluir o azul do selo no retângulo medido e reprovar
o contraste (2.46:1) de um nome que na tela está perfeitamente legível.

**2. `ancora-topo`, não `ancora-centro`.** Post se lê de cima para baixo. Com o
conteúdo centralizado sobra um vazio estranho acima do avatar. A exceção é a
capa, que é obrigada a usar `ancora-centro` por causa do recorte da grade.

**3. O avatar tem dois caminhos.** Com arquivo, `<img>` dentro de `.tw-avatar`.
Sem arquivo, as iniciais direto no `.tw-avatar`, que já vem com fundo na cor de
destaque:

```html
<div class="tw-avatar">DM</div>
```

Peça o arquivo uma vez, oferecendo as duas formas de entregar (colar no chat ou
salvar em `marca/`). Não insista: iniciais funcionam bem.

**4. O selo é opcional e é escolha da pessoa.** Ele não vem por padrão: pergunte
uma vez se ela quer o selo de verificado no post e grave a resposta em
`marca.md`, seção Assinatura. Sem `.tw-selo`, o nome fica sozinho e o layout não
muda.

A imagem anexada é opcional também. Sem ela, o post fica só cabeçalho e texto, e
o espaço vazio embaixo é intencional: é assim que um post sem anexo se parece.

---

## Repertório de fundo

Fundo chapado é o que mais entrega arte gerada por máquina, e imagem nem sempre
está disponível. Estas oito camadas resolvem sem depender de foto nenhuma.

Todas vivem atrás do conteúdo e nenhuma disputa espaço com texto.

| Camada | O que faz | Onde cabe |
|---|---|---|
| `.nevoa` | três manchas de cor dissolvidas uma na outra | escuro com cor: aurora, vidro noturno, bento |
| `.grao` | ruído fino sobre o fundo | qualquer estilo com textura: papel, película, tarja |
| `.grade` | quadriculado técnico | claro e estruturado: suíço, cartela clara, máquina |
| `.pontos` | pontilhado, ainda mais discreto que a grade | quando a grade marca demais |
| `.hastes` | linhas paralelas em diagonal | suíço, máquina, terminal |
| `.veladura` | lavagem de luz vinda de um canto | cor sólida que ficou chapada demais |
| `.halo` | brilho radial da cor de destaque | um foco atrás do número ou da manchete |
| `.vinheta` | escurece as bordas, segura o olho no miolo | foto com assunto centralizado |

### As três regras

**Uma camada por slide, e o padrão é nenhuma.** Grão com névoa com grade vira
sujeira. Se você precisa de duas para o slide funcionar, o problema está na
composição, não no fundo.

**O fundo nunca é o assunto**, com uma exceção: no `e-aurora` a cor É o conteúdo,
e lá a névoa sobe de intensidade de propósito.

**Calibre para baixo.** Se você percebe a textura antes de ler o texto, ela está
forte demais. Grão entre 3% e 6%; grade e pontos no limite da percepção.

### Névoa: como usar

Substitui a antiga `.malha` de manchas soltas. A diferença é que as três manchas
são pintadas na mesma camada, então elas se misturam de verdade em vez de cada
uma guardar a própria silhueta. Manchas empilhadas viram discos flutuando, e é
esse o defeito que mais denuncia gradiente colado por cima.

```html
<div class="nevoa"></div>
```

Sem atributo nenhum ela usa a cor de destaque da marca em três posições. Para
escolher as cores:

```html
<div class="nevoa" style="--n1:#7C6BFF;--n2:#2C6BFF;--n3:#C44BFF"></div>
```

**Escolha matizes vizinhos no círculo cromático.** Violeta com azul com magenta
se dissolvem; violeta com verde brigam e marcam a fronteira onde se encontram,
que é exatamente o que a névoa existe para evitar.

Ajustes finos: `--nevoa-alpha` (intensidade), `--p1`/`--p2`/`--p3` (posição de
cada mancha). **Nunca diminua `--nevoa-desfoque`**: desfoque pequeno é o que
recria o disco.

### Quando o fundo pede imagem mesmo

Névoa e grão dão superfície, não dão assunto. Se o slide precisa mostrar uma
cena, um produto ou um rosto, nenhuma textura substitui: aí é foto, e o protocolo
está em `referencia/imagery.md`.

---

## Regras de ritmo

O carrossel é uma sequência, não uma coleção. Estas regras valem mais que
qualquer composição individual:

1. **Nunca três slides seguidos com a mesma composição.** Duas vezes seguidas
   cria padrão; três vezes vira template.
2. **Pelo menos três composições diferentes** num carrossel de seis ou mais.
3. **Uma quebra de padrão no meio.** Em carrossel de 7+, um slide precisa
   destoar: citação, número soberano, ou inversão de fundo. Sem isso a retenção
   cai no slide 5.
4. **A inversão de fundo é o recurso mais barato e mais eficaz.** Um slide claro
   no meio de uma sequência escura funciona como respiro e não custa nada.
5. **O CTA é sempre visualmente diferente de todos.**
6. **Ouse em um lugar só.** Se a tipografia é o espetáculo, o fundo é liso. Se a
   foto é imersiva, a tipografia é sóbria. Os dois no volume máximo viram ruído.
7. **Decoração é opcional e o padrão saudável é nenhuma.** No máximo um recurso
   por slide entre grão, halo, hastes e numeral fantasma.

---

## O que denuncia design gerado por máquina

Evite deliberadamente, mesmo quando pedirem:

1. Gradiente roxo-azul com esfera brilhante no canto
2. Creme com serifa de alto contraste e terracota, que virou padrão de fábrica
3. Cartão de vidro flutuando sobre fundo escuro sem nada atrás para desfocar
4. Ícone genérico em cada item de lista
5. Numeração 01/02/03 quando o conteúdo não é sequência
6. Três colunas com três benefícios do mesmo tamanho
7. Sombra difusa em tudo
8. Emoji como marcador
9. Foto de banco de imagem com pessoa sorrindo apontando para gráfico
10. "Swipe →" na capa: o formato já ensina que existe mais
