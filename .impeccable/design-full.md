---
name: Thiago V. Cosmo
description: Portfólio como uma fotografia de longa exposição feita pelo scroll, em preto de câmara escura, rastros de sódio e mercúrio e um flash verde-limão no que foi conferido.
colors:
  noite: "oklch(0.11 0.012 275)"
  noite-alta: "oklch(0.18 0.012 275)"
  linha: "oklch(0.34 0.014 275)"
  tinta: "oklch(0.955 0.008 95)"
  tinta-2: "oklch(0.8 0.01 95)"
  tinta-3: "oklch(0.68 0.012 95)"
  sodio: "oklch(0.69 0.2 40)"
  mercurio: "oklch(0.76 0.14 232)"
  flash: "oklch(0.94 0.21 125)"
  sobre-flash: "oklch(0.13 0.012 275)"
typography:
  display:
    fontFamily: "Anybody, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.15rem + 5.4vw, 5.6rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 150"
  headline:
    fontFamily: "Anybody, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.25rem + 3vw, 3.75rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 150"
  frame-title:
    fontFamily: "Anybody, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.4rem + 3.4vw, 4.5rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 150"
  title:
    fontFamily: "Anybody, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.05rem + 1.6vw, 2.25rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 150"
  part-title:
    fontFamily: "Anybody, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.1rem + 1vw, 1.875rem)"
    fontWeight: 800
    lineHeight: 0.95
    fontVariation: "'wdth' 125"
  frame-number:
    fontFamily: "Anybody, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1
    fontVariation: "'wdth' 150"
  lead:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1rem + 0.5vw, 1.375rem)"
    fontWeight: 400
    lineHeight: 1.4
  fact:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1rem + 0.5vw, 1.375rem)"
    fontWeight: 650
    lineHeight: 1.35
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(1rem, 0.96rem + 0.2vw, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.6
  data:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    fontFeature: "tnum"
rounded:
  quadro: "0"
  marco: "50%"
spacing:
  e1: "0.25rem"
  e2: "0.5rem"
  e3: "0.75rem"
  e4: "1rem"
  e5: "1.5rem"
  e6: "2rem"
  e7: "3rem"
  e8: "4.5rem"
  e9: "7.5rem"
  margem: "clamp(1rem, 0.4rem + 3vw, 3rem)"
  largura: "78rem"
components:
  button-primary:
    backgroundColor: "{colors.flash}"
    textColor: "{colors.sobre-flash}"
    rounded: "{rounded.quadro}"
    padding: "0.6rem 1.3rem"
    height: "2.875rem"
  button-primary-hover:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.sobre-flash}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.tinta}"
    rounded: "{rounded.quadro}"
    padding: "0.6rem 1.3rem"
    height: "2.875rem"
  button-secondary-hover:
    backgroundColor: "{colors.noite-alta}"
  header-bar:
    backgroundColor: "{colors.noite-alta}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.quadro}"
    padding: "0.55rem 1.1rem"
  fact:
    textColor: "{colors.flash}"
    typography: "{typography.fact}"
  fact-source:
    textColor: "{colors.tinta-3}"
    typography: "{typography.data}"
  frame-number:
    textColor: "{colors.sodio}"
    typography: "{typography.frame-number}"
  panel-chip:
    backgroundColor: "{colors.noite-alta}"
    textColor: "{colors.tinta-3}"
    typography: "{typography.data}"
    rounded: "{rounded.quadro}"
    padding: "0.45rem 0.8rem"
  panel-index-active:
    textColor: "{colors.flash}"
  timeline-marker:
    backgroundColor: "{colors.noite}"
    rounded: "{rounded.marco}"
    size: "0.95rem"
  timeline-marker-fact:
    backgroundColor: "{colors.flash}"
    rounded: "{rounded.marco}"
    size: "0.95rem"
  table-cell:
    textColor: "{colors.tinta}"
    padding: "0.5rem 0.75rem"
---

# Design System: Thiago V. Cosmo

## Overview

**Creative North Star: "A Longa Exposição"**

O site é uma fotografia de longa exposição feita pelo scroll do visitante. O chão é o preto levemente
azulado de uma câmara escura; atrás de tudo, uma cena WebGL fixa desenha rastros de luz em laranja de
sódio e ciano de mercúrio que avançam conforme a página rola, e um grão de filme parado cobre a cena.
Em cada seção, um flash verde-limão congela, nítido, uma única frase conferida (a origem
fica no PRODUCT.md, não na página). Cada projeto é um quadro numerado da exposição, com três passos mostrados como fotogramas
ligados por um fio de avanço. Atrás dos blocos de texto a cena baixa a própria luz, e a leitura
acontece numa exposição mais baixa que a do hero e a do fechamento.

