# Imagem no slide — como fazer texto e foto conviverem

O slide imersivo é o que mais impressiona e o que mais dá errado. Texto branco jogado em cima de uma foto qualquer é o erro visual número um em conteúdo gerado por IA.

Este arquivo é o protocolo para acertar.

---

## 1. O princípio: a imagem é projetada para receber o texto

O erro é gerar uma imagem bonita e depois procurar onde encaixar a frase. A ordem certa é a inversa:

```
1. decide onde o texto vai ficar        (base, quase sempre)
2. gera a imagem PEDINDO espaço vazio ali
3. aplica o scrim naquela região
4. só então posiciona o texto
```

Uma imagem gerada sem essa instrução vem com o assunto centralizado e detalhe em toda parte. Aí não existe scrim que salve: ou você apaga a foto, ou o texto fica ilegível.

---

## 1b. A receita visual do carrossel

**O defeito mais comum em carrossel com imagem gerada não é imagem feia. É três
imagens boas que não parecem do mesmo post.** Cada uma com sua luz, sua paleta e
seu tratamento, e o carrossel vira colagem.

A causa é sempre a mesma: cada prompt foi escrito do zero. O modelo não guarda
memória entre chamadas, então o que não estiver escrito no prompt não se repete.

**A correção é uma receita fechada antes do primeiro prompt, e repetida
literalmente em todos.** Seis campos, decididos uma vez por carrossel:

```
Assunto      o mundo concreto do tema (mesa de trabalho, oficina, rua)
Paleta       duas ou três cores, alinhadas ao estilo do slide
Luz          direção, dureza e temperatura ("lateral dura, quente, fim de tarde")
Lente        distância e profundidade ("média, profundidade rasa")
Tratamento   grão, saturação, contraste ("grão fino, dessaturado")
Enquadramento como o assunto ocupa o quadro ("assunto no terço superior")
```

Escreva a receita, mostre para a pessoa junto com o plano de cartões, e depois
**cole o bloco inteiro no começo de cada prompt**, sem reescrever com outras
palavras. Sinônimo é outra imagem: "warm side light" e "golden hour glow" produzem
luzes diferentes.

### Quando o mesmo elemento aparece em mais de um slide

Repita a descrição **literal**, palavra por palavra, e mude só o que precisa
mudar:

```
the same worn oak desk with a brass lamp and a stack of unlabeled cream cards,
shot from above, warm late afternoon side light
```

Esse bloco entra igual no slide 3 e no slide 6; muda apenas a ação ou o ângulo.
Descrever "a mesma mesa de antes" não funciona: não existe antes para o modelo.

### Gere em lote

Quando a via permite (MCP com geração em lote, ou várias chamadas seguidas da
API), dispare as imagens do carrossel **na mesma leva**, com a receita idêntica.
Além de mais rápido, evita a deriva que acontece quando você gera uma agora e
outra depois de meia hora de conversa, com o contexto já diferente.

---

## 1c. Proporção e composição saem do arranjo

**Recorte depois é remendo.** Gerar quadrado e cortar em faixa joga fora metade
da imagem e quase sempre decepa o assunto. A proporção certa é decidida antes,
junto com o arranjo do cartão:

| Arranjo no cartão | Proporção a pedir | O que o prompt precisa exigir |
|---|---|---|
| **Imagem de fundo** | 4:5 (ou 3:4) | espaço negativo amplo no terço inferior, escuro e liso, onde o texto vai cair |
| **Retângulo abaixo do texto** | 3:2 ou 16:9 | assunto centralizado e inteiro no quadro, sem margem morta nas laterais |
| **Objeto alinhado ao texto** | 1:1 | objeto isolado, centralizado, fundo uniforme e amplo em volta |

Se o provedor não tem a proporção exata, peça a mais próxima e planeje o corte
**no prompt**, não depois: diga onde o assunto deve ficar para sobreviver ao
recorte.

---

## 2. Prompt de imagem: o que sempre entra

Toda geração de fundo, seja por MCP ou por API, precisa carregar estes elementos:

**Composição (o mais importante)**
```
composição com espaço negativo amplo no terço inferior,
assunto deslocado para o terço superior,
área inferior escura e sem detalhe
```

**Qualidade**
```
fotografia editorial, luz natural direcional, profundidade rasa,
grão sutil de filme, cores dessaturadas
```

**Negativos obrigatórios**
```
sem texto, sem letras, sem marca d'água, sem logotipo,
sem colagem, sem moldura, sem pessoa olhando para a câmera e sorrindo,
sem gráfico, sem ícone, sem ilustração 3D genérica
```

**Formato**
```
proporção 4:5, vertical
```

### Modelo pronto

