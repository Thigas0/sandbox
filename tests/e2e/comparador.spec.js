import { test, expect } from '@playwright/test';

// O "antes e depois" da home (src/interacoes.js): um controle deslizante com alça de vidro, os botões
// Antes e Depois, o teclado e uma demonstração automática que roda uma vez. A lista do lado que mais
// aparece acende, e a dica "Arraste" some no primeiro uso.

test('os botões Antes e Depois levam a alça a cada ponta e acendem a lista do lado', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const secao = page.locator('[data-comparacao]');
  const comparador = secao.getByRole('slider', { name: 'Comparar Linktree e site próprio' });
  await secao.scrollIntoViewIfNeeded();
  await secao.getByRole('button', { name: 'Depois' }).click();
  await expect(comparador).toHaveAttribute('aria-valuenow', '0');
  await expect(comparador).toHaveAttribute('aria-valuetext', 'Só site próprio');
  await expect(secao).toHaveAttribute('data-lado', 'depois');
  await secao.getByRole('button', { name: 'Antes' }).click();
  await expect(comparador).toHaveAttribute('aria-valuenow', '100');
  await expect(secao).toHaveAttribute('data-lado', 'antes');
  await expect(comparador).toHaveClass(/comparador--usado/);
});

test('o teclado move a alça', async ({ page }) => {
  await page.goto('/');
  const comparador = page.getByRole('slider', { name: 'Comparar Linktree e site próprio' });
  await comparador.focus();
  await page.keyboard.press('End');
  await expect(comparador).toHaveAttribute('aria-valuenow', '100');
  await page.keyboard.press('ArrowLeft');
  await expect(comparador).toHaveAttribute('aria-valuenow', '95');
  await page.keyboard.press('Home');
  await expect(comparador).toHaveAttribute('aria-valuenow', '0');
});

test('a demonstração roda uma vez quando a seção aparece e volta ao meio', async ({ page }) => {
  await page.goto('/');
  const comparador = page.getByRole('slider', { name: 'Comparar Linktree e site próprio' });
  const valores = new Set();
  await comparador.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  for (let k = 0; k < 20; k += 1) {
    valores.add(Number(await comparador.getAttribute('aria-valuenow')));
    await page.waitForTimeout(150);
  }
  expect(Math.max(...valores)).toBeGreaterThan(70);
  expect(Math.min(...valores)).toBeLessThan(30);
  await expect(comparador).toHaveAttribute('aria-valuenow', '50', { timeout: 5000 });
});

test('com menos movimento, não há demonstração automática', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const comparador = page.getByRole('slider', { name: 'Comparar Linktree e site próprio' });
  await comparador.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(1500);
  await expect(comparador).toHaveAttribute('aria-valuenow', '50');
});