A luz pertence à cena; a interface é chapada. Barras, chips e botões são retângulos sólidos sem
brilho, sem vidro e sem sombra, com fio fino de 1px quando precisam de contorno. Os títulos falam em
Anybody na largura máxima, caixa-alta, como letreiro de abertura de filme; o texto corre em Hanken
Grotesk. O tom é de laboratório fotográfico: preciso, escuro, com cor só onde há luz.

O movimento tem uma gramática de três verbos: expor (o texto sai do desfoque para o nítido),
rastrear (uma linha se traça presa ao scroll) e congelar (o flash dispara e assenta). Nada quica. Com
`prefers-reduced-motion`, tudo aparece pronto e parado, e a cena dá lugar à foto estática do primeiro
quadro.

**Key Characteristics:**

- Só tema escuro: preto de câmara escura, branco quente em três degraus.
- Par complementar de luz (sódio e mercúrio) para rastros, números, fios e mapas; verde-limão só para o
  que foi conferido ou se aciona.
- Anybody larga (wdth 150, 800) em caixa-alta para títulos; Hanken Grotesk para o texto; números
  tabulares como dados de exposição.
- Interface plana e de cantos retos; profundidade vem só da cena atrás da página.
- Movimento em três verbos, quase todo preso ao scroll: expor, rastrear, congelar; nada quica.

## Colors

Uma noite fotográfica: fundo quase preto, tinta branca quente e três luzes saturadas com papéis que não
se trocam.

### Primary

- **Laranja de Sódio** (`sodio`): a primeira luz. Rastros da cena, número do 1º e do 3º passo de cada
  quadro e seu fio de avanço, a linha vertical da linha do tempo, o trecho já exposto no mapa do
  percurso, o sublinhado dos links, a primeira série dos gráficos, o nó central dos grafos e a seleção
  de texto.

### Secondary

- **Ciano de Mercúrio** (`mercurio`): a luz complementar. Número e fio do 2º passo, números das
  decisões nos estudos de caso, marcadores da linha do tempo, traço antes de cada item da stack, arestas
  dos grafos, segunda série dos gráficos, o "Ver dados" das tabelas e o hover de links e nomes de
  projeto.

### Tertiary

- **Verde-Limão de Flash** (`flash`): o flash que congela. O fato com fonte de cada seção, a ação
  principal (botão primário e "próximo projeto"), o contorno de foco, o link de pular, o projeto aceso
  no índice do painel, o marco de fato na linha do tempo e o hover das barras dos gráficos.
- **Tinta Sobre o Flash** (`sobre-flash`): o preto do texto sobre o verde-limão.

### Neutral

- **Noite de Câmara Escura** (`noite`): o fundo de tudo, aplicado no `html` para que a cena e o grão
  fiquem entre o fundo e o texto. A cena WebGL limpa com o mesmo valor.
- **Noite Alta** (`noite-alta`): um degrau acima, para superfícies sólidas: a barra do header, os chips
  do painel, o hover dos botões de contorno, o fundo das imagens e dos nós dos grafos.
- **Fio** (`linha`): a regra de 1px que separa quadros, linhas da ficha, partes dos estudos e linhas de
  tabela; o percurso apagado do mapa; a barra de rolagem.
- **Tinta** (`tinta`): texto principal e títulos.
- **Tinta 2** (`tinta-2`): texto de apoio (contexto do hero, introduções, rodapé, cabeçalhos de
  tabela) e o contorno do botão secundário.
- **Tinta 3** (`tinta-3`): rótulos, legendas, o contador do painel.

### Named Rules

**The Flash Rule.** O verde-limão marca só o que foi conferido ou o que se aciona: um fato com fonte
por seção, a ação principal, o foco e o lugar onde o visitante está. Nunca decora.

**The Complementary Pair Rule.** Sódio e mercúrio andam juntos e se alternam em ordem: sódio primeiro,
mercúrio depois (passo 1 sódio, passo 2 mercúrio, passo 3 sódio; primeira série sódio, segunda
mercúrio). São luz em traço, número ou linha, não fundo de superfície.

**The Darkroom Rule.** Só existe o tema escuro (`color-scheme: dark`). A única versão clara é a de
impressão, que tira a cena, o painel e as cores.

## Typography

