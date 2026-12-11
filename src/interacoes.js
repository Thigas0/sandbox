// As interações das páginas, em JS puro e sem style inline (a CSP bloqueia o atributo style; valores
// dinâmicos vão por classe, atributo ou setProperty). Sem JavaScript, todo o conteúdo continua no HTML.

const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menu do celular.
const botaoMenu = document.querySelector('.site-header__menu');
const painel = document.querySelector('#menu-celular');
if (botaoMenu && painel) {
  const rotuloAbrir = botaoMenu.getAttribute('aria-label');
  const rotuloFechar = botaoMenu.dataset.rotuloFechar;
  const definir = (aberto) => {
    botaoMenu.setAttribute('aria-expanded', String(aberto));
    botaoMenu.setAttribute('aria-label', aberto ? rotuloFechar : rotuloAbrir);
    painel.hidden = !aberto;
  };
  botaoMenu.addEventListener('click', () => definir(painel.hidden));
  painel.addEventListener('click', (evento) => {
    if (evento.target.closest('a')) definir(false);
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !painel.hidden) {
      definir(false);
      botaoMenu.focus();
    }
  });
}

// Barra fixa do celular: aparece depois do topo da página e some na chamada final.
const barra = document.querySelector('[data-barra-fixa]');
const topo = document.querySelector('.hero, .topo-pagina');
if (barra && topo && 'IntersectionObserver' in window) {
  const estado = { topo: true, final: false };
  const atualizar = () =>
    barra.classList.toggle('barra-fixa--visivel', !estado.topo && !estado.final);
  new IntersectionObserver(([e]) => {
    estado.topo = e.isIntersecting;
    atualizar();
  }).observe(topo);
  const final = document.querySelector('[data-sem-barra]');
  if (final) {
    new IntersectionObserver(([e]) => {
      estado.final = e.isIntersecting;
      atualizar();
    }).observe(final);
  }
}

// Antes e depois: arrastar a alça, usar as setas do teclado ou os botões Antes e Depois. A lista do lado
// que mais aparece acende. Quando a seção entra na tela, a alça faz uma demonstração (vai a um lado, ao
// outro e volta ao meio) uma vez só, e para se a pessoa tocar antes. A dica "Arraste" some no primeiro uso.
for (const comparador of document.querySelectorAll('.comparador')) {
  const caixa = comparador.closest('[data-comparacao]');
  const botoes = caixa?.querySelector('[data-botoes]');
  let usado = false;
  let animacao = 0;
  const texto = (v) =>
    v >= 95
      ? 'Só Linktree'
      : v <= 5
        ? 'Só site próprio'
        : v === 50
          ? 'Metade Linktree, metade site próprio'
          : `${v}% Linktree`;
  const definir = (valor) => {
    const v = Math.round(Math.min(100, Math.max(0, valor)));
    comparador.style.setProperty('--corte', `${v}%`);
    comparador.setAttribute('aria-valuenow', String(v));
    comparador.setAttribute('aria-valuetext', texto(v));
    if (caixa) caixa.dataset.lado = v > 60 ? 'antes' : v < 40 ? 'depois' : '';
  };
  // Leva a alça até o valor com uma curva de saída suave; sem animação para quem pede menos movimento.
  const animar = (destino, duracao = 650) => {
    cancelAnimationFrame(animacao);
    const inicio = Number(comparador.getAttribute('aria-valuenow'));
    if (menosMovimento) return definir(destino);
    const t0 = performance.now();
    const passo = (agora) => {
      const t = Math.min(1, (agora - t0) / duracao);
      definir(inicio + (destino - inicio) * (1 - (1 - t) ** 3));
      if (t < 1) animacao = requestAnimationFrame(passo);
    };
    animacao = requestAnimationFrame(passo);
  };
  const usar = () => {
    cancelAnimationFrame(animacao);
    if (usado) return;
    usado = true;
    comparador.classList.add('comparador--usado');
  };
  const peloPonteiro = (evento) => {
    const area = comparador.getBoundingClientRect();
    definir(((evento.clientX - area.left) / area.width) * 100);
  };
  comparador.addEventListener('pointerdown', (evento) => {
    usar();
    comparador.setPointerCapture(evento.pointerId);
    peloPonteiro(evento);
  });
  comparador.addEventListener('pointermove', (evento) => {
    if (comparador.hasPointerCapture(evento.pointerId)) peloPonteiro(evento);
  });
  comparador.addEventListener('keydown', (evento) => {
    const atual = Number(comparador.getAttribute('aria-valuenow'));
    const passos = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 };
    if (evento.key in passos) definir(atual + passos[evento.key]);
    else if (evento.key === 'Home') definir(0);
    else if (evento.key === 'End') definir(100);
    else return;
    usar();
    evento.preventDefault();
  });
  if (botoes) {
    botoes.hidden = false;
    botoes.addEventListener('click', (evento) => {
      const botao = evento.target.closest('[data-corte]');
      if (!botao) return;
      usar();
      animar(Number(botao.dataset.corte));
    });
  }
  if (!menosMovimento && 'IntersectionObserver' in window) {
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        observador.disconnect();
        if (usado) return;
        // 50 → 85 → 15 → 50, cada trecho com a mesma curva.
        const roteiro = [85, 15, 50];
        const seguir = (k) => {
          if (usado || k >= roteiro.length) return;
          animar(roteiro[k], k === 1 ? 1100 : 750);
          setTimeout(() => seguir(k + 1), k === 1 ? 1250 : 900);
        };
        setTimeout(() => seguir(0), 350);
      },
      { threshold: 0.6 },
    );
    observador.observe(comparador);
  }
}

