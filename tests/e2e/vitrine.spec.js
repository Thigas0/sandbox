import { test, expect } from '@playwright/test';
import { PAGINAS as PAGINAS_DO_SITE } from '../../paginas.config.js';

// A vitrine de trabalhos da home (src/vitrine.js): três pares de notebook e celular, e o link para os 12
// em /trabalhos/ (tests/e2e/portfolio.spec.js). Na tela larga, com JavaScript, ela prende na tela e o scroll
// troca de cliente; na estreita, é um trilho que desliza para o lado; com menos movimento (tela larga) ou sem
// JavaScript é uma lista comum; a lupa de vidro só existe com mouse.
// O fundo da página fica fixo atrás de tudo.

const PAGINAS = [{ caminho: '/', clientes: 3 }];

for (const { caminho, clientes } of PAGINAS) {
  test(`cada cliente da vitrine tem a tela do computador e a do celular, com texto alternativo: ${caminho}`, async ({
    page,
  }) => {
    await page.goto(caminho);
    const itens = page.locator('[data-vitrine] .vitrine__item');
    await expect(itens).toHaveCount(clientes);
    for (let k = 0; k < clientes; k += 1) {
      const item = itens.nth(k);
      // O nome vem da legenda; com JavaScript ele é montado letra a letra e tem uma cópia para leitores de tela.
      const legenda = item.locator('.par__nome');
      const oculto = legenda.locator('.visualmente-oculto');
      const nome = (
        (await oculto.count()) ? await oculto.textContent() : await legenda.textContent()
      ).trim();
      expect(nome.length).toBeGreaterThan(2);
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
}

test('com JavaScript, a vitrine prende na tela e os controles levam a cada cliente', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Na tela estreita a vitrine desliza para o lado.');
  await page.goto('/');
  const trilho = page.locator('[data-vitrine]');
  await trilho.scrollIntoViewIfNeeded();
  await expect(trilho).toHaveClass(/vitrine--viva/);
  // Do começo da vitrine: o primeiro cliente na frente.
  await trilho.evaluate((el) =>
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY),
  );
  await expect(trilho.locator('[data-contador]')).toHaveText('01');
  const controles = trilho.locator('[data-controles]');
  await expect(controles).toBeVisible();
  // As setas existem em toda largura; os marcadores, só na tela larga.
  const proximo = controles.getByRole('button', { name: 'Próximo cliente' });
  await proximo.click();
  await expect(trilho.locator('[data-contador]')).toHaveText('02', { timeout: 10000 });
  await proximo.click();
  await expect(trilho.locator('[data-contador]')).toHaveText('03', { timeout: 10000 });
  const marcador = controles.getByRole('button', {
    name: 'Mostrar Fazenda Cafezal',
    includeHidden: true,
  });
  await expect(marcador).toHaveAttribute('aria-current', 'true');
  // O foco do teclado num cliente que não está na frente leva a página até ele.
  await trilho
    .locator('.vitrine__item')
    .nth(1)
    .getByRole('link', { name: 'Ver o site Choupana' })
    .focus();
  await expect(trilho.locator('[data-contador]')).toHaveText('02', { timeout: 10000 });
  // O nome é lido inteiro, mesmo montado letra a letra.
  await expect(trilho.locator('.vitrine__item').nth(2).locator('.par__nome')).toHaveText(
    /Fazenda Cafezal/,
  );
});

test('no celular, a vitrine desliza para o lado e não prende a tela', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'celular', 'Só a tela estreita tem o trilho deslizante.');
  await page.goto('/');
  const trilho = page.locator('[data-vitrine]');
  await trilho.scrollIntoViewIfNeeded();
  await expect(trilho).toHaveClass(/vitrine--deslizante/);
  await expect(trilho).not.toHaveClass(/vitrine--viva/);
  const palco = await trilho
    .locator('.vitrine__palco')
    .evaluate((el) => getComputedStyle(el).position);
  expect(palco).not.toBe('sticky');
  // A vitrine ocupa no máximo uma tela e meia de altura (antes, presa, eram mais de três).
  const altura = await trilho.evaluate((el) => el.offsetHeight / window.innerHeight);
  expect(altura).toBeLessThan(1.5);
  const contador = trilho.locator('[data-contador]');
  await expect(contador).toHaveText('01');
  await trilho.getByRole('button', { name: 'Próximo cliente' }).click();
  await expect(contador).toHaveText('02', { timeout: 10000 });
  // O dedo também passa: rolar o trilho para o lado troca o cliente da frente.
  await trilho
    .locator('.vitrine__lista')
    .evaluate((el) => el.scrollTo({ left: el.clientWidth * 2, behavior: 'instant' }));
  await expect(contador).toHaveText('03', { timeout: 10000 });
  await expect(
    trilho
      .locator('.vitrine__item')
      .nth(2)
      .getByRole('link', { name: 'Ver o site Fazenda Cafezal' }),
  ).toBeInViewport();
});

