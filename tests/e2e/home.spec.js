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
// O WebKit de celular (Safari do iPhone) não aceita roda do mouse; lá a rolagem vem do scroll.
const rolar = async (page, y) => {
  try {
    await page.mouse.wheel(0, y);
  } catch {
    await page.evaluate((d) => window.scrollBy(0, d), y);
  }
};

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
  await rolar(page, 200);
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

  await rolar(page, 100);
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

  await rolar(page, 100);
  await expect(page.locator('#cena')).toHaveClass(/cena--3d/);
});

test('o scroll avança o progresso e compacta o header', async ({ page }) => {
  await page.goto('/');
  const hero = () =>
    page.evaluate(() =>
      Number(getComputedStyle(document.documentElement).getPropertyValue('--hero')),
    );
  const antes = await hero();
  await rolar(page, 600);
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

// O axe não mede texto sobre imagem. Este teste lê os pixels da imagem estática atrás do título (com
// o mesmo enquadramento de object-fit: cover) e exige contraste de texto grande (3:1, WCAG AA) no
// pior ponto.
test('o título do hero tem contraste sobre a imagem da cena', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('.cena__still').evaluate((img) => img.decode());
  const pior = await page.evaluate(() => {
    const img = document.querySelector('.cena__still');
    const titulo = document.querySelector('.hero__texto h1');
    const caixa = img.getBoundingClientRect();
    // A caixa do texto em si, não a do bloco (o h1 ocupa a largura toda do container).
    const faixa = document.createRange();
    faixa.selectNodeContents(titulo);
    const alvo = faixa.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const escala = Math.max(caixa.width / img.naturalWidth, caixa.height / img.naturalHeight);
    const sobraX = (img.naturalWidth * escala - caixa.width) / 2;
    const sobraY = (img.naturalHeight * escala - caixa.height) / 2;
    const linear = (c) => {
      const v = c / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    const luminancia = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
    const cor = getComputedStyle(titulo).color.match(/\d+/g).slice(0, 3).map(Number);
    const lTexto = luminancia(cor);
    let menor = Infinity;
    for (let y = alvo.top + 2; y < alvo.bottom - 2; y += 6) {
      for (let x = alvo.left + 2; x < alvo.right - 2; x += 6) {
        const px = Math.floor((x - caixa.left + sobraX) / escala);
        const py = Math.floor((y - caixa.top + sobraY) / escala);
        const fundo = ctx.getImageData(px, py, 1, 1).data;
        const lFundo = luminancia([fundo[0], fundo[1], fundo[2]]);
        const razao = (Math.max(lTexto, lFundo) + 0.05) / (Math.min(lTexto, lFundo) + 0.05);
        menor = Math.min(menor, razao);
      }
    }
    return menor;
  });
  expect(pior).toBeGreaterThanOrEqual(3);
});
