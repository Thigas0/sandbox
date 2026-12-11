import {
  Color,
  DirectionalLight,
  Group,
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
  WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { progresso } from './progresso.js';

// A cena do hero, nas cinco regras da skill depth-scene. O assunto é real: um celular com a captura
// do site de um cliente da GlassDoc (public/assets/assunto/celular-tela-barbearia.webp) na tela.
// Atrás dele, três camadas (longe, meio, perto), uma única luz e um movimento contínuo ligado ao
// scroll. Ela só desenha quando o scroll ou o tamanho da tela mudam.

// A única luz, em cima à direita. O fundo é mais claro do mesmo lado.
const LUZ = [4, 5, 6];
// Sem segunda luz: o lado da sombra recebe só um tom baixo, como luz rebatida.
const REBATIDA = new Color('#0d1226');
const TELA = '/assets/assunto/celular-tela-barbearia.webp';

function fundo() {
  // Longe: um gradiente azul-noite, mais claro do lado da luz.
  const material = new ShaderMaterial({
    depthWrite: false,
    uniforms: {
      claro: { value: new Color('#2f4475') },
      escuro: { value: new Color('#05070f') },
    },
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.999, 1.0); }`,
    fragmentShader: `uniform vec3 claro; uniform vec3 escuro; varying vec2 vUv;
      void main() {
        float t = smoothstep(0.0, 1.25, distance(vUv, vec2(0.9, 0.95)));
        gl_FragColor = vec4(mix(claro, escuro, t), 1.0);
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

function celular(aoCarregar) {
  const grupo = new Group();
  const corpo = new Mesh(
    new RoundedBoxGeometry(1.5, 3.0, 0.16, 6, 0.2),
    material('#1c2033', 0.35, 0.6),
  );
  corpo.castShadow = true;
  // A tela emite a própria luz: material sem iluminação, com a captura do site.
  const tela = new Mesh(new PlaneGeometry(1.36, 2.76), new MeshBasicMaterial({ color: '#0b0f1f' }));
  tela.position.z = 0.0815;
  new TextureLoader().load(
    TELA,
    (textura) => {
      textura.colorSpace = SRGBColorSpace;
      tela.material.map = textura;
      tela.material.color.set('#ffffff');
      tela.material.needsUpdate = true;
      aoCarregar();
    },
    undefined,
    aoCarregar,
  );
  grupo.add(corpo, tela);
  return grupo;
}

export function montarCena(host) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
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
  cena.add(luz, fundo());

  // Meio: um painel que recebe a sombra do celular e dois anéis atrás dele, nas cores da marca.
  const meio = new Group();
  meio.position.z = -2.5;
  const chao = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ opacity: 0.35 }));
  chao.receiveShadow = true;
  const anel1 = new Mesh(new TorusGeometry(1.5, 0.06, 24, 128), material('#7b9eb8', 0.45, 0.3));
  anel1.position.set(0.6, 0.7, 0.3);
  anel1.rotation.set(0.35, 0.5, 0);
  const anel2 = new Mesh(new TorusGeometry(0.75, 0.05, 24, 96), material('#c4a35a', 0.35, 0.5));
  anel2.position.set(-1.4, -1.3, 0.5);
  anel2.rotation.set(-0.4, -0.3, 0.2);
  for (const anel of [anel1, anel2]) anel.castShadow = anel.receiveShadow = true;
  // Onde o anel dourado fica em cada enquadramento: na tela estreita ele sobe, para não passar
  // atrás do título.
  const anel2Larga = [-1.4, -1.3, 0.5];
  const anel2Estreita = [1.6, 2.2, 0.5];
  meio.add(chao, anel1, anel2);

  let pronta = false;
  let pedido = 0;
  const agendar = () => {
    pedido ||= requestAnimationFrame(desenhar);
  };
  const assunto = celular(() => {
    pronta = true;
    agendar();
  });

  // Perto: duas peças à frente, que passam pela câmera mais rápido.
  const perto = new Group();
  perto.position.z = 3;
  // Posição de cada peça na tela larga e na estreita (na estreita, as duas ficam acima do texto).
  const pecas = [
    { lado: 0.22, cor: '#c4a35a', larga: [-1.6, 1.7], estreita: [-0.6, 1.0] },
    { lado: 0.3, cor: '#8a9dbf', larga: [2.6, -1.5], estreita: [0.55, 0.55] },
  ].map((peca) => {
    const malha = new Mesh(
      new RoundedBoxGeometry(peca.lado, peca.lado, peca.lado, 4, peca.lado * 0.25),
      material(peca.cor, 0.3, 0.4),
    );
    malha.rotation.set(0.5, 0.6, 0.2);
    perto.add(malha);
    return { ...peca, malha };
  });
  cena.add(meio, assunto, perto);

  function desenhar() {
    pedido = 0;
    const largura = host.clientWidth || window.innerWidth;
    const altura = host.clientHeight || window.innerHeight;
    const proporcao = renderer.getPixelRatio();
    if (
      renderer.domElement.width !== Math.round(largura * proporcao) ||
      renderer.domElement.height !== Math.round(altura * proporcao)
    ) {
      renderer.setSize(largura, altura, false);
      camera.aspect = largura / altura;
      camera.updateProjectionMatrix();
    }
    // Na tela larga o celular fica junto da borda direita, longe do título; na estreita (retrato),
    // em cima dele e menor. A meia largura visível no plano do celular sai do campo de visão.
    const larga = camera.aspect > 1;
    const meiaLargura = Math.tan((camera.fov * Math.PI) / 360) * 8 * camera.aspect;
    // Entre 1:1 e 16:10 o celular encolhe um pouco, para não encostar no título.
    const escalaLarga = Math.min(1, camera.aspect / 1.6);
    const base = larga
      ? { x: meiaLargura - 1.45 * escalaLarga, y: 0.15, escala: escalaLarga }
      : { x: 0, y: 1.3, escala: 0.55 };
    // Cada camada anda numa velocidade: perto mais rápido, meio devagar; a câmera recua e desce.
    const p = progresso.hero;
    assunto.scale.setScalar(base.escala);
    assunto.rotation.set(-0.08 + p * 0.25, -0.38 + p * 0.7, 0.04);
    assunto.position.set(base.x, base.y - p * 0.8, 0);
    meio.scale.setScalar(base.escala);
    meio.position.set(larga ? base.x - 0.3 : 0, (larga ? 0 : 1.1) + p * 0.6, -2.5);
    anel2.position.set(...(larga ? anel2Larga : anel2Estreita));
    for (const peca of pecas) peca.malha.position.set(...(larga ? peca.larga : peca.estreita), 0);
    perto.scale.setScalar(larga ? 1 : 0.6);
    perto.position.y = p * 2.4;
    camera.position.set(p * 0.6, -p * 0.4, 8 + p * 2);
    camera.lookAt(0, 0, 0);
    renderer.render(cena, camera);
    if (pronta && !host.classList.contains('cena--pronta')) host.classList.add('cena--pronta');
  }

  progresso.aoMudar = agendar;
  window.addEventListener('resize', agendar);
  agendar();
}
