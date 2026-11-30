import { test, expect } from '@playwright/test';
import { criarFios, criarPercurso } from '../../src/cena/percurso.js';
import { EXPOSICOES } from '../../src/cena/forma.js';

// A exposição fecha numa volta: no fim da página, o último ponto do caminho e de cada fio cai sobre o
// primeiro. Se não cair, a foto final mostra duas pontas soltas, com os fios cortados em dente.
test('o nó de cada página fecha sem emenda, no caminho e em cada fio', () => {
  test.skip(test.info().project.name !== 'desktop', 'Teste de geometria: uma execução basta.');
  for (const { semente, fase } of Object.values(EXPOSICOES)) {
    const caminho = criarPercurso(semente, 2400, fase);
    expect(caminho[0].distanceTo(caminho.at(-1)), `caminho, semente ${semente}`).toBeLessThan(1e-6);
    for (const [f, fio] of criarFios(caminho, 12, semente).entries()) {
      const fim = fio.length - 3;
      const distancia = Math.hypot(fio[0] - fio[fim], fio[1] - fio[fim + 1], fio[2] - fio[fim + 2]);
      expect(distancia, `fio ${f}, semente ${semente}`).toBeLessThan(1e-4);
    }
  }
});
