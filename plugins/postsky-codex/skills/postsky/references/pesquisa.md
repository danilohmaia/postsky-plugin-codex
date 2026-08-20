---
name: pesquisa
description: Pesquisa tema, apura fonte e destila ângulo e gancho sem depender de API. Use quando o usuário pedir para pesquisar um assunto, analisar um link, transformar vídeo ou notícia em pauta, ou entender o que já performou no nicho.
---

Carregue a skill `core` antes.

# Pesquisa

O pipeline que importa é 100% modelo e funciona sem nenhuma API:

```
fonte → VERBATIM (a dor nas palavras do público)
      → CONTRADIÇÃO (onde as fontes discordam)
      → ÂNGULO → GANCHO (três opções) → ESTRUTURA
```

A diferença entre pesquisa que vira post bom e pesquisa que vira post genérico
não é a quantidade de fontes. É se você trouxe **a frase que a pessoa escreveu**
ou só o resumo do que ela quis dizer.

---

## 1. Verbatim é o produto

A copy do carrossel está escondida nas citações. Quando alguém escreve "eu odeio
que ainda faço isso na mão" ou "paguei 400 reais e continuo do mesmo jeito",
essa frase é melhor que qualquer paráfrase sua, porque carrega o vocabulário
real do público.

Colete a frase inteira, com quem disse e onde. Um post construído em cima de
três verbatims soa como reportagem; um construído em cima de três resumos soa
como IA.

**Nunca invente verbatim.** Se não achou citação real, diga que não achou e
escreva sem ela. Inventar depoimento é a linha que não se cruza.

## 2. Onde procurar, em ordem de sinal

| Fonte | O que entrega | Sinal |
|---|---|---|
| Comentário com muito voto | frustração compartilhada, não isolada | alto |
| Avaliação de 1 a 3 estrelas | quem **paga** dizendo onde falha | muito alto |
| Anúncio de vaga ou gig | prova de que alguém gasta dinheiro nisso hoje | muito alto |
| Pergunta repetida sem resposta boa | lacuna real de conteúdo | alto |
| Issue aberta com muitas reações | gente batendo na mesma parede | alto |
| Post de blog genérico | ruído | baixo |

Gasto vale mais que reclamação. Reclamação é opinião; alguém pagando é fato.

## 3. Como buscar sem API

**Reddit.** Qualquer URL com `.json` no fim devolve JSON estruturado:
`reddit.com/r/<nicho>/top.json?t=month&limit=50`. Melhor fonte de dor real que
existe. Se voltar 403, degrade para busca web com `site:reddit.com`.

**YouTube.** `yt-dlp --write-auto-sub --write-sub --sub-lang "pt,en" --skip-download`.
Sem legenda, peça a transcrição colada. Os **comentários** costumam valer mais
que o vídeo: é onde está o verbatim.

**Artigo que resiste.** Prefixe com `https://r.jina.ai/`.

**X/Twitter.** Troque o domínio por `api.fxtwitter.com`. Funciona também em
`x.com/i/status/<id>`.

**Instagram** não é acessível. Peça o texto colado ou um print.

**Nunca abra navegador para ler perfil.** Link de perfil não se raspa: peça um
print do feed ou legendas coladas.

**Recorte de tempo.** Prefira os últimos 30 a 90 dias. Reclamação de 2021 sobre
ferramenta que mudou em 2024 produz post desatualizado, e desatualizado em
conteúdo é pior que raso.

## 4. Contradição: é dela que sai a tensão

O ângulo mais forte quase sempre mora **na lacuna entre o que as pessoas dizem e
o que os números mostram**. Procure a contradição de propósito, não por acaso:

