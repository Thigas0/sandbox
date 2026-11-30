// Avaliação automática do gerador de questões do Glaux, em 26/11/2026, no curso 94256.
// Fonte: avaliacao/gerador_resultados.md, em github.com/minneh8/Residence_AI_Challenge-2.
// Para cada questão de múltipla escolha gerada: o tema e a letra da resposta certa como o modelo a
// escreveu ("antes") e depois do embaralhamento das alternativas no código ("depois"). A tabela da
// fonte dá as letras de cada tema em ordem (por exemplo, "modelo OSI: CC → AB").
export const LETRAS = ['A', 'B', 'C', 'D'];

export const QUESTOES_GLAUX = [
  { tema: 'modelo OSI', antes: 'C', depois: 'A' },
  { tema: 'modelo OSI', antes: 'C', depois: 'B' },
  { tema: 'conceitos básicos de comunicação de dados', antes: 'C', depois: 'D' },
  { tema: 'camada de enlace', antes: 'B', depois: 'C' },
  { tema: 'camada de enlace', antes: 'C', depois: 'A' },
  { tema: 'camada de rede', antes: 'C', depois: 'B' },
  { tema: 'camada de rede', antes: 'C', depois: 'C' },
  { tema: 'modalidades de comutação', antes: 'C', depois: 'A' },
  { tema: 'modalidades de comutação', antes: 'B', depois: 'D' },
  { tema: 'camada de transporte', antes: 'C', depois: 'A' },
  { tema: 'camada de transporte', antes: 'C', depois: 'D' },
  { tema: 'camada de aplicação', antes: 'B', depois: 'C' },
  { tema: 'camada de aplicação', antes: 'B', depois: 'B' },
  { tema: 'gerência de redes', antes: 'B', depois: 'C' },
  { tema: 'gerência de redes', antes: 'B', depois: 'C' },
];

// Quantas respostas certas caem em cada letra, num dos dois momentos.
export function contarLetras(momento) {
  const total = Object.fromEntries(LETRAS.map((letra) => [letra, 0]));
  for (const questao of QUESTOES_GLAUX) total[questao[momento]] += 1;
  return total;
}
