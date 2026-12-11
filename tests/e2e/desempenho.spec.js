import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { coletarNoNavegador, montarCena, resumir } from '../../scripts/lib/quadros.mjs';

// O portão de desempenho da cena 3D: monta a cena como um visitante (uma interação de verdade), rola o
// hero por 6 s e falha se o quadro p95 passar do teto ou a mediana de fps cair abaixo do mínimo em
// quality-budgets.json ("cena"). O Chromium dos testes não tem GPU (SwiftShader), então os limites são
// de uma máquina lenta e as long tasks só são informadas (sem GPU a thread principal fica ocupada o
// tempo todo); a medição fina, na placa de vídeo, é scripts/medir-cena.mjs.
const { cena: teto } = JSON.parse(
  readFileSync(new URL('../../quality-budgets.json', import.meta.url), 'utf8'),
);

test('a cena 3D rola dentro do orçamento de quadros', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Uma medição basta.');
  const temWebGL = await page.evaluate(() =>
    Boolean(document.createElement('canvas').getContext('webgl2')),
  );
  test.skip(!temWebGL, 'Este navegador não tem WebGL; não há cena para medir.');
  test.setTimeout(60000);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await montarCena(page);
  await page.waitForTimeout(1000);

  const { intervalos, longas } = await page.evaluate(coletarNoNavegador, {
    duracao: 6000,
    rolar: true,
  });
  const quadros = resumir(intervalos);
  const longTasksMs = longas.reduce((soma, ms) => soma + ms, 0);
  const medido = `p95 ${quadros.p95.toFixed(1)} ms, ${quadros.fps.toFixed(1)} fps, long tasks ${longTasksMs.toFixed(0)} ms`;
  testInfo.annotations.push({ type: 'cena', description: medido });
  console.log(`desempenho da cena: ${medido}`);

  expect(quadros.p95, `quadro p95 (${medido})`).toBeLessThanOrEqual(teto.p95QuadroMs);
  expect(quadros.fps, `fps na mediana (${medido})`).toBeGreaterThanOrEqual(teto.fpsMinimo);
});
