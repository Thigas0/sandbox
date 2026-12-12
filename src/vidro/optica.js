// Óptica do vidro (skill liquid-glass-optics, referências 03-dim-and-rim, 04-svg-filter-graph,
// 05-chromium-quirks e 08-performance da suíte admos98/liquid-glass-suite): um filtro por elemento de
// vidro, gerado no tamanho dele, com
// - mapa de deslocamento de um retângulo arredondado de verdade (normal do contorno, perfil convexo que
//   puxa mais na borda e zera no meio), 1 px de mapa por px de CSS e no máximo 1024 no lado maior;
// - realce: o fundo atrás do vidro ganha brilho nos tons médios, para as linhas acenderem dentro dele;
// - dispersão: o fundo separado em R, G e B, cada canal deslocado numa escala (proporção 40/28/16);
// - borda: o próprio fundo refratado, clareado e recortado num anel que acende do lado da luz (em cima
//   à direita, a mesma luz da cena), nunca uma cor pintada.
// Só liga quando o teste de pintura de liquid-glass.js marca data-lg-refraction="backdrop" (Chromium);
// nos outros navegadores o vidro fica com desfoque e saturação. Cada reconstrução usa um id novo (os
// motores guardam o filtro pelo id) e a propriedade vai por setProperty (a CSP bloqueia style inline).

const raiz = document.documentElement;
const svg = document.querySelector('.lg-defs');
const NS = svg?.namespaceURI;
const defs = svg?.querySelector('defs');
const LUZ = { x: 0.6, y: -0.8 };
let seq = 0;

function no(nome, atributos) {
  const n = document.createElementNS(NS, nome);
  for (const [k, v] of Object.entries(atributos)) n.setAttribute(k, v);
  return n;
}

// Distância com sinal até a borda de um retângulo arredondado centrado (negativa dentro). Com `n` = 4, o
// canto é a superelipse do corner-shape: squircle (norma L4 em vez da euclidiana); com 2, um círculo.
function distancia(px, py, meiaL, meiaA, raio, n = 2) {
  const qx = Math.abs(px) - meiaL + raio;
  const qy = Math.abs(py) - meiaA + raio;
  const fora =
    n === 2
      ? Math.hypot(Math.max(qx, 0), Math.max(qy, 0))
      : (Math.max(qx, 0) ** n + Math.max(qy, 0) ** n) ** (1 / n);
  return Math.min(Math.max(qx, qy), 0) + fora - raio;
}

// Perfil da lente: 1 na borda, 0 no fim do bisel; monotônico e suavizado (04 §2).
function perfil(n) {
  const a = new Float32Array(n);
  for (let i = 0; i < n; i++) a[i] = (1 - i / (n - 1)) ** 2.2;
  a[0] = a[1];
  for (let passe = 0; passe < 2; passe++) {
    const b = a.slice();
    for (let j = 1; j < n - 1; j++) a[j] = (b[j - 1] + 2 * b[j] + b[j + 1]) / 4;
  }
  for (let j = 1; j < n; j++) if (a[j] > a[j - 1]) a[j] = a[j - 1];
  a[n - 1] = 0;
  return a;
}

function mapas(largura, altura, raio, bisel, n) {
  const fator = Math.min(1, 1024 / Math.max(largura, altura));
  const w = Math.max(8, Math.round(largura * fator));
  const h = Math.max(8, Math.round(altura * fator));
  const desloc = document.createElement('canvas');
  const anel = document.createElement('canvas');
  desloc.width = anel.width = w;
  desloc.height = anel.height = h;
  const cd = desloc.getContext('2d');
  const ca = anel.getContext('2d');
  const id = cd.createImageData(w, h);
  const ia = ca.createImageData(w, h);
  const passos = Math.max(4, Math.round(bisel));
  const curva = perfil(passos + 1);
  const meiaL = largura / 2;
  const meiaA = altura / 2;
  const e = 0.75;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = (x + 0.5) / fator - meiaL;
      const py = (y + 0.5) / fator - meiaA;
      const d = -distancia(px, py, meiaL, meiaA, raio, n);
      const o = (y * w + x) * 4;
      // Normal para fora, pelo gradiente da distância.
      let nx =
        distancia(px + e, py, meiaL, meiaA, raio, n) - distancia(px - e, py, meiaL, meiaA, raio, n);
      let ny =
        distancia(px, py + e, meiaL, meiaA, raio, n) - distancia(px, py - e, meiaL, meiaA, raio, n);
      const t = Math.hypot(nx, ny) || 1;
      nx /= t;
      ny /= t;
      const m = d >= 0 && d < passos ? curva[Math.floor(d)] : 0;
      id.data[o] = Math.round(128 + 127 * nx * m);
      id.data[o + 1] = Math.round(128 + 127 * ny * m);
      id.data[o + 2] = 128;
      id.data[o + 3] = 255;
      // O anel: pico um pixel para dentro da borda, zero na borda e depois de ~3 px; mais forte do
      // lado virado para a luz, sem zerar do outro (03 §1, item 4).
      const janela = d > 0 ? Math.max(0, 1 - Math.abs(d - 1.4) / 2.2) : 0;
      const luz = Math.max(
        0.22,
        (nx * LUZ.x + ny * LUZ.y) ** 2 * Math.sign(nx * LUZ.x + ny * LUZ.y),
      );
      ia.data[o] = ia.data[o + 1] = ia.data[o + 2] = 255;
      ia.data[o + 3] = Math.round(255 * janela * Math.min(1, luz));
    }
  }
  cd.putImageData(id, 0, 0);
  ca.putImageData(ia, 0, 0);
  return { desloc: desloc.toDataURL('image/png'), anel: anel.toDataURL('image/png') };
}

