// Um só requestAnimationFrame para a página: em cada quadro, primeiro todas as leituras (posições,
// rolagem), depois todas as escritas (estilos, classes, a cena). Ler a posição de um elemento depois de
// escrever um estilo no mesmo quadro obriga o navegador a recalcular estilo e layout no meio do
// JavaScript (o "forced reflow"), e era isso que travava a rolagem numa GPU integrada.
//
// aCadaQuadro(ler, escrever) devolve agendar(): cada chamada pede um quadro, e nele ler() roda junto
// com as leituras das outras tarefas e escrever(o que ler devolveu, agora) junto com as escritas. Uma
// tarefa que se agenda de novo dentro de escrever() roda no quadro seguinte.
const pendentes = new Set();
let pedido = 0;

function rodar(agora) {
  pedido = 0;
  const vez = [...pendentes];
  pendentes.clear();
  const lidos = vez.map((tarefa) => tarefa.ler?.());
  vez.forEach((tarefa, i) => tarefa.escrever(lidos[i], agora));
}

export function aCadaQuadro(ler, escrever) {
  const tarefa = { ler, escrever };
  return () => {
    pendentes.add(tarefa);
    pedido ||= requestAnimationFrame(rodar);
  };
}
