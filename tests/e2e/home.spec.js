import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// A ordem é a da página: da questão mais recente para a mais antiga.
const PROJETOS = [
  { slug: 'glaux', nome: 'Glaux' },
  { slug: 'stroj', nome: 'Stroj' },
  { slug: 'kineo', nome: 'Kineo' },
  { slug: 'chase', nome: 'Chase' },
];

test('a página inicial apresenta Thiago V. Cosmo com cabeçalho e navegação', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/^Thiago V\. Cosmo/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Thiago V. Cosmo');
  const nav = page.getByRole('navigation', { name: 'Principal' });
  await expect(nav).toBeVisible();
  for (const nome of ['Projetos', 'Sobre', 'Contato']) {
    await expect(nav.getByRole('link', { name: nome, exact: true })).toBeVisible();
  }
});

test('as seções da página inicial seguem o mapa do site', async ({ page }) => {
  await page.goto('/');
  const titulos = (await page.locator('main h2').allTextContents()).map((t) => t.trim());
  expect(titulos).toEqual(['Sobre', 'Projetos', 'Stack', 'Linha do tempo', 'Contato']);
});

test('os quatro projetos aparecem em ordem e levam aos estudos de caso', async ({ page }) => {
  await page.goto('/');
  const questoes = page.locator('#projetos ol.questoes > li');
  await expect(questoes).toHaveCount(PROJETOS.length);
  for (const [i, { slug, nome }] of PROJETOS.entries()) {
    const link = questoes.nth(i).getByRole('link', { name: nome, exact: true });
    await expect(link).toHaveAttribute('href', `/projetos/${slug}/`);
  }
});

test('o contato tem e-mail, LinkedIn e GitHub', async ({ page }) => {
  await page.goto('/');
  const contato = page.locator('#contato');
  await expect(contato.getByRole('link', { name: 'Thicosmo0705@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:Thicosmo0705@gmail.com',
  );
  await expect(contato.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/thiagocosmo',
  );
  await expect(contato.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/Thigas0',
  );
});

test('o colofão conta como o site foi verificado e aponta para o sandbox', async ({ page }) => {
  await page.goto('/');
  const rodape = page.locator('footer.site-footer');
  await expect(rodape.getByRole('heading', { name: 'Conferência' })).toBeVisible();
  await expect(rodape.getByRole('link', { name: /sandbox/ })).toHaveAttribute(
    'href',
    'https://github.com/Thigas0/sandbox',
  );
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

  test('o header, o texto do hero, a imagem da cena e os projetos aparecem', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: 'Principal' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.cena__still')).toBeVisible();
    await expect(page.locator('#projetos ol.questoes > li')).toHaveCount(PROJETOS.length);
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

test('a cena 3D pede o modelo só depois da primeira interação e desenha num canvas só', async ({
  page,
}) => {
  const pedidos = [];
  page.on('request', (pedido) => pedidos.push(new URL(pedido.url()).pathname));
  await page.goto('/', { waitUntil: 'networkidle' });
  const temWebGL = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  });
  test.skip(!temWebGL, 'Este navegador não tem WebGL; a imagem da cena cobre esse caso.');
  const modelo = (caminho) => caminho.endsWith('/assets/assunto/cena.glb');
  expect(pedidos.filter(modelo)).toHaveLength(0);

  await page.mouse.wheel(0, 100);
  // As camadas aparecem quando a mesa, o modelo e as texturas chegaram e o primeiro quadro saiu.
  await expect(page.locator('.cena__camadas--pronta')).toHaveCount(1, { timeout: 20000 });
  expect(pedidos.filter(modelo)).toHaveLength(1);
  await expect(page.locator('#cena canvas')).toHaveCount(1);
});

test('um pointermove sem movimento não carrega a cena 3D; um scroll de verdade carrega', async ({
  page,
}) => {
  const pedidos = [];
  page.on('request', (pedido) => pedidos.push(new URL(pedido.url()).pathname));
  await page.goto('/', { waitUntil: 'networkidle' });
  const temWebGL = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  });
  test.skip(!temWebGL, 'Este navegador não tem WebGL; a imagem da cena cobre esse caso.');
  const cena = (caminho) => /\/assets\/mount-[^/]+\.js$/.test(caminho);

  // O mesmo evento que o Chromium dispara quando o layout muda sob o mouse parado.
  await page.evaluate(() =>
    window.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse' })),
  );
  // Espera o tempo de a importação começar, se fosse começar.
  await page.waitForTimeout(500);
  expect(pedidos.filter(cena)).toHaveLength(0);
  await expect(page.locator('#cena')).not.toHaveClass(/cena--3d/);

  await page.mouse.wheel(0, 100);
  await expect(page.locator('#cena')).toHaveClass(/cena--3d/);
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
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    /^Thiago V\. Cosmo/,
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    /\/cena\/cena-1440\.webp$/,
  );
  const jsonLd = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  const tipos = jsonLd['@graph'].map((no) => no['@type']);
  expect(tipos).toEqual(['WebSite', 'Person']);
  const pessoa = jsonLd['@graph'][1];
  expect(pessoa.name).toBe('Thiago V. Cosmo');
  expect(pessoa.sameAs).toEqual([
    'https://github.com/Thigas0',
    'https://www.linkedin.com/in/thiagocosmo',
  ]);
});
