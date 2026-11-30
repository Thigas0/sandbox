// Progresso do scroll compartilhado entre o JS da página e a cena 3D.
// hero: 0 no topo, 1 quando o hero inteiro saiu da tela. page: 0 a 1 ao longo da página toda.
// aoMudar: a cena 3D se registra aqui para desenhar um quadro quando o hero muda (e só então).
export const progress = { hero: 0, page: 0, aoMudar: null };
