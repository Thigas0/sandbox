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
- Restrições: voz neutra sem atribuição individual; rótulo só com contexto; sem foto; só tema escuro;
  Lighthouse ≥ 90 de performance e 100 nas outras categorias no celular; axe limpo em 1440 e 390 px.
- Exceções pedidas pelo dono à depth-scene: o assunto é uma escultura abstrata (rastros de luz) e há movimento
  por seção além do movimento contínuo da cena, que agora cobre a página inteira.
- Momento memorável: a luz seguindo o scroll pela página toda e, no contato, a foto do percurso inteiro.

## Direction contract

THESIS: o site é uma fotografia de longa exposição feita pelo scroll do visitante; o movimento desenha
rastros de luz pela página toda e o flash congela, nítido, o que foi conferido. Recusa a bolha cromada sobre
fundo escuro com grade de cards.

OWN-WORLD: preto de câmara escura (oklch ~0.11 0.012 275); rastros em laranja de sódio (#ff5a14) e ciano de
mercúrio (#1fb8ff), complementares; verde-limão de flash (#ccff2e) só no fato conferido de cada seção e na
ação principal; texto branco quente (#f2f1ea). Luz com queda e grão de filme; interface chapada, sem brilho
nem vidro. Anybody larga (wdth 150) nos títulos, Hanken Grotesk no texto, números tabulares como dados de
exposição. Componentes: quadros numerados com três exposições, índice fechado dos quatro projetos e a
pintura de luz do cursor nos quadros (o contador de exposição e o mapa do percurso saíram a pedido do dono).

STORY: quem rola vê a luz seguir o próprio caminho; em cada seção um flash fixa um fato com fonte; entende
que o estudante mede o que a IA produz, abre um quadro (estudo de caso) e escreve. No contato, a exposição
fecha na foto do percurso inteiro.

FIRST VIEWPORT: 1440: rastros laranja e ciano nos dois terços da direita, ainda sendo desenhados, ponta
acesa; à esquerda "THIAGO V. COSMO" em Anybody larga em duas linhas, a linha de contexto, a linha de foco em
verde-limão, "Escrever e-mail" (verde-limão, ação principal) e "Ver projetos"; header sólido justo ao
conteúdo; no pé, o índice dos quatro projetos à direita. 390: rastros no
alto; nome, fato e botões na primeira tela.

FORM: fotografia de longa exposição com flash múltiplo, 5º de 7 da lista; seed:31ecad0ca29fa887. Elevações:
uma linha marcada por seção (zine); uma verdade com fonte por seção (painel de voo); três quadros de como
cada projeto funciona (menagerie); o rastro fica (cidade dobrada); índice fechado dos
quatro projetos (capa de disco). Assinatura: o scroll é o obturador; no desktop, o cursor pinta luz dentro de cada quadro
de projeto. Gramática de movimento: expor, rastrear, congelar; nada quica.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
