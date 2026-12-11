---
name: GlassDoc
description: Site, Google e sistemas para pequenos negócios de Campinas, com a prévia pronta antes de pagar.
colors:
  noite: "#080b18"
  noite-superficie: "#10142a"
  noite-barra: "#141830"
  grafite-cartao: "#1a1a28"
  creme: "#f2f0ec"
  nevoa: "#b6bac8"
  azul-ardosia: "#8a9dbf"
  azul-ardosia-claro: "#a9bfd8"
  ouro-velho: "#c4a35a"
  ouro-claro: "#d9bd7a"
  linha: "rgb(242 240 236 / 0.12)"
typography:
  display:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 6.5vw, 4.75rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4.5vw, 3.25rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 700
    letterSpacing: "0.14em"
rounded:
  cartao: "1rem"
  foto: "1.5rem"
  tela: "1.9rem"
  celular: "2.4rem"
  pilula: "999px"
spacing:
  xs: "0.5rem"
  sm: "1rem"
  md: "1.5rem"
  lg: "2rem"
  xl: "3rem"
  secao: "6rem"
  borda-pagina: "1.25rem"
components:
  button-primary:
    backgroundColor: "{colors.creme}"
    textColor: "{colors.noite}"
    typography: "{typography.body}"
    rounded: "{rounded.pilula}"
    padding: "0.75rem 1.4rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "{colors.ouro-claro}"
    textColor: "{colors.noite}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.creme}"
    rounded: "{rounded.pilula}"
    padding: "0.75rem 1.4rem"
    height: "3rem"
  button-outline-hover:
    backgroundColor: "{colors.grafite-cartao}"
    textColor: "{colors.creme}"
  header-bar:
    backgroundColor: "{colors.noite-barra}"
    textColor: "{colors.creme}"
    rounded: "{rounded.pilula}"
    padding: "0.45rem 0.6rem 0.45rem 1.1rem"
  chip-filter:
    backgroundColor: "transparent"
    textColor: "{colors.creme}"
    rounded: "{rounded.pilula}"
    padding: "0.4rem 1rem"
    height: "2.75rem"
  chip-filter-active:
    backgroundColor: "{colors.ouro-velho}"
    textColor: "{colors.noite}"
  card:
    backgroundColor: "{colors.grafite-cartao}"
    textColor: "{colors.creme}"
    rounded: "{rounded.cartao}"
    padding: "2rem"
  phone-frame:
    backgroundColor: "#05070f"
    rounded: "{rounded.celular}"
    padding: "0.55rem"
    width: "17rem"
  label-eyebrow:
    textColor: "{colors.azul-ardosia}"
    typography: "{typography.label}"
---

# Design System: GlassDoc

## Overview

**Creative North Star: "A Vitrine da Prévia"**

O site é uma vitrine à noite. O fundo azul-noite fica quieto para que o que brilha seja o trabalho de
verdade: as telas dos sites de clientes dentro de molduras de celular, os Reels editados, o antes e
depois do link na bio. Cada seção mostra antes de falar, e o único gesto que ganha destaque é pedir a
prévia pelo WhatsApp. Essa é a promessa da marca ("você vê a prévia pronta antes de pagar") traduzida
em composição.

A densidade é de página de venda: seções largas (6rem de respiro vertical), títulos grandes e curtos,
texto de apoio em névoa, cartões escuros com borda fina. O dourado é raro e aponta: um trecho de título,
os números dos passos, os checks, o selo do plano mais escolhido. O hero tem a única cena 3D, um
celular com a tela da Barbearia do Campus, com uma luz no alto à direita e profundidade em três
camadas (skill `depth-scene`).

**Key Characteristics:**

- Só tema escuro, do primeiro ao último pixel.
- O produto aparece sempre dentro de um celular, nunca como print solto.
- Uma ação principal (creme, em pílula) por bloco; o resto é contorno.
- Dourado só para apontar, nunca para preencher.
- Movimento só onde explica: a cena ligada ao scroll, o comparador arrastável, os Reels.

## Colors

Azul-noite em camadas, um creme quente para texto e ação, azul-ardósia para rótulos e um dourado
envelhecido reservado para destaque.

### Primary

- **Creme de Papel** (`creme`): texto principal e fundo do botão de ação. É a cor que o olho segue
  para agir; num bloco existe um botão creme, não dois.

### Secondary

- **Azul-Ardósia** (`azul-ardosia`): rótulos em maiúsculas acima dos títulos, ícones dos sistemas,
  crédito do fundador, a frase "onde funciona" de cada sistema.
- **Azul-Ardósia Claro** (`azul-ardosia-claro`): links de texto corrido.

### Tertiary

