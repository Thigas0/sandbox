import { test, expect } from '@playwright/test';

// O portfólio em /trabalhos/ (src/portfolio.js): um índice dos 12 clientes e um palco em tela cheia
// (<dialog>) com notebook e celular. Setas e teclado trocam de cliente, Esc e o botão voltar fecham,
// cada cliente tem endereço próprio (#id) e, no celular, o dedo desliza para os lados. Sem JavaScript,
// é uma lista com as capturas e o link de cada site.

const desktop = (testInfo) =>
  test.skip(testInfo.project.name !== 'desktop', 'O índice com mouse é do computador.');
const celular = (testInfo) =>
  test.skip(testInfo.project.name !== 'celular', 'Só o perfil de celular tem toque.');

test('cada cliente do índice tem as duas capturas com texto alternativo e o link do site', async ({
  page,
}) => {
  await page.goto('/trabalhos/');
  const itens = page.locator('[data-indice] .indice__item');
  await expect(itens).toHaveCount(12);
  for (let k = 0; k < 12; k += 1) {
    const item = itens.nth(k);
    const nome = (await item.locator('.indice__nome').textContent()).trim();
    await expect(item.locator('img.notebook__site')).toHaveAttribute(
      'alt',
      `Versão para computador do site ${nome}`,
    );
    await expect(item.locator('img.celular__tela')).toHaveAttribute('alt', `Site ${nome}`);
    await expect(item.getByRole('link', { name: `Ver o site ${nome}` })).toHaveAttribute(
      'href',
      /^https:\/\//,
    );
  }
});

test('o nome abre o palco; setas e teclado trocam de cliente; Esc fecha e devolve o foco', async ({
  page,
}, testInfo) => {
  desktop(testInfo);
  await page.goto('/trabalhos/');
  await page.getByRole('button', { name: 'Fazenda Cafezal' }).click();
  const palco = page.locator('dialog.palco');
  await expect(palco).toBeVisible();
  await expect(page).toHaveURL(/#cafezal$/);
  await expect(palco.locator('[data-atual]')).toHaveText('03');
  await expect(palco.getByRole('heading', { name: 'Fazenda Cafezal' })).toBeInViewport();
  await page.keyboard.press('ArrowRight');
  await expect(palco.locator('[data-atual]')).toHaveText('04');
  await expect(page).toHaveURL(/#lufroes$/);
  await palco.getByRole('button', { name: 'Cliente anterior' }).click();
  await expect(palco.locator('[data-atual]')).toHaveText('03');
  await page.keyboard.press('Escape');
  await expect(palco).toBeHidden();
  await expect(page).not.toHaveURL(/#/);
  await expect(page.getByRole('button', { name: 'Fazenda Cafezal' })).toBeFocused();
});

test('o endereço de um cliente abre o palco direto, e o botão voltar fecha', async ({ page }) => {
  await page.goto('/trabalhos/');
  await page.goto('/trabalhos/#kequeijo');
  const palco = page.locator('dialog.palco');
  await expect(palco).toBeVisible();
  await expect(palco.locator('[data-atual]')).toHaveText('05');
  await page.goBack();
  await expect(palco).toBeHidden();
  await page.goForward();
  await expect(palco).toBeVisible();
});

test('o palco mostra só os clientes do filtro escolhido', async ({ page }) => {
  await page.goto('/trabalhos/');
  await page.getByRole('button', { name: 'Comida' }).click();
  const visiveis = page.locator('[data-indice] .indice__item:visible');
  const quantos = await visiveis.count();
  expect(quantos).toBeGreaterThan(0);
  expect(quantos).toBeLessThan(12);
  await visiveis.first().locator('.indice__abrir').click();
  await expect(page.locator('dialog.palco [data-total]')).toHaveText(
    String(quantos).padStart(2, '0'),
  );
});

test('com mouse, o site aparece num celular que segue o ponteiro', async ({ page }, testInfo) => {
  desktop(testInfo);
  await page.goto('/trabalhos/');
  const nome = page.getByRole('button', { name: 'Choupana' });
  await nome.hover();
  await page.mouse.move(...(await nome.boundingBox().then((c) => [c.x + 20, c.y + 10])));
  const previa = page.locator('.previa');
  await expect(previa).toHaveClass(/previa--ativa/);
  await expect(previa).toHaveAttribute('aria-hidden', 'true');
  await expect(previa.locator('img')).toHaveAttribute('src', '/trabalhos/choupana.webp');
});

test('com menos movimento, não existe o celular que segue o ponteiro', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/trabalhos/');
  await expect(page.locator('[data-indice]')).toHaveClass(/indice--vivo/);
  await expect(page.locator('.previa')).toHaveCount(0);
});

test('no celular, tocar no cartão abre o palco e o dedo desliza para o próximo', async ({
  page,
}, testInfo) => {
  celular(testInfo);
  await page.goto('/trabalhos/');
  await page.locator('#choupana .indice__midia').tap();
  const palco = page.locator('dialog.palco');
  await expect(palco).toBeVisible();
  await expect(palco.locator('[data-atual]')).toHaveText('02');
  const trilho = palco.locator('[data-trilho]');
  const largura = await trilho.evaluate((el) => el.clientWidth);
  await trilho.evaluate((el, x) => el.scrollBy({ left: x, behavior: 'instant' }), largura);
  await expect(palco.locator('[data-atual]')).toHaveText('03');
  await expect(page).toHaveURL(/#cafezal$/);
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('o índice é uma lista com todos os sites e as capturas', async ({ page }) => {
    await page.goto('/trabalhos/');
    const itens = page.locator('[data-indice] .indice__item');
    await expect(itens).toHaveCount(12);
    await expect(itens.nth(11).locator('.indice__midia')).toBeVisible();
    await expect(page.locator('[data-filtros]')).toBeHidden();
  });
});
