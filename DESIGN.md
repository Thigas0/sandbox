---
name: GlassDoc
description: Site, Google e sistemas para pequenos negócios de Campinas, com a prévia pronta antes de pagar.
colors:
  noite: "#080b18"
  noite-superficie: "#10142a"
  noite-barra: "#141830"
  cartao-noite: "rgb(16 20 42 / 0.72)"
  creme: "#f2f0ec"
  nevoa: "#b6bac8"
  azul-ardosia: "#8a9dbf"
  azul-ardosia-claro: "#a9bfd8"
  ouro-velho: "#c4a35a"
  ouro-claro: "#d9bd7a"
  linha: "rgb(242 240 236 / 0.12)"
  vidro: "rgb(8 11 24 / 0.5)"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 5.4vw, 5rem)"
    fontWeight: 700
    fontStretch: "86%"
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Bricolage Grotesque, Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 4.2vw, 3.5rem)"
    fontWeight: 700
    fontStretch: "88%"
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage Grotesque, Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 600
    fontStretch: "94%"
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 700
    letterSpacing: "0.12em"
rounded:
  cartao: "1.25rem"
  foto: "1.5rem"
  notebook: "1rem"
  tela-notebook: "0.45rem"
  celular: "19%"
  pilula: "999px"
spacing:
  xs: "0.5rem"
  sm: "1rem"
  md: "1.5rem"
  lg: "2rem"
  xl: "3rem"
  secao: "clamp(3rem, 8vw, 6.5rem)"
  secao-celular: "2.75rem"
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
  button-glass:
    backgroundColor: "{colors.vidro}"
    textColor: "{colors.creme}"
    rounded: "{rounded.pilula}"
    padding: "0.75rem 1.4rem"
    height: "3rem"
  button-glass-hover:
    backgroundColor: "rgb(242 240 236 / 0.1)"
    textColor: "{colors.creme}"
  header-bar:
    backgroundColor: "rgb(8 11 24 / 0.42)"
    textColor: "{colors.creme}"
    rounded: "{rounded.pilula}"
    padding: "0.4rem 0.4rem 0.4rem 1.35rem"
  chip-filter:
    backgroundColor: "{colors.vidro}"
    textColor: "{colors.creme}"
    rounded: "{rounded.pilula}"
    padding: "0.4rem 1.1rem"
    height: "2.75rem"
  chip-filter-active:
    backgroundColor: "{colors.ouro-velho}"
    textColor: "{colors.noite}"
  card:
    backgroundColor: "{colors.cartao-noite}"
    textColor: "{colors.creme}"
    rounded: "{rounded.cartao}"
    padding: "2rem"
  phone-frame:
    backgroundColor: "#05070f"
    rounded: "{rounded.celular}"
    padding: "0.55rem"
    width: "17rem"
  notebook-frame:
    backgroundColor: "#1b2036"
    rounded: "1rem 1rem 0.35rem 0.35rem"
    padding: "1.4% 1.4% 0"
---

# Design System: GlassDoc

## Overview

**Creative North Star: "A Vitrine da Prévia"**

