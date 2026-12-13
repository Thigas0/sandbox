# Textos na reformulação do design (2026-12-11)

O dono liberou "reordenar e reescrever, mantendo todos os fatos". Esta lista mostra cada texto que mudou,
saiu ou entrou, para leitura antes do commit. Nenhum fato saiu: planos, preços, prazos, telefone,
clientes, perguntas e respostas e as regras da indicação continuam iguais. O inventário
(`docs/glassdoc/inventario.json`) guarda o texto original de cada item na observação, e
`node scripts/paridade.mjs` lista os tirados numa seção própria ("tirados na reformulação").

## Tirados: rótulos acima dos títulos

O rótulo pequeno em cima de cada título repetia o assunto que o título já diz. A skill de design do
projeto (`impeccable`) trata esse rótulo como vício de template. Saíram:

| Página | Rótulo tirado | Título que fica |
| :- | :- | :- |
| `/` | Trabalhos | Sites de verdade, de negócios daqui. |
| `/` | Como funciona | (o título da seção "Como funciona") |
| `/` | Os planos | (o título da seção de planos) |
| `/` | Antes e depois | (o título do comparador) |
| `/` | Vídeos pro Instagram | O site passa confiança. O Reels traz gente nova. |
| `/` | Sistemas | (o título da seção de sistemas) |
| `/` | Quem faz | (o título da seção do fundador) |
| `/` | Indique e ganhe | Indicou, fechou, ganhou. |
| `/` | Dúvidas | (o título das perguntas) |
| `/` | Bora começar? | Seu próximo cliente já está procurando por você. |
| `/trabalhos/` | Trabalhos, Sites, Vídeos | (os títulos de cada bloco) |
| `/videos/` | Vídeos pro Instagram, Exemplos, Dois jeitos, O que entra, Como funciona, Dúvidas | (os títulos de cada bloco) |

Os rótulos "Como funciona" e "Dúvidas" continuam no menu, que não mudou.

## Tirados: etiquetas dos dois caminhos da indicação

| Antes | Depois | Por quê |
| :- | :- | :- |
| "Qualquer pessoa" em cima de "Indicou e fechou, você ganha" | só o título e o texto | o texto já diz "Não precisa ser cliente." |
| "Parceiro" em cima de "Fala com dono de comércio todo dia?" | só o título e o texto | o texto já diz "Vira parceiro GlassDoc" |

## Tirado: botão repetido

O botão "Quero minha prévia sem custo" no fim de "Como funciona" saiu. O mesmo botão, com a mesma
mensagem do WhatsApp, continua no cabeçalho, no hero, depois dos planos, na chamada final e na barra
fixa do celular.

## Reescritos

| Onde | Antes | Depois |
| :- | :- | :- |
| `/`, botão secundário do hero | "Como funciona" (levava a `#como-funciona`) | "Ver os trabalhos" (leva à vitrine, `#trabalhos`) |
| `/`, comparador | "← Antes" e "Depois →" | "Antes" e "Depois", com a seta em ícone |
| `/trabalhos/`, abertura | "Toca no celular da frente pra abrir o site de verdade. Cada um foi feito do zero, com a cara de quem atende." | "Escolha um negócio e veja o site dele no computador e no celular. Cada um foi feito do zero, com a cara de quem atende." (segunda rodada: a página virou um índice com palco) |
| `/trabalhos/`, link de cada site | "ver site ↗" | "Ver o site", com a seta em ícone e o nome do cliente escondido para leitores de tela |
| `/trabalhos/`, vitrine | "Site Barbearia do Campus, em destaque" (rótulo do aparelho da frente) | "Site Barbearia do Campus" (texto alternativo da tela) e "Versão para computador do site Barbearia do Campus" |
| `/trabalhos/`, cards | "Ver o site X" | "Ver o site", com o nome do cliente escondido para leitores de tela (o mesmo texto lido em voz alta) |

## Mudados de lugar

- "+20 negócios de Campinas e região já estão no ar com a GlassDoc" subiu para dentro do hero.
- "Gostou da prévia? Você pode testar o site por 7 dias antes de decidir." e "Sites com painel e sistema
  (agenda, reservas, pedidos) a gente orça à parte." ficam juntos logo abaixo dos planos.
