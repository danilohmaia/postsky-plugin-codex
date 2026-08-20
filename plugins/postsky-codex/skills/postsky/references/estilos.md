# Estilos — o catálogo e como escolher

Os tokens estão em `estilos.css`. Aqui está o julgamento: o que cada estilo
comunica, quando ele serve e quando ele estraga o conteúdo.

**O estilo é escolhido por post.** A identidade vem da marca (cor de destaque e
assinatura); o estilo é a roupa daquele conteúdo. Uma retrospectiva pede
película, um anúncio pede neobrutal, uma análise pede editorial. Trocar o estilo
não quebra reconhecimento; trocar a matiz do destaque quebra.

---

## Os vinte e um

| Estilo | Registro | Serve para | Estraga |
|---|---|---|---|
| `e-editorial-severo` | escuro, serifa, respiro largo | análise, opinião, deep-dive, autoridade | anúncio, promoção, urgência |
| `e-bloco-cromatico` | faixas de cor sólida, sans gorda | conteúdo numerado, dado, lista com peso | frase única, manifesto |
| `e-suico-tenso` | branco, grade, tipografia neutra | método, framework, princípio, comparação | conteúdo emocional, história |
| `e-brutal-quente` | cor saturada, caixa alta, sombra dura | provocação, take opinativo, frase de impacto | série longa, conteúdo delicado |
| `e-terminal` | mono, quase preto, fósforo verde | dev, automação, IA, bastidor técnico | qualquer coisa fora do nicho |
| `e-papel-impresso` | creme com grão, serifa de jornal | notícia, retrospectiva, análise de mercado | lançamento, tecnologia |
| `e-vidro-noturno` | escuro com malha de cor e painéis de vidro | lançamento, produto, tecnologia, bastidor | texto longo, conteúdo denso |
| `e-aurora` | malha de cor fluida ocupando tudo | tendência, futuro, tema abstrato, virada de ano | dado duro, passo a passo |
| `e-neobrutal` | borda preta, sombra deslocada, cor chapada | anúncio, provocação, lista curta e barulhenta | conteúdo sério, luto, saúde |
| `e-bento` | blocos arredondados de tamanhos variados | lista, comparação, passo a passo, resumo | manifesto, frase única |
| `e-cartaz` | quase preto, tipografia enorme, um acento | frase de impacto, abertura de série | conteúdo com muita informação |
| `e-maquina` | mono, cantoneiras, varredura, âmbar | dado, comparação numérica, bastidor técnico | conteúdo emocional |
| `e-pelicula` | creme envelhecido, grão forte, luz velada | retrospectiva, memória, história de origem | dado, tecnologia, urgência |
| `e-argila` | pastel, cantos macios, sombra difusa | bem-estar, consumidor, onboarding, leveza | conteúdo sério, crítica, mercado |
| `e-tweet` | post social: avatar, nome, @, selo e texto corrido | opinião curta, take, bastidor, citação de si mesmo | dado denso, passo a passo longo |
| `e-cartaz-foto` | frase curta e pesada sobre foto escurecida | citação, manifesto, abertura de série, posicionamento | dado, lista, qualquer texto longo |
| `e-tarja` | texto em faixas sólidas empilhadas sobre foto | foto difícil, print de bastidor, chamada sobre imagem | conteúdo sem foto |
| `e-cartela-clara` | claro, quadriculado, cartões brancos com marcador | lista, checklist, sintoma e solução, passo a passo | manifesto, frase única |
| `e-suplemento` | serifa itálica, coral, ornamento geométrico | citação, ensaio, conteúdo de marca, pauta editorial | urgência, anúncio, promoção |
| `e-anotado` | pílulas, palavra circulada, grifo torto | didático, resumo, glossário, conteúdo próximo | luto, crítica dura, conteúdo formal |
| `e-peso-misto` | preto, metade da frase leve e metade pesada | frase com oposição embutida, tese contra senso comum | texto sem contraste de ideia |

---

## Como escolher em dez segundos

Três perguntas, nesta ordem:

**1. O conteúdo é quente ou frio?**
Quente (provocação, anúncio, urgência): `neobrutal`, `brutal-quente`, `cartaz`.
Frio (análise, método, dado): `suico-tenso`, `editorial-severo`, `maquina`, `bento`.

