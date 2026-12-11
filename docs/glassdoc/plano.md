# Plano: remontar o glassdoc na stack do sandbox (Fase 3, Portão 2)

## Contexto

Este plano testa o sandbox remontando www.glassdoc.com.br (hoje em Next.js 16, export estático) sem perder nenhuma informação.
As respostas que você já deu:

- **Q1** produção é www.glassdoc.com.br.
- **Q2** o modo é `stack-sandbox`: Vite + depth-scene, conteúdo idêntico, visual novo.
- **Q3** o destino é este repositório, branch `thigas0/elegant-allen-ec2caz`, substituindo o site inicial.
- **Q4** o CRM fica só na auditoria.
- **Assunto 3D:** um celular com a captura real de um site de cliente.
- **Imagens:** o orçamento sobe para 1300 KB.
- **Fonte:** a Hanken Grotesk do sandbox. Os 2 itens `fonte` viram ausência aprovada.
- **Q5 a Q15:** tudo idêntico ao original, sem Meta Pixel, sem página de privacidade e sem o script de captura.

O critério de pronto é: `node scripts/paridade.mjs` com 100% dos itens encontrados, ou cada ausência aprovada, e `./scripts/verify.sh --full` verde.

**Aprovar este plano conta como o Portão 2.** A primeira ação depois da aprovação é gravar este conteúdo em `docs/glassdoc/plano.md`.

## O que a comparação com produção mostrou

Fiz só GETs em www.glassdoc.com.br. **Produção bate com o commit `474f508`:** dos 533 itens, 493 aparecem no HTML servido e 9 só podem ser conferidos à mão. Os 31 que não aparecem estão todos no código, mas só entram no HTML depois de uma interação: as respostas do FAQ, o menu aberto no celular, a barra fixa e o texto de reserva da foto.

Nenhum texto em produção ficou fora do inventário. As exceções são 23 `aria-label` da vitrine ("Ver o site X", "Mostrar X").

Itens que só existem em produção, configurados na Vercel e não no repositório:

- o domínio sem `www` e o `http://` respondem com 308 para `https://www.glassdoc.com.br/`;
- o header HSTS (`max-age=63072000`);
- o og:image servido como `/opengraph-image?29a5953ecb845939`.

Uma correção no inventário: [Certeza] o og:image e o twitter:image existem **só na home**. `/trabalhos/` e `/videos/` não têm imagem de compartilhamento e herdam o `twitter:title` da home. "Idêntico" mantém isso.

## Passos

### 0. Preparação (já autorizada no Portão 1)

Rodar `npm ci`. O Playwright usa o Chromium que já vem instalado no ambiente.

### 1. Inventário v2

Atualizar o gerador (cópia versionada em `docs/glassdoc/gerar_inventario.py`) e regerar `docs/glassdoc/inventario.json`:

- Mover `global-og-04` e `global-og-05` para `pagina: "/"` e acrescentar o `twitter:image:alt`.
- Acrescentar os itens `so-em-producao`, com a observação começando por `so-em-producao. verif:manual`:
  - redirect do domínio sem www para o www (308);
  - redirect de http para https (308);
  - header HSTS;
  - URL `/opengraph-image`.
- Acrescentar os 23 `aria-label` da vitrine.

### 2. Mapa de cada id para o arquivo de destino

Os ids seguem `<página>-<seção>-NN`. Cada prefixo vai para um arquivo:

| Prefixo do id | Destino |
| :- | :- |
| `global-meta`, `global-og`, `global-jsonld` | `src/partials/head.html` (comum às páginas) + `<head>` de cada página (title, description, canonical, og); JSON-LD só no partial |
| `global-icone` | `public/favicon.ico`, `public/icon.png`, `public/apple-icon.png` (copiados; o `favicon.svg` do starter sai) |
| `global-cabecalho`, `global-barra` | `src/partials/header.html` (logo, 6 links, CTA, menu do celular) + `src/partials/barra.html` (barra fixa) |
| `global-rodape` | `src/partials/footer.html` (o ano é escrito no build por um placeholder `%ANO%`, como o `%SITE_URL%`) |
| `global-fonte` | ausência aprovada (Hanken) |
| `site-rota`, `site-sitemap`, `site-robots` | `paginas.config.js` (`['/', '/videos/', '/trabalhos/']`, na ordem do sitemap atual) + `vite.config.js` (robots com `User-Agent:` como hoje; o sitemap ganha `changefreq` e `priority` por página, de um novo `SITEMAP` em `paginas.config.js`) |
| `site-404` | `404.html` com o mesmo texto da 404 atual, como entrada extra do build |
| `site-redirect`, `so-em-producao` | `vercel.json`: redirect 301 de `/opengraph-image` para `/opengraph-image.png`. Os de domínio e http continuam na Vercel, nada a fazer no código |
| `site-terceiro`, `site-env` | nada entra (pixel fora; `.env.example` sem novas chaves) |
| `home-*` | `index.html` (uma `<section>` por prefixo: hero, faixa, trabalhos, como-funciona, servicos, antes-depois, videos, sistemas, fundador, indicacao, faq, cta-final) |
| `trabalhos-*` | `trabalhos/index.html` |
| `videos-*` | `videos/index.html` |
| imagens e vídeos | `public/` nos mesmos caminhos (`/trabalhos/*.webp`, `/reels/*`, `/antes-depois/*`, `/guilherme.webp`, `/logo/*`), mais `public/opengraph-image.png` baixado de produção |

