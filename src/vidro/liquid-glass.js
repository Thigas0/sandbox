// Vidro líquido: liquid-glass.js da skill liquid-glass (admos98/liquid-glass-suite, commit 898a595,
// MIT, licença em src/vidro/LICENSE), em módulo e adaptado à CSP do site: o <svg> dos filtros usa a
// classe .lg-defs no lugar do atributo style. A lógica é a do original: a refração só liga depois
// que um filtro de verdade pinta (o teste de pintura) e, no backdrop-filter, só no Chromium 138+.
// Sem JavaScript, ou se o teste falhar, todo navegador fica com desfoque e saturação.

const root = document.documentElement;
const host = document.body || document.head || root;

// Um <svg> de verdade sem escrever a URL do namespace no código.
const holder = document.createElement('div');
holder.innerHTML = '<svg width="0" height="0" aria-hidden="true" class="lg-defs"></svg>';
const svg = holder.firstElementChild;
const NS = svg.namespaceURI;
const defs = document.createElementNS(NS, 'defs');
svg.appendChild(defs);
host.appendChild(svg);

function el(name, attrs) {
  const node = document.createElementNS(NS, name);
  Object.keys(attrs).forEach((k) => node.setAttribute(k, attrs[k]));
  return node;
}

// Mapa de deslocamento: centro neutro, dois canais, alfa 255.
const MAP_W = 256;
const MAP_H = 160;

function profile(len, band) {
  const a = new Float32Array(band);
  for (let i = 0; i < band; i++) a[i] = 1 - i / (band - 1);
  a[0] = a[1];
  for (let pass = 0; pass < 2; pass++) {
    const prev = a.slice();
    for (let j = 1; j < band - 1; j++) a[j] = (prev[j - 1] + 2 * prev[j] + prev[j + 1]) / 4;
  }
  for (let j = 1; j < band; j++) {
    if (a[j] > a[j - 1]) a[j] = a[j - 1];
  }
  a[band - 1] = 0;
  return a;
}

function mapPNG() {
  const c = document.createElement('canvas');
  c.width = MAP_W;
  c.height = MAP_H;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(MAP_W, MAP_H);
  const bx = Math.round(MAP_W * 0.18);
  const by = Math.round(MAP_H * 0.18);
  const px = profile(MAP_W, bx);
  const py = profile(MAP_H, by);
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const rx = Math.max(0, px[x < bx ? x : x > MAP_W - 1 - bx ? MAP_W - 1 - x : bx - 1]);
      const ry = Math.max(0, py[y < by ? y : y > MAP_H - 1 - by ? MAP_H - 1 - y : by - 1]);
      const o = (y * MAP_W + x) * 4;
      img.data[o] = x < MAP_W / 2 ? 128 - 127 * rx : 128 + 127 * rx;
      img.data[o + 1] = y < MAP_H / 2 ? 128 - 127 * ry : 128 + 127 * ry;
      img.data[o + 2] = 128;
      img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

let seq = 0;
let liveId = null;
let liveNode = null;
const png = mapPNG();

function rebuildLens() {
  const old = liveNode;
  const id = `lg-lens-${++seq}`;
  const filter = el('filter', {
    id,
    x: '0',
    y: '0',
    width: '100%',
    height: '100%',
    'color-interpolation-filters': 'sRGB',
  });
  const feImage = el('feImage', {
    x: '0',
    y: '0',
    width: '100%',
    height: '100%',
    preserveAspectRatio: 'none',
    result: 'map',
  });
  feImage.setAttribute('href', png);
  feImage.setAttribute('xlink:href', png);
  filter.appendChild(feImage);
  filter.appendChild(
    el('feDisplacementMap', {
      in: 'SourceGraphic',
      in2: 'map',
      scale: '40',
      xChannelSelector: 'R',
      yChannelSelector: 'G',
    }),
  );
  defs.appendChild(filter);
  // Atualiza a propriedade antes de tirar o nó antigo: os motores guardam o filtro pelo id.
  root.style.setProperty('--lg-lens', `url(#${id})`);
  if (old) old.remove();
  liveNode = filter;
  liveId = id;
  return id;
}

rebuildLens();

// Teste de pintura (não um teste de sintaxe): um quadrado branco deslocado 10 px em x.
const PROBE_FILTER = el('filter', {
  id: 'lg-probe',
  filterUnits: 'userSpaceOnUse',
  x: '0',
  y: '0',
  width: '64',
  height: '64',
  'color-interpolation-filters': 'sRGB',
});
PROBE_FILTER.appendChild(el('feFlood', { 'flood-color': '#ff8080', result: 'map' }));
PROBE_FILTER.appendChild(
  el('feDisplacementMap', {
    in: 'SourceGraphic',
    in2: 'map',
    scale: '20',
    xChannelSelector: 'R',
    yChannelSelector: 'G',
  }),
);
defs.appendChild(PROBE_FILTER);

function readShifted(canvas) {
  const ctx = canvas.getContext('2d');
  const before = ctx.getImageData(26, 32, 1, 1).data;
  const after = ctx.getImageData(44, 32, 1, 1).data;
  return before[0] < 40 && after[0] > 200;
}

function syncProbe() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, 64, 64);
  ctx.filter = 'url(#lg-probe)';
  if (ctx.filter === 'none' || ctx.filter === '') return null;
  ctx.fillStyle = '#fff';
  ctx.fillRect(24, 24, 16, 16);
  try {
    return readShifted(c);
  } catch {
    return null;
  }
}

