// A forma da exposição, sem depender do three.js: a página (main.js) usa para o mapa do percurso, e a
// cena (percurso.js), para os fios.

// Cada página tem a sua exposição. A semente muda a forma do nó; a fase escolhe onde a luz começa; o
// azimute, de que lado a câmera olha no começo; o início, quanto do nó já abre exposto.
export const EXPOSICOES = {
  home: { semente: 0, fase: (11 * Math.PI) / 6, azimute: -0.55, inicio: 0.5 },
  glaux: { semente: 1.1, fase: Math.PI / 3, azimute: -0.55, inicio: 0.25 },
  stroj: { semente: 2.3, fase: (2 * Math.PI) / 3, azimute: 0.5, inicio: 0.25 },
  kineo: { semente: 3.7, fase: (4 * Math.PI) / 3, azimute: -0.55, inicio: 0.25 },
  chase: { semente: 4.9, fase: (4 * Math.PI) / 3, azimute: -0.55, inicio: 0.25 },
};

export const exposicaoDa = (projeto) => EXPOSICOES[projeto] ?? EXPOSICOES.home;

// O caminho da luz: um nó tórico (2, 3) torcido, com ondulações lentas. Todas as frequências são
// inteiras, então o ponto em t + 2π é o mesmo de t e a volta fecha sem emenda.
export function pontoDoNo(t, semente) {
  const r = 1.55 + 0.7 * Math.cos(3 * t + 0.4 + semente) + 0.18 * Math.sin(7 * t + 2 * semente);
  return [
    r * Math.cos(2 * t) + 0.22 * Math.sin(5 * t + 1.1 + semente),
    0.95 * Math.sin(3 * t + 0.4 + semente) + 0.4 * Math.sin(t + semente) + 0.2 * Math.sin(4 * t),
    0.62 * r * Math.sin(2 * t) + 0.22 * Math.cos(7 * t + 0.7 + semente),
  ];
}

// O mapa do percurso: o nó inteiro visto de cima, a partir do ponto em que a luz começa, como pontos
// (x, z) numa caixa de 0 a 100.
export function mapaDoNo({ semente, fase }, pontos = 160) {
  const brutos = Array.from({ length: pontos }, (_, i) => {
    const [x, , z] = pontoDoNo(fase + (i / (pontos - 1)) * Math.PI * 2, semente);
    return [x, z];
  });
  const xs = brutos.map(([x]) => x);
  const zs = brutos.map(([, z]) => z);
  const [x0, z0] = [Math.min(...xs), Math.min(...zs)];
  const escala = 88 / Math.max(Math.max(...xs) - x0, Math.max(...zs) - z0);
  const [mx, mz] = [
    (100 - (Math.max(...xs) - x0) * escala) / 2,
    (100 - (Math.max(...zs) - z0) * escala) / 2,
  ];
  return brutos.map(([x, z]) => [mx + (x - x0) * escala, mz + (z - z0) * escala]);
}
