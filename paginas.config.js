// As páginas do site, numa lista só. O build (vite.config.js), o sitemap, o Lighthouse
// (scripts/lighthouse.mjs) e os testes que percorrem todas as páginas leem daqui.
// Cada caminho corresponde a um HTML: '/' é index.html, '/sobre/' é sobre/index.html. Para criar uma
// página, crie o HTML (com os mesmos <!-- parcial:... --> da home) e acrescente o caminho aqui.
export const PAGINAS = ['/'];
