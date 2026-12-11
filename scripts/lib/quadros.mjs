/* global document, window, requestAnimationFrame */
// Medição dos quadros da cena 3D, compartilhada por scripts/medir-cena.mjs (medição fina, na GPU de
// verdade) e tests/e2e/desempenho.spec.js (o portão do verify.sh, no Chromium dos testes).

// Monta a cena como um visitante: uma interação de verdade, depois espera o canvas e o primeiro quadro.
// `.cena--pronta` é o marcador da cena atual; `.cena__camadas--pronta`, o de uma versão anterior.
export async function montarCena(pagina, { timeout = 30000 } = {}) {
  await pagina.keyboard.press('Shift');
  await pagina.waitForSelector('#cena.cena--3d canvas', { timeout });
  await pagina.waitForFunction(
    () => document.querySelector('.cena--pronta, .cena__camadas--pronta'),
    null,
    { timeout },
  );
}

// Roda no navegador (passe para page.evaluate). Mede o intervalo entre quadros por `duracao` ms,
// rolando o hero para baixo e para cima a cada 4 s quando `rolar` é verdadeiro, e soma as long tasks
// (tarefas acima de 50 ms na thread principal) do mesmo período.
export function coletarNoNavegador({ duracao, rolar }) {
  return new Promise((pronto) => {
    const hero = document.querySelector('.hero');
    const altura = hero ? hero.offsetHeight : window.innerHeight;
    const tempos = [];
    const longas = [];
    let observador = null;
    if (PerformanceObserver.supportedEntryTypes?.includes('longtask')) {
      observador = new PerformanceObserver((lista) => {
        for (const tarefa of lista.getEntries()) longas.push(tarefa.duration);
      });
      observador.observe({ type: 'longtask' });
    }
    let inicio;
    const quadro = (t) => {
      inicio ??= t;
      tempos.push(t);
      if (rolar) {
        const fase = ((t - inicio) % 4000) / 4000;
        const ida = fase < 0.5 ? fase * 2 : 2 - fase * 2;
        window.scrollTo(0, ida * altura * 0.9);
      }
      if (t - inicio < duracao) {
        requestAnimationFrame(quadro);
      } else {
        observador?.disconnect();
        pronto({ intervalos: tempos.slice(1).map((v, i) => v - tempos[i]), longas });
      }
    };
    requestAnimationFrame(quadro);
  });
}

// Resume os intervalos entre quadros: fps pela mediana, o quadro p95, a fração acima de 60 fps e
// quantos passaram de 50 ms.
export function resumir(intervalos) {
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
