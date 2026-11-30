import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// A ordem é a da página: do quadro mais recente para o mais antigo.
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
  const quadros = page.locator('#projetos ol.quadros > li');
  await expect(quadros).toHaveCount(PROJETOS.length);
  for (const [i, { slug, nome }] of PROJETOS.entries()) {
    const link = quadros.nth(i).getByRole('link', { name: nome, exact: true });
    await expect(link).toHaveAttribute('href', `/projetos/${slug}/`);
    // No pé do quadro, um "Saiba mais" leva ao mesmo estudo de caso.
    const mais = quadros.nth(i).getByRole('link', { name: `Saiba mais sobre o ${nome}` });
    await expect(mais).toHaveAttribute('href', `/projetos/${slug}/`);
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
    await expect(page.locator('#projetos ol.quadros > li')).toHaveCount(PROJETOS.length);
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

test('a cena só baixa o three.js depois da primeira interação e desenha num canvas só', async ({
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
  const cena = (caminho) => /\/assets\/montar-[^/]+\.js$/.test(caminho);
  expect(pedidos.filter(cena)).toHaveLength(0);

  await page.mouse.wheel(0, 100);
  // A cena avisa quando o primeiro quadro saiu; aí a imagem estática se apaga.
  await expect(page.locator('#cena.cena--pronta')).toHaveCount(1, { timeout: 20000 });
  await expect(page.locator('html')).toHaveClass(/cena-viva/);
  expect(pedidos.filter(cena)).toHaveLength(1);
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
  const cena = (caminho) => /\/assets\/montar-[^/]+\.js$/.test(caminho);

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

test('o scroll avança a exposição e compacta o header', async ({ page }) => {
  await page.goto('/');
  const pagina = () =>
    page.evaluate(() =>
      Number(getComputedStyle(document.documentElement).getPropertyValue('--pagina')),
    );
  const antes = await pagina();
  await page.mouse.wheel(0, 600);
  await expect(page.locator('.site-header')).toHaveClass(/site-header--rolado/);
  await expect.poll(pagina).toBeGreaterThan(antes);
});

test('no fim da página, o contador do painel chega aos 30 segundos', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'O painel só aparece em telas largas.');
  await page.goto('/');
  const segundos = page.locator('[data-expo]');
  await expect(segundos).toHaveText('0,0');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(segundos).toHaveText('30,0');
});

test('o mapa do percurso acende o trecho exposto e o ponto anda com o scroll', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'O painel só aparece em telas largas.');
  await page.goto('/');
  const exposto = page.locator('.painel__exposto');
  const ponta = page.locator('.painel__ponta');
  const falta = () => exposto.evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset));
  const onde = () => ponta.evaluate((el) => `${el.getAttribute('cx')},${el.getAttribute('cy')}`);
  // A home abre com metade do nó exposta; no fim da página, o percurso inteiro.
  await expect.poll(falta).toBeCloseTo(0.5, 2);
  const antes = await onde();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(falta).toBeCloseTo(0, 2);
  expect(await onde()).not.toBe(antes);
});

