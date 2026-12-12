// O único modelo de celular do site, em unidades da cena 3D. O celular HTML (.celular em src/style.css)
// usa as mesmas proporções em porcentagem: aro de 4,4% da largura, canto de 19% da largura e a tela na
// proporção das capturas (600 x 1218). Mudou aqui, muda lá. Onde o navegador desenha cantos contínuos
// (corner-shape: squircle), o CSS usa o canto contínuo com raio de 24,7%, e o 3D faz o mesmo, para a troca
// do celular 3D pelo HTML não mudar a forma.
const largura = 1.5;
const continuo = typeof CSS !== 'undefined' && CSS.supports('corner-shape', 'squircle');
const canto = continuo ? 0.247 : 0.19;
const borda = largura * 0.044;
const alturaTela = (largura - borda * 2) * (1218 / 600);

export const CELULAR = {
  largura,
  borda,
  altura: alturaTela + borda * 2,
  raio: largura * canto,
  raioTela: largura * canto - borda,
  continuo,
  espessura: 0.12,
};
