import {
  AdditiveBlending,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { progresso } from './progresso.js';
import { aCadaQuadro } from '../quadro.js';
import { CELULAR } from './celular.js';

// A cena do hero, nas regras da skill depth-scene. O assunto é real: um celular com o site de um
// cliente da GlassDoc na tela (a captura alta da Barbearia do Campus, que rola enquanto o hero sai).
// As camadas de longe e do meio são as linhas de relevo da página (.relevo, em CSS); a de perto, as
// etiquetas de vidro. Uma única luz, em cima à direita. O canvas é transparente e só desenha no hero e
// no voo do celular até o primeiro celular da vitrine; depois da entrega ele some e para de desenhar.
// Com mouse, o celular inclina para o ponteiro, numa mola. Desenha só quando o scroll, o tamanho da
// tela ou a mola mudam.

const LUZ = [4, 5, 6];
const TELA = '/assets/assunto/tela-longa.webp';
// A captura tem 600 x 4000; a tela do celular mostra a proporção do celular HTML (600 x 1218).
const JANELA = 1218 / 4000;

const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (t) => t * t * (3 - 2 * t);

// Retângulo arredondado. Com `continuo`, cada canto é um quarto de superelipse |x|^4 + |y|^4 = 1, a mesma
// curva do corner-shape: squircle do CSS; sem ele, um quarto de círculo, como o border-radius comum.
function retanguloArredondado(largura, altura, raio, continuo = false) {
  const x0 = -largura / 2;
  const y0 = -altura / 2;
  const expoente = continuo ? 0.5 : 1;
  const passos = 12;
  const forma = new Shape();
  // Centros dos cantos e a direção de cada um, em sentido anti-horário a partir do canto de baixo à direita.
  const cantos = [
    [x0 + largura - raio, y0 + raio, 1, -1, -Math.PI / 2],
    [x0 + largura - raio, y0 + altura - raio, 1, 1, 0],
    [x0 + raio, y0 + altura - raio, -1, 1, Math.PI / 2],
    [x0 + raio, y0 + raio, -1, -1, Math.PI],
  ];
  let primeiro = true;
  for (const [cx, cy, sx, sy, inicio] of cantos) {
    for (let i = 0; i <= passos; i++) {
      const a = inicio + (i / passos) * (Math.PI / 2);
      const c = Math.cos(a);
      const s = Math.sin(a);
      const px = cx + sx * raio * Math.abs(c) ** expoente;
      const py = cy + sy * raio * Math.abs(s) ** expoente;
      if (primeiro) {
        forma.moveTo(px, py);
        primeiro = false;
      } else forma.lineTo(px, py);
    }
  }
  forma.closePath();
  return forma;
}

// Um retângulo arredondado com UV de 0 a 1, para a captura ocupar a tela inteira.
function geometriaTela(largura, altura, raio) {
  const geometria = new ShapeGeometry(
    retanguloArredondado(largura, altura, raio, CELULAR.continuo),
    12,
  );
  const pos = geometria.attributes.position;
  const uv = geometria.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / largura + 0.5, pos.getY(i) / altura + 0.5);
  }
  return geometria;
}