test('no desenho do mapa, o trecho exposto é laranja e o que falta é cinza', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'O painel só aparece em telas largas.');
  await page.goto('/');
  // Conta, na imagem do mapa, os pixels da cor do trecho exposto e os da cor do percurso que falta.
  const contar = async () => {
    const imagem = await page.locator('.painel__mapa').screenshot();
    return page.evaluate(async (base64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${base64}`;
      await img.decode();
      const tela = document.createElement('canvas');
      [tela.width, tela.height] = [img.width, img.height];
      const ctx = tela.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const { data } = ctx.getImageData(0, 0, tela.width, tela.height);
      let laranja = 0;
      let cinza = 0;
      for (let i = 0; i < data.length; i += 4) {
        const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
        if (r > 150 && g < 140 && b < 90) laranja += 1;
        else if (r > 40 && r < 120 && Math.abs(r - g) < 12 && Math.abs(g - b) < 16) cinza += 1;
      }
      return { laranja, cinza };
    }, imagem.toString('base64'));
  };
  const comeco = await contar();
  expect(comeco.laranja).toBeGreaterThan(10);
  expect(comeco.cinza).toBeGreaterThan(10);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(async () => (await contar()).cinza).toBeLessThan(comeco.cinza / 3);
});

test('o índice do painel acende o quadro que está no meio da tela', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'O painel só aparece em telas largas.');
  await page.goto('/');
  const indice = page.getByRole('navigation', { name: 'Os quatro projetos' });
  await expect(indice.locator('a.aceso')).toHaveCount(0);
  await page
    .locator('#quadro-stroj')
    .evaluate((quadro) => quadro.scrollIntoView({ block: 'center' }));
  await expect(indice.locator('a[data-projeto="stroj"]')).toHaveClass(/aceso/);
  await expect(indice.locator('a.aceso')).toHaveCount(1);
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

test('o botão de e-mail copia o endereço e avisa', async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Uma execução basta.');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  // Localiza pelo atributo, não pelo nome: o nome muda para "E-mail copiado" depois do clique.
  const botao = page.locator('.hero [data-copiar]');
  await expect(botao).toHaveText('Escrever e-mail');
  await botao.click();
  await expect(botao).toHaveText('E-mail copiado');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Thicosmo0705@gmail.com');
  await expect(page.locator('[aria-live="polite"]')).toContainText('Thicosmo0705@gmail.com');
  await expect(botao).toHaveText('Escrever e-mail', { timeout: 5000 });
});

test('com mouse, a lanterna acende no quadro sob o ponteiro', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Lanterna só com mouse.');
  await page.goto('/');
  const quadro = page.locator('#quadro-stroj');
  await quadro.scrollIntoViewIfNeeded();
  const caixa = await quadro.boundingBox();
  await page.mouse.move(caixa.x + 40, caixa.y + 40);
  await page.mouse.move(caixa.x + 120, caixa.y + 80, { steps: 3 });
  await expect(quadro).toHaveClass(/lanterna/);
  expect(await quadro.evaluate((el) => el.style.getPropertyValue('--lx'))).toBe('120px');
  await page.mouse.move(2, 2);
  await expect(quadro).not.toHaveClass(/lanterna/);
});

test.describe('com menos movimento', () => {
  test.use({ reducedMotion: 'reduce' });

  test('a lanterna não acende', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Lanterna só com mouse.');
    await page.goto('/');
    const quadro = page.locator('#quadro-stroj');
    await quadro.scrollIntoViewIfNeeded();
    const caixa = await quadro.boundingBox();
    await page.mouse.move(caixa.x + 60, caixa.y + 60, { steps: 3 });
    await expect(quadro).not.toHaveClass(/lanterna/);
  });
});

test('o conteúdo segue o que o dono pediu', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.fato__fonte')).toHaveCount(0);
  await expect(page.locator('.hero .fato')).toHaveText(
    'IA aplicada, sistemas multiagentes e desenvolvimento web.',
  );
  await expect(page.locator('.ficha__linha', { hasText: 'Residência' })).toContainText(
    'Residente em IA no programa da PUC-Campinas com o Instituto Eldorado, desde agosto de 2026',
  );
  const stack = page.locator('#stack');
  await expect(stack.getByText('Pydantic', { exact: true })).toHaveCount(0);
  await expect(stack.getByText('pytest', { exact: true })).toHaveCount(0);
  const tempo = page.locator('.tempo');
  await expect(tempo).toContainText('nível mais alto oferecido pela escola (C1)');
  await expect(tempo).toContainText('Projeto Integrador IV: Chase, no 4º semestre');
  await expect(tempo).toContainText('Projeto Integrador V: Kineo, no 5º semestre');
  await expect(tempo).not.toContainText('banca');
  await expect(page.locator('.site-footer')).not.toContainText('30/11/2026');
  await expect(page.locator('.quadro__pilha')).toHaveCount(4);
});
