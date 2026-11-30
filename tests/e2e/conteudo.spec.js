import { test, expect } from '@playwright/test';

// Nenhuma página pode ir ao ar com um dado faltando, e o Sobre traz os dados do LinkedIn do dono.
const PAGINAS = [
  '/',
  '/projetos/glaux/',
  '/projetos/stroj/',
  '/projetos/kineo/',
  '/projetos/chase/',
];

test('nenhuma página tem placeholder {{PREENCHER}}', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Uma execução basta.');
  for (const caminho of PAGINAS) {
    await page.goto(caminho);
    expect(await page.content(), caminho).not.toContain('{{PREENCHER');
  }
});

test('o Sobre tem formatura, residência e idiomas do LinkedIn', async ({ page }) => {
  await page.goto('/');
  const sobre = page.locator('#sobre');
  await expect(sobre).toContainText('formatura prevista para 2028');
  await expect(sobre).toContainText('desde agosto de 2026');
  await expect(sobre.locator('.ficha__linha', { hasText: 'Idiomas' })).toContainText(
    'Inglês fluente',
  );
  await expect(sobre.locator('.sobre__texto p')).toHaveCount(4);
});
