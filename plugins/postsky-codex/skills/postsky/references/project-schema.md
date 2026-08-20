# Formato do projeto Post Sky Studio

Usar `postsky.project.json` como fonte canônica. O Studio salva este arquivo e deriva os HTMLs em `slides/`.

## Estrutura mínima

```json
{
  "version": 1,
  "title": "Título do carrossel",
  "slug": "titulo-do-carrossel",
  "canvas": { "width": 1080, "height": 1350 },
  "theme": {
    "background": "#0B0B0D",
    "surface": "#17171B",
    "text": "#F7F7F5",
    "muted": "#A3A3A8",
    "accent": "#E31B23",
    "highlight": "#FF4D55",
    "fontFamily": "Inter, Arial, sans-serif"
  },
  "slides": []
}
```

Cada slide contém `id`, `name`, `background` e `elements`. O fundo aceita `color` como token ou hexadecimal e `image` como caminho relativo ao diretório do carrossel.

## Elementos

Todos usam coordenadas absolutas no canvas de 1080 × 1350.

- Texto: `type: "text"`, `content`, `x`, `y`, `width`, `height`, `fontSize`, `fontWeight`, `lineHeight`, `align`, `color`.
- Forma: `type: "shape"`, `x`, `y`, `width`, `height`, `fill`, `radius`, `rotation`.
- Imagem: `type: "image"`, `src`, `x`, `y`, `width`, `height`, `fit`, `radius`, `opacity`.

Cores podem ser tokens `background`, `surface`, `text`, `muted`, `accent`, `highlight` ou hexadecimais. Preferir tokens para que o seletor global de cores funcione.

Exemplo de texto:

```json
{
  "id": "s1-title",
  "type": "text",
  "role": "headline",
  "content": "A ideia que muda o jogo",
  "x": 84,
  "y": 260,
  "width": 912,
  "height": 360,
  "fontSize": 86,
  "fontWeight": 800,
  "lineHeight": 0.98,
  "align": "left",
  "color": "text"
}
```

Regras: IDs únicos; texto dentro da margem segura de 78 px; corpo com pelo menos 30 px; manchete com pelo menos 52 px; caminhos de imagem relativos e internos ao carrossel.
