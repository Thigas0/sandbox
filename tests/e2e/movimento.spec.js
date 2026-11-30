import { test, expect } from '@playwright/test';

// O movimento de apoio nunca esconde conteúdo de vez: com menos movimento ele não roda, e com
// movimento tudo termina no estado final do HTML.

test.describe('com menos movimento', () => {
  test.use({ reducedMotion: 'reduce' });

  test('os números e os títulos aparecem prontos, sem animação nem cursor', async ({ page }) => {
    await page.goto('/projetos/stroj/');
    const f1 = page.locator('.numeros data[value="0.897"]');
    await expect(f1).toHaveText('0,897');
    await expect(page.locator('.revelar')).toHaveCount(0);
    await expect(page.locator('.palavra')).toHaveCount(0);
    await page.mouse.move(300, 300);
    await page.mouse.move(320, 320);
    await expect(page.locator('.cursor')).toHaveCount(0);
  });
});

test('um contador abaixo da tela sobe até o número real quando entra nela', async ({ page }) => {
  await page.goto('/projetos/stroj/');
  const total = page.locator('.numeros data[value="8716"]');
  // O leitor de tela lê o número final mesmo antes da animação.
  await expect(total).toContainText('8.716');
  await total.scrollIntoViewIfNeeded();
  await expect(total).toHaveText('8.716', { timeout: 4000 });
  await expect(total.locator('[aria-hidden="true"]')).toHaveCount(0);
});

test('um título abaixo da tela entra palavra por palavra e termina visível', async ({ page }) => {
  await page.goto('/');
  const titulo = page.locator('#linha-do-tempo > h2');
  await expect(titulo).toHaveText('Linha do tempo');
  await titulo.scrollIntoViewIfNeeded();
  await expect(titulo).not.toHaveClass(/revelar/);
  await page.waitForTimeout(1000);
  const opacidades = await titulo
    .locator('.palavra')
    .evaluateAll((palavras) => palavras.map((p) => getComputedStyle(p).opacity));
  expect(opacidades.length).toBeGreaterThan(0);
  expect(opacidades.every((o) => o === '1')).toBe(true);
  await expect(titulo).toHaveText('Linha do tempo');
});

test('com mouse, o cursor de grafite aparece e gruda na bolha da questão', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Cursor só com mouse.');
  await page.goto('/');
  await page.mouse.move(200, 200);
  const cursor = page.locator('.cursor');
  await expect(cursor).toHaveAttribute('aria-hidden', 'true');
  const questao = page.locator('#questao-glaux');
  await questao.scrollIntoViewIfNeeded();
  const caixa = await questao.boundingBox();
  await page.mouse.move(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2, { steps: 4 });
  await expect(cursor).toHaveClass(/cursor--preso/);
});

test('no toque, o cursor de grafite não é criado', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'celular', 'Só no celular.');
  await page.goto('/');
  await page.locator('#projetos .secao__intro').tap();
  await page.touchscreen.tap(120, 400);
  await page.waitForTimeout(300);
  await expect(page.locator('.cursor')).toHaveCount(0);
});