**2. Ele olha para trás ou para frente?**
Para trás (retrospectiva, memória, história): `pelicula`, `papel-impresso`.
Para frente (lançamento, tendência, futuro): `vidro-noturno`, `aurora`.

**3. Quanto texto tem?**
Muito texto pede fundo calmo: `suico-tenso`, `editorial-severo`, `bento`,
`cartela-clara`.
Pouco texto libera fundo forte: `aurora`, `vidro-noturno`, `cartaz`,
`cartaz-foto`, `peso-misto`.

**4. Tem foto?** Se tiver, a pergunta muda de figura, porque só três estilos
foram feitos para conviver com imagem:

| A foto é... | Estilo |
|---|---|
| boa, e a frase é curta | `cartaz-foto`, com véu pesado |
| difícil, clara ou poluída | `tarja`, que nunca põe texto sobre a imagem |
| um print ou produto | `cartela-clara` ou `bento`, com a imagem no fluxo |

Foto boa com texto longo não existe: ou corta o texto, ou tira a foto.

Se as três respostas apontarem para estilos diferentes, mande a **terceira**
ganhar. Fundo forte com texto longo é o erro mais caro dos três, porque nem o
texto se lê nem o fundo se aprecia.

---

## Contraste de fonte na manchete

Quatro tratamentos existem para destacar palavra: cor (`.d-cor`), marca-texto
(`.d-fundo`), traço (`.d-traco`) e **troca de fonte** (`.d-contraste`). O último
é o mais forte e o menos usado.

```html
<h2 data-papel="manchete">
  Sua marca <span class="d-contraste">afeta</span> o público
  ou só <span class="d-contraste d-cor">produz barulho?</span>
</h2>
```

Cada estilo já traz a dupla calibrada. Onde a display é grotesca, o contraste é
serifa itálica; onde a display já é serifa, a dupla se inverte e o contraste vem
da grotesca. Você não escolhe a fonte, só marca a palavra.

### Quando vale

**A palavra destacada precisa ser a virada da frase.** Funciona quando a manchete
tem duas metades em oposição, e a troca de fonte marca onde a frase vira:

- "Sua marca *afeta* o público ou só *produz barulho?*"
- "Um carrossel viral não nasce de um prompt. Nasce de um *processo estruturado.*"
- "O que falta não é design. É *curadoria*."

**Não funciona em manchete descritiva.** "5 ferramentas de edição" não tem virada,
e a troca de fonte ali vira enfeite: o olho para numa palavra que não é mais
importante que as outras.

### As três regras

**Um tratamento por slide.** Cor mais marca-texto mais troca de fonte na mesma
manchete vira confete, e nenhum dos três significa nada. Escolha um. A exceção é
`.d-contraste` somado a `.d-cor`, que é um tratamento só aplicado duas vezes.

**No máximo duas palavras**, ou uma expressão curta. Meia frase em itálico deixa
de ser destaque e vira outra voz falando.

**Não repita em todos os slides.** Duas ou três vezes num carrossel de oito. Em
todos, o recurso perde o efeito e o carrossel fica ruidoso.

### Onde ele salva

`.d-contraste` é o único destaque que não depende de cor. Quando o destaque da
marca não passa contraste no estilo escolhido, ele resolve sem violar a regra de
nunca trocar a matiz da marca.

---

## Superfície não é fundo chapado

Vale para todos os estilos, e cobra mais caro no `suico-tenso`, no `cartaz` e no
`peso-misto`, que trabalham com uma cor só.

**Seis slides de branco idêntico param de parecer seis slides.** A pessoa desliza
e tem a impressão de que o carrossel não andou. O remédio não é encher de
textura: é dar superfície ao fundo e alternar a superfície ao longo da sequência.

Duas ferramentas, e as duas são de baixa intensidade:

**Veladura.** Uma lavagem de luz vinda de um canto, quase imperceptível. Cada
estilo já traz a sua calibrada em `estilos.css`; é só acrescentar a camada:

```html
<div class="veladura"></div>
```