```
Fotografia editorial vertical 4:5 de [ASSUNTO CONCRETO].
Composição com espaço negativo amplo no terço inferior; o assunto ocupa
o terço superior. Área inferior escura, lisa, sem detalhe, própria para
receber texto. Luz natural direcional, profundidade de campo rasa, paleta
dessaturada em [COR DOMINANTE], grão sutil.
Sem texto, sem letras, sem marca d'água, sem logotipo, sem ícone,
sem pessoa sorrindo para a câmera.
```

Trocar `[ASSUNTO CONCRETO]` por algo do mundo real do tema. "Produtividade" não é assunto. "Uma mesa de madeira com um caderno aberto e uma xícara vazia, luz de fim de tarde pela janela" é.

---

## 2a. Densidade do prompt

**Entre 80 e 180 palavras.** Abaixo de 60 o modelo preenche as lacunas com a
média da internet, que é o visual genérico. Acima de 220 as instruções competem
entre si e ele obedece só as primeiras.

Sete blocos, nesta ordem:

```
1. receita       o bloco fixo do carrossel, colado literal
2. assunto       o que é, material, estado. Concreto
3. composição    enquadramento, ângulo, onde o assunto fica no quadro
4. cenário       onde está, o que tem em volta, profundidade
5. luz           direção, dureza, temperatura. Específica
6. tratamento    grão, saturação, contraste
7. negativos     inline, no fim do próprio prompt
```

**Prompt em inglês, sempre.** Os modelos foram treinados majoritariamente em
inglês e entregam mais detalhe nele. A exceção é quando a imagem precisa mostrar
uma palavra em português, e aí só o trecho citado vai em português, entre aspas.

**Negativos inline, no corpo do prompt.** Vários provedores ignoram o campo
`negative_prompt` ou nem têm o campo. Escrever no prompt funciona em todos.

---

## 2b. O modelo inventa texto. Sempre confira

Gerador de imagem escreve letras falsas em qualquer superfície que costuma ter
escrita: papel, placa, tela, etiqueta, lombada de livro, camiseta, régua. Sai
uma garatuja que parece texto e não é. **O negativo reduz, não elimina**: já
aconteceu de o modelo gravar letras numa mesa de madeira mesmo com "no text, no
letters, no engraving" no prompt.

**Olhe a imagem inteira antes de usar.** É o defeito que mais denuncia arte
gerada, e o único que passa despercebido no relatório do auditor, que mede texto
do HTML e não lê a foto.

Quando aparecer, nesta ordem:

1. **Reenquadre.** Mudar `object-position` ou a altura da faixa tira a área do
   quadro e custa zero. Resolve na maioria das vezes
2. **Retoque.** Se a letra está numa superfície de cor lisa, um retângulo da
   mesma cor por cima some com ela, e o grão do slide cobre a emenda
3. **Regere**, mudando o cenário para um que não peça superfície escrita
4. **Troque de arranjo.** Muitas vezes o slide fica melhor sem aquela foto

**Prevenção que funciona melhor que o negativo:** peça cenas sem superfície
convidativa. Concreto, tecido, folhagem, água, metal escovado e sombra não pedem
letra. Papel, tela e placa pedem.

---

## 2c. Modos de composição

Texto sobre foto é **um** modo, não o único. Escolher o modo certo resolve metade dos problemas de contraste antes de existirem.

| Modo | `background` / `main` | Quando |
|---|---|---|
| **Imersivo** | `type: image`, `scrim: bottom` | Foto forte, frase curta. Precisa de scrim |
| **Faixa** | `type: image`, `fit: band-bottom` | Texto em cima, foto embaixo. **Sem scrim, sem risco de contraste** |
| **Mídia no fluxo** | `main.media` | Produto, print, gráfico. A imagem empurra o texto |
| **Véu de cor** | `tint: 0.3` | Unifica fotos de origens diferentes na cor da marca |

**A faixa é a opção mais segura e a mais subestimada.** Não tem texto sobre imagem, então não tem problema de contraste. E o motor reserva a área: mesmo com `align: "end"`, o conteúdo não invade a faixa.

```json
"background": { "type": "image", "src": "...", "fit": "band-bottom", "bandSize": 0.44 }
```

**Mídia no fluxo** é o modo para print de tela, produto e gráfico. Diferente do fundo, ela entra na coluna do conteúdo, empurra o texto e é medida junto pelo ajuste automático:

```json
"main": {
  "headline": "...",
  "media": { "src": "imagens/produto.png", "height": 460, "radius": 28,
             "shape": "wide", "position": "after", "border": false }
}
```

`shape` aceita `wide` (largura total), `square` e `circle`. `position` aceita `before` e `after`.