- **Ouro Velho** (`ouro-velho`): números de passo, checks, selo "O mais escolhido", borda do plano em
  destaque, filtro ativo, a alça do comparador, o trecho dourado de um título.
- **Ouro Claro** (`ouro-claro`): hover do botão de ação, contorno do foco do teclado e o "Você vê a
  prévia pronta antes de pagar" do hero.

### Neutral

- **Noite** (`noite`): fundo da página e das seções principais.
- **Noite de Superfície** (`noite-superficie`): fundo das seções alternadas e do bloco "Foi indicado".
- **Noite da Barra** (`noite-barra`): header, menu do celular, barra fixa, caixa do subtítulo do hero.
- **Grafite** (`grafite-cartao`): cartões de passos, planos, sistemas, indicação.
- **Névoa** (`nevoa`): texto de apoio, respostas do FAQ, rodapé.
- **Linha** (`linha`): bordas de 1px de cartões, divisórias do FAQ, header.

### Named Rules

**The Dourado Raro Rule.** O dourado aparece em no máximo um trecho por título e nos marcadores
(passo, check, selo, filtro ativo, alça). Nunca como fundo de bloco grande, nunca em texto corrido. O
selo e o filtro ativo são as únicas áreas preenchidas de dourado, e são pequenas.

**The Uma Noite Rule.** Não existe tema claro. Superfícies novas escolhem entre as quatro noites
(`noite`, `noite-superficie`, `noite-barra`, `grafite-cartao`), nunca um cinza neutro ou um branco.

## Typography

**Display Font:** Hanken Grotesk (com system-ui, sans-serif)
**Body Font:** Hanken Grotesk (a mesma família, variável de 100 a 900, servida pelo próprio site)

**Character:** uma grotesca só, firme nos títulos e conversada no texto. O contraste vem de peso e
tamanho, não de uma segunda família.

### Hierarchy

- **Display** (700, `clamp(2.5rem, 6.5vw, 4.75rem)`, 1.1): só o h1 de cada página, com no máximo
  13em de largura no hero.
- **Headline** (700, `clamp(2rem, 4.5vw, 3.25rem)`, 1.1): o título de cada seção, quase sempre em
  duas linhas quebradas à mão (`<br>`), com `text-wrap: balance`.
- **Title** (700, 1.2rem, 1.1): títulos de cartão, passo, plano e sistema.
- **Body** (400, 1.0625rem, 1.6): texto corrido; o texto de apoio das seções sobe para 1.125rem em
  névoa. Parágrafos com `text-wrap: pretty`.
