---
name: Thiago V. Cosmo
description: Portfólio como um cartão-resposta conferido, em papel frio, tinta verde de leitura óptica e grafite.
colors:
  papel: "oklch(0.985 0.004 165)"
  faixa: "oklch(0.955 0.03 160)"
  tinta-leitura: "oklch(0.74 0.12 160)"
  verde-form: "oklch(0.42 0.09 162)"
  grafite: "oklch(0.29 0.012 250)"
  grafite-suave: "oklch(0.45 0.012 250)"
  marca: "oklch(0.22 0.01 250)"
  barra: "oklch(1 0 0)"
  papel-escuro: "oklch(0.2 0.012 200)"
  faixa-escura: "oklch(0.25 0.02 170)"
  tinta-leitura-escura: "oklch(0.5 0.08 160)"
  verde-form-escuro: "oklch(0.8 0.1 160)"
  grafite-escuro: "oklch(0.93 0.01 160)"
  grafite-suave-escuro: "oklch(0.78 0.012 160)"
  marca-escura: "oklch(0.88 0.02 160)"
  barra-escura: "oklch(0.24 0.012 200)"
typography:
  display:
    fontFamily: "Sofia Sans Extra Condensed Variable, Sofia Sans Variable, system-ui, sans-serif"
    fontSize: "clamp(4.25rem, 2.2rem + 8.4vw, 9rem)"
    fontWeight: 800
    lineHeight: 0.86
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Sofia Sans Extra Condensed Variable, Sofia Sans Variable, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 1.9rem + 3.6vw, 5.25rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Sofia Sans Extra Condensed Variable, Sofia Sans Variable, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 1.4rem + 1.4vw, 2.5rem)"
    fontWeight: 800
    lineHeight: 0.92
  lead:
    fontFamily: "Sofia Sans Variable, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem)"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "Sofia Sans Variable, system-ui, sans-serif"
    fontSize: "clamp(1rem, 0.96rem + 0.2vw, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Sofia Sans Extra Condensed Variable, Sofia Sans Variable, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    letterSpacing: "0.05em"
  data:
    fontFamily: "Martian Mono Variable, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 700
    fontFeature: "tnum"
rounded:
  campo: "2px"
  bolha: "50%"
spacing:
  e1: "0.25rem"
  e2: "0.5rem"
  e3: "0.75rem"
  e4: "1rem"
  e5: "1.5rem"
  e6: "2rem"
  e7: "3rem"
  e8: "4.5rem"
  e9: "7rem"
  margem: "clamp(1rem, 0.5rem + 2.5vw, 2.5rem)"
  largura: "76rem"
components:
  button-primary:
    backgroundColor: "{colors.marca}"
    textColor: "{colors.papel}"
    typography: "{typography.label}"
    rounded: "{rounded.campo}"
    padding: "0.25rem 1.25rem"
    height: "2.875rem"
  button-primary-hover:
    backgroundColor: "{colors.grafite}"
  button-secondary:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.grafite}"
    typography: "{typography.label}"
    rounded: "{rounded.campo}"
    padding: "0.25rem 1.25rem"
    height: "2.875rem"
  button-secondary-hover:
    backgroundColor: "{colors.faixa}"
  header-bar:
    backgroundColor: "{colors.barra}"
    textColor: "{colors.grafite}"
    typography: "{typography.label}"
    rounded: "{rounded.campo}"
    padding: "0.25rem 0.5rem 0.25rem 1rem"
    height: "2.75rem"
  question-row:
    backgroundColor: "{colors.faixa}"
    textColor: "{colors.grafite}"
    padding: "1.5rem 1rem 1.5rem 0.5rem"
  bubble:
    backgroundColor: "{colors.papel}"
    rounded: "{rounded.bolha}"
    size: "2rem"
  bubble-marked:
    backgroundColor: "{colors.marca}"
    rounded: "{rounded.bolha}"
    size: "2rem"
  field:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.grafite}"
    padding: "0.75rem 1rem 1rem"
---

# Design System: Thiago V. Cosmo

## Overview

**Creative North Star: "O Gabarito Conferido"**

O site inteiro é um cartão-resposta de prova, desses que todo estudante brasileiro já preencheu: papel
frio, réguas e bolhas impressas em tinta verde de leitura óptica, marcas de sincronismo pretas na
margem e respostas preenchidas a grafite. Cada projeto é uma questão numerada; cada estudo de caso é o
gabarito comentado dela, com problema, decisão e resultado. O mundo existe para provar uma tese, a de
que a IA destes projetos é conferida e não só usada, e por isso o primeiro elemento da página é o
gabarito real do Glaux se corrigindo com o scroll.

