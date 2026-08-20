# Post Sky para Codex

Plugin para criar carrosséis de Instagram completos no Codex: pesquisa, copy, identidade visual, slides HTML/PNG auditados e edição opcional no **Post Sky Studio**.

O Studio roda localmente no navegador e permite:

- editar textos e cores;
- reposicionar textos com arrastar e soltar;
- navegar pelas miniaturas dos slides;
- salvar as alterações automaticamente no projeto;
- baixar um slide em PNG;
- exportar todos os slides editados em um arquivo ZIP.

## Instalação no Codex

No terminal, adicione este repositório como marketplace e instale o plugin:

```bash
codex plugin marketplace add danilohmaia/postsky-plugin-codex --ref main
codex plugin add postsky-codex@postsky
```

Depois, abra uma nova tarefa no Codex e peça, por exemplo:

```text
Use $postsky para criar um carrossel sobre como transformar conhecimento em conteúdo.
```

O Codex gera e verifica as imagens antes de perguntar se você quer abrir o Post Sky Studio. O editor só é iniciado depois da sua confirmação.

## Requisitos

- Codex com suporte a plugins;
- Node.js 18 ou superior;
- navegador moderno.

## Estrutura do repositório

```text
.agents/plugins/marketplace.json
plugins/postsky-codex/
  .codex-plugin/plugin.json
  assets/
  skills/postsky/
```

O manifesto do marketplace aponta para `./plugins/postsky-codex`, seguindo o formato de plugins de repositório do Codex.

## Atualização

Para buscar uma nova versão publicada neste repositório:

```bash
codex plugin marketplace upgrade postsky
codex plugin add postsky-codex@postsky
```

Inicie uma nova tarefa depois da atualização para carregar a versão nova da skill.
