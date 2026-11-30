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

<!-- impeccable:design-map -->
Name: Thiago V. Cosmo
Colors: primary: tinta-leitura oklch(0.74 0.12 160); neutral: papel oklch(0.985 0.004 165); primary: verde-form oklch(0.42 0.09 162); neutral: faixa oklch(0.955 0.03 160) (+4 more in the sidecar)
Fonts: Sofia Sans Extra Condensed Variable (display, headline, title, label); Sofia Sans Variable (lead, body); Martian Mono Variable (data)
Spacing: e1 0.25rem, e2 0.5rem, e3 0.75rem, e4 1rem, e5 1.5rem, e6 2rem, e7 3rem, e8 4.5rem, e9 7rem, margem clamp(1rem, 0.5rem + 2.5vw, 2.5rem), largura 76rem
Radius: campo 2px, bolha 50%
North Star: "O Gabarito Conferido"
Rules:
- The Reading-Ink Rule. A tinta verde de leitura desenha a estrutura (réguas, bolhas, bordas,
- The One Graphite Rule. Preenchido em grafite significa marcado: uma bolha cheia, uma marca de
- The Condensed Voice Rule. Títulos e rótulos falam em condensada caixa-alta; nada de mono espaçado
- The Flat Paper Rule. Superfícies são planas.
Don't:
- Don't usar gradiente em texto, botões ou cards.
- Don't pôr vidro ou desfoque na barra; ela é sólida.
- Don't usar mono espaçado como rótulo ou enfeite "técnico".
- Don't pôr um rótulo acima de um título.
- Don't acrescentar uma segunda luz à cena 3D.
Do:
- Do usar a tinta de leitura só em réguas, bolhas, bordas e trilhas, e o Verde de Formulário para
- Do marcar estado com preenchimento de grafite (bolha cheia), não com cor nova.
- Do manter títulos e rótulos em Sofia Sans Extra Condensed caixa-alta e números em Martian Mono
- Do manter cantos em 2px e reservar o círculo para bolhas.
- Do citar a fonte de todo número exibido logo abaixo dele.
Full: .impeccable/design-full.md (read a section when you need its detail)
