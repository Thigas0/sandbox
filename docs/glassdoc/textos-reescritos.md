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
| `/trabalhos/`, abertura | "Toca no celular da frente pra abrir o site de verdade. Cada um foi feito do zero, com a cara de quem atende." | "Role a página e veja cada site no computador e no celular. Cada um foi feito do zero, com a cara de quem atende." |
| `/trabalhos/`, vitrine | "Site Barbearia do Campus, em destaque" (rótulo do aparelho da frente) | "Site Barbearia do Campus" (texto alternativo da tela) e "Versão para computador do site Barbearia do Campus" |
| `/trabalhos/`, cards | "Ver o site X" | "Ver o site", com o nome do cliente escondido para leitores de tela (o mesmo texto lido em voz alta) |

## Mudados de lugar

- "+20 negócios de Campinas e região já estão no ar com a GlassDoc" subiu para dentro do hero.
- "Gostou da prévia? Você pode testar o site por 7 dias antes de decidir." e "Sites com painel e sistema
  (agenda, reservas, pedidos) a gente orça à parte." ficam juntos logo abaixo dos planos.
- "Não achou o seu? Quase todo sistema que a gente fez começou com alguém dizendo “eu queria um jeito
  de...”." fica na coluna presa ao lado da lista de sistemas, com o botão "Contar minha ideia".
- A home mostra 6 clientes na vitrine (os seis primeiros da ordem original); os 12 estão em `/trabalhos/`.

## Novos (sem fato novo)

| Texto | Onde | De onde vem |
| :- | :- | :- |
| "Agendamento online", "Pronto pra aparecer no Google", "Botão direto pro WhatsApp" | etiquetas decorativas do hero, escondidas dos leitores de tela | trechos que já estão no site (um dos sistemas e dois itens da vitrine) |
| Nomes dos 12 clientes | faixa que corre abaixo do hero | os mesmos nomes da vitrine |
| "Cliente anterior", "Próximo cliente", "Mostrar X", "01 / 06" | controles da vitrine | rótulos de botão; "Cliente anterior" e "Próximo cliente" já existiam no carrossel de `/trabalhos/` |
| "Versão para computador do site X" | texto alternativo das capturas novas de computador | descreve a imagem nova |