Se você percebe o degradê antes de ler o texto, ele está forte demais. Ele existe
para o fundo deixar de ser chapa, não para ser notado.

**Alternância de superfície.** No `suico-tenso`, duas classes trocam o fundo sem
tocar na tipografia nem no contraste:

```html
<div class="slide f-45 e-suico-tenso superficie-alt">      <!-- cinza claro -->
<div class="slide f-45 e-suico-tenso superficie-escura">   <!-- invertido -->
```

Um ritmo que funciona em oito slides: claro, claro, alternativo, claro, escuro,
claro, alternativo, escuro. O invertido no meio é a quebra de padrão que a régua
de ritmo pede; o invertido no fim sinaliza fechamento sem escrever "fim".

**A alternância é do fundo, não da identidade.** A cor de destaque, a tipografia
e a assinatura seguem iguais em todos. O que muda é só a superfície embaixo.

---

## O estilo não é neutro

Cada um carrega uma promessa implícita, e usar o errado desmente o texto antes
de ele ser lido:

- **Argila e aurora prometem leveza.** Sobre conteúdo de crítica de mercado,
  soam desonestos.
- **Neobrutal e brutal-quente prometem barulho.** Em série longa, cansam no
  terceiro post.
- **Terminal e máquina prometem nicho.** Fora de dev e automação, parecem
  fantasia.
- **Película e papel prometem passado.** Em conteúdo sobre IA, criam atrito.
- **Vidro e aurora prometem produto caro.** Em conteúdo gratuito e simples,
  parecem grandes demais para o que entregam.

---

## Duas travas do catálogo

**Um estilo por carrossel.** A variedade acontece entre posts, nunca dentro do
mesmo. Misturar dois estilos em dez slides não é variedade, é falta de decisão.

**Ouse em um lugar só.** Se o estilo já é forte (aurora, neobrutal, película),
a composição fica sóbria e a decoração some. Se o estilo é calmo (suíço,
editorial), a composição pode arriscar. Os dois no volume máximo viram ruído.

---

## Recursos por estilo

O que cada um espera do HTML. Usar o recurso errado descaracteriza o estilo mais
rápido que trocar a cor:

