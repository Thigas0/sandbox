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

// Rolar não pode forçar o navegador a recalcular estilo e layout no meio do JavaScript (o "forced
// reflow" que travava a rolagem numa GPU integrada): as leituras de posição vêm antes de qualquer
// escrita, num só requestAnimationFrame, e as medidas que não mudam com a rolagem ficam guardadas.
// Grava um trace do Chrome enquanto rola o hero até a vitrine, um passo por quadro, e conta os
// recálculos que aconteceram dentro de código do site.
test('rolar o hero até a vitrine não força recálculo de layout', async ({
  page,
  browser,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'A cena e a vitrine presa são da tela larga.');
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await montarCena(page);
  await page.waitForTimeout(800);
  await browser.startTracing(page, {
    categories: [
      'devtools.timeline',
      'disabled-by-default-devtools.timeline',
      'disabled-by-default-devtools.timeline.stack',
    ],
  });
  const passos = 60;
  await page.evaluate(async (n) => {
    const fim = document.querySelector('[data-vitrine]').getBoundingClientRect().top;
    const passo = (window.scrollY + fim + window.innerHeight) / n;
    const quadro = () => new Promise((r) => requestAnimationFrame(() => r()));
    for (let i = 0; i < n; i++) {
      window.scrollBy(0, passo);
      await quadro();
    }
  }, passos);
  const eventos = JSON.parse((await browser.stopTracing()).toString()).traceEvents;
  const js = eventos.filter(
    (e) =>
      e.ph === 'X' &&
      ['FunctionCall', 'FireAnimationFrame', 'EventDispatch', 'TimerFire'].includes(e.name),
  );
  // Um recálculo é forçado quando acontece dentro de uma chamada de JavaScript; a pilha diz de quem.
  // As chamadas do próprio teste (avaliadas, sem arquivo) ficam de fora.
  const forcados = eventos
    .filter((e) => e.ph === 'X' && ['Layout', 'UpdateLayoutTree'].includes(e.name))
    .filter((l) =>
      js.some((f) => f.tid === l.tid && f.ts <= l.ts && l.ts + (l.dur || 0) <= f.ts + f.dur),
    )
    .map((l) => (l.args?.beginData?.stackTrace ?? l.args?.data?.stackTrace ?? [])[0])
    .filter((quadro) => quadro?.url?.includes('/assets/'))
    .map(
      (quadro) => `${quadro.url.split('/').pop()}:${quadro.columnNumber} (${quadro.functionName})`,
    );
  const medido = `${forcados.length} recálculos forçados em ${passos} quadros`;
  testInfo.annotations.push({ type: 'reflow', description: medido });
  console.log(`rolagem: ${medido}`);
  // Uma folga pequena para leituras pontuais (uma montagem, uma troca de cliente na vitrine).
  expect(forcados.length, `${medido}: ${[...new Set(forcados)].join(', ')}`).toBeLessThanOrEqual(6);
});

// Numa tela com escala do Windows (125%, 150%), largura × escala dá número quebrado. A cena não pode
// achar que mudou de tamanho a cada quadro e redimensionar o canvas (o "set width" que somava 279 ms
// numa gravação com Intel UHD): mudar a largura de um canvas recria o buffer de desenho da GPU.
test('rolar com escala de tela fracionária não redimensiona canvas a cada quadro', async ({
  browser,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Uma medição basta.');
  // 1227 × 1,25 = 1533,75 e 763 × 1,25 = 953,75: arredondar e truncar dão números diferentes.
  const contexto = await browser.newContext({
    viewport: { width: 1227, height: 763 },
    deviceScaleFactor: 1.25,
  });
  const page = await contexto.newPage();
  const temWebGL = await page.evaluate(() =>
    Boolean(document.createElement('canvas').getContext('webgl2')),
  );
  test.skip(!temWebGL, 'Este navegador não tem WebGL; não há cena para medir.');
  await page.addInitScript(() => {
    const proto = HTMLCanvasElement.prototype;
    const largura = Object.getOwnPropertyDescriptor(proto, 'width');
    window.__larguras = 0;
    Object.defineProperty(proto, 'width', {
      ...largura,
      set(valor) {
        window.__larguras++;
        largura.set.call(this, valor);
      },
    });
  });
  await page.goto('/');
  await montarCena(page);
  await page.waitForTimeout(500);
  const antes = await page.evaluate(() => window.__larguras);
  await page.evaluate(async () => {
    const quadro = () => new Promise((r) => requestAnimationFrame(() => r()));
    for (let i = 0; i < 40; i++) {
      window.scrollBy(0, 12);
      await quadro();
    }
  });
  const durante = (await page.evaluate(() => window.__larguras)) - antes;
  await contexto.close();
  expect(durante, `${durante} mudanças de largura de canvas em 40 quadros`).toBeLessThanOrEqual(2);
});
