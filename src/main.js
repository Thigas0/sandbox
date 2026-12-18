import { progresso } from './cena/progresso.js';
import { aCadaQuadro } from './quadro.js';
import './vidro/liquid-glass.js';
import './vidro/optica.js';
import './interacoes.js';
import './movimento.js';

// Rolagem, uma vez por quadro (src/quadro.js): lê a posição e atualiza `progresso`, que a cena lê, e
// --hero, que só a cena e o hero usam. --hero é gravado neles, não na raiz, para não invalidar o estilo
// da página inteira a cada quadro. A altura do hero fica guardada (muda com a janela, não com a rolagem).
const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
const comHero = [document.getElementById('cena'), hero].filter(Boolean);
let alturaHero = 1;
let heroEscrito = '';

const agendar = aCadaQuadro(
  () => {
    const y = window.scrollY;
    progresso.hero = hero ? Math.min(1, Math.max(0, y / alturaHero)) : 0;
    return y;
  },
  (y) => {
    const valor = progresso.hero.toFixed(4);
    if (valor !== heroEscrito) {
      heroEscrito = valor;
      for (const elemento of comHero) elemento.style.setProperty('--hero', valor);
    }
    header?.classList.toggle('site-header--rolado', y > 8);
  },
);
const aoRolar = () => {
  agendar();
  // A cena também acompanha o voo do celular até a vitrine; ela lê e desenha no mesmo quadro.
  progresso.aoMudar?.();
};
window.addEventListener('scroll', aoRolar, { passive: true });
if (hero) {
  // O observador avisa depois do layout, quando ler a altura não custa nada.
  new ResizeObserver(() => {
    alturaHero = hero.offsetHeight || window.innerHeight;
    aoRolar();
  }).observe(hero);
}
agendar();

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
