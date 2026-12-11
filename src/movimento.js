import { progresso } from './cena/progresso.js';

// O movimento da página que não cabe no CSS: a faixa de clientes andando com o scroll, o ponteiro (as
// etiquetas do hero e a cena 3D seguem o mouse) e os botões principais "magnéticos". Tudo some com o
// pedido de menos movimento; ponteiro e ímã só existem com mouse de verdade.

const raiz = document.documentElement;
const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const comMouse = window.matchMedia('(pointer: fine)').matches;

// Faixa de clientes: uma cópia dos nomes (escondida dos leitores de tela) fecha o laço, e o scroll
// empurra a fileira para o lado. Sem scroll, ela fica parada.
const faixa = document.querySelector('[data-faixa]');
if (faixa && !menosMovimento) {
  for (const item of [...faixa.children]) {
    const copia = item.cloneNode(true);
    copia.setAttribute('aria-hidden', 'true');
    faixa.append(copia);
  }
  faixa.parentElement.classList.add('faixa--viva');
  let agendado = false;
  const mover = () => {
    agendado = false;
    const metade = faixa.scrollWidth / 2 || 1;
    const x = -((window.scrollY * 0.45) % metade);
    faixa.style.setProperty('--faixa', `${x.toFixed(1)}px`);
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!agendado) {
        agendado = true;
        requestAnimationFrame(mover);
      }
    },
    { passive: true },
  );
  mover();
}

if (comMouse && !menosMovimento) {
  // Ponteiro: suavizado num laço que para sozinho quando ele chega no lugar.
  const hero = document.querySelector('.hero');
  const alvo = { x: 0, y: 0 };
  const atual = { x: 0, y: 0 };
  let laco = 0;
  const passo = () => {
    atual.x += (alvo.x - atual.x) * 0.12;
    atual.y += (alvo.y - atual.y) * 0.12;
    const parado = Math.abs(alvo.x - atual.x) < 0.001 && Math.abs(alvo.y - atual.y) < 0.001;
    if (parado) Object.assign(atual, alvo);
    hero?.style.setProperty('--px', atual.x.toFixed(3));
    hero?.style.setProperty('--py', (-atual.y).toFixed(3));
    laco = parado ? 0 : requestAnimationFrame(passo);
  };
  window.addEventListener(
    'pointermove',
    (evento) => {
      if (evento.pointerType !== 'mouse') return;
      alvo.x = (evento.clientX / window.innerWidth) * 2 - 1;
      alvo.y = -((evento.clientY / window.innerHeight) * 2 - 1);
      progresso.ponteiro = { x: alvo.x, y: alvo.y };
      progresso.aoMudar?.();
      laco ||= requestAnimationFrame(passo);
    },
    { passive: true },
  );
  raiz.addEventListener('pointerleave', () => {
    alvo.x = 0;
    alvo.y = 0;
    progresso.ponteiro = null;
    progresso.aoMudar?.();
    laco ||= requestAnimationFrame(passo);
  });

  // Botões magnéticos: puxam até 6 px na direção do cursor e voltam com a transição do CSS.
  for (const botao of document.querySelectorAll('.botao--ima')) {
    botao.addEventListener('pointermove', (evento) => {
      const caixa = botao.getBoundingClientRect();
      const dx = evento.clientX - (caixa.left + caixa.width / 2);
      const dy = evento.clientY - (caixa.top + caixa.height / 2);
      botao.style.setProperty('--ima-x', `${Math.max(-6, Math.min(6, dx * 0.12)).toFixed(1)}px`);
      botao.style.setProperty('--ima-y', `${Math.max(-6, Math.min(6, dy * 0.25)).toFixed(1)}px`);
    });
    botao.addEventListener('pointerleave', () => {
      botao.style.setProperty('--ima-x', '0px');
      botao.style.setProperty('--ima-y', '0px');
    });
  }
}
