import { Vector3 } from 'three';
import { pontoDoNo } from './forma.js';

// O caminho da luz em pontos 3D, de uma volta inteira do nó a partir da fase (a fórmula fica em
// forma.js). Cada página tem a sua exposição com a mesma gramática.
export function criarPercurso(semente = 0, pontos = 2400, fase = 0) {
  const caminho = [];
  for (let i = 0; i < pontos; i++) {
    const [x, y, z] = pontoDoNo(fase + (i / (pontos - 1)) * Math.PI * 2, semente);
    caminho.push(new Vector3(x, y, z));
  }
  return caminho;
}

// Meia largura do feixe: larga o bastante para os fios aparecerem separados, cada um na sua cor.
export const LARGURA_FEIXE = 0.34;

// Um referencial que acompanha a curva sem girar à toa (transporte paralelo), para os fios do feixe
// manterem a mesma ordem ao longo do caminho. Numa curva fechada, o referencial volta girado; a diferença
// é repartida ao longo da volta, para os fios se encontrarem no ponto em que a luz começou.
function referenciais(caminho) {
  const n = caminho.length;
  // Na volta fechada, o último ponto repete o primeiro: o vizinho de antes do primeiro é o penúltimo, e
  // o de depois do último é o segundo. Assim a tangente é a mesma dos dois lados da emenda.
  const fechado = caminho[0].distanceTo(caminho[n - 1]) < 1e-6;
  const antes = (i) => (i > 0 ? caminho[i - 1] : caminho[fechado ? n - 2 : 0]);
  const depois = (i) => (i < n - 1 ? caminho[i + 1] : caminho[fechado ? 1 : n - 1]);
  const tangentes = caminho.map((_, i) => depois(i).clone().sub(antes(i)).normalize());
  const normais = [];
  let normal = new Vector3(0, 1, 0).cross(tangentes[0]).normalize();
  if (normal.lengthSq() < 1e-6) normal = new Vector3(1, 0, 0);
  for (let i = 0; i < n; i++) {
    const t = tangentes[i];
    normal = normal
      .clone()
      .sub(t.clone().multiplyScalar(normal.dot(t)))
      .normalize();
    normais.push(normal);
  }
  const t0 = tangentes[0];
  const fim = normais[n - 1]
    .clone()
    .sub(t0.clone().multiplyScalar(normais[n - 1].dot(t0)))
    .normalize();
  const erro = Math.atan2(fim.clone().cross(normais[0]).dot(t0), fim.dot(normais[0]));
  const binormais = [];
  for (let i = 0; i < n; i++) {
    const t = tangentes[i];
    const angulo = erro * (i / (n - 1));
    const lado = t.clone().cross(normais[i]);
    normais[i] = normais[i]
      .clone()
      .multiplyScalar(Math.cos(angulo))
      .add(lado.multiplyScalar(Math.sin(angulo)))
      .normalize();
    binormais.push(t.clone().cross(normais[i]).normalize());
  }
  return { normais, binormais };
}

// O feixe: vários fios lado a lado, como as luzes de uma varinha de LED que gira devagar enquanto
// desenha. Cada fio devolve suas posições em um Float32Array (x, y, z por ponto).
export function criarFios(caminho, quantidade, semente = 0) {
  const { normais, binormais } = referenciais(caminho);
  const n = caminho.length;
  const largura = LARGURA_FEIXE;
  const fios = [];
  for (let f = 0; f < quantidade; f++) {
    const lugar = quantidade === 1 ? 0 : (f / (quantidade - 1)) * 2 - 1;
    const posicoes = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const s = i / (n - 1);
      // Giro e tremor fecham a volta inteira, para o feixe não ter emenda no fim da exposição.
      const giro = 0.9 * Math.sin(s * Math.PI * 6 + semente) + s * Math.PI * 2;
      const tremor = 0.012 * Math.sin(s * Math.PI * 54 + f * 2.1);
      const desvio = lugar * largura + tremor;
      const p = caminho[i];
      const nx = Math.cos(giro) * normais[i].x + Math.sin(giro) * binormais[i].x;
      const ny = Math.cos(giro) * normais[i].y + Math.sin(giro) * binormais[i].y;
      const nz = Math.cos(giro) * normais[i].z + Math.sin(giro) * binormais[i].z;
      posicoes[i * 3] = p.x + nx * desvio;
      posicoes[i * 3 + 1] = p.y + ny * desvio;
      posicoes[i * 3 + 2] = p.z + nz * desvio;
    }
    fios.push(posicoes);
  }
  return fios;
}
