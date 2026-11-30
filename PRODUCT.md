# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recrutadores e líderes técnicos que contratam estagiários de IA e desenvolvimento web, em Campinas (SP)
ou para vagas remotas. Chegam pelo LinkedIn ou pelo currículo, muitas vezes no celular, e decidem em um
ou dois minutos se vale abrir um projeto ou mandar uma mensagem.

## Product Purpose

Portfólio pessoal de Thiago V. Cosmo, estudante de Engenharia de Software na PUC-Campinas e residente em
IA no Instituto de Pesquisas Eldorado. O site existe para conseguir um estágio. Sucesso é um contato:
um e-mail ou uma mensagem no LinkedIn.

## Positioning

IA conferida: os projetos medem e verificam o que a IA produz em vez de só usá-la. O gerador de questões
do Glaux foi avaliado com métricas automáticas (a letra correta caía em B ou C em 15 de 15 questões antes
do embaralhamento no código); o Stroj classifica notícias e compara cinco classificadores no mesmo teste;
este site é construído sobre o sandbox, em que cada mudança passa por uma verificação única.

## Operating Context

- Avaliação rápida, vinda do LinkedIn (`linkedin.com/in/thiagocosmo`) ou do GitHub (`Thigas0`).
- Os quatro projetos do site são acadêmicos: dois do programa Residência em IA (PUC-Campinas e Instituto
  Eldorado, 2026) e dois Projetos Integradores do curso (PUC-Campinas, 2025 e 2026). Os repositórios são
  das equipes, e o visitante pode abri-los.
- Nenhum projeto tem deploy público nem métricas de uso.

## Capabilities and Constraints

- Projetos no site, em ordem cronológica inversa: Glaux, Stroj, Kineo e Chase. O sandbox aparece como
  colofão ("como este site foi feito").
- Fora do site, por decisão do dono: OpenBiblio, RPG, SuperID, "outros projetos" e "contribuições open
  source". O VibeWise (pasta `vibe-wise/` do repositório `lab`) é de Noah Kim, sob licença MIT, e não
  entra.
- Os projetos são descritos pelo que o produto faz e pelas decisões do projeto, em voz neutra. O site não
  mostra a parte de cada pessoa, percentuais nem commits; o rótulo de cada projeto traz só o contexto
  (programa, instituição e ano).
- Sem foto do dono no site.
- Dados do LinkedIn (fornecidos pelo dono em 30/11/2026): texto do Sobre; Residente em IA no Instituto de
  Pesquisas Eldorado desde agosto de 2026; Engenharia de Software na PUC-Campinas, 2024 a 2028;
  intercâmbio de 6 meses na ILSC, em Melbourne (Austrália), de maio a outubro de 2023; inglês fluente;
  top skills Python, NLP, machine learning, LLMs e agentes de IA.

## Brand Commitments

- Nome: Thiago V. Cosmo. GitHub: `Thigas0`. E-mail público: Thicosmo0705@gmail.com. LinkedIn:
  `linkedin.com/in/thiagocosmo`.
- Linha do LinkedIn: "Engenharia de Software @ PUC-Campinas | Residente em IA @ Instituto Eldorado | IA
  aplicada, Sistemas Multiagentes e Desenvolvimento Web | Aberto a estágio".
- Disponibilidade: aberto a estágio presencial, híbrido ou remoto, em Campinas (SP).
- Direção visual escolhida pelo dono em 30/11/2026: "Longa exposição" (o site como uma fotografia de
  longa exposição feita pelo scroll; substitui a direção anterior, "Gabarito"). Escuro, com laranja de
  sódio e ciano de mercúrio nos rastros e verde-limão só no fato conferido e na ação principal. O
  detalhe fica no surface brief em `.impeccable/surfaces/` e, depois do build, em `DESIGN.md`.
- Idioma do site: português do Brasil.

## Evidence on Hand

- Glaux (`github.com/minneh8/Residence_AI_Challenge-2`, MIT, Lucas Minneh):
  `avaliacao/gerador_resultados.md` (avaliação de 26/11/2026, curso 94256), PRs #22 e #24,
  `docs/DECISOES.md` (avaliação do RAG), `src/graph.py` (grafo de agentes).
- Stroj (`github.com/GuiGuedes10/Stroj---Resindecia-IA-Puc-Eldorado`, sem licença): `README.md` e
  `model/supervised/results/results_06-10-2026_13-39-12.csv` (cinco classificadores, teste interno com
  8.716 notícias). Telas capturadas do front em modo mock, com dados de exemplo.
- Kineo (`github.com/FlavioDario0/PIV---Grupo-12`, sem licença): `README.md`, `IA/main.py`,
  `backend/.../AiController.java`, `backend/src/main/resources/exercicios.json` (873 exercícios). Telas
  capturadas do `frontend/` estático.
- Chase (`github.com/JoaoGiatti/PI_IV_ES_TIME12`, sem licença): `README.md` e as imagens de
  `docs/imgs/` (Login, Route, Profile, Feed). Banca final em 02/12/2025 (issue #25).
- Sandbox (`github.com/Thigas0/sandbox`): `scripts/verify.sh`, testes e orçamentos deste site.
- Imagens publicadas (a origem também está gravada em cada arquivo; `impeccable embed-prompt --read`):
  - `public/cena/cena-1440.webp`, `cena-390.webp`: o primeiro quadro da cena de rastros de luz do
    próprio site (`src/cena/`), renderizado no navegador sem texto.
  - `public/assets/projetos/stroj/{resultado,resultado-celular,entrada}.webp`: capturas do front do
    Stroj em modo de demonstração (resposta de exemplo do repositório, dados sintéticos).
  - `public/assets/projetos/kineo/{inicio,cadastro}.webp`: capturas do front estático do Kineo,
    sem backend.
  - `public/assets/projetos/chase/{login,rota,perfil,corrida}.webp`: imagens do README do Chase
    (`docs/imgs/`).
  - Os gráficos do Glaux são SVG gerados de `src/dados/glaux.js` (dados da avaliação publicada).
  - Stroj, Kineo e Chase não declaram licença; as equipes autorizaram a publicação das telas
    (informado pelo dono em 30/11/2026).
- Ausências que ninguém deve preencher com invenção: depoimentos, empresas, números de usuários, prêmios,
  métricas de produção.

## Product Principles

1. Mostrar o mecanismo antes de falar dele: a primeira tela demonstra a "IA conferida" com um dado real.
2. Todo número sai de um arquivo de repositório, citado no próprio estudo de caso.
3. Voz neutra sobre os projetos; o contexto (programa, instituição, ano) acompanha cada um.
4. O próprio site é a prova: rápido, acessível e verificado pelas mesmas checagens que descreve.

## Accessibility & Inclusion

WCAG 2.1 AA, Lighthouse 100 em acessibilidade no celular, navegação completa por teclado com foco
visível, e nenhum movimento contínuo com `prefers-reduced-motion`.