| Padrão | O que costuma significar | Vira que carrossel |
|---|---|---|
| Todo mundo reclama, mas continua pagando | o substituto é pior do que parece | "por que ninguém larga X" |
| Todo mundo elogia, mas ninguém usa há meses | entusiasmo sem hábito | "o que você abandonou sem perceber" |
| Busca subindo, comunidade em silêncio | ou é cedo demais, ou é ruído | "isso está crescendo e quase ninguém viu" |
| Categoria morrendo, gasto crescendo | o dinheiro migrou de lugar dentro dela | "não morreu, mudou de dono" |
| Especialistas dizem A, praticantes fazem B | a teoria não sobreviveu ao uso | "o que dizem × o que fazem" |

Um carrossel sem contradição vira lista. A tensão central da espinha dorsal
nasce aqui.

## 5. Régua de evidência

Antes de escrever, classifique o que você tem. A nota governa o que o texto pode
afirmar:

| Nota | O que você tem | O texto pode |
|---|---|---|
| **A** | verbatim real + dado com fonte e ano + exemplo nomeado | afirmar com força |
| **B** | dado com fonte, sem verbatim | afirmar, sem fingir que ouviu alguém |
| **C** | só exemplos nomeados, sem número | argumentar, nunca quantificar |
| **D** | só raciocínio próprio | assumir opinião em primeira pessoa |
| **F** | nada | não escrever. Pesquisar de novo ou trocar de tema |

**Nota D não é vergonha.** Opinião assumida é honesta e costuma performar bem.
O que não pode é opinião **disfarçada de dado**: "estudos mostram" sem estudo,
"a maioria das pessoas" sem pesquisa, número redondo que ninguém mediu.

Diga a nota ao apresentar a espinha dorsal, em uma linha. A pessoa precisa saber
com que material o post foi construído.

## 6. Mate o ângulo fraco antes de escrever

Quatro perguntas. Qualquer "não" derruba o ângulo:

1. **Alguém discorda disso?** Se ninguém discorda, não é ângulo, é lugar-comum
2. **Serviria para qualquer outro perfil do nicho?** Se sim, está genérico
3. **Você conseguiria defender numa conversa?** Se não, o post não sobrevive aos
   comentários
4. **Tem alguma coisa aqui que a pessoa não sabia?** Se não, o post é bonito e
   inútil

Matar quatro ângulos e escrever um bom é o resultado esperado, não fracasso.

## 7. O contra-argumento mais forte

Antes de fechar a espinha dorsal, escreva em uma linha **o melhor argumento
contra a sua tese**, na versão mais forte que ele tem. Duas coisas acontecem:

- às vezes ele derruba a tese, e melhor descobrir agora
- quando não derruba, ele vira material: um slide que reconhece a objeção e
  responde vale mais que três slides que fingem que ela não existe

Post que ignora a objeção óbvia é o que mais apanha nos comentários.

## 8. Higiene do material

**Coleta sem destilação é proibida.** Bruto vai para `pesquisa/bruto/` e expira
em sete dias; destilado vai para `pesquisa/swipe/` e fica. O swipe é o único
componente que melhora com o uso.

**Nunca deixe material bruto no contexto.** Resuma, grave, descarte.

**Termo desconhecido não se adivinha.** Se a pessoa citar ferramenta, produto ou
evento que você não reconhece, pesquise antes. Não corrija o nome nem assuma
erro de digitação: ela sabe do que está falando, você é que pode não saber.

Formato do destilado, em `pesquisa/swipe/<tema>.md`:

```markdown
# <tema>            <data>   evidência: <A a F>

## Verbatim
> "<frase literal>" — <quem>, <onde>, <quando>

## Dados
- <número> (<fonte>, <ano>)

## Contradição
<o que discorda do quê>

## Ângulos que sobreviveram
1. <ângulo> — objeção mais forte: <objeção>

## Ângulos mortos
- <ângulo> — morreu em: <qual das quatro perguntas>
```

Os ângulos mortos ficam de propósito: sem eles você repesquisa o mesmo tema daqui
a três meses e mata os mesmos ângulos de novo.


---

PostSky, criado por Danilo Maia (@danilohmaia).
Se adaptar ou se inspirar nisto, mantenha o crédito. Ver CREDITOS.md.