**Display Font:** Anybody (variável em largura e peso, com Hanken Grotesk e system-ui de reserva)
**Body Font:** Hanken Grotesk (variável em peso, com system-ui de reserva)
**Code Font:** ui-monospace, só em `code`

**Character:** Anybody esticada a 150% é o letreiro de abertura: larga, pesada e em caixa-alta. A
Hanken Grotesk é uma grotesca calma que lê bem sobre o preto. As duas fontes vêm com o site
(`@fontsource-variable`, subconjunto latino), com `font-display: swap`. Títulos (`h1` a `h3`) quebram
com `text-wrap: balance`; parágrafos, itens de lista, valores da ficha e legendas (`p`, `li`, `dd`,
`figcaption`) com `text-wrap: pretty`.

### Hierarchy

- **Display** (800, wdth 150, `clamp(2.5rem, 1.15rem + 5.4vw, 5.6rem)`, 0.9, caixa-alta): o nome no
  hero e o título de cada estudo de caso; até 10ch no hero e 14ch no estudo.
- **Headline** (800, wdth 150, `clamp(2rem, 1.25rem + 3vw, 3.75rem)`, 0.95, caixa-alta): o título de
  cada seção da home.
- **Frame Title** (800, wdth 150, `clamp(2.25rem, 1.4rem + 3.4vw, 4.5rem)`, caixa-alta): o nome de
  cada projeto no seu quadro; é o link para o estudo de caso.
- **Title** (800, wdth 150, `clamp(1.5rem, 1.05rem + 1.6vw, 2.25rem)`, caixa-alta): os grupos da stack.
- **Part Title** (800, wdth 125, `clamp(1.5rem, 1.1rem + 1vw, 1.875rem)`, caixa-alta): o título de cada
  parte do estudo de caso, numa coluna de 17rem à esquerda no desktop. A marca no header usa a mesma
  largura 125 (100 no celular).
- **Frame Number** (800, wdth 150, 2.25rem, 1): o número de cada passo, em sódio ou mercúrio; as
  decisões usam o mesmo desenho a 1.25rem.
- **Lead** (400, `clamp(1.125rem, 1rem + 0.5vw, 1.375rem)`, 1.4): contexto do hero, introduções de
  seção, frase de cada quadro, parágrafos principais dos estudos; 44 a 46ch.
- **Fact** (650, mesmo tamanho do lead, 1.35): o fato em verde-limão, até 42ch.
- **Body** (400, `clamp(1rem, 0.96rem + 0.2vw, 1.125rem)`, 1.6): texto corrido, até 62 a 68ch.
- **Label** (500, 0.875rem): rótulos da ficha, legendas, contexto dos quadros.
- **Data** (400, 0.8125rem, números tabulares): o contador do painel.

### Named Rules

**The Marquee Rule.** Todo título é Anybody 800 em caixa-alta, na largura 150; só os títulos pequenos
(partes do estudo, marca, datas da linha do tempo, títulos de gráfico) descem para 125. O texto corrido
nunca usa Anybody.

**The Exposure Data Rule.** Números são dados de exposição: `data`, `time`, tabelas e o contador usam
algarismos tabulares; a origem de cada número fica registrada no PRODUCT.md.

## Layout

Uma coluna central de até 78rem (`largura`) com margem lateral fluida (`margem`). O conteúdo fica à
esquerda, em medidas curtas (38rem no hero, 42 a 68ch no texto), e o lado direito fica livre para a luz
passar. Seções da home respiram em `e9` em cima e `e8` embaixo; o título de seção fica a `e7` do
conteúdo. Os quadros dos projetos se separam por `e9`, cada um aberto por um fio de 1px.

A escala de espaço é de nove passos (`e1` a `e9`, de 0.25rem a 7.5rem). Pontos de quebra: 22.5rem
(header aperta), 40rem (gráficos em duas colunas, celulares em quatro; abaixo dele o hero desce o
texto para 42svh e a ficha empilha), 48rem (passos em três colunas e o painel aparece), 64rem (sobre
em duas colunas, stack em três, partes do estudo com o título numa coluna própria).

Elementos fixos: o header no alto, centrado e do tamanho do conteúdo; no desktop, o chip de exposição
no canto inferior esquerdo e o índice de projetos no inferior direito. `scroll-padding-top` de 6rem
mantém âncoras abaixo do header.

## Elevation & Depth

