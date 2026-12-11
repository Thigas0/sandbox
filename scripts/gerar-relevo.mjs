// Gera o fundo de linhas de relevo (public/fundo/relevo-longe.svg e relevo-meio.svg): curvas de nível
// de um campo de ruído, desenhadas uma vez e servidas como imagem. A página só move as camadas com
// transform (src/style.css), então o fundo não custa nada a cada quadro.
// Uso: node scripts/gerar-relevo.mjs (a saída é determinística: a mesma semente dá o mesmo desenho).
import { mkdirSync, writeFileSync } from 'node:fs';

const LADO = 1600;
const GRADE = 180;

function aleatorio(semente) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Ruído de gradiente 2D, com uma tabela de gradientes da semente.
function ruido(semente) {
  const r = aleatorio(semente);
  const gradientes = Array.from({ length: 256 }, () => {
    const a = r() * Math.PI * 2;
    return [Math.cos(a), Math.sin(a)];
  });
  const perm = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  const g = (x, y) => gradientes[perm[(perm[x & 255] + y) & 255]];
  const curva = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x, y) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const ponto = (ix, iy) => {
      const [gx, gy] = g(ix, iy);
      return gx * (x - ix) + gy * (y - iy);
    };
    const u = curva(fx);
    const v = curva(fy);
    const a = ponto(x0, y0) + u * (ponto(x0 + 1, y0) - ponto(x0, y0));
    const b = ponto(x0, y0 + 1) + u * (ponto(x0 + 1, y0 + 1) - ponto(x0, y0 + 1));
    return a + v * (b - a);
  };
}

function campo(semente, escala) {
  const n = ruido(semente);
  const valores = new Float32Array((GRADE + 1) * (GRADE + 1));
  for (let j = 0; j <= GRADE; j++) {
    for (let i = 0; i <= GRADE; i++) {
      const x = (i / GRADE) * escala;
      const y = (j / GRADE) * escala;
      // Um pouco de distorção de domínio deixa as curvas mais orgânicas.
      const dx = n(x * 0.5 + 11, y * 0.5) * 0.8;
      const dy = n(x * 0.5, y * 0.5 + 23) * 0.8;
      valores[j * (GRADE + 1) + i] = n(x + dx, y + dy) + 0.45 * n((x + dx) * 2.1, (y + dy) * 2.1);
    }
  }
  return valores;
}

// Marching squares: os segmentos de um nível, encadeados em linhas contínuas.
function isolinhas(valores, nivel) {
  const v = (i, j) => valores[j * (GRADE + 1) + i];
  const passo = LADO / GRADE;
  const pontos = new Map();
  const vizinhos = new Map();
  const ligar = (a, b) => {
    if (!vizinhos.has(a)) vizinhos.set(a, []);
    if (!vizinhos.has(b)) vizinhos.set(b, []);
    vizinhos.get(a).push(b);
    vizinhos.get(b).push(a);
  };
  const aresta = (i1, j1, i2, j2) => {
    const chave =
      i1 < i2 || (i1 === i2 && j1 < j2) ? `${i1},${j1},${i2},${j2}` : `${i2},${j2},${i1},${j1}`;
    if (!pontos.has(chave)) {
      const a = v(i1, j1);
      const b = v(i2, j2);
      const t = (nivel - a) / (b - a);
      pontos.set(chave, [(i1 + (i2 - i1) * t) * passo, (j1 + (j2 - j1) * t) * passo]);
    }
    return chave;
  };
  for (let j = 0; j < GRADE; j++) {
    for (let i = 0; i < GRADE; i++) {
      const caso =
        (v(i, j) > nivel ? 8 : 0) |
        (v(i + 1, j) > nivel ? 4 : 0) |
        (v(i + 1, j + 1) > nivel ? 2 : 0) |
        (v(i, j + 1) > nivel ? 1 : 0);
      if (caso === 0 || caso === 15) continue;
      const topo = () => aresta(i, j, i + 1, j);
      const direita = () => aresta(i + 1, j, i + 1, j + 1);
      const base = () => aresta(i, j + 1, i + 1, j + 1);
      const esquerda = () => aresta(i, j, i, j + 1);
      const pares = {
        1: [[esquerda, base]],
        2: [[base, direita]],
        3: [[esquerda, direita]],
        4: [[topo, direita]],
        5: [
          [esquerda, topo],
          [base, direita],
        ],
        6: [[topo, base]],
        7: [[esquerda, topo]],
        8: [[esquerda, topo]],
        9: [[topo, base]],
        10: [
          [esquerda, base],
          [topo, direita],
        ],
        11: [[topo, direita]],
        12: [[esquerda, direita]],
        13: [[base, direita]],
        14: [[esquerda, base]],
      }[caso];
      for (const [a, b] of pares) ligar(a(), b());
    }
  }
  const usados = new Set();
  const linhas = [];
  for (const inicio of vizinhos.keys()) {
    if (usados.has(inicio)) continue;
    // Começa por uma ponta solta, se houver, para a linha não ficar partida.
    let ponta = inicio;
    const visto = new Set([ponta]);
    for (let atual = inicio, anterior = null; vizinhos.get(inicio).length > 1;) {
      const prox = vizinhos.get(atual).find((p) => p !== anterior && !visto.has(p));
      if (!prox) break;
      visto.add(prox);
      anterior = atual;
      atual = prox;
      if (vizinhos.get(atual).length === 1) {
        ponta = atual;
        break;
      }
    }
    const linha = [];
    for (let atual = ponta, anterior = null; atual && !usados.has(atual);) {
      usados.add(atual);
      linha.push(pontos.get(atual));
      const prox = vizinhos.get(atual).find((p) => p !== anterior && !usados.has(p));
      anterior = atual;
      atual = prox;
    }
    if (linha.length > 6) linhas.push(linha);
  }
  return linhas;
}

