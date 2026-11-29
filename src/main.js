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

// A cena 3D só carrega com WebGL e sem preferência por menos movimento, e só na primeira interação
// (scroll, toque, mouse ou tecla). Até lá, a imagem estática da mesma cena cobre o hero, e a página
// abre sem baixar nem compilar o three.js.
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

function carregarCena() {
  gatilhos.forEach((evento) => window.removeEventListener(evento, carregarCena));
  import('./scene/mount.jsx')
    .then(({ mountScene }) => {
      mountScene(cena.querySelector('.cena__3d'));
      cena.classList.add('cena--3d');
    })
    .catch(() => {
      // Sem a cena, a imagem estática continua na tela.
    });
}

if (cena && !menosMovimento && temWebGL()) {
  gatilhos.forEach((evento) => window.addEventListener(evento, carregarCena, { passive: true }));
}
