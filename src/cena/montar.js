import {
  AdditiveBlending,
  Color,
  DirectionalLight,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  TextureLoader,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { progresso } from './progresso.js';

// O fundo da home, nas regras da skill depth-scene. O assunto é real: um celular com o site de um
// cliente da GlassDoc na tela (a captura alta da Barbearia do Campus, que rola enquanto o hero sai).
// Atrás dele, três camadas (longe, meio, perto), uma única luz e um movimento contínuo ligado ao
// scroll. O canvas fica fixo atrás da página inteira: depois do hero, o celular voa até o lugar do
// primeiro celular da vitrine e entrega a vez a ele; os anéis e os cubos continuam à deriva, e o
// degradê muda devagar. Com mouse, o celular inclina para o ponteiro e os cubos fogem dele, em molas.
// Desenha só quando o scroll, o tamanho da tela ou uma mola mudam.

// A única luz, em cima à direita. O fundo é mais claro do mesmo lado.
const LUZ = [4, 5, 6];
// Sem segunda luz: o lado da sombra recebe só um tom baixo, como luz rebatida.
const REBATIDA = new Color('#0d1226');
const TELA = '/assets/assunto/tela-longa.webp';
// A captura tem 600 x 4000 e a tela do celular mostra 1217 px dela de cada vez.
const JANELA = 1217 / 4000;
const ALTURA_CELULAR = 3.0;

const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (t) => t * t * (3 - 2 * t);

function fundo() {
  // Longe: um degradê azul-noite, mais claro do lado da luz. Ao longo da página o ponto claro desce
  // para a esquerda e o tom puxa um pouco para o índigo.
  const material = new ShaderMaterial({
    depthWrite: false,
    uniforms: {
      claro: { value: new Color('#2f4475') },
      indigo: { value: new Color('#33306a') },
      escuro: { value: new Color('#05070f') },
      pagina: { value: 0 },
    },
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.999, 1.0); }`,
    fragmentShader: `uniform vec3 claro; uniform vec3 indigo; uniform vec3 escuro; uniform float pagina;
      varying vec2 vUv;
      void main() {
        vec2 centro = mix(vec2(0.9, 0.95), vec2(0.15, 0.25), smoothstep(0.0, 1.0, pagina));
        float t = smoothstep(0.0, 1.25, distance(vUv, centro));
        vec3 tom = mix(claro, indigo, sin(pagina * 3.14159) * 0.6);
        gl_FragColor = vec4(mix(tom, escuro, t), 1.0);
      }`,
  });
  const malha = new Mesh(new PlaneGeometry(2, 2), material);
  malha.frustumCulled = false;
  malha.renderOrder = -1;
  return malha;
}

function material(cor, aspereza, metal = 0) {
  return new MeshStandardMaterial({
    color: cor,
    roughness: aspereza,
    metalness: metal,
    emissive: REBATIDA,
    emissiveIntensity: 0.6,
  });
}

// Um plano que só soma luz: o halo dourado atrás do celular e o reflexo que corre pelo vidro da tela.
function brilho(largura, altura, fragmento, uniforms = {}) {
  return new Mesh(
    new PlaneGeometry(largura, altura),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms,
      vertexShader: `varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: fragmento,
    }),
  );
}

function celular(aoCarregar) {
  const grupo = new Group();
  const corpo = new Mesh(
    new RoundedBoxGeometry(1.5, ALTURA_CELULAR, 0.16, 6, 0.2),
    material('#1c2033', 0.3, 0.65),
  );
  corpo.castShadow = true;
  // A tela emite a própria luz: material sem iluminação, com a captura do site.
  const tela = new Mesh(new PlaneGeometry(1.36, 2.76), new MeshBasicMaterial({ color: '#0b0f1f' }));
  tela.position.z = 0.0815;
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
  const halo = brilho(
    4.6,
    5.6,
    `varying vec2 vUv;
      void main() {
        float d = distance(vUv, vec2(0.55, 0.55));
        float a = smoothstep(0.5, 0.0, d) * 0.32;
        gl_FragColor = vec4(vec3(0.77, 0.64, 0.35) * a, a);
      }`,
  );
  halo.position.set(0.15, 0.1, -0.35);
  const reflexo = brilho(
    1.36,
    2.76,
    `uniform float faixa; varying vec2 vUv;
      void main() {
        float x = vUv.x + vUv.y * 0.45 - faixa;
        float a = smoothstep(0.16, 0.0, abs(x)) * 0.14 + smoothstep(0.5, 0.0, abs(x)) * 0.03;
        gl_FragColor = vec4(vec3(a), a);
      }`,
    { faixa: { value: 0 } },
  );
  reflexo.position.z = 0.083;
  grupo.add(halo, corpo, tela, reflexo);
  return {
    grupo,
    reflexo,
    rolar(t) {
      if (textura) textura.offset.y = (1 - JANELA) * (1 - t);
    },
  };
}

