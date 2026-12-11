import {
  Color,
  DirectionalLight,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  SphereGeometry,
  TorusGeometry,
  WebGLRenderer,
} from 'three';
import { progresso } from './progresso.js';

// A cena de exemplo do starter, nas cinco regras da skill depth-scene: um assunto (a esfera, que é
// provisória: troque pelo modelo real em public/assets/assunto/), três camadas de profundidade (longe,
// meio, perto), uma única luz e um movimento contínuo ligado ao scroll. Ela só desenha quando o scroll
// ou o tamanho da tela mudam, então uma página parada não gasta nada.

// A única luz, em cima à direita. O fundo é mais claro do mesmo lado.
const LUZ = [4, 5, 6];
// Sem segunda luz: o lado da sombra recebe só um tom baixo, como luz rebatida.
const REBATIDA = new Color('#3a2c1f');

function fundo() {
  // Longe: um gradiente suave, mais claro do lado da luz.
  const material = new ShaderMaterial({
    depthWrite: false,
    uniforms: {
      claro: { value: new Color('#efe3d1') },
      escuro: { value: new Color('#8d6f50') },
    },
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.999, 1.0); }`,
    fragmentShader: `uniform vec3 claro; uniform vec3 escuro; varying vec2 vUv;
      void main() {
        float t = smoothstep(0.0, 1.2, distance(vUv, vec2(0.85, 0.85)));
        gl_FragColor = vec4(mix(claro, escuro, t), 1.0);
      }`,
  });
  const malha = new Mesh(new PlaneGeometry(2, 2), material);
  malha.frustumCulled = false;
  malha.renderOrder = -1;
  return malha;
}

function material(cor, aspereza) {
  return new MeshStandardMaterial({
    color: cor,
    roughness: aspereza,
    emissive: REBATIDA,
    emissiveIntensity: 0.5,
  });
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

  const luz = new DirectionalLight('#fff6ea', 3.2);
  luz.position.set(...LUZ);
  luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  cena.add(luz, fundo());

  // Meio: um painel que recebe a sombra do assunto e dois anéis atrás dele.
  const meio = new Group();
  meio.position.z = -2.5;
  const chao = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ opacity: 0.28 }));
  chao.receiveShadow = true;
  const anel1 = new Mesh(new TorusGeometry(0.9, 0.08, 24, 96), material('#c9b79c', 0.6));
  anel1.position.set(-2.6, 1.2, 0.4);
  anel1.rotation.set(0.3, 0.5, 0);
  const anel2 = new Mesh(new TorusGeometry(0.6, 0.06, 24, 96), material('#b9a586', 0.6));
  anel2.position.set(2.9, -1.1, 0.2);
  anel2.rotation.set(-0.4, -0.3, 0.2);
  for (const anel of [anel1, anel2]) anel.castShadow = anel.receiveShadow = true;
  meio.add(chao, anel1, anel2);

  // O assunto (provisório): troque esta esfera pelo modelo real.
  const assunto = new Mesh(new IcosahedronGeometry(1.25, 12), material('#e8dccb', 0.35));
  assunto.castShadow = true;

  // Perto: duas peças à frente, que passam pela câmera mais rápido.
  const perto = new Group();
  perto.position.z = 3;
  for (const [x, y, raio] of [
    [-2.2, -1.6, 0.35],
    [2.4, 1.9, 0.22],
  ]) {
    const bola = new Mesh(new SphereGeometry(raio, 32, 32), material('#efe6d8', 0.2));
    bola.position.set(x, y, 0);
    perto.add(bola);
  }
  cena.add(meio, assunto, perto);

  let pedido = 0;
  let primeiro = true;

  function desenhar() {
    pedido = 0;
    const largura = host.clientWidth || window.innerWidth;
    const altura = host.clientHeight || window.innerHeight;
    if (renderer.domElement.width !== Math.round(largura * renderer.getPixelRatio())) {
      renderer.setSize(largura, altura, false);
      camera.aspect = largura / altura;
      camera.updateProjectionMatrix();
    }
    // Cada camada anda numa velocidade: perto mais rápido, meio devagar; a câmera recua e desce.
    const p = progresso.hero;
    assunto.scale.setScalar(Math.min(1, camera.aspect * 0.75));
    assunto.rotation.set(p * 0.6, 0.4 + p * 0.8, 0);
    assunto.position.y = -p * 0.8;
    meio.position.y = p * 0.6;
    perto.position.y = p * 2.4;
    camera.position.set(p * 0.6, -p * 0.4, 8 + p * 2);
    camera.lookAt(0, 0, 0);
    renderer.render(cena, camera);
    if (primeiro) {
      primeiro = false;
      host.classList.add('cena--pronta');
    }
  }

  const agendar = () => {
    pedido ||= requestAnimationFrame(desenhar);
  };
  progresso.aoMudar = agendar;
  window.addEventListener('resize', agendar);
  agendar();
}
