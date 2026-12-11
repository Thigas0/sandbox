import { test, expect } from '@playwright/test';
import { PAGINAS } from '../../paginas.config.js';

// Nenhuma página pode ir ao ar com um dado faltando. Ao escrever conteúdo que ainda depende do
// cliente, marque com {{PREENCHER: o que falta}}: este teste impede que a marca chegue à produção.
test('nenhuma página tem placeholder {{PREENCHER}}', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Uma execução basta.');
  for (const caminho of PAGINAS) {
    await page.goto(caminho);
    expect(await page.content(), caminho).not.toContain('{{PREENCHER');
  }
});
