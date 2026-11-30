import { test, expect } from '@playwright/test';

// Na impressão não há scroll nem luz: os números que esperavam entrar na tela saem prontos, e a cena,
// o painel e o grão ficam fora do papel.
test('na impressão, os números saem no valor final e a cena fica de fora', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Uma execução basta.');
  await page.goto('/projetos/stroj/');
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await expect(page.locator('.numeros data[value="8716"]')).toHaveText('8.716');
  await expect(page.locator('#cena')).toBeHidden();
  await expect(page.locator('.painel')).toBeHidden();
});
