import { progress } from './scene/progress.js';

const botao = document.querySelector('#contador');
let cliques = 0;

botao.addEventListener('click', () => {
  cliques += 1;
  botao.textContent = `Cliques: ${cliques}`;
});

// Scroll: atualiza o progresso uma vez por quadro. O CSS lê --hero e --pagina, a cena lê `progress`.
const raiz = document.documentElement;
const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
let agendado = false;

function medir() {
  agendado = false;
  const alturaHero = hero.offsetHeight || window.innerHeight;
  const maxScroll = Math.max(1, raiz.scrollHeight - window.innerHeight);
  progress.hero = Math.min(1, Math.max(0, window.scrollY / alturaHero));
  progress.page = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  raiz.style.setProperty('--hero', progress.hero.toFixed(4));
  raiz.style.setProperty('--pagina', progress.page.toFixed(4));
  header.classList.toggle('site-header--rolado', window.scrollY > 8);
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

// A cena 3D só carrega com WebGL e sem preferência por menos movimento.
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

if (cena && !menosMovimento && temWebGL()) {
  import('./scene/mount.jsx')
    .then(({ mountScene }) => {
      mountScene(cena.querySelector('.cena__3d'));
      cena.classList.add('cena--3d');
    })
    .catch(() => {
      // Sem a cena, as camadas em CSS continuam na tela.
    });
}