// Mola simples: posição e velocidade que perseguem um alvo. `parada` quando quase não anda mais.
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
  const renderer = new WebGLRenderer({ antialias: true, alpha: false });
  const dprHero = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dprHero);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.domElement.className = 'cena__canvas';
  host.append(renderer.domElement);
  host.classList.add('cena--3d');

  const cena = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 100);

  const luz = new DirectionalLight('#f4f1ff', 3);
  luz.position.set(...LUZ);
  luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  const longe = fundo();
  cena.add(luz, longe);

  // Meio: um painel que recebe a sombra do celular e dois anéis atrás dele, nas cores da marca.
  const meio = new Group();
  meio.position.z = -2.5;
  const chao = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ opacity: 0.35 }));
  chao.receiveShadow = true;
  const anel1 = new Mesh(new TorusGeometry(1.5, 0.06, 24, 128), material('#7b9eb8', 0.45, 0.3));
  const anel2 = new Mesh(new TorusGeometry(0.75, 0.05, 24, 96), material('#c4a35a', 0.35, 0.5));
  for (const anel of [anel1, anel2]) anel.castShadow = anel.receiveShadow = true;
  meio.add(chao, anel1, anel2);

  let pronta = false;
  let pedido = 0;
  let ultimo = 0;
  const agendar = () => {
    pedido ||= requestAnimationFrame(desenhar);
  };
  const assunto = celular(() => {
    pronta = true;
    agendar();
  });

  // Perto: duas peças à frente, que passam pela câmera mais rápido e fogem do ponteiro.
  const perto = new Group();
  perto.position.z = 3;
  const pecas = [
    { lado: 0.22, cor: '#c4a35a', larga: [-1.7, 1.75], estreita: [-0.6, 1.05] },
    { lado: 0.3, cor: '#8a9dbf', larga: [2.7, -1.55], estreita: [0.6, 0.5] },
  ].map((peca) => {
    const malha = new Mesh(
      new RoundedBoxGeometry(peca.lado, peca.lado, peca.lado, 4, peca.lado * 0.25),
      material(peca.cor, 0.3, 0.4),
    );
    malha.castShadow = true;
    perto.add(malha);
    return { ...peca, malha, fogeX: mola(90, 11), fogeY: mola(90, 11) };
  });
  cena.add(meio, assunto.grupo, perto);

  // O ponteiro (de -1 a 1 nos dois eixos), escrito por src/movimento.js; só existe com mouse e sem
  // pedido de menos movimento.
  const inclinaX = mola();
  const inclinaY = mola();
  const raiz = document.documentElement;
  const projetado = new Vector3();
  const alvoMundo = new Vector3();

  // Onde, no plano do celular (z = 0), cai um ponto da tela, e quanto mede ali uma altura em pixels.
  function noPlano(x, y, largura, altura) {
    alvoMundo.set((x / largura) * 2 - 1, -(y / altura) * 2 + 1, 0.5).unproject(camera);
    alvoMundo.sub(camera.position).normalize();
    const distancia = -camera.position.z / alvoMundo.z;
    return alvoMundo.multiplyScalar(distancia).add(camera.position);
  }

  function desenhar(agora) {
    pedido = 0;
    const dt = ultimo ? Math.min(0.05, (agora - ultimo) / 1000) : 1 / 60;
    ultimo = agora;
    const largura = window.innerWidth;
    const altura = window.innerHeight;
    const p = progresso.hero;
    // Depois do hero o fundo é só degradê e peças suaves: resolução 1x basta.
    const dpr = p >= 1 ? 1 : dprHero;
    if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
    if (
      renderer.domElement.width !== Math.round(largura * dpr) ||
      renderer.domElement.height !== Math.round(altura * dpr)
    ) {
      renderer.setSize(largura, altura, false);
      camera.aspect = largura / altura;
      camera.updateProjectionMatrix();
    }

    // Na tela larga o celular fica à direita, longe do título; na estreita (retrato), em cima dele e
    // menor. A meia largura visível no plano do celular sai do campo de visão.
    const larga = camera.aspect > 1;
    const meiaLargura = Math.tan((camera.fov * Math.PI) / 360) * 8 * camera.aspect;
    // Entre 1:1 e 16:10 o celular encolhe um pouco, para não encostar no título.
    const escalaLarga = 1.22 * Math.min(1, camera.aspect / 1.6);
    const base = larga
      ? {
          x: Math.min(meiaLargura * 0.5, meiaLargura - 1.1 * escalaLarga),
          y: 0.1,
          escala: escalaLarga,
        }
      : { x: 0, y: 1.3, escala: 0.62 };

    // A câmera recua e desce durante o hero e para no fim dele.
    camera.position.set(p * 0.6, -p * 0.4, 8 + p * 2);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    // O celular: de 3/4 para de frente, e mais perto, enquanto a tela rola o site.
    const hero = {
      x: base.x,
      y: base.y - p * 0.6,
      escala: base.escala * (1 + p * 0.12),
      rx: -0.08 + p * 0.08,
      ry: -0.42 + p * 0.42,
    };
    // A passagem: o celular voa até o primeiro celular da vitrine (data-alvo-celular). t vai de 0, com
    // o alvo a 1,4 tela de distância do lugar onde ele prende, a 1, quando ele chega.
    // Na tela em pé não há lado livre para o voo (ele passaria por trás do texto da vitrine): lá o
    // celular sobe com a página e o celular HTML da vitrine aparece sozinho.
    let t = 0;
    let destino = null;
    const alvo = larga ? progresso.alvo : null;
    if (!larga) {
      const visivel = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      hero.y += window.scrollY * (visivel / altura) * 0.9;
    }
    if (alvo) {
      const caixa = alvo.getBoundingClientRect();
      const palco = alvo.closest('.vitrine__palco')?.getBoundingClientRect();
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
          escala: ((caixa.height / altura) * visivel) / ALTURA_CELULAR,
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
    const entregue = t >= 0.999;
    raiz.classList.toggle('cena-entregue', entregue || !larga);
    assunto.grupo.visible = !entregue;
    // A sombra só faz sentido com o celular no hero: some durante o voo. Fora do hero o painel andaria
    // para fora do alcance da sombra e a borda dele apareceria como um retângulo mais claro.
    const saiu = larga ? k : limitar(window.scrollY / altura);
    chao.material.opacity = 0.35 * (1 - saiu);
    chao.visible = saiu < 1;
    renderer.shadowMap.enabled = saiu < 1;

    // Molas do ponteiro: o celular inclina até ~8° na direção do cursor, menos durante o voo.
    const ponteiro = progresso.ponteiro;
    inclinaX.alvo = ponteiro ? -ponteiro.y * 0.14 * (1 - k) : 0;
    inclinaY.alvo = ponteiro ? ponteiro.x * 0.14 * (1 - k) : 0;
    let andando = inclinaX.passo(dt) | inclinaY.passo(dt);

    assunto.grupo.scale.setScalar(pose.escala);
    assunto.grupo.position.set(pose.x, pose.y, 0);
    assunto.grupo.rotation.set(pose.rx + inclinaX.x, pose.ry + inclinaY.x, 0.04 * (1 - k));
    assunto.rolar(limitar(p * 0.75) * (1 - k));
    assunto.reflexo.material.uniforms.faixa.value = 0.15 + p * 0.9 + inclinaY.x * 1.5;

    // Meio: anda devagar com a página inteira; o anel grande gira, o pequeno sobe.
    const pg = progresso.pagina;
    meio.scale.setScalar(larga ? escalaLarga : 0.62);
    meio.position.set(
      larga ? base.x - 0.3 - pg * 5 : -pg * 1.5,
      (larga ? 0 : 1.1) + p * 0.6 + pg * 1.5,
      -2.5,
    );
    anel1.position.set(0.6, 0.7, 0.3);
    anel1.rotation.set(0.35 + pg * 1.2, 0.5 + pg * 2.2, pg * 0.8);
    anel2.position.set(...(larga ? [-1.4, -1.3 + pg * 4, 0.5] : [1.6, 2.2 - pg * 3, 0.5]));
    anel2.rotation.set(-0.4 + pg * 2, -0.3, 0.2 + pg * 1.4);
    longe.material.uniforms.pagina.value = pg;

    // Perto: as peças sobem mais rápido que tudo e ficam nas bordas depois do hero. Cada uma foge do
    // ponteiro quando ele chega a ~180 px dela e volta no lugar.
    perto.scale.setScalar(larga ? 1 : 0.6);
    perto.position.y = p * 2.4 + pg * 3;
    for (const peca of pecas) {
      const [x, y] = larga ? peca.larga : peca.estreita;
      peca.malha.position.set(x + peca.fogeX.x, y + peca.fogeY.x, 0);
      peca.malha.rotation.set(0.5 + pg * 3, 0.6 + pg * 4, 0.2 + p);
      peca.fogeX.alvo = 0;
      peca.fogeY.alvo = 0;
      if (ponteiro) {
        peca.malha.updateMatrixWorld();
        projetado.setFromMatrixPosition(peca.malha.matrixWorld).project(camera);
        const dx = ((projetado.x - ponteiro.x) * largura) / 2;
        const dy = ((projetado.y - ponteiro.y) * altura) / 2;
        const d = Math.hypot(dx, dy);
        if (d < 180 && d > 0.001) {
          const forca = (1 - d / 180) * 0.55;
          peca.fogeX.alvo = (dx / d) * forca;
          peca.fogeY.alvo = (dy / d) * forca;
        }
      }
      andando |= peca.fogeX.passo(dt) | peca.fogeY.passo(dt);
    }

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
