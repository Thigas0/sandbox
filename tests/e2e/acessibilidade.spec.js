import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// O axe nas larguras pedidas para o site (1440 e 390 px), em todas as páginas, com a página rolada
// até o fim para que o conteúdo que entra com o scroll também seja conferido.
const PAGINAS = [
  '/',
  '/projetos/glaux/',
  '/projetos/stroj/',
  '/projetos/kineo/',
  '/projetos/chase/',
];
const TAMANHOS = [
  { largura: 1440, altura: 900 },
  { largura: 390, altura: 844 },
];

for (const { largura, altura } of TAMANHOS) {
  for (const caminho of PAGINAS) {
    test(`axe sem violações em ${largura} px: ${caminho}`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'Uma execução por largura basta.');
      await page.setViewportSize({ width: largura, height: altura });
      await page.goto(caminho);
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
          window.scrollTo(0, y);
          await new Promise((pronto) => setTimeout(pronto, 60));
        }
      });
      await page.waitForTimeout(1200);
      const resultado = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(resultado.violations).toEqual([]);
    });
  }
}