- "Não achou o seu? Quase todo sistema que a gente fez começou com alguém dizendo “eu queria um jeito
  de...”." fica na coluna presa ao lado da lista de sistemas, com o botão "Contar minha ideia".
- A home mostra 3 clientes na vitrine (os três primeiros da ordem original); os 12 estão em `/trabalhos/`,
  com o botão "Ver todos os trabalhos" logo depois da vitrine (segunda rodada; antes eram 6).
- O cabeçalho mostra só "Trabalhos", "Serviços" e "Dúvidas" e o botão; "Como funciona", "Vídeos" e
  "Sistemas" continuam no menu do celular e no rodapé.

## Novos (sem fato novo)

| Texto | Onde | De onde vem |
| :- | :- | :- |
| "Agendamento online", "Pronto pra aparecer no Google", "Botão direto pro WhatsApp" | etiquetas decorativas do hero, escondidas dos leitores de tela | trechos que já estão no site (um dos sistemas e dois itens da vitrine) |
| Nomes dos 12 clientes | faixa que corria abaixo do hero (tirada na terceira rodada) | os mesmos nomes da vitrine |
| "Cliente anterior", "Próximo cliente", "Mostrar X", "01 / 06" | controles da vitrine | rótulos de botão; "Cliente anterior" e "Próximo cliente" já existiam no carrossel de `/trabalhos/` |
| "Versão para computador do site X" | texto alternativo das capturas novas de computador | descreve a imagem nova |
| "Linktree", "Site próprio" | rótulos sobre a imagem do comparador, escondidos dos leitores de tela | os títulos das duas listas ao lado |
| "Arraste" | dica do comparador até o primeiro uso, escondida dos leitores de tela | instrução de uso |
| "Só Linktree", "Só site próprio", "Metade Linktree, metade site próprio", "X% Linktree" | valor lido pelos leitores de tela no comparador | descreve a posição da alça |
| "Fechar", "01 / 12", "Nome, 3 de 12" | palco de `/trabalhos/` | rótulos de botão e posição |
| "Role a tela do notebook para ver o site inteiro." | palco de `/trabalhos/`, só com mouse | instrução de uso |

## Tirados na segunda rodada

| Onde | Tirado | Por quê |
| :- | :- | :- |
| `/trabalhos/` | "Mostrar X" (um marcador por cliente) | cada nome do índice é o botão que abre aquele cliente no palco |
| `/trabalhos/` | a vitrine presa e a grade repetida embaixo dela | viraram um índice só, com o palco; nenhum cliente, texto ou link saiu |

## Terceira rodada (2026-12-12)

O dono pediu para tirar a faixa de clientes e a seção "antes e depois" inteira. Os textos abaixo saíram
do site; o inventário marca cada um como tirado (`home-faixa-*` e `home-antes-depois-*`). Nenhum fato
de plano, preço, prazo, telefone ou cliente saiu: os 12 nomes continuam em `/trabalhos/`.

| Onde | Tirado | Por quê |
| :- | :- | :- |
| `/`, abaixo do hero | a faixa com os nomes dos 12 clientes | pedido do dono; os nomes estão na vitrine e em `/trabalhos/` |
| `/` | a seção "Mesmo link na bio. Outra primeira impressão.", com o comparador, as duas listas ("Com Linktree", "Com site próprio"), a frase "Arrasta pro lado e vê como era Luiz…" e os rótulos "Antes" e "Depois" | pedido do dono |
| `/` | "Sua página diz quem você é antes mesmo de você falar." | fechava a seção tirada |
| `/trabalhos/` | o índice de nomes e o celular que seguia o ponteiro | o portfólio virou um mural que se arrasta; o índice continua no HTML como a versão sem JavaScript |

Entraram, sem fato novo:

| Texto | Onde | De onde vem |
| :- | :- | :- |
| "Arraste para explorar. Toque num site para abrir." | dica do mural de `/trabalhos/`, some no primeiro uso | instrução de uso |
| "Abrir X, ramo" e "Abrir X, ramo, versão para computador" | rótulo de cada tela do mural para leitores de tela | o nome e o ramo de cada cliente, que já estão no site |
| "Mural de trabalhos" | rótulo do grupo do mural para leitores de tela | descreve o componente |
