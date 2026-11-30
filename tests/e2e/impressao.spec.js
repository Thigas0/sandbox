import { test, expect } from '@playwright/test';

// Na impressão não há scroll: títulos e números que esperavam entrar na tela saem prontos.
test('na impressão, títulos e números abaixo da tela aparecem no estado final', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Uma execução basta.');
  await page.goto('/projetos/stroj/');
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await expect(page.locator('.revelar')).toHaveCount(0);
  await expect(page.locator('.numeros data[value="8716"]')).toHaveText('8.716');
  const opacidades = await page
    .locator('.palavra')
    .evaluateAll((palavras) => palavras.map((p) => getComputedStyle(p).opacity));
  expect(opacidades.every((o) => o === '1')).toBe(true);
});
