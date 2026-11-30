import { exposicaoDa, mapaDoNo } from './cena/forma.js';
import { progresso } from './cena/progresso.js';

// Scroll: atualiza o progresso uma vez por quadro. O CSS lê --hero e --pagina; a cena lê `progresso`.
// O hero só existe na home; nos estudos de caso o progresso do hero fica em 0.
const raiz = document.documentElement;
const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
const segundos = document.querySelector('[data-expo]');
// A página inteira vale uma exposição de 30 s: o contador do painel só traduz o scroll em tempo.
const EXPOSICAO = 30;
let agendado = false;

// O mapa do percurso (só aparece em telas largas): o nó desta página visto de cima. O trecho exposto e
// o ponto da luz seguem o mesmo progresso que a cena, a partir do quanto o nó já abre exposto.
const estudoDaPagina = document.querySelector('.estudo[data-projeto]')?.dataset.projeto;
const exposicao = exposicaoDa(estudoDaPagina);
const mapa = document.querySelector('.painel__mapa');
const exposto = mapa?.querySelector('.painel__exposto');
const ponta = mapa?.querySelector('.painel__ponta');
const mapaVisivel = window.matchMedia('(min-width: 48rem)');
if (mapa) {
  const pontos = mapaDoNo(exposicao).map(([x, z]) => `${x.toFixed(1)} ${z.toFixed(1)}`);
  const d = `M${pontos.join('L')}`;
  mapa.querySelectorAll('path').forEach((caminho) => caminho.setAttribute('d', d));
}

function desenharMapa(pagina) {
  if (!mapa || !mapaVisivel.matches) return;
  const revelado = exposicao.inicio + (1 - exposicao.inicio) * pagina;
  exposto.style.strokeDashoffset = String(1 - revelado);
  const ponto = exposto.getPointAtLength(exposto.getTotalLength() * revelado);
  ponta.setAttribute('cx', ponto.x.toFixed(1));
  ponta.setAttribute('cy', ponto.y.toFixed(1));
}

const formatar = (valor, casas) =>
  valor.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });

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
    if (segundos) segundos.textContent = formatar(pagina * EXPOSICAO, 1);
    desenharMapa(pagina);
    progresso.aoMudar?.();
  }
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
mapaVisivel.addEventListener('change', () => desenharMapa(progresso.pagina));
desenharMapa(0);
medir();

// A cena dos rastros só carrega com WebGL e sem preferência por menos movimento, e só na primeira
// interação de verdade (scroll, toque, mouse ou tecla). Até lá, a imagem estática da mesma exposição
// cobre o hero, e a página abre sem baixar nem compilar o three.js.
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
  import('./cena/montar.js')
    .then(({ montarCena }) => montarCena(cena))
    .catch(() => {
      // Sem a cena, a imagem estática continua na tela.
    });
}

if (cena && !menosMovimento && temWebGL()) {
  gatilhos.forEach((tipo) => window.addEventListener(tipo, carregarCena, { passive: true }));
}

// O índice dos quatro projetos: no estudo de caso, o projeto da página; na home, o quadro que está no
// meio da tela.
const indice = [...document.querySelectorAll('.painel__indice a[data-projeto]')];
const estudo = document.querySelector('.estudo[data-projeto]');
if (estudo) {
  indice
    .find((link) => link.dataset.projeto === estudo.dataset.projeto)
    ?.setAttribute('aria-current', 'page');
}

const quadros = [...document.querySelectorAll('.quadro[data-projeto]')];
if (quadros.length && indice.length && 'IntersectionObserver' in window) {
  const acender = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        const link = indice.find((a) => a.dataset.projeto === entrada.target.dataset.projeto);
        link?.classList.toggle('aceso', entrada.isIntersecting);
      }
    },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  quadros.forEach((quadro) => acender.observe(quadro));
}

// Flash e contadores: o fato de cada seção acende quando entra na tela, e o número dele sobe até o
// valor real. O HTML já traz tudo visível e com o valor final; o script só prepara o que ainda está
// abaixo da tela e anima uma vez. Com menos movimento, nada disso roda.
const podeAnimar = !menosMovimento && 'IntersectionObserver' in window;
const abaixoDaTela = (el) => el.getBoundingClientRect().top > window.innerHeight;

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
  // As entradas presas ao scroll (CSS) só valem para o que começa abaixo da tela.
  document
    .querySelectorAll('.ficha__linha, .passos li, .etiquetas li')
    .forEach((el) => abaixoDaTela(el) && el.classList.add('entra'));

  const fatos = [...document.querySelectorAll('[data-fato]')].filter(abaixoDaTela);
  const contadores = [
    ...document.querySelectorAll('.fato data[value], .numeros data[value]'),
  ].filter(abaixoDaTela);
  contadores.forEach(prepararContador);

  // O flash espera o fato subir um pouco; o contador começa assim que aparece, para nunca ficar parado
  // num número que não é o real.
  const aoEntrar = (acao, rootMargin) => {
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue;
          observador.unobserve(entrada.target);
          acao(entrada.target);
        }
      },
      { rootMargin },
    );
    return observador;
  };
  const flash = aoEntrar((fato) => {
    fato.classList.add('fato--flash');
    progresso.flash?.();
  }, '0px 0px -15% 0px');
  const contador = aoEntrar(contar, '0px');
  fatos.forEach((el) => flash.observe(el));
  contadores.forEach((el) => contador.observe(el));

  // Na impressão não há scroll: os números que esperavam a tela aparecem no valor final.
  window.addEventListener('beforeprint', () => {
    contadores.forEach((el) => {
      if (el.dataset.final) el.textContent = el.dataset.final;
    });
  });
}

// Lanterna nos quadros: com mouse, um foco de luz segue o ponteiro dentro de cada projeto. O CSS
// desenha o foco; aqui só se escreve a posição.
const comMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (comMouse && !menosMovimento) {
  quadros.forEach((quadro) => {
    quadro.addEventListener(
      'pointermove',
      (evento) => {
        if (evento.pointerType !== 'mouse') return;
        const caixa = quadro.getBoundingClientRect();
        quadro.style.setProperty('--lx', `${evento.clientX - caixa.left}px`);
        quadro.style.setProperty('--ly', `${evento.clientY - caixa.top}px`);
        quadro.classList.add('lanterna');
      },
      { passive: true },
    );
    quadro.addEventListener('pointerleave', () => quadro.classList.remove('lanterna'));
  });
}

// Botões de e-mail: o link mailto só funciona com um app de e-mail configurado. Com a área de
// transferência disponível, o clique copia o endereço e avisa; sem ela, vale o mailto.
const aviso = document.createElement('p');
aviso.className = 'visualmente-oculto';
aviso.setAttribute('aria-live', 'polite');
document.body.append(aviso);

document.querySelectorAll('[data-copiar]').forEach((botao) => {
  const textoOriginal = botao.textContent;
  let volta = 0;
  botao.addEventListener('click', async (evento) => {
    if (!navigator.clipboard?.writeText) return;
    evento.preventDefault();
    try {
      await navigator.clipboard.writeText(botao.dataset.copiar);
    } catch {
      window.location.href = botao.href;
      return;
    }
    botao.style.minWidth = `${botao.offsetWidth}px`;
    botao.textContent = 'E-mail copiado';
    aviso.textContent = `E-mail ${botao.dataset.copiar} copiado.`;
    clearTimeout(volta);
    volta = setTimeout(() => {
      botao.textContent = textoOriginal;
      botao.style.minWidth = '';
    }, 2500);
  });
});
