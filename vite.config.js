import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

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
        // Without the site's address, a canonical or og:url would be relative, which is invalid.
        html = html
          .replace(/\s*<link rel="canonical" href="%SITE_URL%\/" \/>/, '')
          .replace(/\s*<meta property="og:url" content="%SITE_URL%\/" \/>/, '')
          .replace(/,\s*"url": "%SITE_URL%\/"/, '');
      }
      return html.replaceAll('%SITE_URL%', base);
    },
    generateBundle() {
      const robots = ['User-agent: *', 'Allow: /'];
      if (base) {
        robots.push('', `Sitemap: ${base}/sitemap.xml`);
        const hoje = new Date().toISOString().slice(0, 10);
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${base}/</loc><lastmod>${hoje}</lastmod></url>
</urlset>
`,
        });
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${robots.join('\n')}\n` });
    },
  };
}

// The site is static HTML. React only mounts the 3D scene island (src/scene/), loaded on demand.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), seoBase(process.env.SITE_URL || env.SITE_URL || '')],
  };
});