// Ramer-Douglas-Peucker, para o arquivo ficar leve.
function simplificar(linha, tolerancia) {
  if (linha.length < 3) return linha;
  const [ax, ay] = linha[0];
  const [bx, by] = linha[linha.length - 1];
  const dx = bx - ax;
  const dy = by - ay;
  const comprimento = Math.hypot(dx, dy) || 1;
  let maior = 0;
  let indice = 0;
  for (let k = 1; k < linha.length - 1; k++) {
    const [px, py] = linha[k];
    const d = Math.abs(dy * px - dx * py + bx * ay - by * ax) / comprimento;
    if (d > maior) {
      maior = d;
      indice = k;
    }
  }
  if (maior <= tolerancia) return [linha[0], linha[linha.length - 1]];
  return [
    ...simplificar(linha.slice(0, indice + 1), tolerancia).slice(0, -1),
    ...simplificar(linha.slice(indice), tolerancia),
  ];
}

// Curva suave pelos pontos (Catmull-Rom em Bézier cúbica).
function caminho(linha) {
  const p = linha.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let k = 0; k < p.length - 1; k++) {
    const p0 = p[k - 1] || p[k];
    const p1 = p[k];
    const p2 = p[k + 1];
    const p3 = p[k + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1.map((n) => n.toFixed(1)).join(' ')} ${c2.map((n) => n.toFixed(1)).join(' ')} ${p2[0]} ${p2[1]}`;
  }
  return d.replace(/\.0(?=[ CM]|$)/g, '');
}

function camada({ semente, escala, niveis, cor, opacidade, largura, douradas = [] }) {
  const valores = campo(semente, escala);
  let menor = Infinity;
  let maior = -Infinity;
  for (const x of valores) {
    menor = Math.min(menor, x);
    maior = Math.max(maior, x);
  }
  const caminhos = [];
  const destaque = [];
  for (let k = 1; k <= niveis; k++) {
    const nivel = menor + ((maior - menor) * k) / (niveis + 1);
    const d = isolinhas(valores, nivel)
      .map((linha) => caminho(simplificar(linha, 1.6)))
      .join('');
    if (douradas.includes(k)) destaque.push(d);
    else caminhos.push(d);
  }
  const ouro = destaque.length
    ? `<path d="${destaque.join('')}" stroke="#c4a35a" stroke-opacity="0.42" stroke-width="${largura * 1.3}"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LADO} ${LADO}" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${caminhos.join('')}" stroke="${cor}" stroke-opacity="${opacidade}" stroke-width="${largura}"/>${ouro}</g></svg>\n`;
}

mkdirSync('public/fundo', { recursive: true });
const saidas = {
  'public/fundo/relevo-longe.svg': camada({
    semente: 7,
    escala: 2.6,
    niveis: 26,
    cor: '#9db0d6',
    opacidade: 0.13,
    largura: 1.1,
  }),
  'public/fundo/relevo-meio.svg': camada({
    semente: 41,
    escala: 1.7,
    niveis: 11,
    cor: '#f2f0ec',
    opacidade: 0.16,
    largura: 1.4,
    douradas: [4, 8],
  }),
};
for (const [arquivo, svg] of Object.entries(saidas)) {
  writeFileSync(arquivo, svg);
  console.log(`${arquivo}: ${(svg.length / 1024).toFixed(1)} KB`);
}