Os arquivos `card-*.png`, `mockup-screen.png` e os SVGs do create-next-app não são usados pelo código e não vêm.

### 3. O que muda de forma, sem mudar o conteúdo

- **Hero da home:** a cena 3D (`src/cena/montar.js`) troca a esfera por um celular, um RoundedBox do three.js, com `public/trabalhos/barbearia.webp` como textura da tela e a cópia em `public/assets/assunto/`. Longe, meio, perto e a luz seguem a skill. O still em `public/cena/` é renderizado de novo.
- **Paleta:** a da marca (`#080B18`, `#1A1A28`, `#F2F0EC`, `#7B9EB8`, `#8A9DBF` e o dourado `#C4A35A`), em tokens no `src/style.css`. O título deixa de ter texto em gradiente, que o impeccable proíbe, e fica sólido.
- **Movimento:** a única animação ligada ao scroll é a da cena. Saem a cortina de entrada, a aurora, o spotlight, o tilt da foto, as entradas por seção e a faixa de clientes que corria sozinha, que vira uma linha estática.
- **Celulares:** o da seção Trabalhos e a vitrine 3D de `/trabalhos/` deixam de girar sozinhos. A vitrine vira uma fileira com scroll-snap e botões "Cliente anterior" e "Próximo cliente", mantendo todos os `aria-label`.
- **FAQ das duas páginas:** passa a usar `<details>`/`<summary>`. As perguntas e respostas ficam no HTML (melhor para SEO), sem JavaScript.
- **Interações em JS puro** num módulo novo `src/interacoes.js`, carregado por `src/main.js`, sem style inline por causa da CSP:
  - menu do celular;
  - barra fixa;
  - slider antes/depois, como `role="slider"` com teclado;
  - play/pause dos Reels;
  - filtro por ramo;
  - reserva "GD / Sua foto aqui", que fica no HTML com `hidden` e aparece no erro da imagem.
- **og:image:** passa a ser o PNG estático baixado de produção, com o mesmo texto. A URL antiga redireciona.

### 4. Correções de segurança que entram

- **S2:** os headers de `vercel.json` (CSP, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP) valem para todas as páginas. O `tests/e2e/seguranca.spec.js` testa as três.
- **S3:** o pixel não vem.
- **S4:** o Next sai.
- **S5:** o script de captura não vem.
- O CRM (C1 a C7) fica fora, como você decidiu, e segue pendente no relatório.

### 5. Arquivos da stack que mudam

- `quality-budgets.json`: `imagesKB` passa de 600 para 1300, com o motivo e a data no `_nota`. Você aprovou.
- `tests/e2e/home.spec.js`: o title, o h1 e o og:title esperados passam a ser os do glassdoc, e o robots esperado passa a `User-Agent: *`.
- `tests/e2e/desempenho.spec.js` não muda. Se a cena nova sair do orçamento de quadros, recalibro em `quality-budgets.json` só com a medição em mãos e com o seu sim.
- `PRODUCT.md` na raiz, escrito a partir do modelo só com fatos do inventário. `DESIGN.md` vem do `/impeccable document` depois do código.
- `CLAUDE.md`: o mapa passa a descrever o site real, sem mudar as regras.
- `scripts/paridade.mjs`, já escrito: os itens `site` passam a procurar também em `.css`; o resto fica como está.
- Os arquivos copiados do glassdoc são imagens e vídeos lidos de perto. Nada do repositório entra sem revisão. Nenhum segredo.

## Verificação

1. `npm run build`, depois `node scripts/paridade.mjs`, que imprime total, encontrados e faltando com o id. O esperado é faltar só `global-fonte-01` e `global-fonte-02` (aprovados) e ficarem os `verif:manual` para conferir à mão: os textos do PNG da OG, os redirects da Vercel e o pixel desligado.
2. `./scripts/verify.sh` depois de cada página, e `./scripts/verify.sh --full` no fim.
   - **Risco conhecido:** [Certeza] o Docker está instalado aqui, mas sem daemon, e as screenshots de referência do `--full` rodam no Docker. Se não subir, esse passo falha. Você roda `npm run test:visual:update` na sua máquina, ou a CI roda.
3. Os testes de navegador de axe e CSP passam nas três páginas, em 1440 e 390 px. Conferência visual com screenshots do Playwright, que eu descrevo e mando para você.
4. No fim, a Fase 6 com o relatório no formato pedido. Nenhum commit nem push sem você pedir; quando você pedir, o autor é só Thigas0, sem trailer.
