import { test, expect } from '@playwright/test';
import { PAGINAS } from '../../paginas.config.js';

// Screenshots de referência de todas as páginas (paginas.config.js): a primeira tela em 1440 e 390 px,
// e a página inteira em 390 px, onde o layout mais quebra. Rodam só na imagem Docker do Playwright
// (scripts/visual-docker.sh, e o CI roda dentro dela), então a renderização é a mesma em toda máquina e
// o texto não precisa de máscara. Com menos movimento, a cena fica na imagem estática e nada se move.
// Depois de uma mudança visual intencional: `npm run test:visual:update`, e confira as imagens novas.
const TAMANHOS = [
  { nome: '1440', width: 1440, height: 900, paginaInteira: false },
  { nome: '390', width: 390, height: 844, paginaInteira: true },
];

const nomeDe = (caminho) => (caminho === '/' ? 'home' : caminho.replaceAll('/', '-').slice(1, -1));

async function prepararPagina(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    // Uma imagem com loading="lazy" fora da tela nunca carrega, e o decode() dela nunca termina; a
    // captura da página inteira também precisa delas carregadas.
    for (const img of document.images) img.loading = 'eager';
    await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
  });
}

for (const caminho of PAGINAS) {
  for (const { nome, width, height, paginaInteira } of TAMANHOS) {
    test(`referência visual em ${nome} px: ${caminho}`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'Uma execução cobre as duas larguras.');
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(caminho);
      await prepararPagina(page);
      const opcoes = { maxDiffPixelRatio: 0.01, animations: 'disabled' };
      await expect(page).toHaveScreenshot(`${nomeDe(caminho)}-${nome}.png`, opcoes);
      if (paginaInteira) {
        await expect(page).toHaveScreenshot(`${nomeDe(caminho)}-${nome}-inteira.png`, {
          ...opcoes,
          fullPage: true,
        });
      }
    });
  }
}