O site é uma vitrine à noite em que nada se mostra sem prova. O fundo azul-noite fica quieto e contínuo
para que o que brilha seja o trabalho de verdade: o site de cada cliente aberto num notebook e num
celular, os Reels editados. Cada trecho mostra antes de falar, e o
único gesto que ganha destaque é pedir a prévia pelo WhatsApp. É a promessa da marca ("você vê a prévia
pronta antes de pagar") traduzida em composição.

A página é um espaço só, sem blocos de cor. Um fundo fixo fica atrás de tudo do primeiro ao último
pixel: linhas de relevo finas, como curvas de nível, em creme apagado com uma ou outra dourada, em duas
camadas que deslizam com o scroll. No hero, a cena 3D (skill `depth-scene`) põe o celular por cima
delas. O celular, com a tela da Barbearia do Campus, desce ao rolar e pousa no lugar do primeiro celular
da vitrine, que assume a partir dali; entregue o celular, o 3D para de desenhar. Os trechos se ligam
pelo espaço, pelo alinhamento que alterna e pelo movimento, nunca por divisórias.

**Key Characteristics:**

- Só tema escuro, com um fundo fixo e contínuo atrás da página inteira.
- O trabalho aparece sempre dentro de um aparelho: notebook e celular juntos na vitrine e no mural,
  celular nos Reels.
- Uma ação principal (creme, em pílula, magnética com mouse) por trecho; as secundárias são de vidro.
- Dourado só para apontar, nunca para preencher.
- Movimento ligado ao scroll, nunca a um relógio; com menos movimento, tudo fica parado no lugar.

## Colors

Azul-noite em camadas, um creme quente para texto e ação, azul-ardósia para detalhes e um dourado
envelhecido reservado para destaque.

### Primary

- **Creme de Papel** (`creme`): texto principal e fundo do botão de ação. É a cor que o olho segue
  para agir; num trecho existe um botão creme, não dois.

### Secondary

- **Azul-Ardósia** (`azul-ardosia`): o ramo de cada cliente na vitrine, a frase "onde funciona" de cada
  sistema, o crédito do fundador.
- **Azul-Ardósia Claro** (`azul-ardosia-claro`): links de texto corrido.

### Tertiary

- **Ouro Velho** (`ouro-velho`): números de passo e a linha que se enche em "Como funciona", checks,
  selo "O mais escolhido", borda do plano em destaque, filtro ativo, marcador atual da vitrine, o
  contorno de foco das telas do mural, o halo atrás do celular da cena, o trecho dourado de um título.
- **Ouro Claro** (`ouro-claro`): hover do botão de ação, borda do vidro no hover, contorno do foco do
  teclado e o "Você vê a prévia pronta antes de pagar" do hero.

### Neutral

- **Noite** (`noite`): o fundo de tudo, sob o degradê.
- **Noite de Superfície** (`noite-superficie`): o bloco "Foi indicado".
- **Noite da Barra** (`noite-barra`): menu do celular e barra fixa. O header é de vidro.
- **Cartão Noite** (`cartao-noite`): planos e caminhos da indicação; translúcido, deixa o fundo passar.
- **Névoa** (`nevoa`): texto de apoio, respostas do FAQ, rodapé.
- **Linha** (`linha`): bordas de 1px de cartões, linhas da lista de sistemas e do FAQ.
- **Vidro** (`vidro`): o preenchimento dos controles de vidro (skill `liquid-glass`), sempre neutro.

### Named Rules

**The Dourado Raro Rule.** O dourado aparece em no máximo um trecho por título e nos marcadores
(passo, check, selo, filtro ativo, marcador da vitrine, alça). Nunca como fundo de bloco grande, nunca
em texto corrido. O selo e o filtro ativo são as únicas áreas preenchidas de dourado, e são pequenas.

**The Uma Noite Rule.** Não existe tema claro. Superfícies novas escolhem entre as noites, nunca um
cinza neutro ou um branco. O único branco da página é o dos sites dos clientes, dentro dos aparelhos.

## Typography

**Display Font:** Bricolage Grotesque (com Schibsted Grotesk, system-ui, sans-serif), eixos de peso
(500 a 800) e largura (75 a 100), tamanho óptico 96.
**Body Font:** Schibsted Grotesk (com system-ui, sans-serif), peso de 400 a 900.

As duas vêm com o site (`src/fontes/`, licença OFL ao lado), recortadas para os caracteres do português.
Só a dos títulos é pré-carregada.

**Character:** uma grotesca com personalidade e um pouco estreita nos títulos (a Bricolage era a fonte
original da marca), uma grotesca de jornal no texto, que lê bem pequena e tem bons acentos. O contraste
vem da família, da largura e do tamanho.

### Hierarchy

- **Display** (700, `clamp(2.6rem, 5.4vw, 5rem)`, largura 86%, 1.02): só o h1 de cada página.
- **Headline** (700, `clamp(2.1rem, 4.2vw, 3.5rem)`, largura 88%, 1.02): o título de cada trecho, quase
  sempre em duas linhas quebradas à mão (`<br>`), com `text-wrap: balance`.
- **Title** (600, 1.3rem, largura 94%, 1.15): títulos de passo, plano, sistema e caminho.
- **Nome do cliente** (700, `clamp(1.8rem, 3.2vw, 2.75rem)`, largura 84%, 1): a legenda da vitrine.
- **Body** (400, 1.0625rem, 1.6): texto corrido, com `text-wrap: pretty`.
- **Label** (700, 0.8rem, 0.12em, maiúsculas): só o ramo do cliente na vitrine e nos cards.

### Named Rules

**The Título Sem Rótulo Rule.** Nenhum título de trecho leva rótulo em maiúsculas acima. O título diz
o assunto e faz a promessa; o menu já nomeia as seções.

## Layout

Coluna de até 74rem, com 1.25rem de margem lateral e `clamp(4.5rem, 11vw, 8.5rem)` de respiro vertical
por trecho (9rem no topo das subpáginas, abaixo do header fixo). Trechos não têm fundo nem borda: o
ritmo vem do espaço e do alinhamento, que alterna entre texto à esquerda e mídia à direita.

A vitrine sai da coluna: ocupa a largura da tela, prende na tela (`position: sticky`) e dá cerca de
85% de uma tela de scroll a cada cliente. A introdução dela é uma coluna só à esquerda, de até 38rem,
para deixar a metade direita livre para o voo do celular da cena. Em "Sistemas" e "Dúvidas", o texto
fica numa coluna presa ao lado da lista.

Pontos de quebra observados: 1000px (links do header viram menu), 820px (duas colunas viram uma, a
vitrine deixa de prender a tela e vira um trilho que desliza para o lado, as seções ficam com 2.75rem
em cima e embaixo, aparece a barra fixa de ação no rodapé da tela) e 440px (o
botão do header some). O hero muda pela proporção: em retrato (`max-aspect-ratio: 1/1`) o celular sobe
para o alto, o texto começa abaixo dele e o celular não voa até a vitrine; ele sobe com a página.

## Elevation & Depth

A profundidade vem de camadas, não de sombras. Atrás de tudo, o fundo fixo em três camadas: longe, o
degradê azul-noite com um granulado de 3% e as curvas de nível finas em azul-ardósia, que sobem devagar
ao rolar; meio, curvas mais largas em creme e duas douradas, que sobem mais rápido; perto, os controles
de vidro, que refratam as linhas por trás. As curvas são SVGs gerados uma vez por
`scripts/gerar-relevo.mjs` (em `public/fundo/`) e se movem só por CSS (`animation-timeline: scroll()`),
fora da thread principal. No hero, a cena 3D fica por cima das linhas, com o canvas transparente; ela só
desenha no hero e no voo até a vitrine.

### Shadow Vocabulary

- **Celular** (`box-shadow: 0 30px 60px rgb(0 0 0 / 0.45)`): toda moldura de celular.
- **Notebook** (`box-shadow: 0 40px 80px -20px rgb(0 0 0 / 0.65)`): a moldura do notebook, com a base
  mais larga que a tela.
- **Header rolado**: sem sombra; o vidro ganha mais tom (`rgb(8 11 24 / 0.72)`) e mais desfoque (5px)
  quando `.site-header--rolado`, para os links continuarem legíveis sobre títulos e fotos.

### Named Rules

**The Uma Luz Rule.** A cena 3D tem uma única luz direcional, no alto à direita; o lado da sombra
recebe só um tom rebatido azul-noite, e o halo dourado atrás do celular só soma brilho, sem iluminar
nada. Nada na página contradiz essa direção.

**The Vidro Flutua Rule.** Vidro só no que flutua sobre o fundo: o header, botões secundários, filtros,
os controles da vitrine e do palco, a dica e as legendas do mural, o play dos Reels e as etiquetas do
hero. Nunca em cartões de conteúdo, e nunca vidro dentro de vidro. No Chromium, o vidro refrata como uma
lente larga (`src/vidro/optica.js`, skill `liquid-glass-optics`: um mapa por elemento, bisel de 45% do
lado menor, três canais com escalas 40/28/16 e o aro feito do próprio fundo refratado), e realça o fundo
só ali dentro: uma curva gama que escurece o azul-noite e acende as linhas de relevo, para elas
aparecerem fortes e coloridas atrás do vidro, como na referência, sem mudar o resto da página. Safari e
Firefox ficam com desfoque, saturação e brilho.

**The Um Celular Rule.** Existe um modelo de celular só, igual no 3D (`src/cena/celular.js`) e no HTML
(`.celular`): canto de 19% da largura (24,7% em canto contínuo, onde o navegador desenha), aro de 4,4%,
tela com raio concêntrico, alumínio escuro com brilho do lado da luz e a ilha no topo. Na entrega do hero
para a vitrine, os dois são o mesmo desenho, na mesma tela: o 3D usa a mesma superelipse que o CSS.

**The Curvatura Apple Rule.** Três ideias da Apple. Tudo que se clica é cápsula de verdade (raio igual à
metade da altura, `--raio-capsula`). Um canto dentro de outro é concêntrico: o raio de dentro é o de
fora menos o espaço entre eles (a tela do celular dentro do aro, a do notebook dentro da moldura, o CTA
dentro do header, que também é cápsula). E onde o navegador desenha cantos contínuos
(`corner-shape: squircle`), cartões, foto, notebook e celular usam o canto contínuo com raio 1,3x maior,
para parecer do mesmo tamanho; as cápsulas continuam semicírculos. O mapa do vidro usa a mesma forma.

## Shapes

Três famílias de forma, cada uma com um papel (The Curvatura Apple Rule). **Cápsula**
(`--raio-capsula`) para tudo que se clica: botões, header, filtros, controles da vitrine e do palco,
botão de play, etiquetas. **Cartão** (`--raio`, 1.25rem; 1.625rem em canto contínuo) para os poucos
blocos que agrupam conteúdo: planos e caminhos da indicação. **Aparelho** para as molduras: o celular
único (canto de 19% da largura, tela concêntrica); notebook de 1rem no alto e 0.35rem embaixo, tela
concêntrica de 0.45rem. Bordas
são sempre de 1px em `linha`; o plano em destaque e o bloco "Foi indicado" trocam a cor da borda
inteira, nunca de um lado só.

## Components

### Buttons

Sempre em pílula, com o ícone do WhatsApp quando abrem uma conversa.

- **Shape:** cápsula (`--raio-capsula`), altura mínima de 3rem.
- **Primary:** fundo creme, texto noite, 700, padding 0.75rem por 1.4rem. Com mouse, o botão é
  magnético: puxa até 6px na direção do cursor (`translate`, sem mexer no layout).
- **Hover / Focus:** o fundo vai para ouro claro em 160ms `ease-out`; ao pressionar, escala 0.98. O
  foco do teclado é um contorno de 3px em ouro claro, afastado 3px.
- **Vidro:** a ação secundária ("Ver os trabalhos", "Conhecer a edição de vídeo", "Contar minha ideia",
  "Quero indicar alguém"). Preenchimento `vidro`, texto creme, borda branca a 10%; refração no
  Chromium e desfoque com saturação nos outros navegadores; no hover, a borda vai para ouro claro.
- **Grande:** a ação da chamada final. **Pequeno:** o "Ver o site" da vitrine e o CTA do header.

### Chips

- **Filtros** por ramo em `/trabalhos/`: pílula de vidro, borda branca a 10%, 2.75rem de altura.
- **State:** o filtro ativo (`aria-pressed="true"`) fica preenchido de ouro velho com texto noite.
- **Etiquetas do hero:** três pílulas de vidro em volta do celular ("Agendamento online", "Pronto pra
  aparecer no Google", "Botão direto pro WhatsApp"), decorativas e escondidas dos leitores de tela.
  Sobem mais rápido que o celular ao rolar e se afastam um pouco do cursor.

### Cards / Containers

- **Corner Style:** 1.25rem.
- **Background:** `cartao-noite`, translúcido sobre o fundo.
- **Shadow Strategy:** nenhuma.
- **Border:** 1px `linha`; ouro velho no plano em destaque.
- **Listas no lugar de cartões:** sistemas, passos e FAQ são linhas separadas por `linha`, sem caixa.

### Navigation

O header é uma pílula de vidro do tamanho do conteúdo, fixa a 1rem do topo e centralizada: o logo em
creme, três links (Trabalhos, Serviços, Dúvidas; ouro claro no hover) e o CTA pequeno. Sem borda nem
fundo próprios: o vidro refrata as linhas e o conteúdo que passam por trás. Ao rolar, aperta o padding e
o vidro escurece. Os outros destinos ("Como funciona", "Vídeos", "Sistemas") ficam no menu do celular e
no rodapé. Abaixo de 1000px os links vão para um painel aberto pelo botão de menu (rótulos "Abrir menu"
e "Fechar menu", Esc fecha). Em `/videos/` o CTA muda para "Editar um vídeo".

O vidro no header é pedido do dono (2026-12-11) e uma exceção registrada à regra de header sólido da
skill `depth-scene`.

### Vitrine de pares (signature)

O componente que define o sistema. Cada cliente é um par: um notebook desenhado em CSS com a captura do
site de computador (1200 por 3000) e, no canto de baixo à direita, um celular com a captura do celular.
A legenda fica ao lado: ramo em azul-ardósia, nome do cliente, o que o site faz e "Ver o site".

Na tela larga, com JavaScript e sem pedido de menos movimento, a vitrine prende na tela e o scroll
conduz: o site rola dentro das duas telas, o próximo cliente entra por uma cortina diagonal enquanto o anterior sai pela
mesma diagonal, e o nome aparece letra a letra, sem quebrar palavra. Uma barra de vidro embaixo traz
as setas, o contador "01 / 03" em algarismos de largura fixa e um marcador por cliente. O foco do
teclado num cliente leva a página até ele. Na tela estreita (até 820px), a vitrine não prende a página:
os clientes ficam lado a lado num trilho com scroll-snap, o dedo passa para o lado e a mesma barra de
vidro fica embaixo do trilho. Sem JavaScript, ou na tela larga com menos movimento, é uma lista comum de
pares. A home mostra 3 clientes e o botão "Ver todos os trabalhos"; o notebook do primeiro só entra
depois que o celular do hero pousa, para o celular nunca passar por trás dele.

### Mural e palco (`/trabalhos/`)

Os 12 clientes num mural que ocupa a largura toda: as telas de celular e de computador de cada um, em
colunas de tijolos desencontrados, celular e computador alternando em xadrez. O mural se arrasta com o
mouse ou o dedo, em qualquer direção, com inércia, e não tem fim (cada tela dá a volta quando sai por um
lado); o trackpad e a roda na horizontal também movem. Passar o mouse numa tela (ou o primeiro toque)
aproxima ela em 6% e mostra o nome e o ramo numa pílula de vidro; clicar (ou o segundo toque) abre o
palco. Um arraste de mais de 6 px não conta como clique. Uma dica de vidro ("Arraste para explorar.
Toque num site para abrir.") some no primeiro uso. As bordas somem num degradê.

Cada uma das 24 telas é um botão ("Abrir Choupana, Restaurante"); as repetições que completam o mural
ficam fora do Tab e dos leitores de tela. O Tab percorre as telas e o mural desliza até a focada; as
setas movem o mural. Os filtros por ramo apagam as telas de fora (16%, em cinza) e tiram elas do Tab.

O palco é um `<dialog>` em tela cheia com notebook e celular, nome, ramo e "Ver o site"; a tela do
notebook rola o site de verdade. Setas e as teclas ← → trocam de cliente, Esc fecha e devolve o foco à
tela, e cada cliente tem endereço próprio (`#barbearia`), que abre o palco direto e fecha com o botão
voltar. O palco mostra só os clientes do filtro escolhido. No celular, o palco é uma folha: o celular
grande em cima, o nome, e o notebook embaixo, deslizando para os lados com scroll-snap.

Sem JavaScript, o índice (`<ol data-indice>`, que também é a fonte do mural) é uma lista de cartões com
as capturas e o link de cada site. Com menos movimento, o mural não tem inércia nem aproximação animada
(o arraste continua, porque só anda com a mão) e o palco abre sem animação.

### Lupa de vidro

Só com mouse (`pointer: fine`): sobre a tela do notebook, uma lente redonda de 11rem segue o cursor e
amplia o site do cliente em 2x. Decorativa para leitores de tela; existe também com menos movimento,
porque só se move quando a mão move.

### FAQ

`<details>` com divisória de 1px; a pergunta em 600 e um "+" desenhado em CSS, em ouro velho, que gira
45° quando aberto. As respostas ficam no HTML desde o início, em névoa.

## Motion

Uma gramática só: ligado ao scroll (`animation-timeline: view()` no CSS, ou o progresso que
`src/main.js` calcula), só `transform`, `translate`, `clip-path` e `opacity`, curvas de saída, e
nada quando a pessoa pede menos movimento.

- **Títulos** sobem de trás de uma linha (`clip-path`) enquanto o trecho entra.
- **Planos, sistemas, passos e perguntas** entram em sequência, 2.5rem de deslocamento.
- **"Como funciona"** tem uma linha dourada que se enche conforme a pessoa passa pelos 4 passos.
- **A foto do fundador e o Reel** flutuam mais devagar que a página.
- **As linhas de relevo** sobem com o scroll em duas velocidades (`animation-timeline: scroll()`); com
  menos movimento, ficam paradas.
- **A cena 3D** segue o scroll por molas criticamente amortecidas (~80 ms): os degraus da roda do mouse
  viram movimento contínuo, e o celular só é entregue à vitrine quando as molas assentam.
- **O notebook do primeiro cliente** entra depois da entrega, em 1,1 s com 150 ms de atraso, deslizando
  14% e crescendo de 0,96 a 1, na curva de saída.
- **O palco** de `/trabalhos/` entra com os aparelhos e a legenda subindo 1.5rem; o mural tem inércia
  (rAF só enquanto anda) e desliza até a tela focada pelo teclado.
- **Nada que leve vidro anima a opacidade**: os caminhos da indicação entram por recorte.

## Do's and Don'ts

### Do:

- **Do** mostrar cada site de cliente dentro de um aparelho, de preferência o par notebook e celular.
- **Do** manter uma só ação creme por trecho; as secundárias são de vidro.
- **Do** usar o dourado só como marcador ou num trecho de título (The Dourado Raro Rule).
- **Do** ligar os trechos por espaço, alinhamento e movimento, sem fundo próprio.
- **Do** manter o contorno de foco de 3px em ouro claro em todo elemento interativo.
- **Do** respeitar `prefers-reduced-motion`: sem cena 3D, sem vitrine presa, sem revelações, sem
  inércia no mural; o degradê, as linhas paradas e a imagem estática ficam.

### Don't:

- **Don't** criar um tema claro ou superfícies brancas fora dos aparelhos.
- **Don't** voltar o header a uma barra sólida: o vidro é pedido do dono (exceção à `depth-scene`).
- **Don't** pôr anéis, cubos ou outras formas geométricas no fundo; o fundo são as linhas de relevo.
- **Don't** usar um segundo modelo de celular (The Um Celular Rule).
- **Don't** pôr vidro em cartões de conteúdo, nem vidro dentro de vidro.
- **Don't** animar a opacidade de um elemento com `backdrop-filter`.
- **Don't** usar texto em gradiente; títulos são de cor sólida, com no máximo um trecho em ouro.
- **Don't** pôr rótulo em maiúsculas acima de um título (The Título Sem Rótulo Rule).
- **Don't** marcar um bloco com uma barra colorida de um lado só; a borda muda inteira.
- **Don't** acrescentar uma segunda luz na cena 3D.
- **Don't** preencher áreas grandes de dourado.
