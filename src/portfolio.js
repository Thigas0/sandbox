// O portfólio em /trabalhos/: um índice dos clientes e um palco em tela cheia. Sem JavaScript, o índice é
// uma lista com as capturas e o link de cada site. Com este módulo:
// - cada nome vira um botão que abre o palco (<dialog>) naquele cliente;
// - no palco, os clientes ficam lado a lado num trilho com scroll-snap: desliza com o dedo, as setas e
//   as teclas ← → trocam, Esc fecha, e a tela do notebook rola o site de verdade;
// - cada cliente tem endereço próprio (/trabalhos/#barbearia), que abre o palco direto; o botão voltar
//   do navegador fecha;
// - com mouse, passar sobre um nome mostra o site num celular que segue o ponteiro (sem ele com menos
//   movimento).
// Os valores dinâmicos vão por setProperty (a CSP bloqueia style inline).

import { observarVidro } from './vidro/optica.js';

const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const comMouse = window.matchMedia('(pointer: fine) and (min-width: 62.5em)');

const icone = (id) =>
  `<svg class="icone" aria-hidden="true" focusable="false"><use href="#${id}"></use></svg>`;

function dadosDe(item) {
  const [pc, cel] = item.querySelectorAll('img');
  const link = item.querySelector('.indice__site');
  return {
    id: item.id,
    nome: item.querySelector('[data-nome]').textContent.trim(),
    ramo: item.querySelector('.indice__ramo').textContent.trim(),
    tipo: item.querySelector('.indice__tipo').textContent.trim(),
    href: link.href,
    pc: { src: pc.getAttribute('src'), alt: pc.alt },
    cel: { src: cel.getAttribute('src'), alt: cel.alt },
  };
}

function criarPalco() {
  const palco = document.createElement('dialog');
  palco.className = 'palco';
  palco.setAttribute('aria-label', 'Trabalhos');
  palco.innerHTML = `
    <div class="palco__barra">
      <p class="palco__contador"><span data-atual>01</span> / <span data-total>12</span></p>
      <button type="button" class="palco__fechar lg lg--backdrop" aria-label="Fechar" data-fechar>
        ${icone('i-mais')}
      </button>
    </div>
    <div class="palco__trilho" data-trilho></div>
    <button type="button" class="palco__seta palco__seta--anterior lg lg--backdrop"
      aria-label="Cliente anterior" data-passo="-1">${icone('i-seta-esquerda')}</button>
    <button type="button" class="palco__seta palco__seta--proxima lg lg--backdrop"
      aria-label="Próximo cliente" data-passo="1">${icone('i-seta-direita')}</button>
    <p class="visualmente-oculto" aria-live="polite" data-anuncio></p>`;
  document.body.append(palco);
  observarVidro(palco);
  return palco;
}

function slide(d, k, n) {
  const s = document.createElement('section');
  s.className = 'palco__slide';
  s.dataset.id = d.id;
  s.setAttribute('aria-roledescription', 'slide');
  s.setAttribute('aria-label', `${d.nome}, ${k + 1} de ${n}`);
  s.innerHTML = `
    <div class="palco__aparelhos">
      <div class="notebook palco__notebook">
        <div class="notebook__tela palco__rolagem" tabindex="0"
          aria-label="Site de ${d.nome} no computador. Role para ver a página inteira.">
          <img class="notebook__site" width="1200" height="3000" loading="lazy" decoding="async"
            draggable="false" />
        </div>
      </div>
      <div class="celular palco__celular">
        <img class="celular__tela" width="600" height="1218" loading="lazy" decoding="async"
          draggable="false" />
      </div>
    </div>
    <div class="palco__legenda">
      <h2 class="palco__nome"></h2>
      <p class="palco__ramo"></p>
      <p class="palco__tipo"></p>
      <p class="palco__dica">Role a tela do notebook para ver o site inteiro.</p>
      <a class="botao botao--vidro lg" target="_blank" rel="noopener noreferrer"
        >Ver o site<span class="visualmente-oculto"></span>${icone('i-externo')}</a>
    </div>`;
  const [pc, cel] = s.querySelectorAll('img');
  pc.src = d.pc.src;
  pc.alt = d.pc.alt;
  cel.src = d.cel.src;
  cel.alt = d.cel.alt;
  s.querySelector('.palco__ramo').textContent = d.ramo;
  s.querySelector('.palco__nome').textContent = d.nome;
  s.querySelector('.palco__tipo').textContent = d.tipo;
  const link = s.querySelector('a');
  link.href = d.href;
  link.querySelector('.visualmente-oculto').textContent = ` ${d.nome}`;
  return s;
}