Não há sombra de caixa. A profundidade vem da cena WebGL fixa atrás da página (`z-index: -2`) e do grão
de filme parado sobre ela (`z-index: -1`, opacidade 0.05). A cena cede à leitura de dois jeitos: uma
máscara de texto (um retrato de 96 × 60 dos blocos de texto na tela) baixa a luz bem atrás deles, e a
intensidade geral desce para 0.5 no desktop e 0.4 no celular enquanto se lê, voltando cheia no hero e no
fechamento. Superfícies da interface são planas: sólidas
em `noite-alta` com fio de 1px em `linha` quando ficam sobre o conteúdo que rola (header e chips do
painel), e sem fundo no resto.

### Shadow Vocabulary

- **Halo de leitura** (`text-shadow: 0 0 0.4em var(--noite), 0 0 0.15em var(--noite)`): só quando a
  cena está viva, em `main` e no rodapé, para separar as letras dos rastros. O botão primário fica sem
  halo.

### Named Rules

**The Flat Print Rule.** A interface é impressa sobre a noite: sem sombra, sem vidro, sem desfoque de
fundo, sem gradiente. A luz é da cena.

**The Halo Rule.** O único efeito de sombra é o halo escuro de legibilidade sobre a cena; nunca um
brilho colorido.

## Shapes

Cantos retos em tudo: botões, barra, chips, imagens, tabelas e nós de grafo. O círculo aparece só no
marco da linha do tempo (anel de 2px em mercúrio, cheio em verde-limão quando marca um fato) e no ponto
que mostra onde a luz está no mapa. Linhas são fios de 1px; os fios de luz (avanço dos passos, linha
do tempo, traço da stack) têm 1 ou 2px. O mapa do percurso usa pontas e junções arredondadas porque é
um traço de luz, não uma forma.

## Components

### Buttons

Retângulos chapados, firmes, sem enfeite.

- **Shape:** cantos retos, altura mínima de 2.875rem, `0.6rem 1.3rem` de respiro, 600, 1rem.
- **Primary:** verde-limão com tinta sobre o flash ("Escrever e-mail"; "próximo projeto" no fim do
  estudo). No hover vira branco (`tinta`).
- **Secondary:** contorno de 1px em `tinta-2`, fundo transparente, texto `tinta`; no hover ganha fundo
  `noite-alta`.
- **Active:** desce 1px (`translateY(1px)`), numa transição de 160ms em `cubic-bezier(0.2, 0.8, 0.2, 1)`; a cor do hover muda na hora, sem animar.
- **Focus:** contorno de 2px em verde-limão, afastado 3px, em todo elemento focável.

### Navigation

- **Header:** uma barra sólida `noite-alta` com fio de 1px, do tamanho do conteúdo e centrada no alto
  (marca + Projetos, Sobre, Contato, a 0.9375rem e 500). Depois que a página rola, a barra aperta o
  padding vertical para 0.35rem, sem transição. Hover em mercúrio. No celular encolhe o espaço e a fonte; a marca volta à
  largura 100.
- **Link de pular:** verde-limão, escondido acima da tela até receber foco.
- **Links de texto:** sublinhado de 1px em sódio, 0.22em abaixo; no hover, mercúrio e 2px.

### Painel da exposição (componente-assinatura)

Dois chips fixos no pé da tela, só a partir de 48rem, sólidos como o header:

- **Exposição** (esquerda): o mapa do percurso (2.25rem, viewBox de 0 a 100 com traços em unidades
  do viewBox, sem `vector-effect`: o percurso restante em traço 4 de `linha`, o trecho exposto em traço
  6 de sódio medido por `pathLength="1"`, o ponto branco em `tinta` onde a luz está), o tempo de exposição em segundos e "f/8 · ISO 100", em
  0.8125rem tabular `tinta-3`. É enfeite (`aria-hidden`).
- **Índice** (direita): os quatro projetos em 0.8125rem `tinta-3`; o projeto em vista ou a página atual
  acende em verde-limão.

### Fato

