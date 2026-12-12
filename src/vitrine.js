// A vitrine de trabalhos: pares de notebook e celular com o site de cada cliente. Sem JavaScript, ou com
// pedido de menos movimento, ela é uma lista de pares; na tela estreita, um trilho que desliza para o
// lado. Na tela larga, com este módulo, a seção prende na tela e o
// scroll conduz: cada cliente entra por uma cortina diagonal, o nome aparece letra a letra e o site rola
// dentro do notebook. Setas, marcadores e o foco do teclado levam a cada cliente. Com mouse, uma lupa de
// vidro amplia o site do notebook em 2x. Os valores dinâmicos vão por setProperty (a CSP bloqueia style
// inline).

const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const comMouse = window.matchMedia('(pointer: fine)').matches;
const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// O nome vira uma letra por <span> (escondidas dos leitores de tela, que leem o nome inteiro).
function letrasDe(elemento) {
  const nome = elemento.textContent.trim();
  const oculto = document.createElement('span');
  oculto.className = 'visualmente-oculto';
  oculto.textContent = nome;
  const visivel = document.createElement('span');
  visivel.setAttribute('aria-hidden', 'true');
  let i = 0;
  nome.split(/\s+/).forEach((texto, p) => {
    if (p) visivel.append(' ');
    const palavra = document.createElement('span');
    palavra.className = 'palavra';
    for (const letra of texto) {
      const span = document.createElement('span');
      span.className = 'letra';
      span.textContent = letra;
      span.style.setProperty('--n', String(i++));
      palavra.append(span);
    }
    visivel.append(palavra);
  });
  elemento.replaceChildren(oculto, visivel);
}

// Uma lupa para a página toda, posta dentro da tela do notebook sob o ponteiro.
function montarLupa(telas) {
  const lupa = document.createElement('div');
  lupa.className = 'lupa lg';
  lupa.setAttribute('aria-hidden', 'true');
  let tela = null;
  let ultimo = null;
  const atualizar = () => {
    if (!tela || !ultimo) return;
    const img = tela.querySelector('img');
    const caixaTela = tela.getBoundingClientRect();
    const caixaImg = img.getBoundingClientRect();
    const raio = lupa.offsetWidth / 2;
    const x = ultimo.x - caixaTela.left;
    const y = ultimo.y - caixaTela.top;
    lupa.style.setProperty('--lx', `${x}px`);
    lupa.style.setProperty('--ly', `${y}px`);
    lupa.style.setProperty('background-size', `${caixaImg.width * 2}px ${caixaImg.height * 2}px`);
    lupa.style.setProperty(
      'background-position',
      `${-((ultimo.x - caixaImg.left) * 2 - raio)}px ${-((ultimo.y - caixaImg.top) * 2 - raio)}px`,
    );
  };
  for (const t of telas) {
    t.addEventListener('pointerenter', (evento) => {
      if (evento.pointerType !== 'mouse') return;
      tela = t;
      const img = t.querySelector('img');
      lupa.style.setProperty('background-image', `url("${img.currentSrc || img.src}")`);
      t.append(lupa);
      ultimo = { x: evento.clientX, y: evento.clientY };
      atualizar();
      requestAnimationFrame(() => lupa.classList.add('lupa--ativa'));
    });
    t.addEventListener('pointermove', (evento) => {
      ultimo = { x: evento.clientX, y: evento.clientY };
      atualizar();
    });
    t.addEventListener('pointerleave', () => {
      lupa.classList.remove('lupa--ativa');
      tela = null;
    });
  }
  return atualizar;
}

// Na tela estreita a vitrine não prende a página: os clientes ficam lado a lado num trilho que o dedo
// desliza (scroll-snap no CSS). Setas, marcadores e o contador acompanham o cliente que está na frente.
function montarDeslizante(trilho, itens) {
  const lista = trilho.querySelector('.vitrine__lista');
  const controles = trilho.querySelector('[data-controles]');
  const contador = trilho.querySelector('[data-contador]');
  const marcadores = [...trilho.querySelectorAll('.vitrine__marcador')];
  const n = itens.length;
  trilho.classList.add('vitrine--deslizante');
  if (controles) controles.hidden = false;
  let atual = -1;
  const marcar = () => {
    const k = limitar(Math.round(lista.scrollLeft / Math.max(1, lista.clientWidth)), 0, n - 1);
    if (k === atual) return;
    atual = k;
    if (contador) contador.textContent = String(k + 1).padStart(2, '0');
    marcadores.forEach((m, i) => {
      if (i === k) m.setAttribute('aria-current', 'true');
      else m.removeAttribute('aria-current');
    });
  };
  const irPara = (k) =>
    lista.scrollTo({
      left: limitar(k, 0, n - 1) * lista.clientWidth,
      behavior: menosMovimento ? 'auto' : 'smooth',
    });
  let agendado = false;
  lista.addEventListener(
    'scroll',
    () => {
      if (agendado) return;
      agendado = true;
      requestAnimationFrame(() => {
        agendado = false;
        marcar();
      });
    },
    { passive: true },
  );
  controles?.addEventListener('click', (evento) => {
    const seta = evento.target.closest('[data-passo]');
    if (seta) irPara(atual + Number(seta.dataset.passo));
    const marcador = evento.target.closest('[data-ir]');
    if (marcador) irPara(Number(marcador.dataset.ir));
  });
  marcar();
}

