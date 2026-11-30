// Mede o custo da cena 3D do hero num navegador com GPU de verdade (o seu computador, não a nuvem).
// Uso: node scripts/medir-cena.mjs [--cpu 4] [--sem-janela] <url> [<url> ...]
//
// Abre cada URL no Chrome instalado (ou no Chromium do Playwright), com janela, em 1440 x 900. Monta a
// cena, rola o hero para baixo e para cima por 8 segundos e mede o intervalo entre quadros. Imprime o
// renderer do WebGL (se aparecer "SwiftShader", não houve GPU e o número não vale) e uma tabela com
// quadros por segundo (mediana), quadro p95 e a fração de quadros acima de 16,7 ms (60 fps).
// --cpu N deixa o processador N vezes mais lento (como um notebook ou celular mais fraco).
// --sem-janela roda sem janela, só para testar o script: em geral sem GPU.
// O código dentro de page.evaluate roda no navegador.
/* global document, window, requestAnimationFrame */
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
let cpu = 1;
let semJanela = false;
const urls = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--cpu') cpu = Number(args[++i]);
  else if (args[i] === '--sem-janela') semJanela = true;
  else urls.push(args[i]);
}
if (!urls.length || !(cpu >= 1)) {
  console.log('Uso: node scripts/medir-cena.mjs [--cpu 4] [--sem-janela] <url> [<url> ...]');
  process.exit(1);
}

async function abrirNavegador() {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined;
  if (executablePath) return chromium.launch({ executablePath, headless: semJanela });
  try {
    return await chromium.launch({ channel: 'chrome', headless: semJanela });
  } catch {
    return chromium.launch({ headless: semJanela });
  }
}

function resumir(intervalos) {
  const ordenados = [...intervalos].sort((a, b) => a - b);
  const quantil = (q) =>
    ordenados[Math.min(ordenados.length - 1, Math.floor(q * ordenados.length))];
  const acima = intervalos.filter((ms) => ms > 17.2).length / intervalos.length;
  return {
    fps: 1000 / quantil(0.5),
    p95: quantil(0.95),
    acima,
    longos: intervalos.filter((ms) => ms > 50).length,
  };
}

const navegador = await abrirNavegador();
const linhas = [];
for (const url of urls) {
  const pagina = await navegador.newPage({ viewport: { width: 1440, height: 900 } });
  if (cpu > 1) {
    const cdp = await pagina.context().newCDPSession(pagina);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  }
  await pagina.goto(url, { waitUntil: 'networkidle' });
  const renderer = await pagina.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl');
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'sem WebGL';
  });
  // A cena monta na primeira interação; a versão nova avisa quando o primeiro quadro saiu.
  await pagina.keyboard.press('Shift');
  await pagina.waitForSelector('#cena.cena--3d canvas', { timeout: 30000 });
  // `.cena--pronta` é o marcador da cena atual; `.cena__camadas--pronta`, o da versão anterior (para
  // comparar as duas).
  await pagina.waitForFunction(
    () => document.querySelector('.cena--pronta, .cena__camadas--pronta'),
    null,
    { timeout: 30000 },
  );
  await pagina.waitForTimeout(2000);

  const medicao = await pagina.evaluate(async () => {
    const coletar = (duracao, rolar) =>
      new Promise((pronto) => {
        const hero = document.querySelector('.hero');
        const altura = hero ? hero.offsetHeight : window.innerHeight;
        const tempos = [];
        let inicio;
        const quadro = (t) => {
          inicio ??= t;
          tempos.push(t);
          if (rolar) {
            const fase = ((t - inicio) % 4000) / 4000;
            const ida = fase < 0.5 ? fase * 2 : 2 - fase * 2;
            window.scrollTo(0, ida * altura * 0.9);
          }
          if (t - inicio < duracao) requestAnimationFrame(quadro);
          else pronto(tempos.slice(1).map((v, i) => v - tempos[i]));
        };
        requestAnimationFrame(quadro);
      });
    const parada = await coletar(1500, false);
    const rolando = await coletar(8000, true);
    window.scrollTo(0, 0);
    return { parada, rolando };
  });
  const base = resumir(medicao.parada);
  const r = resumir(medicao.rolando);
  linhas.push({ url, renderer, monitorHz: base.fps, ...r });
  await pagina.close();
}
await navegador.close();

console.log(`\nCPU: ${cpu === 1 ? 'sem limitação' : `${cpu}x mais lenta`}\n`);
console.log(
  '| URL | Renderer | Monitor | fps (mediana) | quadro p95 | acima de 16,7 ms | acima de 50 ms |',
);
console.log('| :- | :- | -: | -: | -: | -: | -: |');
for (const l of linhas) {
  console.log(
    `| ${l.url} | ${l.renderer} | ${l.monitorHz.toFixed(0)} Hz | ${l.fps.toFixed(1)} | ` +
      `${l.p95.toFixed(1)} ms | ${(l.acima * 100).toFixed(1)}% | ${l.longos} |`,
  );
}
if (linhas.some((l) => /swiftshader/i.test(l.renderer))) {
  console.log(
    '\nAtenção: o renderer é SwiftShader (sem GPU). Esses números não medem a placa de vídeo.',
  );
}