## 2d. Fundos sem foto

Fundo chapado e gradiente linear simples são o que mais entrega arte gerada: falta profundidade. Três tipos resolvem sem imagem nenhuma.

| Tipo | Efeito |
|---|---|
| `gradient` | Linear entre `bg` e `bgAlt`. Sóbrio, padrão seguro |
| `mesh` | Manchas radiais coloridas sobre o gradiente. Profundidade sem foto |
| `flat` | Cor sólida. Só para estilos que pedem isso (Suíço, Bauhaus, Pop Art) |

E o brilho, que cria foco sem desenhar caixa:

```json
"background": { "type": "mesh", "glow": true }
"background": { "type": "mesh",
                "blobs": [ { "cor": "#7C5CFF", "x": "15%", "y": "12%", "r": "58%" } ],
                "glow": { "cor": "#FFB627", "x": "50%", "y": "60%", "opacity": 0.22 } }
```

**Calibragem:** malha com opacidade alta compete com o texto. Se você precisa aumentar o `inkDim` para ler, a malha está forte demais. E não use malha junto com foto: escolha um.

## 3. Scrim: o que garante o contraste

Scrim é a camada escura entre a foto e o texto. Sem ele, o contraste depende da sorte.

| Variante | Quando usar | Efeito |
|---|---|---|
| `bottom` | Padrão. Texto ancorado na base | Gradiente de baixo para cima, 94% na base até transparente a 100% |
| `top` | Texto no topo, foto forte embaixo | Espelho do anterior |
| `full` | Foto muito detalhada, texto no meio | Véu uniforme de 72% |
| `vignette` | Assunto centralizado que precisa continuar visível | Escurece bordas, preserva o miolo |
| `none` | **Só** com fundo liso ou gradiente | Sem camada |

**Regra dura:** `background.type: "image"` sem `scrim` é erro de render. O motor recusa.

### Calibragem

- Sobre foto, `inkDim` nunca desce abaixo de `rgba(255,255,255,0.72)`. O cinza que funciona sobre fundo liso some sobre foto.
- Se a foto tem área clara onde o texto cai, suba para `full` em vez de aumentar a opacidade do `bottom` — gradiente muito forte na base come a foto inteira e você perde o motivo de ter usado imagem.
- Cor de destaque sobre foto precisa ser mais saturada do que sobre fundo liso.

---

## 4. Imagem do usuário

Quando a pessoa traz a própria foto (produto, bastidor, retrato), o protocolo muda:

1. **Olhe a imagem antes de usar.** Onde está o assunto? Onde tem área limpa?
2. **Escolha o scrim pela foto**, não pelo estilo. Assunto embaixo pede `top`. Assunto no meio pede `vignette`.
3. **Nunca deforme.** O motor usa `objectFit: cover`, que corta em vez de esticar. Se o corte estraga o enquadramento, peça uma imagem mais alta ou mude o slide para fundo liso.
4. **Foto ruim é pior que sem foto.** Se a imagem é escura, tremida ou de banco genérico, o slide tipográfico entrega mais.

---

## 5. Quando NÃO usar imagem

Isso importa tanto quanto o resto. Use fundo liso ou gradiente quando:

- O slide tem mais de 40 palavras. Texto denso sobre foto não se lê.
- O conteúdo é um dado, um número ou uma definição. Foto vira decoração.
- É o slide de CTA. A ação precisa estar limpa.
- A foto não tem relação concreta com a frase. Foto ilustrativa genérica é ruído caro.

**Proporção saudável:** de 7 slides, 2 ou 3 com imagem. Todos com foto vira álbum, não carrossel.

---

## 6. Fluxo por capacidade disponível

| Capacidade | Caminho |
|---|---|
| Nenhuma | Fundo liso ou gradiente do tema. É o padrão e funciona muito bem |
| Imagem do usuário | Usa a foto, escolhe o scrim pela composição real |
| MCP de imagem conectado | Gera com o modelo de prompt acima, mostra para aprovar, depois compõe |
| Chave de API própria | Igual ao anterior |

Em qualquer nível, **a imagem gerada é sempre aprovada antes de virar slide**. Gerar dez slides com um fundo que o usuário não gostou é queimar tempo e crédito.

---

## 7. Checagem final

Antes de entregar um slide com imagem, confirme:

- [ ] O texto está legível se você apertar os olhos e desfocar
- [ ] O assunto da foto continua reconhecível depois do scrim
- [ ] Nenhuma parte importante da foto ficou sob o texto
- [ ] A foto tem relação concreta com a frase, não é decoração
- [ ] Não há texto ou logo dentro da própria imagem gerada
- [ ] O corte 4:5 não decapitou o assunto
