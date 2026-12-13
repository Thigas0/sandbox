import { test, expect } from '@playwright/test';

// O portfólio em /trabalhos/ (src/portfolio.js): um mural com as telas de celular e de computador dos 12
// clientes, que se arrasta sem fim, e um palco em tela cheia (<dialog>) com notebook e celular. Um arraste
// não abre nada; um clique (ou dois toques) abre o cliente. Setas e teclado trocam de cliente no palco,
// Esc e o botão voltar fecham, cada cliente tem endereço próprio (#id) e, no celular, o dedo desliza para
// os lados. Sem JavaScript, é uma lista com as capturas e o link de cada site.

const desktop = (testInfo) =>
  test.skip(testInfo.project.name !== 'desktop', 'O arraste com mouse é do computador.');
const celular = (testInfo) =>
  test.skip(testInfo.project.name !== 'celular', 'Só o perfil de celular tem toque.');

// Uma tela-botão que está inteira dentro do mural agora, e o centro dela na página.
async function telaVisivel(page) {
  const achada = await page.evaluate(() => {
    const mural = document.querySelector('[data-mural]').getBoundingClientRect();
    for (const el of document.querySelectorAll('.mural__tela[data-abrir]')) {
      const c = el.getBoundingClientRect();
      const dentro =
        c.left > mural.left + 40 &&
        c.right < mural.right - 40 &&
        c.top > mural.top + 40 &&
        c.bottom < mural.bottom - 40 &&
        c.top > 90;
      if (dentro && c.bottom < window.innerHeight - 90)
        return { id: el.dataset.id, x: c.left + c.width / 2, y: c.top + c.height / 2 };
    }
    return null;
  });
  expect(achada, 'nenhuma tela inteira à vista no mural').not.toBeNull();
  return achada;
}

const posicoes = (page) =>
  page.locator('.mural__tela').evaluateAll((els) => els.map((el) => el.style.transform));

async function irAoMural(page) {
  await page.goto('/trabalhos/');
  const mural = page.locator('[data-mural]');
  await expect(mural).toBeVisible();
  await mural.evaluate((el) =>
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80),
  );
  return mural;
}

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
    await expect(
      item.getByRole('link', { name: `Ver o site ${nome}`, includeHidden: true }),
    ).toHaveAttribute('href', /^https:\/\//);
  }
});

test('o mural tem uma tela-botão por aparelho de cada cliente e toma o lugar do índice', async ({
  page,
}) => {
  await irAoMural(page);
  await expect(page.locator('[data-indice]')).toBeHidden();
  const botoes = page.locator('.mural__tela[data-abrir]');
  await expect(botoes).toHaveCount(24);
  await expect(
    page.getByRole('button', { name: 'Abrir Choupana, Restaurante', exact: true }),
  ).toHaveCount(1);
  await expect(
    page.getByRole('button', { name: 'Abrir Choupana, Restaurante, versão para computador' }),
  ).toHaveCount(1);
  // As repetições que completam o mural ficam fora do Tab e dos leitores de tela.
  for (const extra of await page.locator('.mural__tela:not([data-abrir])').all()) {
    await expect(extra).toHaveAttribute('aria-hidden', 'true');
    await expect(extra).toHaveAttribute('tabindex', '-1');
  }
  await expect(page.locator('[data-dica]')).toBeVisible();
});

test('arrastar move o mural sem abrir nada; clicar numa tela abre o palco naquele cliente', async ({
  page,
}, testInfo) => {
  desktop(testInfo);
  const mural = await irAoMural(page);
  const antes = await posicoes(page);
  const caixa = await mural.boundingBox();
  const inicio = { x: caixa.x + caixa.width / 2, y: caixa.y + caixa.height / 2 };
  await page.mouse.move(inicio.x, inicio.y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i += 1) await page.mouse.move(inicio.x - i * 25, inicio.y - i * 10);
  await page.mouse.up();
  const palco = page.locator('dialog.palco');
  await expect(palco).toBeHidden();
  expect(await posicoes(page)).not.toEqual(antes);
  await expect(page.locator('[data-dica]')).toHaveClass(/mural__dica--usada/);

  await page.waitForTimeout(1500);
  const alvo = await telaVisivel(page);
  await page.mouse.click(alvo.x, alvo.y);
  await expect(palco).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`#${alvo.id}$`));
  await page.keyboard.press('ArrowRight');
  await expect(page).not.toHaveURL(new RegExp(`#${alvo.id}$`));
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(new RegExp(`#${alvo.id}$`));
  await page.keyboard.press('Escape');
  await expect(palco).toBeHidden();
  await expect(page).not.toHaveURL(/#/);
});

test('com mouse, passar sobre uma tela aproxima e mostra o nome', async ({ page }, testInfo) => {
  desktop(testInfo);
  await irAoMural(page);
  const alvo = await telaVisivel(page);
  await page.mouse.move(alvo.x, alvo.y);
  await page.mouse.move(alvo.x + 2, alvo.y + 2);
  const ativa = page.locator('.mural__tela--ativa');
  await expect(ativa).toHaveCount(1);
  await expect(ativa.locator('.mural__legenda')).toHaveCSS('opacity', '1');
});