A frase que o flash congela: Hanken 650 em verde-limão, até 42ch, sem linha de fonte. Um por seção
(sobre, cada quadro, stack, linha do tempo); no hero, o verde-limão marca a linha de foco ("IA
aplicada, sistemas multiagentes e desenvolvimento web."). Ao entrar na tela,
acende com o flash (1100ms: brilho 2.4 e leve desfoque, assenta nítido).

### Quadros e passos

Cada projeto é um item de lista aberto por um fio de 1px: nome em Frame Title (link para o estudo),
frase em lead, um parágrafo do problema em `tinta-2`, a pilha principal em etiquetas, linha de contexto
em `tinta-3` ("Quadro 1 de 4 · programa · instituição · ano"), três passos e o fato. Com mouse, uma
lanterna (gradiente radial de sódio a 13%, 26rem) segue o ponteiro dentro do quadro; só a opacidade
anima, ao entrar e sair, e com menos movimento ela não existe. É a única interação de ponteiro do site:
a cena não reage ao mouse. Cada passo é um quadro de exposição: o número grande em sódio ou mercúrio e, ao lado,
um fio de avanço apagado (`linha`) sobre o qual o fio aceso (`::after`, `scaleX`) se enche na linha do
tempo de vista do próprio passo; o texto sai do desfoque para o nítido no mesmo intervalo, e no fim o
número dispara um flash de brilho. Os passos 2 e 3 vêm defasados. Em três colunas a partir de 48rem.

### Ficha

A ficha técnica do Sobre: linhas de definição com rótulo `tinta-3` de 8.5rem e valor ao lado,
separadas por fios de 1px. Empilha abaixo de 40rem.

### Linha do tempo

Uma linha vertical de 2px em sódio que se traça com o scroll, com um anel em mercúrio em cada data
(Anybody 700, wdth 125, 1.125rem, tabular). O marco que traz um fato fica cheio de verde-limão e o
texto dele também.

### Estudo de caso

Cabeçalho com Display, frase em lead, contexto e links em botão de contorno; mídia com fio de 1px e
legenda `tinta-3`; partes separadas por fio, título à esquerda no desktop; decisões numeradas em
mercúrio; números em lista com fios; tabelas com cabeçalho `tinta-2` e fio mais forte (`tinta-3`)
sob o cabeçalho, células de 0.9375rem e rolagem horizontal com legenda presa; gráficos de barras em SVG
(sódio e mercúrio, hover em verde-limão); grafos com nós retos `noite-alta`, nó central em sódio e
arestas em mercúrio. No pé, a navegação entre estudos: anterior em contorno, próximo em verde-limão.

### Rodapé

O colofão da verificação: fio de 1px em cima, título "Conferência" em Anybody caixa-alta de 1.25rem,
texto `tinta-2` em 0.875rem até 70ch, assinatura final em `tinta-3`.

### Movimento

- **Expor:** ficha e passos saem de `blur(6px)` e 0.75rem à esquerda para o nítido, presos ao scroll
  (`animation-timeline: view()`), com os passos defasados.
- **Rastrear:** o fio de avanço (`scaleX`, na linha do tempo de vista do próprio passo) e a linha do
  tempo (`scaleY`) se traçam com o scroll.
- **Congelar:** o flash do fato, o disparo do número do passo e cada nome da stack acendendo
  (só `filter: brightness`).
- **Transições:** a cena entra numa fusão de 900ms em `cubic-bezier(0.16, 1, 0.3, 1)` e a foto
  estática sai; entre páginas, View Transitions de 420ms levam o nome do projeto do quadro ao título
  do estudo.
- Só `transform`, `opacity` e `filter` animam, sem exceção: no hover dos botões a cor muda na hora e
  só o toque (`translateY`) tem transição. Nada de layout se move (o header aperta sem transição), e o
  que já aparece no carregamento fica parado. A cena desenha só quando algo muda (scroll, flash,
  tamanho).

## Do's and Don'ts

### Do:

- **Do** usar o verde-limão só no fato com fonte de cada seção, na ação principal, no foco e no item
  ativo do índice.
- **Do** alternar sódio e mercúrio, sódio primeiro, em números, fios, séries e marcadores.
- **Do** escrever títulos em Anybody 800, caixa-alta, largura 150 (125 nos títulos pequenos).
- **Do** usar algarismos tabulares em todo número e registrar a origem de todo fato no PRODUCT.md.
- **Do** separar blocos com fios de 1px em `linha` e manter superfícies fixas sólidas em `noite-alta`.
- **Do** deixar tudo parado e pronto com `prefers-reduced-motion: reduce`, com a foto estática no
  lugar da cena.

### Don't:

- **Don't** pôr brilho, vidro, desfoque de fundo ou gradiente em elementos da interface; a luz é da
  cena.
- **Don't** usar `box-shadow`; o único efeito é o halo escuro de leitura sobre a cena.
- **Don't** arredondar cantos de botões, barras, chips ou imagens; o círculo é só do marco da linha do
  tempo.
- **Don't** criar tema claro.
- **Don't** usar o verde-limão em enfeite, em mais de um fato por seção ou como fundo de superfície
  grande.
- **Don't** fazer nada quicar; nada de mola ou overshoot de posição.
- **Don't** pôr um rótulo pequeno acima de um título.
