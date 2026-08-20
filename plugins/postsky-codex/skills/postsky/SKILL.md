---
name: postsky
description: Cria conteúdo para Instagram do início ao fim, incluindo pesquisa, copy, identidade visual, carrosséis HTML/PNG auditados, Reels e calendário editorial. Use quando o usuário pedir carrossel, post, roteiro de Reels, plano de conteúdo, revisão de slides, transformar texto/vídeo em carrossel, editar um carrossel existente ou abrir/exportar pelo Post Sky Studio.
---

# Post Sky

Produzir conteúdo de Instagram com arquivos como contrato entre etapas. Manter o fluxo econômico em tokens: carregar apenas a referência da capacidade em uso e usar scripts para operações determinísticas.

## Preparar o projeto

Antes da primeira geração, verificar:

```bash
test -f .postsky-motor/studio.mjs && test -f marca/marca.css && echo PRONTO || echo FALTA
```

Se faltar, executar:

```bash
node <diretorio-desta-skill>/scripts/instalar.mjs
```

O instalador cria `.postsky-motor/`, `marca/`, `conteudo/` e `pesquisa/` no diretório de trabalho. Preservar qualquer marca existente.

Em projeto novo, perguntar em uma única mensagem: cor da marca, @ do perfil, logo e dois ou três textos reais do usuário. Se ele não tiver exemplos, seguir e marcar a voz como pendente de calibração. Ler [marca.md](references/marca.md) somente nessa etapa.

## Rotear o pedido

- Pesquisa: ler [pesquisa.md](references/pesquisa.md) e, quando necessário, [viralidade.md](references/viralidade.md).
- Copy/carrossel: ler [copy.md](references/copy.md), [humanizer-ptbr.md](references/humanizer-ptbr.md) e [copy-frameworks.md](references/copy-frameworks.md).
- Design e PNG: seguir a seção abaixo e ler [design-studio.md](references/design-studio.md), [estilos.md](references/estilos.md) e [composicoes.md](references/composicoes.md).
- Reels: ler [reels-capacidade.md](references/reels-capacidade.md) e [reels.md](references/reels.md).
- Plano editorial: ler [plano.md](references/plano.md).
- Revisão: ler [revisao.md](references/revisao.md).

Não carregar todas as referências de uma vez.

## Fluxo de carrossel

Conduzir três aprovações: direção e capas, copy completa, capa renderizada. Não alterar copy aprovada durante o design. Antes de montar os slides, apresentar três estilos compatíveis de `references/estilos.md` e permitir que o usuário peça outro.

Depois da aprovação:

1. Criar `conteudo/carrosseis/<slug>/copy.md`.
2. Criar `conteudo/carrosseis/<slug>/postsky.project.json` conforme [project-schema.md](references/project-schema.md). Este JSON é a fonte canônica do Studio.
3. Renderizar HTMLs editáveis:

```bash
node .postsky-motor/studio.mjs render conteudo/carrosseis/<slug>
```

4. Auditar e exportar PNGs:

```bash
node .postsky-motor/auditor.mjs conteudo/carrosseis/<slug>/slides
```

5. Inspecionar visualmente todos os PNGs. Corrigir e repetir até a auditoria e a inspeção passarem.
6. Entregar os PNGs e perguntar exatamente uma vez: **"Quer abrir no Post Sky Studio para editar textos, cores e posições?"** Não iniciar o Studio antes da resposta positiva.

## Abrir o Studio

Quando o usuário aceitar, executar:

```bash
node .postsky-motor/studio.mjs open conteudo/carrosseis/<slug>
```

Mostrar o endereço local retornado como link Markdown: `Abrir Post Sky Studio`. Explicar em uma linha que o servidor local precisa continuar ativo enquanto edita.

O Studio salva `postsky.project.json` automaticamente e regenera `slides/slide-XX.html` a cada alteração. Ele permite editar texto e paleta, arrastar elementos, baixar um PNG ou exportar todos em ZIP.

Se o usuário pedir para abrir o Studio diretamente e já existir `postsky.project.json`, pular o fluxo de criação e abrir.

## Regras

- Nunca inventar dados, clientes, depoimentos ou fontes.
- Nunca entregar PNG reprovado pelo auditor.
- Nunca sobrescrever uma versão anterior sem pedido explícito; criar novo slug ou cópia versionada.
- Nunca expor chaves. A geração por API é opcional e usa `scripts/imagem.mjs`.
- Nunca usar o Studio como etapa obrigatória: ele só abre após consentimento.
- Usar português central com "você" e "seu".
- Manter o crédito de Danilo Maia conforme [creditos.md](references/creditos.md).
