// O portfólio em /trabalhos/: um mural que se arrasta e um palco em tela cheia. Sem JavaScript, o índice
// (<ol data-indice>) é uma lista com as capturas e o link de cada site. Com este módulo:
// - o índice vira a fonte de dados e some; no lugar dele entra um mural com as 24 telas (o celular e o
//   computador de cada cliente) em colunas desencontradas, que se arrasta com o mouse ou o dedo, com
//   inércia, em qualquer direção e sem fim (cada tela dá a volta quando sai por um lado);
// - passar o mouse (ou tocar uma vez) numa tela aproxima e mostra o nome; clicar (ou tocar de novo) abre
//   o palco (<dialog>) naquele cliente. Um arraste não conta como clique;
// - no palco, os clientes ficam lado a lado num trilho com scroll-snap: desliza com o dedo, as setas e
//   as teclas ← → trocam, Esc fecha, e a tela do notebook rola o site de verdade;
// - cada cliente tem endereço próprio (/trabalhos/#barbearia), que abre o palco direto; o botão voltar
//   do navegador fecha;
// - o Tab percorre os clientes (o mural vai até o focado) e as setas movem o mural; os filtros por ramo
//   apagam as telas de fora e limitam o palco;
// - com menos movimento, sem inércia nem aproximação animada; o arraste continua, porque só anda com a mão.
// Os valores dinâmicos vão por setProperty (a CSP bloqueia style inline).

import { observarVidro } from './vidro/optica.js';

const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

// O mural: colunas de telas que dão a volta nas duas direções. Cada tela tem uma posição-base no "mundo"
// (largura = colunas x passo; altura = a da própria coluna) e é desenhada na posição-base mais o
// deslocamento do arraste, módulo o tamanho do mundo. O mundo é sempre maior que a área visível mais uma
// tela, então nunca aparece emenda. As primeiras 24 telas (uma por aparelho de cada cliente) são botões;
// as repetições que completam as colunas ficam fora do Tab e dos leitores de tela.
const GAP = 28;
const mod = (a, n) => ((a % n) + n) % n;

