import { test, expect } from '@playwright/test';

// Reference screenshots of the first screen at 1440 and 390 px. They use reduced motion, so the
// still render of the scene is shown and nothing moves, and they mask text, so a different system
// font on another machine does not fail them. After an intended visual change, update them with
// `npm run test:visual:update` and review the new images before committing.
const tamanhos = [
  { nome: '1440', width: 1440, height: 900 },
  { nome: '390', width: 390, height: 844 },
];

for (const { nome, width, height } of tamanhos) {
  test(`primeira tela em ${nome} px`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'One run covers both sizes.');
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.locator('.cena__still').evaluate((img) => img.decode());
    await expect(page).toHaveScreenshot(`primeira-tela-${nome}.png`, {
      mask: [
        page.locator('.hero__texto h1'),
        page.locator('.hero__texto p'),
        page.locator('nav a'),
      ],
      maxDiffPixelRatio: 0.02,
      animations: 'disabled',
    });
  });
}
