// As páginas do site, numa lista só. O build (vite.config.js), o sitemap, o Lighthouse
// (scripts/lighthouse.mjs) e os testes que percorrem todas as páginas leem daqui. Para criar uma
// página, crie o HTML e acrescente o projeto aqui.
export const PROJETOS = ['glaux', 'stroj', 'kineo', 'chase'];

// Caminhos servidos, na ordem: a home e um estudo de caso por projeto.
export const PAGINAS = ['/', ...PROJETOS.map((slug) => `/projetos/${slug}/`)];
