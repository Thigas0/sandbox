// Estado compartilhado entre o JS da página e a cena 3D.
// pagina: 0 no topo, 1 no fim da página. hero: 0 no topo, 1 quando o hero inteiro saiu da tela.
// ponteiro: {x, y} de -1 a 1 (y para cima), só com mouse e sem pedido de menos movimento; senão null.
// alvo: o elemento para onde o celular da cena voa depois do hero (o primeiro celular da vitrine).
// aoMudar: a cena se registra aqui para desenhar um quadro quando algo muda (e só então).
export const progresso = { pagina: 0, hero: 0, ponteiro: null, alvo: null, aoMudar: null };