| Estilo | Recursos que ele pede | O que nunca usar |
|---|---|---|
| `editorial-severo` | `.textura-fina`, aspas fantasma, `.marca-dagua` | sombra dura, vidro, manuscrito |
| `bloco-cromatico` | faixa de cor, numeral fantasma, `.d-marcado` | grão pesado, vidro |
| `suico-tenso` | `.grade`, fios finos, `.colchete`, `.seta` | textura, sombra, raio grande |
| `brutal-quente` | `.dura`, caixa alta, `.t-relevo` | gradiente, sombra difusa, manuscrito |
| `terminal` | `.varredura`, prompt `# Estilos — o catálogo e como escolher

Os tokens estão em `estilos.css`. Aqui está o julgamento: o que cada estilo
comunica, quando ele serve e quando ele estraga o conteúdo.

**O estilo é escolhido por post.** A identidade vem da marca (cor de destaque e
assinatura); o estilo é a roupa daquele conteúdo. Uma retrospectiva pede
película, um anúncio pede neobrutal, uma análise pede editorial. Trocar o estilo
não quebra reconhecimento; trocar a matiz do destaque quebra.

---

## Os vinte e um

| Estilo | Registro | Serve para | Estraga |
|---|---|---|---|
| `e-editorial-severo` | escuro, serifa, respiro largo | análise, opinião, deep-dive, autoridade | anúncio, promoção, urgência |
| `e-bloco-cromatico` | faixas de cor sólida, sans gorda | conteúdo numerado, dado, lista com peso | frase única, manifesto |
| `e-suico-tenso` | branco, grade, tipografia neutra | método, framework, princípio, comparação | conteúdo emocional, história |
| `e-brutal-quente` | cor saturada, caixa alta, sombra dura | provocação, take opinativo, frase de impacto | série longa, conteúdo delicado |
| `e-terminal` | mono, quase preto, fósforo verde | dev, automação, IA, bastidor técnico | qualquer coisa fora do nicho |
| `e-papel-impresso` | creme com grão, serifa de jornal | notícia, retrospectiva, análise de mercado | lançamento, tecnologia |
| `e-vidro-noturno` | escuro com malha de cor e painéis de vidro | lançamento, produto, tecnologia, bastidor | texto longo, conteúdo denso |
| `e-aurora` | malha de cor fluida ocupando tudo | tendência, futuro, tema abstrato, virada de ano | dado duro, passo a passo |
| `e-neobrutal` | borda preta, sombra deslocada, cor chapada | anúncio, provocação, lista curta e barulhenta | conteúdo sério, luto, saúde |
| `e-bento` | blocos arredondados de tamanhos variados | lista, comparação, passo a passo, resumo | manifesto, frase única |
| `e-cartaz` | quase preto, tipografia enorme, um acento | frase de impacto, abertura de série | conteúdo com muita informação |
| `e-maquina` | mono, cantoneiras, varredura, âmbar | dado, comparação numérica, bastidor técnico | conteúdo emocional |
| `e-pelicula` | creme envelhecido, grão forte, luz velada | retrospectiva, memória, história de origem | dado, tecnologia, urgência |
| `e-argila` | pastel, cantos macios, sombra difusa | bem-estar, consumidor, onboarding, leveza | conteúdo sério, crítica, mercado |
| `e-tweet` | post social: avatar, nome, @, selo e texto corrido | opinião curta, take, bastidor, citação de si mesmo | dado denso, passo a passo longo |
| `e-cartaz-foto` | frase curta e pesada sobre foto escurecida | citação, manifesto, abertura de série, posicionamento | dado, lista, qualquer texto longo |
| `e-tarja` | texto em faixas sólidas empilhadas sobre foto | foto difícil, print de bastidor, chamada sobre imagem | conteúdo sem foto |
| `e-cartela-clara` | claro, quadriculado, cartões brancos com marcador | lista, checklist, sintoma e solução, passo a passo | manifesto, frase única |
| `e-suplemento` | serifa itálica, coral, ornamento geométrico | citação, ensaio, conteúdo de marca, pauta editorial | urgência, anúncio, promoção |
| `e-anotado` | pílulas, palavra circulada, grifo torto | didático, resumo, glossário, conteúdo próximo | luto, crítica dura, conteúdo formal |
| `e-peso-misto` | preto, metade da frase leve e metade pesada | frase com oposição embutida, tese contra senso comum | texto sem contraste de ideia |

---

## Como escolher em dez segundos

Três perguntas, nesta ordem:

**1. O conteúdo é quente ou frio?**
Quente (provocação, anúncio, urgência): `neobrutal`, `brutal-quente`, `cartaz`.
Frio (análise, método, dado): `suico-tenso`, `editorial-severo`, `maquina`, `bento`.

**2. Ele olha para trás ou para frente?**
Para trás (retrospectiva, memória, história): `pelicula`, `papel-impresso`.
Para frente (lançamento, tendência, futuro): `vidro-noturno`, `aurora`.

**3. Quanto texto tem?**
Muito texto pede fundo calmo: `suico-tenso`, `editorial-severo`, `bento`.
Pouco texto libera fundo forte: `aurora`, `vidro-noturno`, `cartaz`.

Se as três respostas apontarem para estilos diferentes, mande a **terceira**
ganhar. Fundo forte com texto longo é o erro mais caro dos três, porque nem o
texto se lê nem o fundo se aprecia.

---

## O estilo não é neutro

Cada um carrega uma promessa implícita, e usar o errado desmente o texto antes
de ele ser lido:

- **Argila e aurora prometem leveza.** Sobre conteúdo de crítica de mercado,
  soam desonestos.
- **Neobrutal e brutal-quente prometem barulho.** Em série longa, cansam no
  terceiro post.
- **Terminal e máquina prometem nicho.** Fora de dev e automação, parecem
  fantasia.
- **Película e papel prometem passado.** Em conteúdo sobre IA, criam atrito.
- **Vidro e aurora prometem produto caro.** Em conteúdo gratuito e simples,
  parecem grandes demais para o que entregam.

---

## Duas travas do catálogo

**Um estilo por carrossel.** A variedade acontece entre posts, nunca dentro do
mesmo. Misturar dois estilos em dez slides não é variedade, é falta de decisão.

**Ouse em um lugar só.** Se o estilo já é forte (aurora, neobrutal, película),
a composição fica sóbria e a decoração some. Se o estilo é calmo (suíço,
editorial), a composição pode arriscar. Os dois no volume máximo viram ruído.

---

## Recursos por estilo

O que cada um espera do HTML. Usar o recurso errado descaracteriza o estilo mais
rápido que trocar a cor:

 | serifa, raio, gradiente, textura |
| `papel-impresso` | `.textura-papel`, `.reticula`, fios | vidro, neon, sombra difusa |
| `vidro-noturno` | `.malha` **e** `.vidro`, `.moldura`, `.textura-fina` | preto puro, sombra dura |
| `aurora` | `.malha` com desfoque alto, `.estrela` | painel opaco, borda grossa |
| `neobrutal` | `.dura`, blocos chapados, `.pilula`, `.cartao` | gradiente, desfoque, raio pequeno |
| `bento` | `.blocos`, `.seta` | textura, varredura |
| `cartaz` | `.grade`, `.t-relevo`, `.t-contorno`, `.chamada` | raio, vidro, pastel |
| `maquina` | `.mira`, `.varredura`, `.grade`, `.colchete` | serifa, pastel, raio, manuscrito |
| `pelicula` | `.textura-papel`, `.vazamento.sobre-claro`, `.t-mao` | neon, vidro, mono |
| `argila` | `.macio`, `.pilula`, `.t-mao` | borda dura, raio zero, sombra deslocada |

## Repertório: quando cada recurso ajuda

Os elementos de `base.css` seção 8 existem para tirar o slide do
competente-mas-esquecível. Nenhum é obrigatório.

| Recurso | Serve quando | Erra quando |
|---|---|---|
| `.d-marcado` | a palavra precisa parecer carimbada à mão | usado em mais de uma palavra por slide |
| `.d-marcador` | tom informal, gesto de caneta | estilo sóbrio ou institucional |
| `.t-relevo` | manchete em caixa alta pedindo peso | display já pesado, ou fundo com foto |
| `.t-contorno` | uma palavra vazada contra outra sólida | abaixo de 70px: o traço come a letra |
| `.t-mao` | marcar a voz humana em **uma** palavra | frase inteira, ou conteúdo técnico |
| `.marca-dagua` | letra ou número que resume o slide | quando compete com a manchete |
| `.seta` | sinalizar continuidade sem escrever "arrasta" | em todos os slides: vira ruído |
| `.colchete` | metadado, fonte, categoria | texto que precisa ser lido de verdade |
| `.cabecalho` | conta pessoal onde o nome é a marca | quando já existe rodapé com @ |
| `.pilula` | sinal visual de chamada | com verbo de clique: é imagem, não botão |
| `.estrela` | respiro gráfico em composição muito limpa | composição já cheia |
| `.especime` | post sobre tipografia ou identidade | qualquer outro assunto |
| `.cartao` | o conteúdo é um bloco só, tipo anúncio | texto longo, que o cartão aperta |

**A textura é por estilo, não por gosto.** Papel e película pedem
superfície física e têm `--textura-alpha` alto; editorial, vidro e
aurora levam um ruído quase imperceptível; suíço, bento, neobrutal e
terminal pedem superfície limpa, e textura ali só suja.

**Um recurso de texto mais um elemento gráfico por slide é o teto.**
Três viram enfeite e o olho não sabe onde pousar.

**O vidro sem a malha não existe.** Desfoque precisa de algo atrás para
desfocar; sobre cor chapada o painel vira um retângulo translúcido sem
propósito. Se o slide não tem malha, foto ou fundo com detalhe, use outro
recurso.

---

## Adicionar um estilo

1. Bloco em `estilos.css` com paleta, par tipográfico, escala e margem
2. Linha nas três tabelas deste arquivo
3. Um slide de amostra em `amostras/`, e rodar o auditor

Se o bloco novo não muda escala, margem ou tipografia, não é estilo novo: é a
mesma coisa pintada de outro jeito, e o catálogo fica maior sem ficar melhor.