- **Label** (700, 0.8rem, 0.14em, maiúsculas): o rótulo azul-ardósia acima de cada título ("COMO
  FUNCIONA", "OS PLANOS").

### Named Rules

**The Rótulo Antes do Título Rule.** Todo título de seção vem com um rótulo curto em maiúsculas logo
acima. O rótulo nomeia o assunto; o título faz a promessa.

## Layout

Coluna central de até 72rem, com 1.25rem de margem lateral e 6rem de respiro vertical por seção (9rem
no topo das subpáginas, abaixo do header fixo). Seções alternam `noite` e `noite-superficie` para
marcar ritmo sem divisórias. Títulos de seção são centralizados em até 44rem; as exceções alinhadas à
esquerda (Sistemas, Dúvidas) seguem a borda do container, não a da tela.

Grades usam `auto-fit` com mínimos por componente (passos 14rem, planos 17rem, sistemas 15rem, sites
14rem). Blocos de texto com imagem usam duas colunas (0.8fr e 1fr), que viram uma só abaixo de 820px.
O FAQ e os blocos de fechamento ficam numa coluna estreita de 46rem.

Pontos de quebra observados: 1000px (links do header viram menu), 820px (duas colunas viram uma,
aparece a barra fixa de ação no rodapé da tela), 600px (vitrine sem setas) e 440px (o botão do header
some). O hero muda de composição pela proporção: em retrato (`max-aspect-ratio: 1/1`) o celular sobe
para o alto e o texto começa a 42svh.

## Elevation & Depth

O sistema é plano com camadas de cor: a profundidade vem da troca entre as quatro noites e de bordas
de 1px, não de sombras. Só dois objetos têm sombra, e os dois flutuam de verdade: o celular, que é o
produto, e o header depois que a página rola.

### Shadow Vocabulary

- **Celular** (`box-shadow: 0 30px 60px rgb(0 0 0 / 0.45)`): toda moldura de celular. Faz a tela do
  cliente parecer um objeto na mão.
- **Header rolado** (`box-shadow: 0 8px 28px rgb(0 0 0 / 0.45)`): só quando `.site-header--rolado`,
  para separar o header do conteúdo que passa por baixo.

### Named Rules

**The Uma Luz Rule.** A cena 3D tem uma única luz direcional, no alto à direita; o lado da sombra
recebe só um tom rebatido azul-noite. Nada no hero contradiz essa direção.

## Shapes

Três famílias de forma, cada uma com um papel. **Pílula** (999px) para tudo que se clica: botões,
header, chips de filtro, marcadores da vitrine, botão de play. **Cartão** (1rem) para tudo que agrupa
conteúdo: passos, planos, sistemas, indicação, caixa do subtítulo do hero. **Aparelho** (2.4rem por
fora, 1.9rem na tela) para as molduras de celular, o único objeto com cantos grandes. A foto do fundador
fica entre os dois (1.5rem). Bordas são sempre de 1px em `linha`; o plano em destaque e o bloco
"Foi indicado" trocam a cor da borda inteira, nunca de um lado só.

## Components

### Buttons

Sólidos e diretos, sempre em pílula, com o ícone do WhatsApp quando abrem uma conversa.

- **Shape:** pílula (999px), altura mínima de 3rem.
- **Primary:** fundo creme, texto noite, 700, padding 0.75rem por 1.4rem.
- **Hover / Focus:** o fundo vai para ouro claro em 160ms `ease-out`; ao pressionar, escala 0.98. O
  foco do teclado é um contorno de 3px em ouro claro, afastado 3px.
- **Outline:** fundo transparente (no hero, noite da barra), texto creme, borda `linha`; no hover, fundo
  grafite e borda azul-ardósia.
- **Pequeno:** o CTA do header, com 2.5rem de altura.

### Chips

- **Style:** filtros por ramo em `/trabalhos/`: pílula, borda `linha`, texto creme, 2.75rem de altura.
- **State:** o filtro ativo (`aria-pressed="true"`) fica preenchido de ouro velho com texto noite.

### Cards / Containers

- **Corner Style:** 1rem.
- **Background:** grafite; blocos de destaque usam noite de superfície.
- **Shadow Strategy:** nenhuma (ver Elevation & Depth).
- **Border:** 1px `linha`; ouro velho no plano em destaque; ouro velho a 45% no bloco "Foi indicado".
- **Internal Padding:** 1.5rem (passos, sistemas) a 2rem (planos, indicação).

### Navigation

O header é uma barra sólida em pílula, do tamanho do conteúdo, fixa a 1rem do topo e centralizada:
logo, seis links em creme (ouro claro no hover) e o CTA pequeno. Sem desfoque. Ao rolar, aperta o
padding e ganha a sombra. Abaixo de 1000px os links vão para um painel em cartão aberto pelo botão de
menu (rótulos "Abrir menu" e "Fechar menu", Esc fecha). Em `/videos/` o CTA muda para "Editar um vídeo".

### Moldura de celular (signature)

O componente que define o sistema: moldura `#05070f` de 2.4rem de canto, 0.55rem de borda interna,
borda de 1px em creme a 18%, sombra do celular. Dentro, a captura do site (proporção 600 por 1218,
alinhada pelo topo) ou o vídeo 9 por 16. Aparece no hero (em 3D), na chamada de trabalhos, na vitrine,
na grade de sites, nos Reels e no comparador antes e depois.

### Comparador antes e depois (signature)

Um `role="slider"` dentro da moldura de celular: a imagem do "antes" é recortada por `clip-path` na
posição `--corte`, com uma alça vertical de 3px em ouro velho e um círculo de 2rem. Arrasta com o
ponteiro e anda de 5 em 5 com as setas (Home e End nos extremos).

### FAQ

`<details>` com divisória de 1px; a pergunta em 1.1rem 600 e um "+" em ouro velho que vira "−" quando
aberto. As respostas ficam no HTML desde o início, em névoa.

## Do's and Don'ts

### Do:

- **Do** mostrar o trabalho dentro da moldura de celular sempre que um site de cliente aparecer.
- **Do** manter uma só ação creme por bloco; as outras ações são contorno.
- **Do** usar o dourado só como marcador ou num trecho de título (The Dourado Raro Rule).
- **Do** alternar `noite` e `noite-superficie` entre seções em vez de usar divisórias.
- **Do** manter o contorno de foco de 3px em ouro claro em todo elemento interativo.
- **Do** respeitar `prefers-reduced-motion`: sem cena 3D, sem transições, a imagem estática fica.

### Don't:

- **Don't** criar um tema claro ou superfícies brancas.
- **Don't** pôr desfoque (`backdrop-filter`) no header; ele é sólido.
- **Don't** usar texto em gradiente; títulos são de cor sólida, com no máximo um trecho em ouro.
- **Don't** marcar um bloco com uma barra colorida de um lado só; a borda muda inteira.
- **Don't** acrescentar uma segunda luz na cena 3D.
- **Don't** preencher áreas grandes de dourado.
