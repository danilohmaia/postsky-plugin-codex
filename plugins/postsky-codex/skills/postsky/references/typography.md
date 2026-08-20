# Tipografia

A tipografia é 80% da percepção de qualidade de um carrossel. Fonte errada faz design bom parecer amador; fonte certa faz layout simples parecer caro.

## Regra zero: fonte vem de arquivo, nunca do sistema

O motor carrega `.ttf` de pacotes npm. Isso garante três coisas: funciona offline, renderiza igual em qualquer máquina, e tem acentuação latina completa. Fonte de sistema muda entre computadores e quebra o layout sem avisar.

Para adicionar uma fonte nova: instale o pacote `@expo-google-fonts/<nome>`, registre em `scripts/fonts.mjs` e documente aqui.

## Pares instalados

| Display | Texto | Personalidade |
|---|---|---|
| Fraunces 900 | Space Grotesk | Editorial com peso. Autoridade sem formalidade |
| Instrument Serif 400 | Inter | Elegante, quieto, caro |
| Archivo 900 | Inter | Direto, denso, moderno |
| Archivo 900 caixa alta | Space Grotesk | Barulhento, jovem |
| JetBrains Mono 700 | JetBrains Mono | Técnico, dev, automação |

## Fontes proibidas

Inter, Roboto, Open Sans, Lato, Montserrat e Poppins **como display**. Não são feias: são invisíveis. O feed inteiro usa. Como fonte de corpo, Inter é excelente e está no catálogo.

## Ajuste fino

**Tracking negativo em display.** Fontes grandes parecem soltas com espaçamento padrão. Use entre `-0.02` e `-0.035`. Quanto maior o corpo, mais negativo.

**Entrelinha apertada em manchete.** De `0.98` a `1.06`. Acima de 1.1 a manchete se desmancha em linhas soltas.

**Entrelinha generosa em corpo.** De `1.42` a `1.48`. Texto pequeno com entrelinha apertada não se lê no celular.

**Medida de linha.** Entre 18 e 34 caracteres por linha na manchete. Linha longa demais mata o impacto; curta demais vira poesia acidental.

**Caixa alta com moderação.** Só em display curto, sempre com tracking positivo pequeno. Caixa alta em parágrafo é ilegível.

## Hierarquia

Três níveis, nunca mais. Se você precisa de um quarto tamanho, o slide tem conteúdo demais.

```
eyebrow   24px    rótulo, contexto
manchete  72-116  a ideia
corpo     34-38   o apoio
```

A distância entre manchete e corpo precisa ser óbvia. Manchete em 60 com corpo em 40 não é hierarquia, é indecisão. Fator mínimo: 2x.

## Português exige atenção extra

- Palavras longas ("desenvolvimento", "responsabilidade") quebram mal em coluna estreita. Prefira sinônimo curto na manchete.
- Acentos ocupam altura. Entrelinha apertada demais faz o til da linha de baixo encostar no descendente da de cima.
- Teste sempre com uma frase que tenha ç, ã, õ, ê e á antes de fechar uma escolha de fonte.
