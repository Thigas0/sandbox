---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["projetos/glaux/index.html","projetos/stroj/index.html","projetos/kineo/index.html","projetos/chase/index.html"]
---

# Surface brief: portfólio (home e estudos de caso)

Escopo: `index.html` e `projetos/{glaux,stroj,kineo,chase}/index.html`. Modo do visitante: Experience
(portfólio), com uma ação de Persuade no fim (contato).

- Público: recrutadores e líderes técnicos de estágio em IA e web; avaliação de um a dois minutos, muitas
  vezes no celular.
- Trabalho do visitante: entender quem é Thiago V. Cosmo, abrir um projeto e decidir se escreve.
- Ação: "Escrever e-mail" (mailto) e LinkedIn.
- Prova: dados reais dos repositórios (avaliação do Glaux, métricas do Stroj, READMEs do Kineo e do Chase).
- Restrições: voz neutra sem atribuição individual; rótulo só com contexto; sem foto; `{{PREENCHER}}` onde
  faltar dado; depth-scene no hero; Lighthouse ≥ 90 de performance e 100 nas outras categorias no celular.
- Momento memorável: as 15 marcas do gabarito saindo de B/C e se espalhando por A–D conforme o scroll.
- Decisões em aberto: texto do Sobre, ano de ingresso e datas da residência (o dono fornece).

## Direction contract

THESIS: o site é um cartão-resposta conferido. Cada projeto é uma questão, e a página mostra a conferência
com dados reais. Recusa a grade de cards de repositório sobre fundo escuro com rede neural brilhante.

OWN-WORLD: papel frio (oklch 0.985 0.004 165) com faixas em verde pálido (0.955 0.030 160), tinta verde de
leitura óptica (0.74 0.12 160) só em réguas, bolhas e marcas de sincronismo, verde de formulário
(0.42 0.09 162) em títulos e rótulos, grafite (0.29 0.012 250) no texto e nas marcas preenchidas. Escuro:
"folha carbono" (0.20 0.012 200) com tinta clara. Sofia Sans Extra Condensed em títulos e rótulos de
formulário, Sofia Sans no texto, Martian Mono só em letras A–D e números. Componentes: linhas de questão
numeradas com bolha, campos de identificação, coluna de marcas de sincronismo, botões de grafite
retangulares. Sem gradiente em texto, botões ou cards; sem vidro.

STORY: o visitante vê o gabarito do Glaux se corrigir, entende que este estudante mede o que a IA produz,
abre uma questão, lê problema, decisão e resultado com números citados e escreve.

FIRST VIEWPORT: 1440: cartão-resposta 3D inclinado à direita (cerca de 60% da largura), lápis entrando pela
direita alta, luz única no canto superior direito; à esquerda, painel sólido com a linha de contexto, o h1
"Thiago V. Cosmo" grande em Sofia Sans Extra Condensed, a linha do LinkedIn, a legenda real do gabarito e os
botões "Escrever e-mail" (ação principal) e "Ver projetos". 390: o cartão atrás, o painel embaixo com fundo
próprio. Header sólido justo ao conteúdo.

FORM: cartão-resposta de prova (ENEM, vestibular), primeira e única direção apresentada ao lado de "B ·
Pôster"; escolhida pelo dono. seed: none (pinned) "A · Gabarito (Recomendado)". Assinatura: as marcas do
hero se redistribuem com o scroll; a bolha da questão enche de grafite no hover e vira o cabeçalho do
estudo de caso por View Transition. Gramática de movimento: marcar e conferir; preencher, varrer, nunca
quicar.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