test('pelo teclado: o Tab leva o mural até a tela focada, Enter abre e o foco volta a ela', async ({
  page,
}, testInfo) => {
  desktop(testInfo);
  await irAoMural(page);
  await page.locator('[data-filtros] button').last().focus();
  await page.keyboard.press('Tab');
  const focada = page.locator('.mural__tela:focus');
  await expect(focada).toHaveAttribute('data-abrir', /.+/);
  // O mural desliza até a tela ficar no meio dele.
  await expect
    .poll(async () => {
      const [m, t] = await Promise.all([
        page.locator('[data-mural]').boundingBox(),
        focada.boundingBox(),
      ]);
      return Math.abs(m.x + m.width / 2 - (t.x + t.width / 2));
    })
    .toBeLessThan(20);
  const id = await focada.getAttribute('data-id');
  await page.keyboard.press('Enter');
  await expect(page.locator('dialog.palco')).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`#${id}$`));
  await page.keyboard.press('Escape');
  await expect(page.locator(`.mural__tela[data-abrir][data-id="${id}"]`).first()).toBeFocused();
  // As setas movem o mural.
  const antes = await posicoes(page);
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => posicoes(page)).not.toEqual(antes);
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

test('o filtro apaga as telas de fora e o palco mostra só os clientes dele', async ({ page }) => {
  await irAoMural(page);
  await page.getByRole('button', { name: 'Comida' }).click();
  const dentro = await page
    .locator('[data-indice] .indice__item')
    .evaluateAll((els) => els.filter((el) => !el.hidden).map((el) => el.id));
  expect(dentro.length).toBeGreaterThan(0);
  expect(dentro.length).toBeLessThan(12);
  await expect(page.locator('.mural__tela[data-abrir]:not(.mural__tela--fora)')).toHaveCount(
    dentro.length * 2,
  );
  for (const apagada of await page.locator('.mural__tela--fora[data-abrir]').all()) {
    await expect(apagada).toHaveAttribute('tabindex', '-1');
  }
  await page
    .locator(`.mural__tela[data-abrir][data-id="${dentro[0]}"]`)
    .first()
    .evaluate((el) => el.click());
  await expect(page.locator('dialog.palco [data-total]')).toHaveText(
    String(dentro.length).padStart(2, '0'),
  );
});

test('com menos movimento, o mural não segue andando depois de soltar', async ({
  page,
}, testInfo) => {
  desktop(testInfo);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const mural = await irAoMural(page);
  const caixa = await mural.boundingBox();
  const x = caixa.x + caixa.width / 2;
  const y = caixa.y + caixa.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 6; i += 1) await page.mouse.move(x - i * 40, y);
  await page.mouse.up();
  const solto = await posicoes(page);
  await page.waitForTimeout(400);
  expect(await posicoes(page)).toEqual(solto);
});

test('no celular, o primeiro toque mostra o nome, o segundo abre, e o dedo desliza no palco', async ({
  page,
}, testInfo) => {
  celular(testInfo);
  await irAoMural(page);
  const alvo = await telaVisivel(page);
  await page.touchscreen.tap(alvo.x, alvo.y);
  await expect(page.locator('.mural__tela--ativa')).toHaveAttribute('data-id', alvo.id);
  const palco = page.locator('dialog.palco');
  await expect(palco).toBeHidden();
  await page.touchscreen.tap(alvo.x, alvo.y);
  await expect(palco).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`#${alvo.id}$`));
  const atual = Number(await palco.locator('[data-atual]').textContent());
  const total = Number(await palco.locator('[data-total]').textContent());
  const trilho = palco.locator('[data-trilho]');
  const largura = await trilho.evaluate((el) => el.clientWidth);
  const passo = atual < total ? largura : -largura;
  await trilho.evaluate((el, x) => el.scrollBy({ left: x, behavior: 'instant' }), passo);
  await expect(palco.locator('[data-atual]')).toHaveText(
    String(atual + Math.sign(passo)).padStart(2, '0'),
  );
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('o índice é uma lista com todos os sites e as capturas', async ({ page }) => {
    await page.goto('/trabalhos/');
    const itens = page.locator('[data-indice] .indice__item');
    await expect(itens).toHaveCount(12);
    await expect(itens.nth(11).locator('.indice__midia')).toBeVisible();
    await expect(page.locator('[data-filtros]')).toBeHidden();
    await expect(page.locator('[data-mural]')).toBeHidden();
  });
});

test('o mural não baixa as capturas inteiras: o notebook usa a miniatura e a lista sem JS fica escondida', async ({
  page,
}) => {
  const pedidas = [];
  page.on('request', (r) => {
    const url = new URL(r.url()).pathname;
    if (url.startsWith('/trabalhos/') && url.endsWith('.webp')) pedidas.push(url);
  });
  await irAoMural(page);
  await expect(page.locator('.mural__tela img[src]').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  // Fora do palco, nenhuma captura inteira de computador: só as miniaturas do topo do site.
  expect(pedidas.filter((u) => u.startsWith('/trabalhos/pc/'))).toEqual([]);
  expect(pedidas.some((u) => u.startsWith('/trabalhos/mural/'))).toBe(true);
});
