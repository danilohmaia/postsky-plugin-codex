---
name: marca
description: Monta a identidade visual da conta: paleta, tipografia, estilo e voz. Escreve marca/marca.css e marca/marca.md. Use quando o usuário pedir para configurar a marca, trocar as cores, mudar o estilo visual dos posts ou ajustar o tom de voz.
---

Carregue a skill `core` antes.

# Marca

Escreve `marca/marca.css` e `marca/marca.md`. Roda uma vez e depois só quando ela
pedir para mudar. Leia `referencia/typography.md`.

## De onde partir

Ofereça nesta ordem, e pare na primeira que ela tiver:

1. **Print do site ou do perfil.** Você lê a imagem e extrai paleta e clima
2. **Logo**
3. **Imagens de inspiração** em `marca/inspiracoes/`
4. **Do zero**, com as quatro perguntas do núcleo

Se ela não tem nada, insista **uma vez** na inspiração: gosto é difícil de
verbalizar e fácil de apontar.

Ao ler imagem, **diga em voz alta o que viu** (os hex, o peso da tipografia, o
que se repete) antes de virar arquivo. É a chance de ser corrigido de graça.

## Paleta

As regras de derivação estão comentadas dentro de `modelos/marca.css`. Leia antes
de inventar cor. Em resumo: a cor que ela citou primeiro é quase sempre o
**destaque**, não o fundo; o fundo sai da temperatura do destaque; `--ink-tenue`
nunca recebe texto.

Depois de escrever o arquivo, **renderize uma capa de exemplo e mostre**. Paleta
descrita em texto não se avalia; paleta renderizada se aprova ou se corrige em
dez segundos.

## Tipografia

Não pergunte "qual fonte". Pergunte o efeito:

- editorial com peso · direta sem serifa · elegante com espaço · técnica monoespaçada

Depois: caixa alta ou normal, e se já existe fonte definida pela marca.

Cada estilo de `kit/estilos.css` já traz um par testado. Trocar o par por conta
própria costuma piorar: os tamanhos e a entrelinha foram calibrados junto.

## Estilo visual não entra aqui

O estilo é escolhido **por post**, na parada de design. A marca guarda o que não
muda: a cor de destaque, o @, a voz e os vetos.

Se ela quiser um estilo padrão para quando não houver preferência, anote em
`marca.md` como preferência, não como regra. É sugestão de partida, não trava.

O que **não** varia é a matiz do destaque. É ela que faz alguém reconhecer o
post antes de ler o @. Se ela pedir para trocar a cor de destaque a cada post,
diga o que isso custa: reconhecimento é o único ativo real de identidade em
feed, e leva meses para construir.

## Voz

**Sempre peça os textos dela. Adjetivo não serve.** "Direto e informal" cada um
entende de um jeito, e o que sai é a voz média da internet, que não é de ninguém.
Duas frases reais que ela escreveu resolvem o que cinco adjetivos não resolvem.

A pergunta vai no setup, junto com cor e @ (ver `nucleo.md`, seção 0), e é a
única das quatro que dá para insistir:

```
Cola aqui dois ou três textos SEUS, do jeito que você escreveu. Legenda
antiga, e-mail para cliente, mensagem no grupo, resposta no direct. Não
precisa ser sobre o tema do post, e não precisa estar bom.
```

**Aceite material torto.** Mensagem de WhatsApp, áudio transcrito, e-mail
apressado: tudo serve, e às vezes serve melhor que o texto caprichado, porque o
caprichado já foi editado para parecer com outra coisa.

### O que extrair, e como devolver

Leia procurando padrão, não conteúdo. Seis coisas:

| O que olhar | O que revela |
|---|---|
| Tamanho médio da frase | ritmo: períodos curtos e secos, ou longos com vírgula |
| Como ela começa parágrafo | entra direto no assunto ou contextualiza antes |
| Conectivos preferidos | "só que", "aí", "por isso", "enquanto" |
| Grau de formalidade | "você" ou "vc", contração, gíria, palavrão |
| O que ela nunca faz | emoji, exclamação, pergunta retórica, superlativo |
| Vocabulário próprio | os termos que ela repete e os que evita |

**Devolva o que você entendeu, com trecho citado**, antes de gravar:

```
Peguei isto da sua escrita:

  ritmo      frases curtas, muitas terminando em ponto seco
  abertura   você entra no assunto na primeira palavra, sem preâmbulo
  conectivo  "só que" aparece três vezes em dois textos
  registro   "você", sem gíria, sem emoji
  veto       nenhuma exclamação em nenhum dos textos

  soa como   "Não é o preço. É que ninguém entendeu o que tá comprando."

Isso te representa? O que eu errei?
```

Devolver com citação é o que evita o erro caro aqui: você acha que pegou a voz,
grava, e três carrosséis depois ela percebe que o texto não parece dela. Uma
correção agora custa uma linha.

Grave em `marca.md` o campo **"soa como"** com a frase real dela, não com a sua
paráfrase. É esse campo que a copy relê antes da primeira frase.

Pergunte também o que ela **recusa**. O lado negativo costuma ser mais preciso
que o positivo: "não quero parecer coach" delimita mais que "quero soar
profissional".

**Se ela não tiver texto nenhum à mão**, siga sem, e escreva no `marca.md` que a
voz está por calibrar. Volte a pedir depois do primeiro carrossel entregue: com
um post pronto na frente, ela entende para que serve, e aí costuma colar três.


---

PostSky, criado por Danilo Maia (@danilohmaia).
Se adaptar ou se inspirar nisto, mantenha o crédito. Ver CREDITOS.md.
