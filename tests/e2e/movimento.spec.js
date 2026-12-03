import { test, expect } from '@playwright/test';

// O movimento de apoio nunca esconde conteúdo de vez: com menos movimento ele não roda, e com
// movimento tudo termina no estado final do HTML.

test.describe('com menos movimento', () => {
  test.use({ reducedMotion: 'reduce' });

  test('os números aparecem prontos e nada anima com o scroll', async ({ page }) => {
    await page.goto('/projetos/stroj/');
    await expect(page.locator('.numeros data[value="0.897"]')).toHaveText('0,897');
    const passo = page.locator('.passos li').first();
    await passo.scrollIntoViewIfNeeded();
    expect(await passo.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    // O fio de avanço já está cheio, sem animação.
    expect(await passo.evaluate((el) => getComputedStyle(el, '::after').transform)).toBe('none');
    const fato = page.locator('[data-fato="resultado"]');
    await fato.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await expect(fato).not.toHaveClass(/fato--flash/);
  });
});

test('um contador abaixo da tela sobe até o número real quando entra nela', async ({ page }) => {
  await page.goto('/projetos/stroj/');
  const total = page.locator('.numeros data[value="8716"]');
  // O leitor de tela lê o número final mesmo antes da animação.
  await expect(total).toContainText('8.716');
  await total.scrollIntoViewIfNeeded();
  await expect(total).toHaveText('8.716', { timeout: 4000 });
  await expect(total.locator('[aria-hidden="true"]')).toHaveCount(0);
});

test('o fato de uma seção acende quando entra na tela', async ({ page }) => {
  await page.goto('/');
  const fato = page.locator('[data-fato="stack"]');
  await expect(fato).not.toHaveClass(/fato--flash/);
  await fato.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await expect(fato).toHaveClass(/fato--flash/);
});

test('os quadros de um projeto se expõem um a um e terminam expostos no meio da tela', async ({
  page,
}) => {
  await page.goto('/');
  const passos = page.locator('#quadro-glaux .passos li');
  const fios = () =>
    passos.evaluateAll((lis) => lis.map((li) => getComputedStyle(li, '::after').transform));
  // Abaixo da tela, o fio de avanço ainda está vazio.
  expect(await fios()).toEqual(Array(3).fill('matrix(0, 0, 0, 1, 0, 0)'));
  await passos.last().evaluate((el) => el.scrollIntoView({ block: 'center' }));
  // No meio da tela: foco puxado até o fim, fio cheio e número aceso, nos três quadros.
  await expect
    .poll(() =>
      passos.evaluateAll((lis) =>
        lis.every((li) => {
          const corpo = getComputedStyle(li).filter;
          const fio = getComputedStyle(li, '::after').transform;
          const numero = getComputedStyle(li, '::before').filter;
          return (
            /^(none|blur\(0px\))$/.test(corpo) &&
            /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(fio) &&
            /^(none|brightness\(1\))$/.test(numero)
          );
        }),
      ),
    )
    .toBe(true);
});
