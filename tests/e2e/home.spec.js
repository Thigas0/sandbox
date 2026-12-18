import { test, expect } from '@playwright/test';

// A home da GlassDoc: um hero com a cena (skill depth-scene) atrás do texto, um header sólido e
// justo, e as garantias do sandbox (sem JavaScript, menos movimento, cena só depois da primeira
// interação, base de SEO). Os textos esperados são os do site original (docs/glassdoc/inventario.json).

const temWebGL = (page) =>
  page.evaluate(() => {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  });
const chunkDaCena = (caminho) => /\/assets\/montar-[^/]+\.js$/.test(caminho);

test('a home não tem mais a faixa de clientes nem a seção antes e depois', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.faixa, [data-faixa]')).toHaveCount(0);
  await expect(page.locator('[data-comparacao], .comparador')).toHaveCount(0);
  await expect(page.getByText('Mesmo link na bio.')).toHaveCount(0);
  await expect(page.getByText('Sua página diz quem você é')).toHaveCount(0);
});

test('a página inicial tem título, cabeçalho e navegação', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('GlassDoc | Site, Google e sistema pra negócio em Campinas');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Seu negócio merece mais que um link na bio.',
  );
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

// O 3D existe só no hero e no voo até a vitrine: entregue o celular ao HTML, o canvas para de desenhar
// e some; ao voltar para o topo, ele reaparece.
test('a cena para de desenhar depois de entregar o celular à vitrine', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  test.skip(!(await temWebGL(page)), 'Sem WebGL; a imagem da cena cobre esse caso.');
  await page.mouse.wheel(0, 100);
  const cena = page.locator('#cena');
  await expect(cena).toHaveClass(/cena--pronta/, { timeout: 20000 });
  await expect(cena).not.toHaveClass(/cena--parada/);
  await page.locator('#como-funciona').evaluate((el) => el.scrollIntoView());
  await expect(cena).toHaveClass(/cena--parada/);
  await expect(page.locator('#cena canvas')).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(cena).not.toHaveClass(/cena--parada/);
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
      // O main.js grava --hero só em #cena e .hero, os únicos que o leem (evita invalidar a página toda).
      Number(getComputedStyle(document.querySelector('.hero')).getPropertyValue('--hero')),
    );
  const antes = await hero();
  await page.mouse.wheel(0, 600);
  await expect(page.locator('.site-header')).toHaveClass(/site-header--rolado/);
  await expect.poll(hero).toBeGreaterThan(antes);
});

// O cabeçalho é de vidro por pedido do cliente (exceção à regra do header sólido, registrada no
// DESIGN.md): pílula que abraça o conteúdo, com desfoque por trás e só três links no computador.
test('o header é uma pílula de vidro que abraça o conteúdo', async ({ page }, testInfo) => {
  await page.goto('/');
  const estilo = await page.locator('.site-header__barra').evaluate((el) => {
    const s = getComputedStyle(el);
    return { vidro: s.backdropFilter, largura: el.getBoundingClientRect().width };
  });
  expect(estilo.vidro).toContain('blur');
  expect(estilo.largura).toBeLessThan(page.viewportSize().width);
  if (testInfo.project.name === 'desktop') {
    await expect(page.locator('.site-header__links a')).toHaveText([
      'Trabalhos',
      'Serviços',
      'Dúvidas',
    ]);
  }
});

test('a base de SEO está no build: robots.txt, Open Graph e JSON-LD', async ({ page, request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain('User-Agent: *');
  await page.goto('/');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'GlassDoc | Site, Google e sistemas pro seu negócio',
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    /\/opengraph-image\.png$/,
  );
  const jsonLd = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  const tipos = jsonLd['@graph'].map((item) => item['@type']);
  expect(tipos).toContain('WebSite');
});

// O axe não mede texto sobre imagem. Este teste lê os pixels da imagem estática atrás do título (com
// o mesmo enquadramento de object-fit: cover), compõe a transparência dela sobre o fundo da página e
// exige contraste de texto grande (3:1, WCAG AA) no pior ponto.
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
    const base = getComputedStyle(document.documentElement)
      .backgroundColor.match(/\d+/g)
      .slice(0, 3)
      .map(Number);
    let menor = Infinity;
    for (let y = alvo.top + 2; y < alvo.bottom - 2; y += 6) {
      for (let x = alvo.left + 2; x < alvo.right - 2; x += 6) {
        const px = Math.floor((x - caixa.left + sobraX) / escala);
        const py = Math.floor((y - caixa.top + sobraY) / escala);
        const fundo = ctx.getImageData(px, py, 1, 1).data;
        const a = fundo[3] / 255;
        const lFundo = luminancia([0, 1, 2].map((i) => fundo[i] * a + base[i] * (1 - a)));
        const razao = (Math.max(lTexto, lFundo) + 0.05) / (Math.min(lTexto, lFundo) + 0.05);
        menor = Math.min(menor, razao);
      }
    }
    return menor;
  });
  expect(pior).toBeGreaterThanOrEqual(3);
});

// Curvatura no padrão da Apple: botões são cápsulas de verdade e, onde o navegador desenha cantos
// contínuos, cartões e aparelhos usam o canto contínuo (squircle).
test('botões são cápsulas e cartões usam o canto contínuo', async ({ page }) => {
  await page.goto('/');
  const botao = await page
    .locator('.hero .botao')
    .first()
    .evaluate((el) => ({
      raio: parseFloat(getComputedStyle(el).borderTopLeftRadius),
      altura: el.offsetHeight,
    }));
  expect(botao.raio).toBeGreaterThanOrEqual(botao.altura / 2);
  const suporta = await page.evaluate(() => CSS.supports('corner-shape', 'squircle'));
  test.skip(!suporta, 'Este navegador não desenha cantos contínuos.');
  for (const seletor of ['.plano', '.celular', '.notebook__tela']) {
    const forma = await page
      .locator(seletor)
      .first()
      .evaluate((el) => getComputedStyle(el).getPropertyValue('corner-shape').trim());
    // O valor computado de squircle é superellipse(2).
    expect(forma, seletor).toMatch(/^(squircle|superellipse\(2\))$/);
  }
});