test('com menos movimento, a vitrine é uma lista comum, sem prender a tela', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'desktop',
    'Na tela estreita o trilho deslizante não tem movimento.',
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const trilho = page.locator('[data-vitrine]');
  await trilho.scrollIntoViewIfNeeded();
  await expect(trilho).not.toHaveClass(/vitrine--viva/);
  await expect(trilho.locator('[data-controles]')).toBeHidden();
  const palco = await trilho
    .locator('.vitrine__palco')
    .evaluate((el) => getComputedStyle(el).position);
  expect(palco).not.toBe('sticky');
  await expect(trilho.locator('.vitrine__item').nth(2)).toBeVisible();
});

test('a home mostra três clientes e leva aos doze em /trabalhos/', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-vitrine] .vitrine__item')).toHaveCount(3);
  await expect(
    page.locator('#trabalhos').getByRole('link', { name: 'Ver todos os trabalhos' }),
  ).toHaveAttribute('href', '/trabalhos/');
});

test('a lupa de vidro só aparece com mouse, sobre a tela do notebook', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'A lupa é só para mouse (pointer: fine).');
  await page.goto('/');
  const tela = page.locator('[data-vitrine] .vitrine__item').first().locator('[data-lupa]');
  await tela.scrollIntoViewIfNeeded();
  await expect(page.locator('[data-vitrine]')).toHaveClass(/vitrine--viva/);
  await expect(page.locator('.lupa')).toHaveCount(0);
  await tela.hover();
  await expect(tela.locator('.lupa.lupa--ativa')).toHaveCount(1);
  await expect(page.locator('.lupa')).toHaveAttribute('aria-hidden', 'true');
});

test('na tela de toque não existe lupa', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'celular', 'Só o perfil de celular tem toque.');
  await page.goto('/');
  const tela = page.locator('[data-vitrine] .vitrine__item').first().locator('[data-lupa]');
  await tela.scrollIntoViewIfNeeded();
  await tela.tap();
  await expect(page.locator('.lupa')).toHaveCount(0);
});

// As linhas de relevo (public/fundo/, geradas por scripts/gerar-relevo.mjs) ficam em duas camadas fixas;
// com menos movimento elas continuam lá, paradas.
test('o fundo da página fica fixo atrás de tudo, também com menos movimento', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const fundo = await page.evaluate(() => {
    const estilo = getComputedStyle(document.body, '::before');
    const relevo = document.querySelector('.relevo');
    const camadas = [...relevo.querySelectorAll('.relevo__camada')].map((c) => {
      const e = getComputedStyle(c);
      return { imagem: e.backgroundImage, animacao: e.animationName };
    });
    return {
      posicao: estilo.position,
      imagem: estilo.backgroundImage,
      relevo: getComputedStyle(relevo).position,
      camadas,
    };
  });
  expect(fundo.posicao).toBe('fixed');
  expect(fundo.imagem).toContain('gradient');
  expect(fundo.relevo).toBe('fixed');
  expect(fundo.camadas.map((c) => c.imagem)).toEqual([
    expect.stringContaining('/fundo/relevo-longe.svg'),
    expect.stringContaining('/fundo/relevo-meio.svg'),
  ]);
  for (const camada of fundo.camadas) expect(camada.animacao).toBe('none');
});

// Um cliente que ainda não entrou fica deslocado para o lado dentro do palco; sem corte, ele alargava
// a página no celular e a tela inteira encolhia.
for (const caminho of PAGINAS_DO_SITE) {
  test(`nenhuma página fica mais larga que a tela do celular: ${caminho}`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'celular', 'O teste é sobre a tela do celular.');
    await page.goto(caminho, { waitUntil: 'networkidle' });
    await page.mouse.wheel(0, 3000);
    await page.waitForTimeout(300);
    const { rolagem, tela } = await page.evaluate(() => ({
      rolagem: document.documentElement.scrollWidth,
      tela: document.documentElement.clientWidth,
    }));
    expect(rolagem).toBeLessThanOrEqual(tela);
  });
}
