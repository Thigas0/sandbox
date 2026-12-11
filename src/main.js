import { progresso } from './cena/progresso.js';
import './vidro/liquid-glass.js';
import './vidro/optica.js';
import './interacoes.js';
import './movimento.js';

// Scroll: atualiza o progresso uma vez por quadro. O CSS lê --hero e --pagina; a cena lê `progresso`.
const raiz = document.documentElement;
const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
let agendado = false;

function medir() {
  agendado = false;
  const maxScroll = Math.max(1, raiz.scrollHeight - window.innerHeight);
  const pagina = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  const alturaHero = hero ? hero.offsetHeight || window.innerHeight : 1;
  const noHero = hero ? Math.min(1, Math.max(0, window.scrollY / alturaHero)) : 0;
  if (pagina !== progresso.pagina || noHero !== progresso.hero) {
    progresso.pagina = pagina;
    progresso.hero = noHero;
    raiz.style.setProperty('--pagina', pagina.toFixed(4));
    raiz.style.setProperty('--hero', noHero.toFixed(4));
  }
  // A cena também acompanha o voo do celular até a vitrine, que depende de onde a vitrine está.
  progresso.aoMudar?.();
  header?.classList.toggle('site-header--rolado', window.scrollY > 8);
}

window.addEventListener(
  'scroll',
  () => {
    if (!agendado) {
      agendado = true;
      requestAnimationFrame(medir);
    }
  },
  { passive: true },
);
window.addEventListener('resize', medir);
medir();

// O portfólio de /trabalhos/ (índice e palco) carrega já: o índice é o primeiro conteúdo da página.
const indice = document.querySelector('[data-indice]');
if (indice) import('./portfolio.js').then(({ montarPortfolio }) => montarPortfolio(indice));

// A vitrine (src/vitrine.js) só carrega quando chega a uma tela e meia de distância.
const vitrines = document.querySelectorAll('[data-vitrine]');
if (vitrines.length && 'IntersectionObserver' in window) {
  const observador = new IntersectionObserver(
    (entradas) => {
      if (!entradas.some((e) => e.isIntersecting)) return;
      observador.disconnect();
      import('./vitrine.js').then(({ montarVitrine }) => vitrines.forEach(montarVitrine));
    },
    { rootMargin: '150% 0px' },
  );
  vitrines.forEach((v) => observador.observe(v));
}

// A cena 3D só carrega com WebGL e sem preferência por menos movimento, e só na primeira interação de
// verdade (scroll, toque, mouse ou tecla). Até lá, a imagem estática do primeiro quadro cobre o hero, e
// a página abre sem baixar nem compilar o three.js.
function temWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

const cena = document.querySelector('#cena');
const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const gatilhos = ['scroll', 'pointermove', 'touchstart', 'keydown'];

// O Chromium dispara um pointermove sem movimento quando o layout muda sob o mouse parado, inclusive
// durante o carregamento. Ponteiro que não andou não é interação.
const interagiu = (evento) =>
  evento.type !== 'pointermove' || evento.movementX !== 0 || evento.movementY !== 0;

function carregarCena(evento) {
  if (!interagiu(evento)) return;
  gatilhos.forEach((tipo) => window.removeEventListener(tipo, carregarCena));
  progresso.alvo = document.querySelector('[data-alvo-celular]');
  import('./cena/montar.js')
    .then(({ montarCena }) => montarCena(cena))
    .catch(() => {
      // Sem a cena, a imagem estática continua na tela.
    });
}

if (cena && !menosMovimento && temWebGL()) {
  gatilhos.forEach((tipo) => window.addEventListener(tipo, carregarCena, { passive: true }));
}