A densidade é de formulário: campos com rótulo em caixa-alta condensada em cima e valor embaixo, linhas
alternadas em faixa verde-clara, regras finas de tinta separando tudo. A cor é comprometida, não
decorativa: a tinta verde e as faixas ocupam boa parte da superfície, e o grafite carrega todo o texto
e toda ação. O tema escuro é a "folha carbono": o mesmo formulário com fundo quase preto e tinta clara.

Rejeições confirmadas na direção: o portfólio genérico de IA (fundo escuro com rede neural brilhando),
gradiente em texto, botões ou cards, vidro e desfoque na barra, rótulos em mono espaçado.

**Key Characteristics:**

- Papel frio, tinta verde de leitura óptica, grafite.
- Tipografia condensada em caixa-alta para títulos e rótulos; mono só para dados.
- Cantos de 2px, bolhas perfeitamente redondas.
- Profundidade só na cena 3D do hero; o resto é papel plano.
- Movimento de "marcar e conferir": preencher, varrer, nunca quicar.

## Colors

Uma paleta comprometida de formulário impresso: papel e faixa como fundo, tinta verde como estrutura,
grafite como voz.

### Primary

- **Verde de Formulário** (`verde-form`): títulos de seção, rótulos de campo, contexto dos projetos e
  links. É a cor do cabeçalho impresso do cartão; contraste de 7,75:1 sobre o papel.
- **Tinta de Leitura Óptica** (`tinta-leitura`): réguas, contornos das bolhas, bordas dos campos,
  trilha da linha do tempo e moldura da barra. Só estrutura, nunca texto (2,1:1).

### Neutral

- **Papel Frio** (`papel`): fundo de tudo, levemente esverdeado, nunca creme.
- **Faixa de Leitura** (`faixa`): linhas alternadas de questão, rodapé, cabeçalho dos campos e hover
  dos botões secundários.
- **Grafite** (`grafite`): texto corrido e contornos dos botões (13,5:1 sobre o papel).
- **Grafite Suave** (`grafite-suave`): legendas, respostas dos projetos e notas de fonte (7,1:1).
- **Marca de Grafite** (`marca`): bolhas preenchidas, marcas de sincronismo, botão principal e anel de
  foco do cursor.
- **Barra Branca** (`barra`): o fundo sólido da barra de navegação.
- **Folha Carbono** (os tokens `-escuro`/`-escura`): o mesmo papel no tema escuro, com tinta e grafite
  clareados para manter os contrastes (texto acima de 9:1).

### Named Rules

**The Reading-Ink Rule.** A tinta verde de leitura desenha a estrutura (réguas, bolhas, bordas,
trilhas) e nunca carrega texto; texto em verde usa o Verde de Formulário.

**The One Graphite Rule.** Preenchido em grafite significa marcado: uma bolha cheia, uma marca de
sincronismo, a ação principal. Não use a Marca de Grafite como decoração.

## Typography

**Display Font:** Sofia Sans Extra Condensed Variable (com Sofia Sans e system-ui)
**Body Font:** Sofia Sans Variable (com system-ui)
**Label/Mono Font:** Martian Mono Variable, só para letras A–D, números e caminhos de arquivo

**Character:** a condensada é o cabeçalho impresso do formulário, alta e econômica; a Sofia Sans é a
letra legível de quem preenche. A mono aparece como o carimbo dos dados.

### Hierarchy

- **Display** (800, clamp de 4,25rem a 9rem, 0,86): o nome no hero e o nome do projeto no estudo de caso
  (em caixa-alta).
- **Headline** (800, clamp de 2,75rem a 5,25rem, 0,92, caixa-alta): títulos de seção.
- **Title** (800, clamp de 1,75rem a 2,5rem, caixa-alta): o nome de cada questão na lista de projetos.
- **Lead** (600, clamp de 1,25rem a 1,5rem, 1,3 a 1,45): frase do projeto, problema, textos de abertura.
- **Body** (400, clamp de 1rem a 1,125rem, 1,55): texto corrido, até cerca de 65ch.
- **Label** (700, cerca de 1,06rem, 0,04em a 0,06em, caixa-alta): rótulos de campo, contexto,
  navegação e botões.
- **Data** (700, 0,875rem, números tabulares): números nas tabelas, letras A–D e o número das questões.

### Named Rules

**The Condensed Voice Rule.** Títulos e rótulos falam em condensada caixa-alta; nada de mono espaçado
como rótulo. A mono só aparece onde há dado.

## Layout