function asyncProbe() {
  return new Promise((resolve) => {
    const h = document.createElement('div');
    h.innerHTML =
      '<svg width="64" height="64" viewBox="0 0 64 64">' +
      '<defs><filter id="lg-probe-img" filterUnits="userSpaceOnUse" ' +
      'x="0" y="0" width="64" height="64" color-interpolation-filters="sRGB">' +
      '<feFlood flood-color="#ff8080" result="map"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="map" scale="20" ' +
      'xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter></defs>' +
      '<rect width="64" height="64" fill="#000"/>' +
      '<rect x="24" y="24" width="16" height="16" fill="#fff" ' +
      'filter="url(#lg-probe-img)"/></svg>';
    const text = new XMLSerializer().serializeToString(h.firstElementChild);
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        c.getContext('2d').drawImage(img, 0, 0);
        resolve(readShifted(c));
      } catch {
        resolve(false);
      }
    };
    img.onerror = () => resolve(false);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
  });
}

// backdrop-filter: url() só existe no Chromium; o teste de pintura acima é o sinal principal.
function chromium138Plus() {
  const ua = navigator.userAgentData;
  if (!ua || !ua.brands) return false;
  let v = 0;
  ua.brands.forEach((b) => {
    const n = parseInt(b.version, 10);
    if (b.brand === 'Chromium' || b.brand === 'Google Chrome') v = Math.max(v, n);
  });
  return v >= 138;
}

root.dataset.lgRefraction = 'off';

function applyProbe(painted) {
  root.dataset.lgRefraction = painted ? (chromium138Plus() ? 'backdrop' : 'lens') : 'off';
}

const immediate = syncProbe();
if (immediate === null) asyncProbe().then(applyProbe);
else applyProbe(immediate);

// Um só ouvinte de ponteiro para a luz da borda; parado com menos movimento.
const parado =
  root.dataset.motion === 'reduce' ||
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

if (!parado) {
  const EPSILON = 0.5;
  const NEAR = 0.7;
  const REACH = 1.1;
  const EASE = 0.18;
  let lastX = NaN;
  let lastY = NaN;
  let lit = null;
  let boost = 0;
  let target = 0;
  let raf = 0;

  const tick = () => {
    boost += (target - boost) * EASE;
    if (Math.abs(target - boost) < EASE) boost = target;
    if (lit) lit.style.setProperty('--eg-boost', boost.toFixed(3));
    raf = boost === target ? 0 : requestAnimationFrame(tick);
  };

  const relight = (node, x, y) => {
    if (lit && lit !== node) {
      lit.style.setProperty('--eg-boost', '0');
      lit = null;
      boost = 0;
      target = 0;
    }
    if (!node) return;
    const r = node.getBoundingClientRect();
    if (!r.width || !r.height) return;
    node.style.setProperty('--eg-x', `${(((x - r.left) / r.width) * 100).toFixed(2)}%`);
    node.style.setProperty('--eg-y', `${(((y - r.top) / r.height) * 100).toFixed(2)}%`);
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const half = Math.sqrt(r.width * r.width + r.height * r.height) / 2;
    const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
    target = Math.max(0, Math.min(1, 1 - (d / half - NEAR) / (REACH - NEAR)));
    lit = node;
    if (!raf) raf = requestAnimationFrame(tick);
  };

  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const x = e.clientX;
      const y = e.clientY;
      if (Number.isFinite(lastX) && Math.abs(x - lastX) < EPSILON && Math.abs(y - lastY) < EPSILON)
        return;
      lastX = x;
      lastY = y;
      const hit = document.elementFromPoint(x, y);
      relight(hit ? hit.closest('.lg') : null, x, y);
    },
    { passive: true },
  );
}

export const LiquidGlass = {
  rebuildLens,
  lensId: () => liveId,
  refraction: () => root.dataset.lgRefraction,
};