// Reels: tocar com som ao clicar; um de cada vez.
const reels = [...document.querySelectorAll('.reel__botao')];
for (const botao of reels) {
  const video = botao.querySelector('video');
  const rotuloAssistir = botao.getAttribute('aria-label');
  const marcar = (tocando) => {
    botao.closest('.reel')?.classList.toggle('reel--tocando', tocando);
    botao.setAttribute('aria-label', tocando ? botao.dataset.rotuloPausar : rotuloAssistir);
  };
  video.addEventListener('play', () => marcar(true));
  video.addEventListener('pause', () => marcar(false));
  video.addEventListener('ended', () => marcar(false));
  botao.addEventListener('click', () => {
    if (video.paused) {
      for (const outro of reels) {
        const v = outro.querySelector('video');
        if (v !== video) v.pause();
      }
      video.muted = false;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  });
}

// Vídeo em loop sem som: só toca enquanto está na tela, e nunca com menos movimento.
const autoplay = document.querySelectorAll('video[data-autoplay]');
if (!menosMovimento && 'IntersectionObserver' in window) {
  const observador = new IntersectionObserver((entradas) => {
    for (const { target, isIntersecting } of entradas) {
      if (isIntersecting) target.play().catch(() => {});
      else target.pause();
    }
  });
  autoplay.forEach((video) => observador.observe(video));
}

// Foto do fundador: se a imagem falhar, mostra a reserva.
const foto = document.querySelector('[data-foto-fundador]');
const reserva = document.querySelector('[data-reserva-fundador]');
if (foto && reserva) {
  const falhou = () => {
    foto.hidden = true;
    reserva.hidden = false;
  };
  if (foto.complete && foto.naturalWidth === 0) falhou();
  else foto.addEventListener('error', falhou);
}

// Filtro por ramo em /trabalhos/. Sem JavaScript, os filtros ficam ocultos e todos os sites aparecem. O
// palco do portfólio (src/portfolio.js) mostra só os clientes do filtro escolhido.
const filtros = document.querySelector('[data-filtros]');
const sites = document.querySelector('[data-indice]');
if (filtros && sites) {
  filtros.hidden = false;
  filtros.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button[data-ramo]');
    if (!botao) return;
    const ramo = botao.dataset.ramo;
    for (const b of filtros.querySelectorAll('button')) {
      b.setAttribute('aria-pressed', String(b === botao));
    }
    for (const cartao of sites.children) {
      cartao.hidden = Boolean(ramo) && !cartao.dataset.ramos.split(' ').includes(ramo);
    }
  });
}