const VERTICE = `varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

// Um plano de brilho ou de sombra, com alfa pré-multiplicado (o canvas é transparente).
function plano(largura, altura, fragmento, uniforms = {}) {
  return new Mesh(
    new PlaneGeometry(largura, altura),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      uniforms,
      vertexShader: VERTICE,
      fragmentShader: fragmento,
    }),
  );
}

// O celular, nas medidas do celular HTML (src/cena/celular.js), para a troca no fim do voo não se notar.
function celular(aoCarregar) {
  const { largura, altura, raio, borda, raioTela, espessura } = CELULAR;
  const grupo = new Group();
  const corpo = new Mesh(
    new ExtrudeGeometry(retanguloArredondado(largura, altura, raio, CELULAR.continuo), {
      depth: espessura,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
      curveSegments: 16,
    }),
    new MeshStandardMaterial({ color: '#1c2033', roughness: 0.32, metalness: 0.7 }),
  );
  corpo.position.z = -espessura;
  const larguraTela = largura - borda * 2;
  const alturaTela = altura - borda * 2;
  const tela = new Mesh(
    geometriaTela(larguraTela, alturaTela, raioTela),
    new MeshBasicMaterial({ color: '#0b0f1f' }),
  );
  tela.position.z = 0.03;
  // A ilha no topo da tela, igual à do celular HTML.
  const ilha = new Mesh(
    new ShapeGeometry(
      retanguloArredondado(larguraTela * 0.3, alturaTela * 0.032, alturaTela * 0.016),
      8,
    ),
    new MeshBasicMaterial({ color: '#05070f' }),
  );
  ilha.position.set(0, alturaTela / 2 - alturaTela * 0.032, 0.032);
  let textura = null;
  new TextureLoader().load(
    TELA,
    (carregada) => {
      carregada.colorSpace = SRGBColorSpace;
      carregada.repeat.set(1, JANELA);
      carregada.offset.set(0, 1 - JANELA);
      textura = carregada;
      tela.material.map = carregada;
      tela.material.color.set('#ffffff');
      tela.material.needsUpdate = true;
      aoCarregar();
    },
    undefined,
    aoCarregar,
  );
  // O halo dourado atrás do celular, do lado da luz.
  const halo = plano(
    4.6,
    5.6,
    `varying vec2 vUv;
      void main() {
        float a = smoothstep(0.5, 0.0, distance(vUv, vec2(0.55, 0.55))) * 0.26;
        gl_FragColor = vec4(vec3(0.77, 0.64, 0.35) * a, a);
      }`,
  );
  halo.position.set(0.15, 0.1, -0.5);
  // A sombra de contato, do lado oposto à luz: um degradê, sem mapa de sombra.
  const sombra = plano(
    3.2,
    4.4,
    `uniform float forca; varying vec2 vUv;
      void main() {
        vec2 d = (vUv - vec2(0.5)) * vec2(1.0, 0.8);
        float a = smoothstep(0.5, 0.05, length(d)) * 0.55 * forca;
        gl_FragColor = vec4(0.0, 0.0, 0.0, a);
      }`,
    { forca: { value: 1 } },
  );
  sombra.position.set(-0.35, -0.4, -0.45);
  // O reflexo que corre pelo vidro da tela conforme o celular gira.
  const reflexo = new Mesh(
    geometriaTela(larguraTela, alturaTela, raioTela),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { faixa: { value: 0 } },
      vertexShader: VERTICE,
      fragmentShader: `uniform float faixa; varying vec2 vUv;
        void main() {
          float x = vUv.x + vUv.y * 0.45 - faixa;
          float a = smoothstep(0.16, 0.0, abs(x)) * 0.14 + smoothstep(0.5, 0.0, abs(x)) * 0.03;
          gl_FragColor = vec4(vec3(a), a);
        }`,
    }),
  );
  reflexo.position.z = 0.034;
  grupo.add(sombra, halo, corpo, tela, ilha, reflexo);
  return {
    grupo,
    reflexo,
    sombra,
    rolar(t) {
      if (textura) textura.offset.y = (1 - JANELA) * (1 - t);
    },
  };
}

// Mola simples: posição e velocidade que perseguem um alvo. `passo` diz se ela ainda anda.
function mola(rigidez = 120, amortecimento = 14) {
  return {
    x: 0,
    v: 0,
    alvo: 0,
    passo(dt) {
      this.v += ((this.alvo - this.x) * rigidez - this.v * amortecimento) * dt;
      this.x += this.v * dt;
      return Math.abs(this.v) > 0.0005 || Math.abs(this.alvo - this.x) > 0.0005;
    },
  };
}

export function montarCena(host) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const medida = new Vector2();
  renderer.domElement.className = 'cena__canvas';
  host.append(renderer.domElement);
  host.classList.add('cena--3d');

  const cena = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 100);
  const luz = new DirectionalLight('#f4f1ff', 3.2);
  luz.position.set(...LUZ);
  cena.add(luz);

  let pronta = false;
  let ultimo = 0;
  // Leituras e escritas no ritmo único da página (src/quadro.js): a cena lê a janela, a rolagem e a caixa
  // do celular-alvo junto com as outras leituras do quadro, e só depois desenha.
  const ler = () => {
    const largura = window.innerWidth;
    const altura = window.innerHeight;
    const alvo = largura > altura ? progresso.alvo : null;
    return {
      largura,
      altura,
      y: window.scrollY,
      caixa: alvo?.getBoundingClientRect() ?? null,
      palco: alvo?.closest('.vitrine__palco')?.getBoundingClientRect() ?? null,
    };
  };
  const agendar = aCadaQuadro(ler, (lido, agora) => desenhar(lido, agora));
  const assunto = celular(() => {
    pronta = true;
    agendar();
  });
  cena.add(assunto.grupo);

  const inclinaX = mola();
  const inclinaY = mola();
  // A roda do mouse rola em degraus de ~100 px: ligado direto ao scroll, o celular andaria aos saltos.
  // Cada grandeza da pose persegue o valor do scroll numa mola criticamente amortecida (~80 ms), então
  // os degraus viram movimento contínuo. A entrega à vitrine só acontece quando as molas assentam.
  const suaves = {
    p: mola(170, 26),
    t: mola(170, 26),
    x: mola(170, 26),
    y: mola(170, 26),
    escala: mola(170, 26),
    rx: mola(170, 26),
    ry: mola(170, 26),
  };
  let iniciada = false;
  const seguir = (alvos, dt) => {
    let anda = false;
    for (const [nome, valor] of Object.entries(alvos)) {
      const m = suaves[nome];
      m.alvo = valor;
      if (!iniciada) {
        m.x = valor;
        m.v = 0;
      }
      anda = m.passo(dt) || anda;
    }
    iniciada = true;
    return anda;
  };
  const raiz = document.documentElement;
  const alvoMundo = new Vector3();

  // Onde, no plano do celular (z = 0), cai um ponto da tela.
  function noPlano(x, y, largura, altura) {
    alvoMundo.set((x / largura) * 2 - 1, -(y / altura) * 2 + 1, 0.5).unproject(camera);
    alvoMundo.sub(camera.position).normalize();
    const distancia = -camera.position.z / alvoMundo.z;
    return alvoMundo.multiplyScalar(distancia).add(camera.position);
  }

  function desenhar(lido, agora) {
    const dt = ultimo ? Math.min(0.05, (agora - ultimo) / 1000) : 1 / 60;
    ultimo = agora;
    const { largura, altura } = lido;
    const pAlvo = progresso.hero;
    if (!iniciada) {
      suaves.p.x = pAlvo;
      suaves.p.v = 0;
    }
    suaves.p.alvo = pAlvo;
    const andaP = suaves.p.passo(dt);
    const p = suaves.p.x;
    // Compara com o último tamanho pedido, não com o canvas: o three.js trunca largura × escala, e
    // numa escala de 125% ou 150% o arredondado nunca batia, redimensionando o canvas a cada quadro.
    const tamanho = renderer.getSize(medida);
    if (tamanho.x !== largura || tamanho.y !== altura) {
      renderer.setSize(largura, altura, false);
      camera.aspect = largura / altura;
      camera.updateProjectionMatrix();
    }

    // Na tela larga o celular fica à direita, longe do título; na estreita (retrato), em cima dele e
    // menor.
    const larga = camera.aspect > 1;
    const meiaLargura = Math.tan((camera.fov * Math.PI) / 360) * 8 * camera.aspect;
    const escalaLarga = 1.22 * Math.min(1, camera.aspect / 1.6);
    const base = larga
      ? {
          x: Math.min(meiaLargura * 0.5, meiaLargura - 1.1 * escalaLarga),
          y: 0.1,
          escala: escalaLarga,
        }
      : { x: 0, y: 1.3, escala: 0.62 };

    camera.position.set(p * 0.6, -p * 0.4, 8 + p * 2);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    const hero = {
      x: base.x,
      y: base.y - p * 0.6,
      escala: base.escala * (1 + p * 0.12),
      rx: -0.08 + p * 0.08,
      ry: -0.42 + p * 0.42,
    };
    // A passagem: o celular voa até o primeiro celular da vitrine (data-alvo-celular). t vai de 0, com
    // o alvo a 1,4 tela de distância do lugar onde ele prende, a 1, quando ele chega. O notebook desse
    // cliente só entra depois da entrega (src/style.css, .cena-entregue), então o celular nunca passa
    // por trás dele. Na tela em pé não há voo: o celular sobe com a página e sai pelo topo.
    let t = 0;
    let destino = null;
    const { caixa, palco } = lido;
    if (!larga) {
      const visivel = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      hero.y += lido.y * (visivel / altura) * 0.9;
    }
    if (larga && caixa) {
      const fim = palco ? caixa.top - palco.top : altura * 0.3;
      t = limitar(1 - (caixa.top - fim) / (altura * 1.4));
      if (t > 0 && caixa.height > 0) {
        const centro = noPlano(
          caixa.left + caixa.width / 2,
          caixa.top + caixa.height / 2,
          largura,
          altura,
        );
        const visivel = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
        destino = {
          x: centro.x,
          y: centro.y,
          escala: ((caixa.height / altura) * visivel) / CELULAR.altura,
        };
      }
    }
    const k = suave(t);
    const pose = destino
      ? {
          x: MathUtils.lerp(hero.x, destino.x, k),
          y: MathUtils.lerp(hero.y, destino.y, k),
          escala: MathUtils.lerp(hero.escala, destino.escala, k),
          rx: MathUtils.lerp(hero.rx, 0, k),
          ry: MathUtils.lerp(hero.ry, 0, k),
        }
      : hero;
    const andaPose = seguir({ t, ...pose }, dt);
    const kSuave = suave(limitar(suaves.t.x));
    const assentou = !andaP && !andaPose;
    const entregue = larga ? t >= 0.999 && assentou : lido.y > altura * 1.2;
    raiz.classList.toggle('cena-entregue', entregue || !larga);
    // Depois da entrega o canvas some e para de desenhar; volta quando a página sobe de novo.
    host.classList.toggle('cena--parada', entregue);
    if (entregue) {
      ultimo = 0;
      return;
    }

    const ponteiro = progresso.ponteiro;
    inclinaX.alvo = ponteiro ? -ponteiro.y * 0.14 * (1 - kSuave) : 0;
    inclinaY.alvo = ponteiro ? ponteiro.x * 0.14 * (1 - kSuave) : 0;
    const andando = inclinaX.passo(dt) | inclinaY.passo(dt) | !assentou;

    assunto.grupo.scale.setScalar(suaves.escala.x);
    assunto.grupo.position.set(suaves.x.x, suaves.y.x, 0);
    assunto.grupo.rotation.set(
      suaves.rx.x + inclinaX.x,
      suaves.ry.x + inclinaY.x,
      0.04 * (1 - kSuave),
    );
    assunto.rolar(limitar(p * 0.75) * (1 - kSuave));
    assunto.reflexo.material.uniforms.faixa.value = 0.15 + p * 0.9 + inclinaY.x * 1.5;
    assunto.sombra.material.uniforms.forca.value = 1 - kSuave;

    renderer.render(cena, camera);
    if (pronta && !host.classList.contains('cena--pronta')) {
      host.classList.add('cena--pronta');
      raiz.classList.add('cena-viva');
    }
    if (andando) agendar();
    else ultimo = 0;
  }

  progresso.aoMudar = agendar;
  window.addEventListener('resize', agendar);
  agendar();
}