Coluna única com largura máxima de 76rem e margem fluida (de 1rem a 2,5rem). As seções abrem com uma
régua grossa de tinta (3px) e o título logo abaixo, com 7rem de espaço acima e 4,5rem abaixo da seção;
sempre mais espaço acima de um título do que abaixo dele. A lista de projetos é uma grade de linha de
questão (número, bolha, conteúdo) que ganha uma coluna de resposta à direita a partir de 64rem. Os
estudos de caso viram um formulário de duas colunas a partir de 60rem: o título da parte na margem
(16rem) e o conteúdo ao lado. Os campos da seção Sobre se reorganizam com `auto-fit` a partir de 20rem.
Abaixo de 30rem a barra aperta e a linha do tempo vira uma coluna só.

## Elevation & Depth

O sistema é plano, como papel sobre a mesa. A única sombra da interface é a da barra de navegação depois
que a página rola (`0 8px 24px` na cor de sombra do tema). A profundidade de verdade mora no hero: uma
cena 3D com três camadas (a mesa desfocada ao fundo, que é uma imagem pré-renderizada; a folha no meio;
o lápis e os farelos na frente) sob uma única luz no alto à direita, sem segunda luz; o lado da sombra é
levantado só por um tom emissivo de cada material. Os modelos, a luz do lápis e as sombras suaves saem
do Blender, e cada sombra acompanha quem a projeta. É um canvas só, que desenha apenas quando o scroll
muda. Sem WebGL, sem JavaScript ou com movimento reduzido, uma imagem estática da mesma cena ocupa o
lugar.

### Named Rules

**The Flat Paper Rule.** Superfícies são planas. Profundidade vem das faixas e das réguas; sombra só
na barra rolada e na cena do hero.

## Shapes

Cantos retos de formulário: 2px em botões, campos, barra e caixas de diagrama. A exceção são as bolhas
de resposta, perfeitamente redondas: a bolha da questão, a bolha numerada das decisões, o círculo do
número no estudo de caso e o botão de tema. As marcas de sincronismo são retângulos pretos de 14 por 7
pixels. Bordas são de 1px em tinta; a régua de abertura das seções tem 3px.

## Components

### Buttons

- **Shape:** retângulo de canto quase reto (2px), borda de 2px, altura mínima de 2,875rem.
- **Primary:** fundo de Marca de Grafite e texto em papel, rótulo condensado em caixa-alta. É o
  "Escrever e-mail" e o "Próxima" do estudo de caso.
- **Hover / Focus:** o principal clareia para o Grafite; o secundário ganha a faixa. Ao apertar, desce
  1px. Foco com anel de grafite de 3px afastado 3px.
- **Secondary:** fundo de papel e contorno de grafite.

### Question Row (componente-assinatura)

- **Estrutura:** número em mono, bolha de 2rem, nome em condensada caixa-alta, frase, contexto em
  verde e a "resposta" com um número real.
- **Fundo:** linhas ímpares na faixa; separação por régua de tinta.
- **Estado marcado:** no hover ou no foco, a bolha enche de grafite com borda irregular e grão (filtro
  SVG `#grafite`), crescendo do centro; a linha inteira é clicável e o foco desenha um anel de 3px
  dentro dela.
- **Continuidade:** a bolha e o nome viram o círculo numerado e o título do estudo de caso por View
  Transition.

### Inputs / Fields

- **Campo de identificação:** rótulo condensado em verde em cima, valor em Sofia Sans 600 embaixo,
  grade de bordas de 1px em tinta, sem cantos arredondados.

### Navigation

- **Barra:** sólida, do tamanho do conteúdo, centralizada no topo, borda de tinta; ganha sombra ao
  rolar. Links em condensada caixa-alta com um traço de lápis que varre da esquerda no hover; o nome à
  esquerda em condensada normal. O botão de tema é uma bolha meio preenchida que gira ao alternar.

### Data Figures

- **Gráfico de unidades:** uma bolha de grafite por questão, empilhada sobre a letra; contagem em mono
  acima da pilha, letra em verde abaixo da linha de base. Dois painéis que empilham no celular.
- **Tabelas:** cabeçalho condensado em verde sobre régua de grafite, números em mono tabular, linhas
  alternadas na faixa.

## Do's and Don'ts

### Do:

- **Do** usar a tinta de leitura só em réguas, bolhas, bordas e trilhas, e o Verde de Formulário para
  texto verde.
- **Do** marcar estado com preenchimento de grafite (bolha cheia), não com cor nova.
- **Do** manter títulos e rótulos em Sofia Sans Extra Condensed caixa-alta e números em Martian Mono
  tabular.
- **Do** manter cantos em 2px e reservar o círculo para bolhas.
- **Do** citar a fonte de todo número exibido logo abaixo dele.

### Don't:

- **Don't** usar gradiente em texto, botões ou cards.
- **Don't** pôr vidro ou desfoque na barra; ela é sólida.
- **Don't** usar mono espaçado como rótulo ou enfeite "técnico".
- **Don't** pôr um rótulo acima de um título.
- **Don't** acrescentar uma segunda luz à cena 3D.