const filtros = new WeakMap();

function construir(elemento) {
  const caixa = elemento.getBoundingClientRect();
  const largura = Math.round(elemento.offsetWidth || caixa.width);
  const altura = Math.round(elemento.offsetHeight || caixa.height);
  if (largura < 8 || altura < 8) return;
  const anterior = filtros.get(elemento);
  if (anterior && anterior.largura === largura && anterior.altura === altura) return;
  const estilo = getComputedStyle(elemento);
  const raio = Math.min(parseFloat(estilo.borderTopLeftRadius) || 0, altura / 2, largura / 2);
  // O valor computado de squircle é superellipse(2): o expoente da curva é 2^2 = 4.
  const n = /^(squircle|superellipse\(2\))$/.test(estilo.getPropertyValue('corner-shape').trim())
    ? 4
    : 2;
  // Lente larga, como a da referência: o bisel ocupa 45% do lado menor (até 64 px), então a refração
  // cobre quase o vidro todo, e não só um filete na borda.
  const bisel = Math.min(64, altura * 0.45, largura * 0.45);
  const forca = parseFloat(estilo.getPropertyValue('--lg-forca')) || 1;
  const escala = Math.round(Math.min(72, bisel * 1.9) * forca);
  const { desloc, anel } = mapas(largura, altura, raio, bisel, n);
  const idFiltro = `lg-optica-${++seq}`;
  const filtro = no('filter', {
    id: idFiltro,
    x: '0',
    y: '0',
    width: '100%',
    height: '100%',
    'color-interpolation-filters': 'sRGB',
  });
  const imagem = (href, resultado) => {
    const n = no('feImage', {
      x: '0',
      y: '0',
      width: String(largura),
      height: String(altura),
      preserveAspectRatio: 'none',
      result: resultado,
    });
    n.setAttribute('href', href);
    return n;
  };
  filtro.append(imagem(desloc, 'mapa'));
  // Realce só atrás do vidro: as linhas apagadas da página (13 a 16% de opacidade) acendem dentro dele,
  // e o azul-noite fica até um pouco mais escuro (curva gama: os tons baixos descem, os médios sobem),
  // sem puxar o fundo para o azul.
  const realce = no('feComponentTransfer', { in: 'SourceGraphic', result: 'realce' });
  for (const f of ['feFuncR', 'feFuncG', 'feFuncB']) {
    realce.append(no(f, { type: 'gamma', amplitude: '4.5', exponent: '1.7', offset: '0' }));
  }
  filtro.append(realce);
  // Dispersão (04 §1): cada canal num deslocamento, recombinados por screen (proporção 40/28/16).
  const canais = [
    ['r', '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', 1],
    ['g', '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', 28 / 40],
    ['b', '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0', 16 / 40],
  ];
  for (const [c, valores, proporcao] of canais) {
    filtro.append(
      no('feColorMatrix', {
        in: 'realce',
        type: 'matrix',
        values: valores,
        result: `so-${c}`,
      }),
      no('feDisplacementMap', {
        in: `so-${c}`,
        in2: 'mapa',
        scale: String(Math.round(escala * proporcao)),
        xChannelSelector: 'R',
        yChannelSelector: 'G',
        result: `d-${c}`,
      }),
    );
  }
  filtro.append(
    no('feBlend', { in: 'd-r', in2: 'd-g', mode: 'screen', result: 'rg' }),
    no('feBlend', { in: 'rg', in2: 'd-b', mode: 'screen', result: 'refratado' }),
  );
  // Borda: o fundo refratado, clareado, só dentro do anel (03 §1).
  const claro = no('feComponentTransfer', { in: 'refratado', result: 'claro' });
  for (const f of ['feFuncR', 'feFuncG', 'feFuncB']) {
    claro.append(no(f, { type: 'linear', slope: '1.6', intercept: '0.16' }));
  }
  filtro.append(
    claro,
    imagem(anel, 'anel'),
    no('feComposite', { in: 'claro', in2: 'anel', operator: 'in', result: 'borda' }),
    no('feBlend', { in: 'borda', in2: 'refratado', mode: 'normal' }),
  );
  defs.append(filtro);
  // Troca a propriedade antes de tirar o filtro antigo (05 §3).
  elemento.style.setProperty('--lg-lens', `url(#${idFiltro})`);
  anterior?.no.remove();
  filtros.set(elemento, { no: filtro, largura, altura });
}

let pendentes = new Set();
let agendado = 0;
const observador = new ResizeObserver((entradas) => {
  for (const entrada of entradas) pendentes.add(entrada.target);
  agendado ||= requestAnimationFrame(() => {
    agendado = 0;
    const lote = pendentes;
    pendentes = new Set();
    lote.forEach(construir);
  });
});

export function observarVidro(raizBusca = document) {
  if (!defs || raiz.dataset.lgRefraction !== 'backdrop') return;
  raizBusca.querySelectorAll('.lg--backdrop').forEach((elemento) => observador.observe(elemento));
}

// O teste de pintura de liquid-glass.js pode terminar depois deste módulo carregar.
if (raiz.dataset.lgRefraction === 'backdrop') observarVidro();
else {
  new MutationObserver((_, obs) => {
    if (raiz.dataset.lgRefraction === 'backdrop') {
      obs.disconnect();
      observarVidro();
    }
  }).observe(raiz, { attributes: true, attributeFilter: ['data-lg-refraction'] });
}