// Um celular pequeno que segue o ponteiro com mola e inclina conforme a velocidade.
function montarPrevia(lista) {
  const previa = document.createElement('div');
  previa.className = 'previa';
  previa.setAttribute('aria-hidden', 'true');
  previa.innerHTML = '<div class="celular"><img class="celular__tela" alt="" /></div>';
  document.body.append(previa);
  const img = previa.querySelector('img');
  let alvo = { x: 0, y: 0 };
  let pos = null;
  let rodando = false;
  let ativo = false;
  const passo = () => {
    const dx = alvo.x - pos.x;
    pos.x += dx * 0.18;
    pos.y += (alvo.y - pos.y) * 0.18;
    previa.style.setProperty('--px', `${pos.x.toFixed(1)}px`);
    previa.style.setProperty('--py', `${pos.y.toFixed(1)}px`);
    previa.style.setProperty('--giro', `${Math.max(-12, Math.min(12, dx * 0.12)).toFixed(2)}deg`);
    if (ativo || Math.abs(dx) > 0.5) requestAnimationFrame(passo);
    else rodando = false;
  };
  lista.addEventListener('pointermove', (evento) => {
    if (evento.pointerType !== 'mouse' || !comMouse.matches) return;
    const item = evento.target.closest('.indice__item');
    const nome = evento.target.closest('.indice__abrir');
    // O celular acompanha a altura do ponteiro, mas fica à direita do nome, sem cobrir o texto.
    const direita = nome ? nome.getBoundingClientRect().right : 0;
    alvo = { x: Math.max(evento.clientX, direita), y: evento.clientY };
    ativo = Boolean(item && nome);
    previa.classList.toggle('previa--ativa', ativo);
    if (!ativo) return;
    const src = item.querySelector('.celular__tela').getAttribute('src');
    if (img.getAttribute('src') !== src) img.src = src;
    if (!pos) pos = { ...alvo };
    if (!rodando) {
      rodando = true;
      requestAnimationFrame(passo);
    }
  });
  lista.addEventListener('pointerleave', () => {
    ativo = false;
    previa.classList.remove('previa--ativa');
  });
}

