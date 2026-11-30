import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGINAS = [
  '/',
  '/projetos/glaux/',
  '/projetos/stroj/',
  '/projetos/kineo/',
  '/projetos/chase/',
];

test('o botão de tema alterna entre claro e escuro e lembra a escolha', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const botao = page.getByRole('button', { name: 'Tema escuro' });
  await expect(botao).toBeVisible();
  await expect(botao).toHaveAttribute('aria-pressed', 'false');
  const fundoClaro = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  await botao.click();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  await expect(botao).toHaveAttribute('aria-pressed', 'true');
  const fundoEscuro = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(fundoEscuro).not.toBe(fundoClaro);

  await page.goto('/projetos/glaux/');
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  await expect(page.getByRole('button', { name: 'Tema escuro' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('o botão de tema não aparece e vale o tema do sistema', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(page.locator('.tema')).toBeHidden();
    const fundo = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    // O papel escuro ("folha carbono") tem luminosidade OKLCH de 0,2.
    const luminosidade = Number(fundo.match(/^oklch\(([\d.]+)/)?.[1]);
    expect(luminosidade).toBeLessThan(0.3);
  });
});

for (const caminho of PAGINAS) {
  test(`sem problemas de acessibilidade no tema escuro: ${caminho}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(caminho);
    const resultado = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(resultado.violations).toEqual([]);
  });

  test(`todo elemento focado pelo teclado mostra o foco: ${caminho}`, async ({ page }) => {
    test.skip(test.info().project.name !== 'desktop', 'Teclado físico só no desktop.');
    await page.goto(caminho);
    const vistos = new Set();
    for (let i = 0; i < 40; i += 1) {
      await page.keyboard.press('Tab');
      const foco = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const s = getComputedStyle(el);
        const dentroDaQuestao = el.closest('.questao');
        const anel = dentroDaQuestao ? getComputedStyle(dentroDaQuestao) : s;
        return {
          chave: `${el.tagName}|${el.getAttribute('href') || el.className}|${el.textContent.trim()}`,
          estilo: anel.outlineStyle,
          largura: parseFloat(anel.outlineWidth),
        };
      });
      if (!foco || vistos.has(foco.chave)) break;
      vistos.add(foco.chave);
      expect(foco.estilo, foco.chave).not.toBe('none');
      expect(foco.largura, foco.chave).toBeGreaterThanOrEqual(2);
    }
    expect(vistos.size).toBeGreaterThan(5);
  });
}
