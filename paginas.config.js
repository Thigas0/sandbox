// As páginas do site, numa lista só. O build (vite.config.js), o sitemap, o Lighthouse
// (scripts/lighthouse.mjs) e os testes que percorrem todas as páginas leem daqui.
// Cada caminho corresponde a um HTML: '/' é index.html, '/sobre/' é sobre/index.html. Para criar uma
// página, crie o HTML (com os mesmos <!-- parcial:... --> da home) e acrescente o caminho aqui.
// A ordem é a do sitemap que o site tinha antes da migração.
export const PAGINAS = ['/', '/videos/', '/trabalhos/'];

// Frequência e prioridade de cada página no sitemap.xml (as mesmas do site anterior).
export const SITEMAP = {
  '/': { changefreq: 'weekly', priority: '1' },
  '/videos/': { changefreq: 'monthly', priority: '0.6' },
  '/trabalhos/': { changefreq: 'monthly', priority: '0.7' },
};
