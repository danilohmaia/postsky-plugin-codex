# Design compatível com o Studio

Criar o layout no JSON, não escrever HTML manualmente. O renderizador gera HTMLs determinísticos e o editor atualiza o mesmo modelo sem consumir tokens.

## Sequência

1. Ler a copy aprovada e a identidade em `marca/marca.css` e `marca/marca.md`.
2. Escolher com o usuário um estilo de `estilos.md`.
3. Planejar uma composição diferente por slide, mantendo um único estilo por carrossel.
4. Escrever `postsky.project.json` com tokens da paleta e coordenadas absolutas.
5. Renderizar e auditar.
6. Inspecionar os PNGs; não confiar apenas no laudo automático.

## Compatibilidade do editor

- Representar todo texto como elemento `type: "text"` independente.
- Usar tokens de cor sempre que o elemento pertencer à identidade.
- Usar `shape` para blocos, linhas e destaques simples.
- Usar `image` para fotografias e ilustrações. Guardar os arquivos em `imagens/`.
- Não rasterizar texto antes da aprovação final.
- Não embutir HTML arbitrário, pseudo-elementos essenciais ou scripts nos slides.

## Qualidade

Manter hierarquia forte, contraste AA, margem segura, no máximo duas famílias tipográficas e uma composição legível em tela de celular. Drag and drop existe para refinamento humano, não para compensar um layout inicial ruim.
