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

// Antes e depois: arrastar ou usar as setas do teclado.
for (const comparador of document.querySelectorAll('.comparador')) {
  const definir = (valor) => {
    const v = Math.round(Math.min(100, Math.max(0, valor)));
    comparador.style.setProperty('--corte', `${v}%`);
    comparador.setAttribute('aria-valuenow', String(v));
  };
  const peloPonteiro = (evento) => {
    const caixa = comparador.getBoundingClientRect();
    definir(((evento.clientX - caixa.left) / caixa.width) * 100);
  };
  comparador.addEventListener('pointerdown', (evento) => {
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
    evento.preventDefault();
  });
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

// Filtro por ramo em /trabalhos/. Sem JavaScript, os filtros ficam ocultos e todos os sites aparecem.
const filtros = document.querySelector('[data-filtros]');
const sites = document.querySelector('[data-sites]');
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

// Vitrine de /trabalhos/: setas, marcadores e a legenda do celular da frente.
const vitrine = document.querySelector('.vitrine');
if (vitrine) {
  const trilho = vitrine.querySelector('.vitrine__trilho');
  const itens = [...trilho.querySelectorAll('.vitrine__item')];
  const marcadores = [...vitrine.querySelectorAll('.vitrine__marcador')];
  const legenda = {
    segmento: vitrine.querySelector('[data-legenda-segmento]'),
    nome: vitrine.querySelector('[data-legenda-nome]'),
    tipo: vitrine.querySelector('[data-legenda-tipo]'),
    link: vitrine.querySelector('[data-legenda-link]'),
  };
  let atual = 0;

  const destacar = (indice) => {
    if (indice === atual) return;
    atual = indice;
    const item = itens[indice];
    legenda.segmento.textContent = item.dataset.segmento;
    legenda.nome.textContent = item.dataset.nome;
    legenda.tipo.textContent = item.dataset.tipo;
    legenda.link.href = item.dataset.url;
    itens.forEach((outro, i) => {
      const link = outro.querySelector('a');
      link.setAttribute(
        'aria-label',
        i === indice ? link.dataset.rotuloDestaque : link.dataset.rotuloVizinho,
      );
    });
    marcadores.forEach((m, i) => {
      if (i === indice) m.setAttribute('aria-current', 'true');
      else m.removeAttribute('aria-current');
    });
  };

  const irPara = (indice) => {
    const alvo = itens[(indice + itens.length) % itens.length];
    const deslocamento = alvo.offsetLeft - (trilho.clientWidth - alvo.offsetWidth) / 2;
    trilho.scrollTo({ left: deslocamento, behavior: menosMovimento ? 'auto' : 'smooth' });
  };

  vitrine.addEventListener('click', (evento) => {
    const seta = evento.target.closest('[data-passo]');
    if (seta) irPara(atual + Number(seta.dataset.passo));
    const marcador = evento.target.closest('[data-ir]');
    if (marcador) irPara(Number(marcador.dataset.ir));
  });

  let agendado = false;
  trilho.addEventListener(
    'scroll',
    () => {
      if (agendado) return;
      agendado = true;
      requestAnimationFrame(() => {
        agendado = false;
        const centro = trilho.scrollLeft + trilho.clientWidth / 2;
        let melhor = 0;
        let distancia = Infinity;
        itens.forEach((item, i) => {
          const d = Math.abs(item.offsetLeft + item.offsetWidth / 2 - centro);
          if (d < distancia) [melhor, distancia] = [i, d];
        });
        destacar(melhor);
      });
    },
    { passive: true },
  );
}
