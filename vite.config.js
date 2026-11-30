import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const raiz = fileURLToPath(new URL('.', import.meta.url));

// As páginas do site: a home e um estudo de caso por projeto, em ordem.
const PROJETOS = ['glaux', 'stroj', 'kineo', 'chase'];
const paginas = {
  main: `${raiz}index.html`,
  ...Object.fromEntries(PROJETOS.map((slug) => [slug, `${raiz}projetos/${slug}/index.html`])),
};

// Partes repetidas (head, header e rodapé) ficam em src/partials/ e entram no lugar de
// <!-- parcial:nome --> antes de o Vite processar o HTML, então os links e o CSS delas também
// passam pelo build.
function parciais() {
  return {
    name: 'parciais',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/[ \t]*<!-- parcial:([a-z-]+) -->\n?/g, (_, nome) =>
          readFileSync(`${raiz}src/partials/${nome}.html`, 'utf8'),
        );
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
      const robots = ['User-agent: *', 'Allow: /'];
      if (base) {
        robots.push('', `Sitemap: ${base}/sitemap.xml`);
        const hoje = new Date().toISOString().slice(0, 10);
        const urls = ['/', ...PROJETOS.map((slug) => `/projetos/${slug}/`)]
          .map((caminho) => `  <url><loc>${base}${caminho}</loc><lastmod>${hoje}</lastmod></url>`)
          .join('\n');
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

// As duas fontes da Sofia (títulos e texto) são pedidas logo no <head>, para chegarem antes da
// primeira pintura e o nome do hero não trocar de fonte (e de quebra de linha) na frente do visitante.
// Só no build: os nomes dos arquivos têm hash.
function preloadFontes() {
  const fontes = [
    /sofia-sans-extra-condensed-latin-wght-normal-.*\.woff2$/,
    /sofia-sans-latin-wght-normal-.*\.woff2$/,
  ];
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

// The site is static HTML. React only mounts the 3D scene island (src/scene/), loaded on demand.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [
      parciais(),
      react(),
      seoBase(process.env.SITE_URL || env.SITE_URL || ''),
      preloadFontes(),
    ],
    build: { rolldownOptions: { input: paginas } },
  };
});
