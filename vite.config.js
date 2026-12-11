import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import { PAGINAS, SITEMAP } from './paginas.config.js';

const raiz = fileURLToPath(new URL('.', import.meta.url));

// As páginas do site (lista em paginas.config.js): cada caminho vira uma entrada do build, com o
// HTML do mesmo caminho ('/' é index.html, '/sobre/' é sobre/index.html).
const paginas = Object.fromEntries(
  PAGINAS.map((caminho) => [
    caminho === '/' ? 'main' : caminho.slice(1, -1).replaceAll('/', '-'),
    `${raiz}${caminho.slice(1)}index.html`,
  ]),
);
// A página de erro não entra no sitemap: a Vercel serve o 404.html para qualquer endereço que não existe.
paginas['404'] = `${raiz}404.html`;

// Partes repetidas (head, header e rodapé) ficam em src/partials/ e entram no lugar de
// <!-- parcial:nome --> antes de o Vite processar o HTML, então os links e o CSS delas também
// passam pelo build. %ANO% vira o ano do build (o rodapé), e <!-- dados-estruturados --> vira o
// JSON-LD de src/dados-estruturados.json, serializado numa linha só (o Google lê os dois jeitos).
function parciais() {
  const jsonLd = JSON.stringify(
    JSON.parse(readFileSync(`${raiz}src/dados-estruturados.json`, 'utf8')),
  );
  return {
    name: 'parciais',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html
          .replace(/[ \t]*<!-- parcial:([a-z-]+) -->\n?/g, (_, nome) =>
            readFileSync(`${raiz}src/partials/${nome}.html`, 'utf8'),
          )
          .replace(
            '<!-- dados-estruturados -->',
            `<script type="application/ld+json">${jsonLd}</script>`,
          )
          .replaceAll('%ANO%', String(new Date().getFullYear()));
      },
    },
  };
}

// SEO base: robots.txt and sitemap.xml at build time, and absolute URLs in index.html.
// Set SITE_URL (for example https://www.exemplo.com.br) in the environment or in .env when building
// for production. Without it, robots.txt allows everything and no sitemap is written, because a
// sitemap needs absolute URLs.
function seoBase(siteUrl) {
  const base = siteUrl.replace(/\/+$/, '');
  return {
    name: 'seo-base',
    transformIndexHtml(html) {
      if (!base) {
        // Without the site's address, a canonical, og:url or JSON-LD url would be relative, which is
        // invalid, so they are left out (every page, any path).
        html = html
          .replace(/\s*<link rel="canonical" href="%SITE_URL%[^"]*" \/>/g, '')
          .replace(/\s*<meta property="og:url" content="%SITE_URL%[^"]*" \/>/g, '')
          .replace(/,\s*"url": "%SITE_URL%[^"]*"/g, '');
      }
      return html.replaceAll('%SITE_URL%', base);
    },
    generateBundle() {
      const robots = ['User-Agent: *', 'Allow: /'];
      if (base) {
        robots.push('', `Sitemap: ${base}/sitemap.xml`);
        const hoje = new Date().toISOString().slice(0, 10);
        const urls = PAGINAS.map((caminho) => {
          const { changefreq, priority } = SITEMAP[caminho] ?? {};
          const extra = `${changefreq ? `<changefreq>${changefreq}</changefreq>` : ''}${priority ? `<priority>${priority}</priority>` : ''}`;
          return `  <url><loc>${base}${caminho}</loc><lastmod>${hoje}</lastmod>${extra}</url>`;
        }).join('\n');
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`,
        });
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${robots.join('\n')}\n` });
    },
  };
}

// A fonte dos títulos (Bricolage Grotesque, em src/fontes/) é pedida logo no <head>, para chegar antes
// da primeira pintura e o título não trocar de fonte (e de quebra de linha) na frente do visitante. A do
// texto (Schibsted Grotesk) é menor e chega pelo CSS. Só no build: os nomes dos arquivos têm hash. Ao
// trocar a fonte do projeto, troque o padrão abaixo.
function preloadFontes() {
  const fontes = [/bricolage-grotesque-display-.*\.woff2$/];
  return {
    name: 'preload-fontes',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const links = Object.keys(ctx.bundle)
          .filter((arquivo) => fontes.some((padrao) => padrao.test(arquivo)))
          .map(
            (arquivo) =>
              `<link rel="preload" href="/${arquivo}" as="font" type="font/woff2" crossorigin />`,
          );
        return html.replace('</head>', `    ${links.join('\n    ')}\n  </head>`);
      },
    },
  };
}

// Os cabeçalhos de produção ficam em vercel.json. O `vite preview` (que os testes e o Lighthouse
// usam) aplica os mesmos, então uma violação da CSP aparece nos testes antes de ir ao ar. O servidor
// de desenvolvimento fica sem eles, porque o HMR do Vite precisa de websocket e scripts próprios.
function cabecalhosDeProducao() {
  const { headers } = JSON.parse(readFileSync(`${raiz}vercel.json`, 'utf8'));
  const geral = headers.find((regra) => regra.source === '/(.*)');
  return Object.fromEntries((geral?.headers ?? []).map(({ key, value }) => [key, value]));
}

// The site is static HTML. The 3D scene behind the hero (src/cena/, plain three.js) loads on demand.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [parciais(), seoBase(process.env.SITE_URL || env.SITE_URL || ''), preloadFontes()],
    build: { rolldownOptions: { input: paginas } },
    preview: { headers: cabecalhosDeProducao() },
  };
});
