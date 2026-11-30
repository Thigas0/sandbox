import { test, expect } from '@playwright/test';
import { QUESTOES_GLAUX, contarLetras } from '../../src/dados/glaux.js';

// O hero e o estudo de caso do Glaux desenham estes dados. Os totais têm de bater com o resumo da
// avaliação publicada (avaliacao/gerador_resultados.md): antes A 0 · B 6 · C 9 · D 0, depois
// A 4 · B 3 · C 5 · D 3, em 15 questões de múltipla escolha.
test('os dados do gabarito do Glaux batem com a avaliação publicada', () => {
  test.skip(test.info().project.name !== 'desktop', 'Teste de dados: uma execução basta.');
  expect(QUESTOES_GLAUX).toHaveLength(15);
  expect(contarLetras('antes')).toEqual({ A: 0, B: 6, C: 9, D: 0 });
  expect(contarLetras('depois')).toEqual({ A: 4, B: 3, C: 5, D: 3 });
});