export function montarVitrine(trilho) {
  const itens = [...trilho.querySelectorAll('.vitrine__item')];
  const n = itens.length;
  if (!n) return;
  if (window.matchMedia('(max-width: 820px)').matches) {
    montarDeslizante(trilho, itens);
    return;
  }
  const atualizarLupa = comMouse ? montarLupa(trilho.querySelectorAll('[data-lupa]')) : () => {};
  if (menosMovimento) return;

  const controles = trilho.querySelector('[data-controles]');
  const contador = trilho.querySelector('[data-contador]');
  const marcadores = [...trilho.querySelectorAll('.vitrine__marcador')];
  // Presos no palco, todos os clientes ficam "na tela" para o navegador, que baixaria as 2 x n capturas de
  // uma vez, disputando a rede com a primeira. Só o primeiro carrega já; cada próximo carrega quando
  // a pessoa chega perto dele, e nunca antes de a página terminar de carregar. O alt fica no HTML, e sem
  // JavaScript nada disso acontece.
  itens.forEach((item, k) => {
    for (const img of item.querySelectorAll('img')) {
      if (k === 0) img.loading = 'eager';
      else if (!img.complete) {
        img.dataset.src = img.getAttribute('src');
        img.removeAttribute('src');
      }
    }
    const nome = item.querySelector('[data-letras]');
    if (nome) letrasDe(nome);
  });
  trilho.style.setProperty('--n', String(n));
  trilho.classList.add('vitrine--viva');
  if (controles) controles.hidden = false;

  // Onde a página precisa estar para mostrar o cliente k já entrado (um pouco depois da cortina).
  const posicao = (k) => {
    const caixa = trilho.getBoundingClientRect();
    const total = trilho.offsetHeight - window.innerHeight;
    return window.scrollY + caixa.top + ((k + 0.15) / n) * total;
  };
  const carregar = (k) => {
    for (const img of itens[k]?.querySelectorAll('img[data-src]') ?? []) {
      img.loading = 'eager';
      img.src = img.dataset.src;
      delete img.dataset.src;
    }
  };
  const irPara = (k) => {
    const alvo = limitar(k, 0, n - 1);
    carregar(alvo);
    window.scrollTo({ top: posicao(alvo), behavior: 'smooth' });
  };

  let atual = -1;
  let agendado = false;
  const medir = () => {
    agendado = false;
    const caixa = trilho.getBoundingClientRect();
    const total = Math.max(1, trilho.offsetHeight - window.innerHeight);
    const s = limitar(-caixa.top / total) * n;
    let frente = 0;
    // e: a entrada do cliente k pela cortina; a saída dele é a entrada do próximo.
    const entrada = (k) => (k === 0 ? 1 : k >= n ? 0 : limitar((s - k + 0.35) / 0.45));
    itens.forEach((item, k) => {
      const e = entrada(k);
      const saida = entrada(k + 1);
      const r = limitar(s - k);
      if (e >= 0.5) frente = k;
      item.style.setProperty('--e', e.toFixed(4));
      item.style.setProperty('--s', saida.toFixed(4));
      item.style.setProperty('--r', r.toFixed(4));
      item.classList.toggle('entrando', e > 0 && e < 1);
      item.classList.toggle('saindo', saida > 0 && saida < 1);
      item.classList.toggle('visivel', e > 0 && saida < 1);
    });
    if (frente !== atual) {
      atual = frente;
      carregar(frente);
      if (carregada) {
        carregar(frente + 1);
        carregar(frente + 2);
      }
      if (contador) contador.textContent = String(frente + 1).padStart(2, '0');
      marcadores.forEach((m, i) => {
        if (i === frente) m.setAttribute('aria-current', 'true');
        else m.removeAttribute('aria-current');
      });
    }
    atualizarLupa();
  };
  const agendar = () => {
    if (!agendado) {
      agendado = true;
      requestAnimationFrame(medir);
    }
  };
  window.addEventListener('scroll', agendar, { passive: true });
  window.addEventListener('resize', agendar);
  let carregada = document.readyState === 'complete';
  medir();
  if (!carregada)
    window.addEventListener(
      'load',
      () => {
        carregada = true;
        carregar(atual + 1);
        carregar(atual + 2);
      },
      { once: true },
    );

  controles?.addEventListener('click', (evento) => {
    const seta = evento.target.closest('[data-passo]');
    if (seta) irPara(atual + Number(seta.dataset.passo));
    const marcador = evento.target.closest('[data-ir]');
    if (marcador) irPara(Number(marcador.dataset.ir));
  });
  // Quem navega pelo teclado chega ao link "Ver o site" de cada cliente; a página vai até ele.
  itens.forEach((item, k) =>
    item.addEventListener('focusin', () => {
      if (k === atual) return;
      carregar(k);
      window.scrollTo({ top: posicao(k) });
    }),
  );
}
