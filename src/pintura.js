// Pintura de luz: com mouse, o cursor desenha pela tela toda um feixe de luz que gira e se trança como
// os rastros da cena, deixa flashes verde-limão pelo caminho e apaga aos poucos, como numa foto de longa
// exposição. Um canvas só, fixo e transparente, acima da cena e abaixo do texto. O
// laço de desenho roda enquanto há luz viva e para sozinho: com o mouse parado, não gasta nada.

const VIDA = 1600; // milissegundos até um ponto do rastro apagar
const MAXIMO = 420; // pontos guardados no máximo
const PASSO = 2.5; // distância mínima, em pixels, entre dois pontos guardados
const GIRO = 42; // pixels de caminho para o feixe dar meia volta
const ENTRE_FLASHES = 150; // pixels de caminho entre dois flashes
const FAIXAS = 10; // idades agrupadas: cada faixa vira um traço só por fio, para desenhar rápido

// Os fios do feixe: cor (tokens --sodio e --mercurio, com um tom mais claro de cada e um núcleo quase
// branco), afastamento do centro em pixels e largura do núcleo.
const FIOS = [
  ['253, 99, 36', -7, 2],
  ['255, 153, 51', -3.5, 1.6],
  ['255, 240, 220', 0, 1.2],
  ['115, 219, 255', 3.5, 1.6],
  ['55, 191, 250', 7, 2],
];
const FLASH = '203, 255, 75';

export function ligarPintura(primeiro) {
  const tela = document.createElement('canvas');
  tela.className = 'pintura';
  tela.setAttribute('aria-hidden', 'true');
  document.body.append(tela);
  const ctx = tela.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  // Cada ponto guarda a posição na tela (a luz fica onde o cursor a desenhou, como no vidro da lente;
  // rolar a página não arrasta o rastro), o caminho percorrido até ele (para o giro do feixe) e a normal
  // do trajeto. `novo` marca o começo de um traço, que não se liga ao ponto anterior.
  let pontos = [];
  let flashes = [];
  let quebrar = true;
  let percorrido = 0;
  let proximoFlash = ENTRE_FLASHES;
  let pedido = 0;

  function medir() {
    tela.width = Math.round(window.innerWidth * dpr);
    tela.height = Math.round(window.innerHeight * dpr);
    pedir();
  }

  function pedir() {
    if (!pedido) pedido = requestAnimationFrame(desenhar);
  }

  function guardar(x, y) {
    const agora = performance.now();
    const ultimo = pontos.at(-1);
    if (quebrar || !ultimo) {
      pontos.push({ x, y, t: agora, novo: true, s: percorrido, nx: 0, ny: 0 });
      quebrar = false;
      return;
    }
    const dx = x - ultimo.x;
    const dy = y - ultimo.y;
    const passo = Math.hypot(dx, dy);
    if (passo < PASSO) return;
    percorrido += passo;
    const nx = -dy / passo;
    const ny = dx / passo;
    if (ultimo.novo) [ultimo.nx, ultimo.ny] = [nx, ny];
    pontos.push({ x, y, t: agora, novo: false, s: percorrido, nx, ny });
    if (pontos.length > MAXIMO) pontos.splice(0, pontos.length - MAXIMO);
    if (percorrido >= proximoFlash) {
      flashes.push({ x, y, t: agora });
      proximoFlash = percorrido + ENTRE_FLASHES;
    }
  }

  // Onde o fio passa naquele ponto: o feixe gira com o caminho, e os fios se cruzam e se abrem.
  const lugar = (p, desvio) => {
    const giro = Math.cos(p.s / GIRO) * desvio;
    return [p.x + p.nx * giro, p.y + p.ny * giro];
  };

  function desenhar(agora) {
    pedido = 0;
    pontos = pontos.filter((p) => agora - p.t < VIDA);
    flashes = flashes.filter((f) => agora - f.t < VIDA);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, tela.width, tela.height);
    if (!pontos.length && !flashes.length) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Agrupa os trechos pela idade: cada faixa de idade vira um caminho só por fio.
    const faixas = Array.from({ length: FAIXAS }, () => []);
    for (let i = 1; i < pontos.length; i++) {
      const b = pontos[i];
      if (b.novo) continue;
      const vida = 1 - (agora - b.t) / VIDA;
      faixas[Math.min(FAIXAS - 1, Math.floor(vida * FAIXAS))].push(i);
    }
    for (const [cor, desvio, nucleo] of FIOS) {
      faixas.forEach((trechos, f) => {
        if (!trechos.length) return;
        const forca = ((f + 0.5) / FAIXAS) ** 1.6;
        ctx.beginPath();
        for (const i of trechos) {
          ctx.moveTo(...lugar(pontos[i - 1], desvio));
          ctx.lineTo(...lugar(pontos[i], desvio));
        }
        ctx.strokeStyle = `rgba(${cor}, ${0.12 * forca})`;
        ctx.lineWidth = 12;
        ctx.stroke();
        ctx.strokeStyle = `rgba(${cor}, ${0.85 * forca})`;
        ctx.lineWidth = nucleo;
        ctx.stroke();
      });
    }

    // Os flashes: pontos verde-limão com brilho em cruz, congelados no caminho.
    for (const flash of flashes) {
      const forca = (1 - (agora - flash.t) / VIDA) ** 1.2;
      const brilho = ctx.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, 12);
      brilho.addColorStop(0, `rgba(${FLASH}, ${0.95 * forca})`);
      brilho.addColorStop(1, `rgba(${FLASH}, 0)`);
      ctx.fillStyle = brilho;
      ctx.beginPath();
      ctx.arc(flash.x, flash.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${FLASH}, ${0.6 * forca})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(flash.x - 18, flash.y);
      ctx.lineTo(flash.x + 18, flash.y);
      ctx.moveTo(flash.x, flash.y - 18);
      ctx.lineTo(flash.x, flash.y + 18);
      ctx.stroke();
    }

    // A ponta quente: onde a luz está agora.
    const ponta = pontos.at(-1);
    if (ponta) {
      const forca = 1 - (agora - ponta.t) / VIDA;
      const luz = ctx.createRadialGradient(ponta.x, ponta.y, 0, ponta.x, ponta.y, 22);
      luz.addColorStop(0, `rgba(255, 245, 230, ${0.9 * forca})`);
      luz.addColorStop(1, 'rgba(255, 245, 230, 0)');
      ctx.fillStyle = luz;
      ctx.beginPath();
      ctx.arc(ponta.x, ponta.y, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    pedir();
  }

  window.addEventListener(
    'pointermove',
    (evento) => {
      if (evento.pointerType !== 'mouse') return;
      // O navegador também dispara pointermove sem movimento (quando o layout muda sob o mouse parado):
      // esse não pinta.
      if (evento.movementX === 0 && evento.movementY === 0) return;
      // Os eventos agrupados pelo navegador deixam a curva lisa mesmo com o mouse rápido.
      const eventos = evento.getCoalescedEvents?.() ?? [];
      for (const e of eventos.length ? eventos : [evento]) guardar(e.clientX, e.clientY);
      pedir();
    },
    { passive: true },
  );
  // Quando o mouse sai da janela, o próximo traço começa de novo onde ele voltar.
  document.documentElement.addEventListener('pointerleave', () => {
    quebrar = true;
  });
  window.addEventListener('blur', () => {
    quebrar = true;
  });
  window.addEventListener('resize', medir);
  medir();
  if (primeiro) guardar(primeiro.clientX, primeiro.clientY);
}