export function montarPortfolio(lista) {
  const itens = [...lista.querySelectorAll('.indice__item')];
  if (!itens.length) return;
  lista.classList.add('indice--vivo');

  // O nome vira o botão que abre o palco; o link "Ver o site" continua indo direto ao site.
  for (const item of itens) {
    const titulo = item.querySelector('[data-nome]');
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'indice__abrir';
    botao.dataset.abrir = item.id;
    botao.textContent = titulo.textContent.trim();
    titulo.replaceChildren(botao);
  }

  const palco = criarPalco();
  const trilho = palco.querySelector('[data-trilho]');
  const atualEl = palco.querySelector('[data-atual]');
  const totalEl = palco.querySelector('[data-total]');
  const anuncio = palco.querySelector('[data-anuncio]');
  let slides = [];
  let atual = 0;
  let empurrouHistorico = false;
  let origem = null;

  const visiveis = () => itens.filter((item) => !item.hidden);
  const doHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    return itens.find((item) => item.id === id) ?? null;
  };

  const marcar = (k, anunciar) => {
    atual = k;
    atualEl.textContent = String(k + 1).padStart(2, '0');
    palco.querySelector('[data-passo="-1"]').disabled = k === 0;
    palco.querySelector('[data-passo="1"]').disabled = k === slides.length - 1;
    const id = slides[k]?.dataset.id;
    if (id && location.hash !== `#${id}`) history.replaceState(history.state, '', `#${id}`);
    if (anunciar) anuncio.textContent = slides[k].getAttribute('aria-label');
  };
  const ir = (k, suave = true) => {
    const alvo = Math.max(0, Math.min(slides.length - 1, k));
    trilho.scrollTo({
      left: alvo * trilho.clientWidth,
      behavior: suave && !menosMovimento ? 'smooth' : 'instant',
    });
    marcar(alvo, true);
  };

  const abrir = (item, { empurrar = true } = {}) => {
    // Só os clientes do filtro escolhido entram no palco; o cliente aberto entra sempre.
    let escolhidos = visiveis();
    if (!escolhidos.includes(item)) escolhidos = itens;
    const dados = escolhidos.map(dadosDe);
    slides = dados.map((d, k) => slide(d, k, dados.length));
    trilho.replaceChildren(...slides);
    totalEl.textContent = String(slides.length).padStart(2, '0');
    origem = document.activeElement;
    if (empurrar) {
      history.pushState({ palco: true }, '', `#${item.id}`);
      empurrouHistorico = true;
    }
    palco.showModal();
    document.documentElement.classList.add('palco-aberto');
    ir(escolhidos.indexOf(item), false);
    trilho.focus({ preventScroll: true });
  };

  const fechar = () => {
    if (palco.open) palco.close();
  };
  palco.addEventListener('close', () => {
    document.documentElement.classList.remove('palco-aberto');
    trilho.replaceChildren();
    const id = slides[atual]?.dataset.id;
    slides = [];
    if (empurrouHistorico) {
      empurrouHistorico = false;
      history.back();
    } else if (location.hash) {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
    // O foco volta ao nome do cliente que estava no palco (ou ao que abriu).
    const destino = lista.querySelector(`[data-abrir="${id}"]`) ?? origem;
    destino?.focus({ preventScroll: false });
  });

  // O nome (botão) abre o palco; no toque, a imagem do cartão também.
  lista.addEventListener('click', (evento) => {
    const alvo = evento.target.closest('[data-abrir], .indice__midia');
    if (alvo) abrir(alvo.closest('.indice__item'));
  });
  palco.addEventListener('click', (evento) => {
    if (evento.target.closest('[data-fechar]')) fechar();
    const seta = evento.target.closest('[data-passo]');
    if (seta) ir(atual + Number(seta.dataset.passo));
  });
  palco.addEventListener('keydown', (evento) => {
    if (evento.key === 'ArrowRight') {
      evento.preventDefault();
      ir(atual + 1);
    } else if (evento.key === 'ArrowLeft') {
      evento.preventDefault();
      ir(atual - 1);
    }
  });
  // Deslizando com o dedo (ou o trackpad), o cliente atual é o que está no meio do trilho.
  let agendado = false;
  trilho.addEventListener(
    'scroll',
    () => {
      if (agendado) return;
      agendado = true;
      requestAnimationFrame(() => {
        agendado = false;
        const k = Math.round(trilho.scrollLeft / Math.max(1, trilho.clientWidth));
        if (k !== atual && slides[k]) marcar(k, false);
      });
    },
    { passive: true },
  );
  trilho.addEventListener('scrollend', () => marcar(atual, true));
  window.addEventListener('resize', () => {
    if (palco.open) ir(atual, false);
  });

  // Voltar no navegador fecha o palco; avançar (ou abrir um endereço #cliente) abre.
  window.addEventListener('popstate', () => {
    const item = doHash();
    if (palco.open && !item) {
      empurrouHistorico = false;
      fechar();
    } else if (!palco.open && item) abrir(item, { empurrar: false });
  });
  const inicial = doHash();
  if (inicial) abrir(inicial, { empurrar: false });

  if (!menosMovimento) montarPrevia(lista);
}
