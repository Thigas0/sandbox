import { test, expect } from '@playwright/test';

// Na impressão não há scroll nem cena: o texto sai inteiro e a cena e o header ficam fora do papel.
test('na impressão, a cena e o header ficam de fora e o conteúdo fica', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Uma execução basta.');
  await page.goto('/');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#cena')).toBeHidden();
  await expect(page.locator('.site-header')).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
