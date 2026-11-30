import { progress } from './scene/progress.js';

// Tema: sem JavaScript vale o do sistema. Com JavaScript, o botão aparece, alterna entre claro e
// escuro e guarda a escolha (o script no <head> a aplica antes da primeira pintura).
const botaoTema = document.querySelector('.tema');
const sistemaEscuro = window.matchMedia('(prefers-color-scheme: dark)');

function temaAtual() {
  return document.documentElement.dataset.tema || (sistemaEscuro.matches ? 'escuro' : 'claro');
}

function mostrarTema() {
  botaoTema.setAttribute('aria-pressed', String(temaAtual() === 'escuro'));
}

if (botaoTema) {
  botaoTema.hidden = false;
  mostrarTema();
  botaoTema.addEventListener('click', () => {
    const novo = temaAtual() === 'escuro' ? 'claro' : 'escuro';
    document.documentElement.dataset.tema = novo;
    try {
      localStorage.setItem('tema', novo);
    } catch {
      // Sem armazenamento, a escolha vale só até sair da página.
    }
    mostrarTema();
  });
  sistemaEscuro.addEventListener('change', mostrarTema);
}

// Scroll: atualiza o progresso uma vez por quadro. O CSS lê --hero e --pagina, a cena lê `progress`.
// Só a home tem hero; nos estudos de caso o progresso do hero fica em 0.
const raiz = document.documentElement;
const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
let agendado = false;

function medir() {
  agendado = false;
  const maxScroll = Math.max(1, raiz.scrollHeight - window.innerHeight);
  if (hero) {
    const alturaHero = hero.offsetHeight || window.innerHeight;
    const novo = Math.min(1, Math.max(0, window.scrollY / alturaHero));
    if (novo !== progress.hero) {
      progress.hero = novo;
      raiz.style.setProperty('--hero', novo.toFixed(4));
      progress.aoMudar?.();
    }
  }
  progress.page = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  raiz.style.setProperty('--pagina', progress.page.toFixed(4));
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

// O Chromium dispara um pointermove sem movimento quando o layout muda sob o mouse parado, inclusive
// durante o carregamento. Ponteiro que não andou não é interação.
const interagiu = (evento) =>
  evento.type !== 'pointermove' || evento.movementX !== 0 || evento.movementY !== 0;

function carregarCena(evento) {
  if (!interagiu(evento)) return;
  gatilhos.forEach((tipo) => window.removeEventListener(tipo, carregarCena));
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

// Movimento de apoio: títulos que entram palavra por palavra e contadores que sobem até o número
// real. O HTML já traz tudo visível e com o valor final; o script só prepara o que ainda está abaixo
// da tela e anima quando entra nela, uma vez. Com menos movimento, nada disso roda.
const podeAnimar =
  !menosMovimento && 'IntersectionObserver' in window && 'animate' in Element.prototype;
const ENTRADA = 'cubic-bezier(0.16, 1, 0.3, 1)';
const abaixoDaTela = (el) => el.getBoundingClientRect().top > window.innerHeight;

function revelarTitulo(titulo) {
  titulo.querySelectorAll('.palavra').forEach((palavra, i) => {
    palavra.animate(
      [
        { opacity: 0, transform: 'translateY(0.4em)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 520, delay: Math.min(i * 70, 280), easing: ENTRADA, fill: 'backwards' },
    );
  });
  titulo.classList.remove('revelar');
}

function prepararTitulo(titulo) {
  const palavras = titulo.textContent.trim().split(/\s+/);
  titulo.textContent = '';
  palavras.forEach((texto, i) => {
    const palavra = document.createElement('span');
    palavra.className = 'palavra';
    palavra.textContent = texto;
    titulo.append(palavra, i < palavras.length - 1 ? ' ' : '');
  });
  titulo.classList.add('revelar');
}

const formatar = (valor, casas) =>
  valor.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });

// O leitor de tela lê sempre o número final; só a cópia visível conta.
function prepararContador(el) {
  const valor = el.getAttribute('value');
  const casas = (valor.split('.')[1] || '').length;
  const final = el.textContent;
  el.textContent = '';
  const lido = document.createElement('span');
  lido.className = 'visualmente-oculto';
  lido.textContent = final;
  const visto = document.createElement('span');
  visto.setAttribute('aria-hidden', 'true');
  visto.textContent = formatar(0, casas);
  el.append(lido, visto);
  el.dataset.casas = String(casas);
  el.dataset.final = final;
}

function contar(el) {
  const alvo = Number(el.getAttribute('value'));
  const casas = Number(el.dataset.casas);
  const visto = el.lastElementChild;
  const inicio = performance.now();
  const passo = (agora) => {
    const t = Math.min(1, (agora - inicio) / 900);
    visto.textContent = formatar(alvo * (1 - (1 - t) ** 4), casas);
    if (t < 1) requestAnimationFrame(passo);
    else el.textContent = el.dataset.final;
  };
  requestAnimationFrame(passo);
}

if (podeAnimar) {
  const titulos = [...document.querySelectorAll('.secao > h2, .estudo__parte > h2')].filter(
    abaixoDaTela,
  );
  const contadores = [
    ...document.querySelectorAll('.numeros data[value], .questao__resposta data[value]'),
  ].filter(abaixoDaTela);
  titulos.forEach(prepararTitulo);
  contadores.forEach(prepararContador);

  const observador = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        observador.unobserve(entrada.target);
        if (entrada.target.tagName === 'DATA') contar(entrada.target);
        else revelarTitulo(entrada.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  [...titulos, ...contadores].forEach((el) => observador.observe(el));

  // Na impressão não há scroll: o que ainda esperava a tela aparece no estado final.
  window.addEventListener('beforeprint', () => {
    titulos.forEach((titulo) => titulo.classList.remove('revelar'));
    contadores.forEach((el) => {
      if (el.dataset.final) el.textContent = el.dataset.final;
    });
  });
}

// Cursor de grafite e bolhas que grudam: só com mouse e sem preferência por menos movimento,
// carregados no primeiro movimento do mouse para não pesar na abertura da página.
const mouseFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function carregarInteracoes(evento) {
  if (evento.pointerType && evento.pointerType !== 'mouse') return;
  window.removeEventListener('pointermove', carregarInteracoes);
  import('./interacoes.js')
    .then(({ iniciarInteracoes }) => iniciarInteracoes(evento))
    .catch(() => {
      // Sem o cursor, o mouse do sistema continua funcionando normalmente.
    });
}

if (mouseFino && !menosMovimento) {
  window.addEventListener('pointermove', carregarInteracoes, { passive: true });
}
