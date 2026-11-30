// Progresso do scroll compartilhado entre o JS da página e a cena dos rastros.
// pagina: 0 no topo, 1 no fim da página. hero: 0 no topo, 1 quando o hero inteiro saiu da tela.
// aoMudar: a cena se registra aqui para desenhar um quadro quando o scroll muda (e só então).
// flash: a cena se registra aqui para acender quando o fato de uma seção entra na tela.
export const progresso = { pagina: 0, hero: 0, aoMudar: null, flash: null };
