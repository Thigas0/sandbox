import { test, expect } from '@playwright/test';

// A home do starter: um hero com a cena (skill depth-scene) atrás do texto, um header sólido e
// justo, e as garantias que todo site novo herda (sem JavaScript, menos movimento, cena só depois da
// primeira interação, base de SEO). Ao trocar a página pelo site real, troque os textos esperados.

const temWebGL = (page) =>
  page.evaluate(() => {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  });
const chunkDaCena = (caminho) => /\/assets\/montar-[^/]+\.js$/.test(caminho);

test('a página inicial tem título, cabeçalho e navegação', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Site novo');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Site novo');
  await expect(page.getByRole('navigation', { name: 'Principal' })).toBeVisible();
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('o header, o texto do hero e a imagem da cena aparecem', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: 'Principal' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.cena__still')).toBeVisible();
  });
});

test('com menos movimento, a cena 3D não carrega e a imagem da cena fica', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.mouse.wheel(0, 200);
  await expect(page.locator('.cena__still')).toBeVisible();
  await expect(page.locator('#cena canvas')).toHaveCount(0);
  await expect(page.locator('#cena')).not.toHaveClass(/cena--3d/);
});

test('a cena só baixa o three.js depois da primeira interação e desenha num canvas só', async ({
  page,
}) => {
  const pedidos = [];
  page.on('request', (pedido) => pedidos.push(new URL(pedido.url()).pathname));
  await page.goto('/', { waitUntil: 'networkidle' });
  test.skip(!(await temWebGL(page)), 'Sem WebGL; a imagem da cena cobre esse caso.');
  expect(pedidos.filter(chunkDaCena)).toHaveLength(0);
  await expect(page.locator('#cena canvas')).toHaveCount(0);

  await page.mouse.wheel(0, 100);
  await expect(page.locator('#cena.cena--pronta')).toHaveCount(1, { timeout: 20000 });
  expect(pedidos.filter(chunkDaCena)).toHaveLength(1);
  await expect(page.locator('#cena canvas')).toHaveCount(1);
});

test('um pointermove sem movimento não carrega a cena; um scroll de verdade carrega', async ({
  page,
}) => {
  const pedidos = [];
  page.on('request', (pedido) => pedidos.push(new URL(pedido.url()).pathname));
  await page.goto('/', { waitUntil: 'networkidle' });
  test.skip(!(await temWebGL(page)), 'Sem WebGL; a imagem da cena cobre esse caso.');

  // O mesmo evento que o Chromium dispara quando o layout muda sob o mouse parado.
  await page.evaluate(() =>
    window.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse' })),
  );
  await page.waitForTimeout(500);
  expect(pedidos.filter(chunkDaCena)).toHaveLength(0);
  await expect(page.locator('#cena')).not.toHaveClass(/cena--3d/);

  await page.mouse.wheel(0, 100);
  await expect(page.locator('#cena')).toHaveClass(/cena--3d/);
});

test('o scroll avança o progresso e compacta o header', async ({ page }) => {
  await page.goto('/');
  const hero = () =>
    page.evaluate(() =>
      Number(getComputedStyle(document.documentElement).getPropertyValue('--hero')),
    );
  const antes = await hero();
  await page.mouse.wheel(0, 600);
  await expect(page.locator('.site-header')).toHaveClass(/site-header--rolado/);
  await expect.poll(hero).toBeGreaterThan(antes);
});

test('o header é sólido, sem desfoque, e abraça o conteúdo', async ({ page }) => {
  await page.goto('/');
  const estilo = await page.locator('.site-header__barra').evaluate((el) => {
    const s = getComputedStyle(el);
    return { blur: s.backdropFilter, largura: el.getBoundingClientRect().width };
  });
  expect(estilo.blur === 'none' || estilo.blur === '').toBe(true);
  expect(estilo.largura).toBeLessThan(page.viewportSize().width);
});

test('a base de SEO está no build: robots.txt, Open Graph e JSON-LD', async ({ page, request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain('User-agent: *');
  await page.goto('/');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Site novo');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    /\/cena\/cena-1440\.webp$/,
  );
  const jsonLd = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(jsonLd['@type']).toBe('WebSite');
});