function montarMural(mural, clientes, aoAbrir) {
  const plano = mural.querySelector('[data-plano]');
  const dica = mural.querySelector('[data-dica]');
  let telas = [];
  let mundo = { largura: 1, colunas: [] };
  let ox = 0;
  let oy = 0;
  let vx = 0;
  let vy = 0;
  let rodando = 0;
  let ultimoQuadro = 0;
  let ativa = null;
  const carregar = (tela) => {
    const img = tela.querySelector('img');
    if (!img?.dataset.src) return;
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    delete img.dataset.src;
    delete img.dataset.srcset;
  };
  // Carrega a imagem de cada tela quando ela chega a 300 px da área do mural (os transform contam).
  const perto = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        carregar(e.target);
        perto.unobserve(e.target);
      }
    },
    { root: mural, rootMargin: '300px' },
  );

  const legendaDe = (c) => {
    const legenda = document.createElement('span');
    legenda.className = 'mural__legenda lg';
    legenda.setAttribute('aria-hidden', 'true');
    legenda.innerHTML = '<strong></strong><span></span>';
    legenda.querySelector('strong').textContent = c.nome;
    legenda.querySelector('span').textContent = c.ramo;
    return legenda;
  };

  const criarTela = (entrada, primeira) => {
    const { c, tipo } = entrada;
    // A primeira tela do mural já veio pronta no HTML (trabalhos/index.html): ela continua sendo o mesmo
    // elemento, só ganha o papel de botão, e a imagem dela não é baixada nem pintada de novo.
    const pronta =
      primeira && tipo === 'cel'
        ? plano.querySelector(`.mural__primeira[data-id="${CSS.escape(c.id)}"]`)
        : null;
    if (pronta) {
      if (!pronta.dataset.abrir) {
        pronta.dataset.abrir = c.id;
        pronta.removeAttribute('tabindex');
        pronta.removeAttribute('aria-hidden');
        pronta.setAttribute('aria-label', `Abrir ${c.nome}, ${c.ramo}`);
        pronta.append(legendaDe(c));
      }
      return pronta;
    }
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = `mural__tela mural__tela--${tipo}`;
    botao.dataset.id = c.id;
    if (primeira) {
      botao.dataset.abrir = c.id;
      botao.setAttribute(
        'aria-label',
        `Abrir ${c.nome}, ${c.ramo}${tipo === 'pc' ? ', versão para computador' : ''}`,
      );
    } else {
      botao.tabIndex = -1;
      botao.setAttribute('aria-hidden', 'true');
    }
    botao.innerHTML =
      tipo === 'cel'
        ? '<span class="celular"><img class="celular__tela" alt="" width="600" height="1218" decoding="async" draggable="false" /></span>'
        : '<span class="notebook"><span class="notebook__tela"><img class="notebook__site" alt="" width="400" height="250" decoding="async" draggable="false" /></span></span>';
    // O endereço só vira src quando a tela chega perto da área visível (o observador abaixo), e é o da
    // miniatura (scripts/miniaturas-mural.py), não a captura inteira do palco. O celular deixa telas largas
    // ou de alta densidade pegarem a captura de 600 px.
    const img = botao.querySelector('img');
    const arquivo = (tipo === 'cel' ? c.cel.src : c.pc.src).split('/').pop().replace('.webp', '');
    img.dataset.src = `/trabalhos/mural/${arquivo}-${tipo}.webp`;
    if (tipo === 'cel') {
      img.dataset.srcset = `${img.dataset.src} 264w, ${c.cel.src} 600w`;
      img.sizes = '(max-width: 599px) 132px, 200px';
    }
    botao.append(legendaDe(c));
    return botao;
  };

  // Monta as colunas para o tamanho atual: quantas couberem mais duas, cada uma alta o bastante para
  // cobrir a área visível mais a tela mais alta.
  const montar = () => {
    const vw = mural.clientWidth;
    const vh = mural.clientHeight;
    const largura = vw < 600 ? 132 : 200;
    const altura = (tipo) => (tipo === 'cel' ? largura * 2.06 : largura * 0.66);
    const passo = largura + GAP;
    const nColunas = Math.max(4, Math.ceil((vw + passo) / passo) + 1);
    const maisAlta = altura('cel') + GAP;
    // Cada coluna começa numa altura diferente, como tijolos desencontrados.
    const colunas = Array.from({ length: nColunas }, (_, k) => ({
      x: k * passo,
      y: -mod(k * 0.37, 1) * altura('cel'),
      altura: 0,
      telas: [],
    }));
    // Celular e computador se alternam na coluna e entre colunas vizinhas (em xadrez); os clientes andam
    // de 5 em 5 (primo com 12), e o computador começa 6 clientes adiante, para os dois aparelhos do mesmo
    // cliente não ficarem juntos. A primeira vez de cada tela é o botão; as repetições completam o mundo.
    const vistos = new Set();
    const conta = { cel: 0, pc: 0 };
    let linha = 0;
    const precisa = () =>
      vistos.size < clientes.length * 2 || colunas.some((col) => col.altura < vh + maisAlta * 1.2);
    while (precisa()) {
      colunas.forEach((col, k) => {
        const tipo = (k + linha) % 2 ? 'pc' : 'cel';
        const n = conta[tipo]++;
        const c = clientes[(n * 5 + (tipo === 'pc' ? 6 : 0)) % clientes.length];
        const chave = `${c.id}-${tipo}`;
        const primeira = !vistos.has(chave);
        vistos.add(chave);
        col.telas.push({ entrada: { c, tipo }, y: col.altura, h: altura(tipo), primeira });
        col.altura += altura(tipo) + GAP;
      });
      linha += 1;
    }
    for (const t of telas) t.el.remove();
    telas = [];
    for (const col of colunas) {
      for (const t of col.telas) {
        const el = criarTela(t.entrada, t.primeira);
        el.style.setProperty('--w', `${largura}px`);
        el.style.setProperty('--h', `${t.h}px`);
        telas.push({ el, x: col.x, y: col.y + t.y, h: t.h, col, id: t.entrada.c.id });
      }
    }
    // Tira o que saiu e põe o que entrou, sem tirar e repor a tela que fica (a que veio no HTML).
    const novas = new Set(telas.map((t) => t.el));
    for (const filho of [...plano.children]) if (!novas.has(filho)) filho.remove();
    plano.append(...telas.map((t) => t.el).filter((el) => el.parentNode !== plano));
    mundo = { largura: nColunas * passo, passo, maisAlta };
    marcarFiltro();
    desenhar();
    perto.disconnect();
    for (const t of telas) {
      const { x, y } = posicao(t);
      // As que já aparecem ganham a imagem agora, sem esperar o observador.
      if (
        x < mural.clientWidth &&
        x > -mundo.passo &&
        y < mural.clientHeight &&
        y > -mundo.maisAlta
      )
        carregar(t.el);
      else perto.observe(t.el);
    }
  };

  const posicao = (t) => ({
    x: mod(t.x + ox + mundo.passo, mundo.largura) - mundo.passo,
    y: mod(t.y + oy + mundo.maisAlta, t.col.altura) - mundo.maisAlta,
  });
  const desenhar = () => {
    for (const t of telas) {
      const { x, y } = posicao(t);
      t.el.style.setProperty('transform', `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`);
    }
  };

  // Inércia: a velocidade do arraste continua e cai pela metade a cada ~120 ms.
  const quadro = (agora) => {
    const dt = Math.min(0.05, (agora - (ultimoQuadro || agora)) / 1000) || 1 / 60;
    ultimoQuadro = agora;
    ox += vx * dt;
    oy += vy * dt;
    const atrito = Math.pow(0.003, dt);
    vx *= atrito;
    vy *= atrito;
    desenhar();
    if (Math.hypot(vx, vy) > 8) rodando = requestAnimationFrame(quadro);
    else {
      rodando = 0;
      ultimoQuadro = 0;
    }
  };
  const parar = () => {
    if (rodando) cancelAnimationFrame(rodando);
    rodando = 0;
    ultimoQuadro = 0;
    vx = vy = 0;
  };
  const soltar = (velX, velY) => {
    if (menosMovimento) return;
    vx = velX;
    vy = velY;
    if (!rodando && Math.hypot(vx, vy) > 8) rodando = requestAnimationFrame(quadro);
  };
  // Um deslocamento até um alvo, com a mesma curva de saída do site (ou na hora, com menos movimento).
  let animacao = 0;
  const deslizar = (dx, dy) => {
    parar();
    cancelAnimationFrame(animacao);
    if (menosMovimento) {
      ox += dx;
      oy += dy;
      desenhar();
      return;
    }
    const de = { x: ox, y: oy };
    const inicio = performance.now();
    const passo = (agora) => {
      const t = Math.min(1, (agora - inicio) / 550);
      const k = 1 - Math.pow(1 - t, 4);
      ox = de.x + dx * k;
      oy = de.y + dy * k;
      desenhar();
      if (t < 1) animacao = requestAnimationFrame(passo);
    };
    animacao = requestAnimationFrame(passo);
  };

  const usou = () => dica?.classList.add('mural__dica--usada');
  const ativar = (el) => {
    if (ativa === el) return;
    ativa?.classList.remove('mural__tela--ativa');
    ativa = el;
    el?.classList.add('mural__tela--ativa');
  };

  // Arrastar: o ponteiro é capturado pelo mural; passou de 6 px, é arraste e o clique seguinte é ignorado.
  let arraste = null;
  let ignorarClique = false;
  let tipoPonteiro = 'mouse';
  mural.addEventListener('pointerdown', (evento) => {
    if (evento.button !== 0) return;
    tipoPonteiro = evento.pointerType;
    parar();
    cancelAnimationFrame(animacao);
    arraste = {
      id: evento.pointerId,
      x: evento.clientX,
      y: evento.clientY,
      t: evento.timeStamp,
      vx: 0,
      vy: 0,
      andou: false,
    };
  });
  mural.addEventListener('pointermove', (evento) => {
    if (!arraste || evento.pointerId !== arraste.id) {
      if (evento.pointerType === 'mouse' && !arraste) ativar(evento.target.closest('.mural__tela'));
      return;
    }
    const dx = evento.clientX - arraste.x;
    const dy = evento.clientY - arraste.y;
    if (!arraste.andou && Math.hypot(dx, dy) < 6) return;
    if (!arraste.andou) {
      arraste.andou = true;
      mural.setPointerCapture(evento.pointerId);
      mural.classList.add('mural--arrastando');
      ativar(null);
      usou();
    }
    const dt = Math.max(1, evento.timeStamp - arraste.t) / 1000;
    arraste.vx = arraste.vx * 0.6 + (dx / dt) * 0.4;
    arraste.vy = arraste.vy * 0.6 + (dy / dt) * 0.4;
    ox += dx;
    oy += dy;
    arraste.x = evento.clientX;
    arraste.y = evento.clientY;
    arraste.t = evento.timeStamp;
    desenhar();
  });
  const fim = (evento) => {
    if (!arraste || evento.pointerId !== arraste.id) return;
    if (arraste.andou) {
      ignorarClique = true;
      mural.classList.remove('mural--arrastando');
      // Parado há mais de 80 ms antes de soltar, não joga.
      if (evento.timeStamp - arraste.t < 80) soltar(arraste.vx, arraste.vy);
    }
    arraste = null;
  };
  mural.addEventListener('pointerup', fim);
  mural.addEventListener('pointercancel', fim);
  mural.addEventListener('pointerleave', (evento) => {
    if (evento.pointerType === 'mouse' && !arraste) ativar(null);
  });
  mural.addEventListener(
    'click',
    (evento) => {
      if (ignorarClique) {
        ignorarClique = false;
        evento.preventDefault();
        evento.stopPropagation();
        return;
      }
      const tela = evento.target.closest('.mural__tela');
      if (!tela || tela.classList.contains('mural__tela--fora')) return;
      // No toque, o primeiro toque mostra o nome; o segundo abre.
      if (tipoPonteiro === 'touch' && ativa !== tela) {
        ativar(tela);
        return;
      }
      aoAbrir(tela.dataset.id);
    },
    true,
  );

  // Trackpad e roda na horizontal movem o mural; a roda vertical continua rolando a página.
  mural.addEventListener(
    'wheel',
    (evento) => {
      if (Math.abs(evento.deltaX) <= Math.abs(evento.deltaY)) return;
      evento.preventDefault();
      parar();
      ox -= evento.deltaX;
      desenhar();
      usou();
    },
    { passive: false },
  );

  // Teclado: o foco numa tela traz ela para o meio; as setas movem o mural.
  mural.addEventListener('focusin', (evento) => {
    const tela = evento.target.closest('.mural__tela');
    const t = telas.find((x) => x.el === tela);
    // Só o foco do teclado move o mural; o clique do mouse também foca o botão, e aí ele fica onde está.
    if (!t || !tela.matches(':focus-visible')) return;
    ativar(tela);
    const { x, y } = posicao(t);
    const largura = tela.offsetWidth;
    deslizar(mural.clientWidth / 2 - (x + largura / 2), mural.clientHeight / 2 - (y + t.h / 2));
  });
  mural.addEventListener('focusout', (evento) => {
    if (!mural.contains(evento.relatedTarget)) ativar(null);
  });
  mural.addEventListener('keydown', (evento) => {
    const passos = {
      ArrowLeft: [160, 0],
      ArrowRight: [-160, 0],
      ArrowUp: [0, 160],
      ArrowDown: [0, -160],
    };
    const passo = passos[evento.key];
    if (!passo) return;
    evento.preventDefault();
    deslizar(...passo);
    usou();
  });

  // Filtros: as telas de fora do ramo escolhido apagam e saem do Tab.
  const fora = new Set();
  const marcarFiltro = () => {
    for (const t of telas) {
      const apagada = fora.has(t.id);
      t.el.classList.toggle('mural__tela--fora', apagada);
      if (t.el.dataset.abrir) {
        t.el.tabIndex = apagada ? -1 : 0;
        if (apagada) t.el.setAttribute('aria-hidden', 'true');
        else t.el.removeAttribute('aria-hidden');
      }
    }
  };
  const filtrar = (ocultos) => {
    fora.clear();
    for (const id of ocultos) fora.add(id);
    marcarFiltro();
  };

  // Só refaz as colunas quando o tamanho do mural muda de verdade (o primeiro aviso repete a medida
  // da montagem inicial).
  let medida = 0;
  let tamanho = `${mural.clientWidth}x${mural.clientHeight}`;
  new ResizeObserver(() => {
    const agora = `${mural.clientWidth}x${mural.clientHeight}`;
    if (agora === tamanho) return;
    tamanho = agora;
    cancelAnimationFrame(medida);
    medida = requestAnimationFrame(montar);
  }).observe(mural);
  // Monta quando o navegador folga: a tela que vem no HTML aparece antes, sozinha, e o resto do mural (e as
  // imagens dele) não disputa a primeira pintura.
  if ('requestIdleCallback' in window) requestIdleCallback(montar, { timeout: 500 });
  else setTimeout(montar, 100);

  return {
    filtrar,
    focar: (id) => mural.querySelector(`[data-abrir="${CSS.escape(id)}"]`),
  };
}

export function montarPortfolio(lista) {
  const itens = [...lista.querySelectorAll('.indice__item')];
  if (!itens.length) return;
  // O índice fica no HTML (é a versão sem JavaScript e a fonte dos dados) e dá lugar ao mural.
  const clientes = itens.map(dadosDe);
  // O mural já vem no HTML, vazio e com a altura final (assim a página não pula quando ele monta); sem
  // JavaScript ele fica escondido pelo CSS.
  const mural = document.querySelector('[data-mural]');
  if (!mural) return;
  lista.hidden = true;
  observarVidro(mural);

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
    const destino = (id && painel.focar(id)) ?? origem;
    destino?.focus({ preventScroll: false });
  });

  const painel = montarMural(mural, clientes, (id) => {
    const item = itens.find((x) => x.id === id);
    if (item) abrir(item);
  });
  // O filtro (src/interacoes.js) esconde itens do índice; o mural apaga as telas deles.
  new MutationObserver(() =>
    painel.filtrar(itens.filter((x) => x.hidden).map((x) => x.id)),
  ).observe(lista, { subtree: true, attributes: true, attributeFilter: ['hidden'] });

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
}
