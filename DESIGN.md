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

<!-- impeccable:design-map -->
Name: Thiago V. Cosmo
Colors: primary: sodio oklch(0.69 0.2 40); secondary: mercurio oklch(0.76 0.14 232); tertiary: flash oklch(0.94 0.21 125); neutral: noite oklch(0.11 0.012 275) (+6 more in the sidecar)
Fonts: Anybody (display, headline, frame-title, title, part-title, frame-number); Hanken Grotesk (lead, fact, body, label, data)
Spacing: e1 0.25rem, e2 0.5rem, e3 0.75rem, e4 1rem, e5 1.5rem, e6 2rem, e7 3rem, e8 4.5rem, e9 7.5rem, margem clamp(1rem, 0.4rem + 3vw, 3rem), largura 78rem
Radius: quadro 0, marco 50%
North Star: "A Longa Exposição"
Rules:
- The Flash Rule. O verde-limão marca só o que foi conferido ou o que se aciona: um fato com fonte
- The Complementary Pair Rule. Sódio e mercúrio andam juntos e se alternam em ordem: sódio primeiro,
- The Darkroom Rule. Só existe o tema escuro (`color-scheme: dark`).
- The Marquee Rule. Todo título é Anybody 800 em caixa-alta, na largura 150; só os títulos pequenos
- The Exposure Data Rule. Números são dados de exposição: `data`, `time`, tabelas e o contador usam
- The Flat Print Rule. A interface é impressa sobre a noite: sem sombra, sem vidro, sem desfoque de
- The Halo Rule. O único efeito de sombra é o halo escuro de legibilidade sobre a cena; nunca um
Elevation:
- Halo de leitura: text-shadow: 0 0 0.4em var(--noite), 0 0 0.15em var(--noite)
Don't:
- Don't pôr brilho, vidro, desfoque de fundo ou gradiente em elementos da interface; a luz é da
- Don't usar `box-shadow`; o único efeito é o halo escuro de leitura sobre a cena.
- Don't arredondar cantos de botões, barras, chips ou imagens; o círculo é só do marco da linha do
- Don't criar tema claro.
- Don't usar o verde-limão em enfeite, em mais de um fato por seção ou como fundo de superfície
- Don't fazer nada quicar; nada de mola ou overshoot de posição.
- Don't pôr um rótulo pequeno acima de um título.
Do:
- Do usar o verde-limão só no fato com fonte de cada seção, na ação principal, no foco e no item
- Do alternar sódio e mercúrio, sódio primeiro, em números, fios, séries e marcadores.
- Do escrever títulos em Anybody 800, caixa-alta, largura 150 (125 nos títulos pequenos).
- Do usar algarismos tabulares em todo número e registrar a origem de todo fato no PRODUCT.md.
- (+2 more)
Full: .impeccable/design-full.md (read a section when you need its detail)
