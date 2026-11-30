// Cursor de grafite: um ponto que segue o mouse e, perto de um alvo (botão, bolha de questão, link
// de navegação), gruda no centro dele e vira um anel em volta. O mouse do sistema continua visível;
// o ponto é só um acompanhante (aria-hidden). Anima só transform e opacity.
const ALVOS = '.botao, .questao, .estudo__nav a, .estudo__links a, .tema, .site-header__barra a';
const TAMANHO = 12;

export function iniciarInteracoes(primeiroEvento) {
  const ponto = document.createElement('div');
  ponto.className = 'cursor';
  ponto.setAttribute('aria-hidden', 'true');
  document.body.append(ponto);

  let x = primeiroEvento?.clientX ?? window.innerWidth / 2;
  let y = primeiroEvento?.clientY ?? window.innerHeight / 2;
  let px = x;
  let py = y;
  let escala = 1;
  let alvo = null;
  let quadro = 0;

  function passo() {
    quadro = 0;
    let destinoX = x;
    let destinoY = y;
    let destinoEscala = 1;
    if (alvo?.isConnected) {
      const r = alvo.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      // O ponto puxa para o centro do alvo, mas ainda acompanha um pouco o mouse.
      destinoX = cx + (x - cx) * 0.18;
      destinoY = cy + (y - cy) * 0.18;
      destinoEscala = (Math.min(r.width, r.height) + 12) / TAMANHO;
    }
    px += (destinoX - px) * 0.3;
    py += (destinoY - py) * 0.3;
    escala += (destinoEscala - escala) * 0.25;
    ponto.style.transform = `translate3d(${px - TAMANHO / 2}px, ${py - TAMANHO / 2}px, 0) scale(${escala})`;
    const parado =
      Math.abs(destinoX - px) < 0.2 &&
      Math.abs(destinoY - py) < 0.2 &&
      Math.abs(destinoEscala - escala) < 0.01;
    if (!parado) quadro = requestAnimationFrame(passo);
  }

  function seguir(evento) {
    if (evento.pointerType !== 'mouse') return;
    x = evento.clientX;
    y = evento.clientY;
    const el = evento.target instanceof Element ? evento.target.closest(ALVOS) : null;
    alvo = el?.classList.contains('questao') ? el.querySelector('.questao__bolha') : el;
    ponto.classList.add('cursor--visivel');
    ponto.classList.toggle('cursor--preso', Boolean(alvo));
    if (!quadro) quadro = requestAnimationFrame(passo);
  }

  window.addEventListener('pointermove', seguir, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    ponto.classList.remove('cursor--visivel');
  });
  window.addEventListener(
    'scroll',
    () => {
      if (alvo && !quadro) quadro = requestAnimationFrame(passo);
    },
    { passive: true },
  );
  if (primeiroEvento) seguir(primeiroEvento);
}
