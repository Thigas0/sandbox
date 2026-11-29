import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('a página inicial carrega com título e cabeçalho', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Meu site');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Principal' })).toBeVisible();
});

test('o contador soma um a cada clique', async ({ page }) => {
  await page.goto('/');
  const botao = page.getByRole('button', { name: /Cliques/ });
  await botao.click();
  await botao.click();
  await expect(botao).toHaveText('Cliques: 2');
});

test('não há problemas de acessibilidade detectáveis (WCAG A/AA)', async ({ page }) => {
  await page.goto('/');
  const resultado = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(resultado.violations).toEqual([]);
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
  await expect(page.locator('.cena__still')).toBeVisible();
  await expect(page.locator('#cena canvas')).toHaveCount(0);
  await expect(page.locator('#cena')).not.toHaveClass(/cena--3d/);
});

test('com WebGL, a cena 3D só monta depois da primeira interação', async ({ page }) => {
  await page.goto('/');
  const temWebGL = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  });
  test.skip(!temWebGL, 'Este navegador não tem WebGL; a imagem da cena cobre esse caso.');
  await expect(page.locator('#cena canvas')).toHaveCount(0);
  await page.mouse.wheel(0, 100);
  await expect(page.locator('#cena')).toHaveClass(/cena--3d/);
  await expect(page.locator('#cena canvas').first()).toBeVisible();
});

test('o scroll move as camadas e compacta o header', async ({ page }) => {
  await page.goto('/');
  const antes = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--hero').trim(),
  );
  await page.mouse.wheel(0, 600);
  await expect(page.locator('.site-header')).toHaveClass(/site-header--rolado/);
  const depois = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--hero').trim(),
  );
  expect(Number(depois)).toBeGreaterThan(Number(antes));
});

test('o header é sólido, sem desfoque, e abraça o conteúdo', async ({ page }) => {
  await page.goto('/');
  const barra = page.locator('.site-header__barra');
  const estilo = await barra.evaluate((el) => {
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
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Meu site');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    /\/cena\/cena-1440\.webp$/,
  );
  const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(jsonLd)['@type']).toBe('WebSite');
});
