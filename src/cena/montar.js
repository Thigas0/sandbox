import {
  CanvasTexture,
  LinearFilter,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { progresso } from './progresso.js';
import { exposicaoDa } from './forma.js';
import { LARGURA_FEIXE, criarFios, criarPercurso } from './percurso.js';
import { criarPontos, criarRastros } from './rastros.js';

// A exposição da página: um canvas fixo atrás de tudo, em que o scroll desenha os rastros de luz.
// Desenha só quando algo muda (scroll, ponteiro, flash, tamanho); parada, não gasta nada.

// As cores em sRGB, como aparecem na tela (o shader escreve direto, sem conversão). Laranja de sódio e
// ciano de mercúrio, cada um com um tom mais claro, como os fios de uma varinha de LED.
// Os três primeiros são os tokens --sodio, --mercurio e --flash de src/style.css, convertidos para sRGB.
const SODIO = [0.992, 0.388, 0.141];
const AMBAR = [1.0, 0.6, 0.2];
const MERCURIO = [0.216, 0.749, 0.98];
const GELO = [0.45, 0.86, 1.0];
const FLASH = [0.796, 1.0, 0.294];
const BRANCO = [1.0, 0.95, 0.85];
const NOITE = 0x040408;

// Quanto de luz sobra enquanto se lê (o hero e o fim ficam com a luz cheia); atrás dos blocos de texto, a
// máscara baixa mais.
const LUZ_LEITURA = 0.5;
const LUZ_LEITURA_CELULAR = 0.4;

// A máscara do texto: os blocos de texto da tela viram um retrato pequeno (branco onde há texto), e o
// shader baixa a luz por trás deles. Assim a luz continua no resto da página sem disputar a leitura.
const TEXTO = [
  'main :is(h1, h2, h3, p, dt, dd, figcaption, th, td, .botao)',
  'main :is(.passos li, .etiquetas li, .tempo li, .decisoes li, .numeros li)',
  '.site-footer :is(h2, p)',
].join(', ');
const MASCARA = [96, 60];
const AMOSTRAS = 200;

const suave = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const misturar = (a, b, t) => a + (b - a) * t;

export function montarCena(host) {
  const projeto = document.querySelector('.estudo[data-projeto]')?.dataset.projeto;
  // No servidor de desenvolvimento, window.__ajusteCena troca qualquer valor da exposição (e o dpr).
  const ajuste = (import.meta.env.DEV && window.__ajusteCena) || {};
  const exposicao = { ...exposicaoDa(projeto), ...ajuste };
  // A home abre com metade do nó já exposta; os estudos de caso, com um quarto.
  const { inicio } = exposicao;
  const pequeno = window.matchMedia('(max-width: 40rem)').matches;
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const renderer = new WebGLRenderer({ antialias: false, alpha: false });
  const dpr = Math.min(window.devicePixelRatio || 1, ajuste.dpr ?? (pequeno ? 1.5 : 1.75));
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(NOITE, 1);
  host.append(renderer.domElement);
  host.classList.add('cena--3d');

  const cena = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.1, 100);

  const caminho = criarPercurso(exposicao.semente, pequeno ? 1600 : 2400, exposicao.fase);
  // Poucos fios, bem separados e em pares de cor: assim o laranja e o ciano aparecem como cor, e o
  // branco (a soma dos dois) fica só onde muitos fios se cruzam e na ponta.
  const quantidade = pequeno ? 7 : 12;
  const fios = criarFios(caminho, quantidade, exposicao.semente);
  const meio = (quantidade - 1) / 2;
  const cores = fios.map((_, f) => [SODIO, AMBAR, MERCURIO, GELO][f % 4]);
  const brilhos = fios.map((_, f) =>
    Math.abs(f - meio) < 1.6 ? 0.85 : 0.55 + 0.25 * Math.abs(Math.sin(f * 2.3 + exposicao.semente)),
  );
  const atrasos = fios.map((_, f) => 0.007 * ((f - meio) / Math.max(meio, 1)) ** 2);
  const mascara = document.createElement('canvas');
  [mascara.width, mascara.height] = MASCARA;
  const pincel = mascara.getContext('2d');
  const texto = new CanvasTexture(mascara);
  texto.minFilter = LinearFilter;
  texto.generateMipmaps = false;
  // Onde cada bloco de texto está na página (coordenadas do documento), medido no começo e quando a tela
  // muda de tamanho; a cada quadro, só se desconta o scroll.
  // Mede o texto, não a caixa: um título ocupa a largura toda da coluna, mas as letras não.
  let blocos = [];
  const faixa = document.createRange();
  function medirTexto() {
    blocos = [...document.querySelectorAll(TEXTO)]
      .map((el) => {
        faixa.selectNodeContents(el);
        const r = faixa.getBoundingClientRect();
        return [r.left, r.top + window.scrollY, r.width, r.height];
      })
      .filter(([, , w, h]) => w > 0 && h > 0);
  }
  function desenharMascara() {
    const [mw, mh] = MASCARA;
    const sx = mw / largura;
    const sy = mh / altura;
    const topo = window.scrollY;
    pincel.clearRect(0, 0, mw, mh);
    pincel.fillStyle = '#fff';
    for (const [x, y, w, h] of blocos) {
      const naTela = y - topo;
      if (naTela + h < 0 || naTela > altura) continue;
      pincel.fillRect(x * sx - 0.5, naTela * sy - 0.5, w * sx + 1, h * sy + 1);
    }
    texto.needsUpdate = true;
  }

  const rastros = criarRastros(fios, cores, brilhos, atrasos, texto);
  cena.add(rastros);

  // Pontos: o primeiro é a ponta da varinha; os outros, os fatos congelados pelo flash.
  const fatos = [...document.querySelectorAll('[data-fato]')];
  const pontos = criarPontos(1 + fatos.length, texto);
  cena.add(pontos);
  const posicaoPontos = pontos.geometry.getAttribute('position');
  const momentoPontos = pontos.geometry.getAttribute('momento');
  const tamanhoPontos = pontos.geometry.getAttribute('tamanho');
  const corPontos = pontos.geometry.getAttribute('cor');
  momentoPontos.setX(0, -1);
  tamanhoPontos.setX(0, 2.2);
  corPontos.setXYZ(0, ...BRANCO);
  fatos.forEach((_, k) => {
    tamanhoPontos.setX(k + 1, 1.7);
    corPontos.setXYZ(k + 1, ...FLASH);
  });

  const pontoEm = (r) => caminho[Math.round(Math.min(1, Math.max(0, r)) * (caminho.length - 1))];

  // O enquadramento acompanha o que já foi exposto: para cada trecho revelado, o centro dos pontos e a
  // maior distância até ele. Calculado uma vez; a cada quadro, só se interpola.
  const centros = [];
  const raios = [];
  {
    const soma = new Vector3();
    let j = 0;
    for (let k = 0; k <= AMOSTRAS; k++) {
      const ate = Math.round((k / AMOSTRAS) * (caminho.length - 1));
      for (; j <= ate; j++) soma.add(caminho[j]);
      const centro = soma.clone().divideScalar(j);
      let raio = 0;
      for (let i = 0; i < j; i += 6) raio = Math.max(raio, caminho[i].distanceToSquared(centro));
      centros.push(centro);
      // O feixe passa do caminho pela sua meia largura: entra na conta para não encostar no texto.
      raios.push(Math.max(Math.sqrt(raio), 0.5) + LARGURA_FEIXE);
    }
  }

  // Onde cada fato fica no caminho: o ponto que a exposição alcança quando ele entra na tela.
  function ancorarFatos() {
    const maximo = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    fatos.forEach((fato, k) => {
      const topo = fato.getBoundingClientRect().top + window.scrollY;
      const p = Math.min(1, Math.max(0, (topo - window.innerHeight * 0.85) / maximo));
      const r = inicio + (1 - inicio) * p;
      momentoPontos.setX(k + 1, r);
      const ponto = pontoEm(r);
      posicaoPontos.setXYZ(k + 1, ponto.x, ponto.y, ponto.z);
    });
    momentoPontos.needsUpdate = true;
    posicaoPontos.needsUpdate = true;
  }

  let largura = 1;
  let altura = 1;
  function medir() {
    largura = host.clientWidth || window.innerWidth;
    altura = host.clientHeight || window.innerHeight;
    renderer.setSize(largura, altura, false);
    camera.aspect = largura / altura;
    rastros.material.uniforms.uResolucao.value.set(largura * dpr, altura * dpr);
    rastros.material.uniforms.uLargura.value = (pequeno ? 6 : 8) * dpr;
    // O véu fica do lado do texto: à esquerda no desktop, embaixo no celular.
    if (pequeno) rastros.material.uniforms.uVeu.value.set(0.38, 0.66, 1, 0.3);
    else rastros.material.uniforms.uVeu.value.set(0.3, 0.62, 0, 0.3);
    pontos.material.uniforms.uEscala.value = altura * dpr * 0.11;
    pontos.material.uniforms.uResolucao.value.set(largura * dpr, altura * dpr);
    medirTexto();
    ancorarFatos();
    pedir();
  }

  // Leitura: 0 no hero e no fim da página, 1 no meio. Com ela, a luz baixa e vira fundo; no fim, a foto
  // do percurso inteiro volta acesa. A máscara do texto cuida do que fica atrás de cada bloco de texto.
  // No celular o texto do hero passa pela luz logo no começo do scroll: lá a luz baixa mais cedo.
  function leituraAlvo() {
    // No celular, o título do estudo de caso fica sob a luz desde o começo.
    let lendo = suave(0.3, 0.9, progresso.hero);
    if (projeto) lendo = pequeno ? 1 : suave(0, 0.08, progresso.pagina);
    else if (pequeno) lendo = suave(0.04, 0.45, progresso.hero);
    return lendo * (1 - suave(0.88, 1, progresso.pagina));
  }

  // A luz mora do lado oposto ao texto: à direita no desktop, no alto no celular. O raio é o tamanho
  // que o trecho exposto ocupa na tela, em pixels.
  const tangente = Math.tan((camera.fov * Math.PI) / 360);
  const alvo = new Vector3();
  function posicionarCamera(p, leitura) {
    let raioTela;
    if (pequeno) {
      const descer = altura * misturar(0.24, 0.05, leitura);
      camera.setViewOffset(largura, altura, 0, descer, largura, altura);
      raioTela = misturar(
        Math.min(largura * 0.46, altura * 0.2),
        Math.min(largura * 0.5, altura * 0.36),
        leitura,
      );
    } else {
      // No estudo de caso, os três passos ocupam a largura toda logo abaixo do título: a luz começa
      // mais alta e menor, acima deles. Lendo, ela continua à direita da coluna de texto.
      const subir = projeto ? altura * 0.13 * (1 - leitura) : 0;
      camera.setViewOffset(largura, altura, -largura * 0.28, subir, largura, altura);
      const lendo = Math.min(largura * 0.22, altura * 0.4) * 1.15;
      const comeco = projeto
        ? Math.min(largura * 0.2, altura * 0.25)
        : Math.min(largura * 0.22, altura * 0.4);
      raioTela = misturar(comeco, lendo, leitura);
    }
    camera.updateProjectionMatrix();

    const k = Math.min(AMOSTRAS - 1e-6, Math.max(0, revelado * AMOSTRAS));
    const i = Math.floor(k);
    alvo.lerpVectors(centros[i], centros[i + 1], k - i);
    const raio = misturar(raios[i], raios[i + 1], k - i);
    const distancia = (raio * altura) / (2 * tangente * raioTela);
    const azimute = exposicao.azimute + p * 1.9;
    // No fim, a câmera sobe para a foto do percurso inteiro: vista de cima, o nó mostra a sua forma.
    const elevacao =
      0.3 + 0.12 * Math.sin(p * Math.PI) + (exposicao.elevarFim ?? 0.85) * suave(0.72, 1, p);
    camera.position.set(
      alvo.x + distancia * Math.cos(elevacao) * Math.sin(azimute),
      alvo.y + distancia * Math.sin(elevacao),
      alvo.z + distancia * Math.cos(elevacao) * Math.cos(azimute),
    );
    camera.lookAt(alvo);
  }

  let revelado = inicio;
  let leitura = leituraAlvo();
  let flash = 0;
  let puxao = 0;
  let puxaoAlvo = 0;
  let pedido = 0;
  let ultimo = 0;
  let pronto = false;

  function quadro(agora) {
    pedido = 0;
    const dt = ultimo ? Math.min(0.05, (agora - ultimo) / 1000) : 1 / 60;
    ultimo = agora;
    const meta = inicio + (1 - inicio) * progresso.pagina;
    revelado += (meta - revelado) * (1 - Math.exp(-dt * 7));
    if (Math.abs(meta - revelado) < 1e-4) revelado = meta;
    const alvoLeitura = leituraAlvo();
    leitura += (alvoLeitura - leitura) * (1 - Math.exp(-dt * 5));
    if (Math.abs(alvoLeitura - leitura) < 1e-3) leitura = alvoLeitura;
    flash = flash < 0.01 ? 0 : flash * Math.exp(-dt * 4.5);
    puxao += (puxaoAlvo - puxao) * (1 - Math.exp(-dt * 6));
    if (Math.abs(puxaoAlvo - puxao) < 0.005) puxao = puxaoAlvo;

    const luz = 1 - (1 - (pequeno ? LUZ_LEITURA_CELULAR : LUZ_LEITURA)) * leitura;
    const u = rastros.material.uniforms;
    u.uRevelado.value = revelado;
    u.uFlash.value = flash;
    u.uPuxao.value = puxao;
    u.uIntensidade.value = luz;
    pontos.material.uniforms.uIntensidade.value = luz;
    pontos.material.uniforms.uRevelado.value = revelado;
    pontos.material.uniforms.uFlash.value = flash;
    const ponta = pontoEm(revelado);
    posicaoPontos.setXYZ(0, ponta.x, ponta.y, ponta.z);
    posicaoPontos.needsUpdate = true;

    posicionarCamera((revelado - inicio) / (1 - inicio), leitura);
    desenharMascara();
    renderer.render(cena, camera);

    if (!pronto) {
      pronto = true;
      host.classList.add('cena--pronta');
      document.documentElement.classList.add('cena-viva');
    }
    if (revelado !== meta || leitura !== alvoLeitura || flash > 0 || puxao !== puxaoAlvo) pedir();
    else ultimo = 0;
  }

  function pedir() {
    if (!pedido) pedido = requestAnimationFrame(quadro);
  }

  progresso.aoMudar = pedir;
  progresso.flash = () => {
    flash = 1;
    pedir();
  };

  const u0 = rastros.material.uniforms.uPonteiro.value;
  if (mouse) {
    window.addEventListener(
      'pointermove',
      (evento) => {
        u0.set((evento.clientX / largura) * 2 - 1, 1 - (evento.clientY / altura) * 2);
        puxaoAlvo = 1;
        pedir();
      },
      { passive: true },
    );
    document.documentElement.addEventListener('pointerleave', () => {
      puxaoAlvo = 0;
      pedir();
    });
  }

  window.addEventListener('resize', medir);
  medir();

  // Só no servidor de desenvolvimento: mostra a exposição num ponto exato, sem amortecimento, para
  // ajustar o enquadramento.
  if (import.meta.env.DEV) {
    window.__cena = {
      em(pagina, hero) {
        progresso.pagina = pagina;
        progresso.hero = hero;
        revelado = inicio + (1 - inicio) * pagina;
        leitura = leituraAlvo();
        ultimo = 0;
        quadro(performance.now());
      },
    };
  }
}
