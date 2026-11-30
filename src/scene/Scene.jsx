import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import {
  CanvasTexture,
  CircleGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NoColorSpace,
  Object3D,
  Quaternion,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { progress } from './progress.js';
import { LETRAS, QUESTOES_GLAUX } from '../dados/glaux.js';

// A cena segue a direção de design do projeto (.claude/skills/depth-scene) e a direção "Gabarito":
// o assunto é o cartão-resposta com o gabarito real do Glaux; atrás, uma folha em branco (meio) e a
// mesa desfocada (longe, uma imagem); na frente, o lápis e farelos de borracha (perto).
//
// Os modelos, a luz difusa do lápis e dos farelos, as sombras e a imagem da mesa saem do Blender
// (tools/cena-blender/gerar_cena.py). As poses e a luz abaixo precisam bater com as do script.

const MODELO = '/assets/assunto/cena.glb';
const ASSADO = '/assets/assunto/assado.webp';
const SOMBRAS = '/assets/assunto/sombras.webp';

// A única fonte de luz, no alto à direita. O sol tem a força do script; o lado da sombra recebe só
// um tom emissivo baixo (REBATIDA), a luz que volta do papel e da mesa, com a cor de cada material.
const LUZ = [4, 5, 6];
const DIRECAO_LUZ = new Vector3(...LUZ).normalize();
const SOL = 2.0;
const REBATIDA = 0.38;

// Cores da paleta (os tokens OKLCH de src/style.css, em hex).
const PAPEL = '#f8fbf9';
const FAIXA = '#e0f7e9';
const TINTA = '#5dc291';
const VERDE = '#055c3e';
const GRAFITE = '#272c31';
const FOLHA_COR = '#e9efeb';
const SOMBRA_COR = '#10241b';

// Textura do cartão, desenhada no código. As posições em pixels também servem para pôr as marcas.
const TEX_L = 1024;
const TEX_A = 1448;
const LINHA_TOPO = 318;
const LINHA_ALTURA = 70;
const COLUNAS = { A: 640, B: 730, C: 820, D: 910 };
const RAIO_BOLHA = 24;

// Medidas e poses em comum com o script do Blender.
const CARTAO_L = 3.2;
const CARTAO_A = (CARTAO_L * TEX_A) / TEX_L;
const CURVA = 0.07;
const ROT_CARTAO = [-0.3, -0.3, 0.09];
const FOLHA = [2.7, 3.8];
const ROT_FOLHA = [-0.22, -0.18, -0.16];
const ROT_LAPIS = [0.35, -0.25, -0.8];
const Z_FOLHA = -0.65;
const Z_PERTO = 2.6;
const Z_MESA = -1.6;

// O cartão é curvo: as bordas de cima e de baixo sobem em direção à câmera.
const curva = (y) => CURVA * ((2 * y) / CARTAO_A) ** 2;
const inclinacao = (y) => (8 * CURVA * y) / CARTAO_A ** 2;

const paraCartao = (px, py) => [(px / TEX_L - 0.5) * CARTAO_L, (0.5 - py / TEX_A) * CARTAO_A];
const centroDaLinha = (i) => LINHA_TOPO + i * LINHA_ALTURA + LINHA_ALTURA / 2;

const TITULO = '"Sofia Sans Extra Condensed Variable", "Sofia Sans Variable", sans-serif';
const TEXTO = '"Sofia Sans Variable", sans-serif';
const DADO = '"Martian Mono Variable", monospace';

function desenharCartao(canvas) {
  const c = canvas.getContext('2d');
  c.fillStyle = PAPEL;
  c.fillRect(0, 0, TEX_L, TEX_A);

  // Moldura dupla de tinta de leitura.
  c.strokeStyle = TINTA;
  c.lineWidth = 4;
  c.strokeRect(28, 28, TEX_L - 56, TEX_A - 56);
  c.lineWidth = 1.5;
  c.strokeRect(40, 40, TEX_L - 80, TEX_A - 80);

  // Cabeçalho.
  c.fillStyle = FAIXA;
  c.fillRect(41, 41, TEX_L - 82, 150);
  c.fillStyle = VERDE;
  c.font = `800 76px ${TITULO}`;
  c.textBaseline = 'alphabetic';
  c.fillText('CARTÃO-RESPOSTA', 72, 140);
  c.font = `700 34px ${TITULO}`;
  c.textAlign = 'right';
  c.fillText('GLAUX · CURSO 94256', TEX_L - 72, 112);
  c.fillText('AVALIAÇÃO DE 26/11/2026', TEX_L - 72, 152);
  c.textAlign = 'left';

  // Rótulos das colunas.
  c.fillStyle = GRAFITE;
  c.font = `500 26px ${TEXTO}`;
  c.fillText('Questão e tema', 72, 280);
  c.fillStyle = VERDE;
  c.font = `700 30px ${DADO}`;
  c.textAlign = 'center';
  for (const letra of LETRAS) c.fillText(letra, COLUNAS[letra], 282);
  c.textAlign = 'left';

  QUESTOES_GLAUX.forEach((questao, i) => {
    const topo = LINHA_TOPO + i * LINHA_ALTURA;
    const meio = centroDaLinha(i);
    if (i % 2 === 0) {
      c.fillStyle = FAIXA;
      c.fillRect(41, topo, TEX_L - 82, LINHA_ALTURA);
    }
    c.fillStyle = GRAFITE;
    c.font = `700 26px ${DADO}`;
    c.textBaseline = 'middle';
    c.fillText(String(i + 1).padStart(2, '0'), 72, meio);
    c.font = `500 25px ${TEXTO}`;
    let tema = questao.tema;
    while (c.measureText(tema).width > 440 && tema.length > 4) tema = `${tema.slice(0, -2)}…`;
    c.fillText(tema, 140, meio);

    // Resto apagado da marca original: some quando a marca sai do lugar.
    c.fillStyle = 'rgba(39, 44, 49, 0.16)';
    c.beginPath();
    c.ellipse(COLUNAS[questao.antes], meio, RAIO_BOLHA - 3, RAIO_BOLHA - 7, 0, 0, Math.PI * 2);
    c.fill();

    for (const letra of LETRAS) {
      c.strokeStyle = TINTA;
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(COLUNAS[letra], meio, RAIO_BOLHA, RAIO_BOLHA - 4, 0, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = TINTA;
      c.font = `600 18px ${DADO}`;
      c.textAlign = 'center';
      c.fillText(letra, COLUNAS[letra], meio + 1);
      c.textAlign = 'left';
    }

    // Marca de sincronismo na borda direita, uma por linha.
    c.fillStyle = GRAFITE;
    c.fillRect(TEX_L - 92, meio - 7, 34, 14);
  });

  const fim = LINHA_TOPO + QUESTOES_GLAUX.length * LINHA_ALTURA;
  c.textBaseline = 'alphabetic';
  c.fillStyle = GRAFITE;
  c.font = `500 25px ${TEXTO}`;
  c.fillText('Preencha assim:', 72, fim + 76);
  c.beginPath();
  c.ellipse(262, fim + 67, 20, 16, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = VERDE;
  c.font = `700 28px ${TITULO}`;
  c.fillText('15 QUESTÕES DE MÚLTIPLA ESCOLHA', 330, fim + 76);
  for (let x = 72; x < TEX_L - 72; x += 64) c.fillRect(x, TEX_A - 96, 30, 14);
}

function useTexturaDoCartao() {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const textura = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = TEX_L;
    canvas.height = TEX_A;
    desenharCartao(canvas);
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    // As coordenadas de textura do glTF começam no topo da imagem.
    t.flipY = false;
    t.anisotropy = gl.capabilities.getMaxAnisotropy();
    return t;
  }, [gl]);

  // Redesenha quando as fontes do site terminam de carregar (o canvas não espera por elas).
  useEffect(() => {
    let vivo = true;
    document.fonts?.ready.then(() => {
      if (!vivo) return;
      desenharCartao(textura.image);
      textura.needsUpdate = true;
      invalidate();
    });
    return () => {
      vivo = false;
      textura.dispose();
    };
  }, [textura, invalidate]);

  return textura;
}

const suave = (t) => t * t * (3 - 2 * t);
const limitar = (v) => Math.min(1, Math.max(0, v));

// As 15 marcas de grafite, numa malha instanciada. Cada uma sai da letra que o modelo escreveu e vai
// para a letra depois do embaralhamento, uma linha depois da outra, conforme o scroll do hero.
const MARCAS = QUESTOES_GLAUX.map((questao, i) => {
  const y = paraCartao(0, centroDaLinha(i))[1];
  return {
    y,
    deX: paraCartao(COLUNAS[questao.antes], 0)[0],
    paraX: paraCartao(COLUNAS[questao.depois], 0)[0],
  };
});
const RAIO_MARCA_X = (RAIO_BOLHA - 3) * (CARTAO_L / TEX_L);
const RAIO_MARCA_Y = (RAIO_BOLHA - 7) * (CARTAO_L / TEX_L);
const EIXO_Z = new Vector3(0, 0, 1);

// Uma sombra pré-renderizada segue quem a projeta: o ponto de apoio dele, levado ao longo da luz até
// o plano de quem recebe. O retângulo fica nesse plano, um pouco à frente dele.
const auxiliar = {
  normal: new Vector3(),
  ponto: new Vector3(),
  ancora: new Vector3(),
  diferenca: new Vector3(),
};

function projetarSombra(sombra, fonte, receptor, escala) {
  const { normal, ponto, ancora, diferenca } = auxiliar;
  fonte.getWorldPosition(ancora);
  receptor.getWorldPosition(ponto);
  receptor.getWorldQuaternion(sombra.quaternion);
  normal.set(0, 0, 1).applyQuaternion(sombra.quaternion);
  const t = diferenca.subVectors(ancora, ponto).dot(normal) / DIRECAO_LUZ.dot(normal);
  sombra.position.copy(ancora).addScaledVector(DIRECAO_LUZ, -t).addScaledVector(normal, 0.004);
  sombra.scale.setScalar(escala);
}

function Cena({ aoPronto }) {
  const gltf = useLoader(GLTFLoader, MODELO);
  const [assado, sombras] = useLoader(TextureLoader, [ASSADO, SOMBRAS]);
  const textura = useTexturaDoCartao();
  const { viewport, camera, invalidate } = useThree();

  const geometrias = useMemo(() => {
    const porMaterial = {};
    gltf.scene.traverse((o) => {
      if (o.isMesh) porMaterial[o.material.name] = o.geometry;
    });
    return porMaterial;
  }, [gltf]);

  const materiais = useMemo(() => {
    // Cópias configuradas para as coordenadas do glTF (a imagem é a mesma, enviada uma vez à GPU).
    const luzAssada = assado.clone();
    luzAssada.flipY = false;
    luzAssada.colorSpace = SRGBColorSpace;
    const mapaSombras = sombras.clone();
    mapaSombras.flipY = false;
    mapaSombras.colorSpace = NoColorSpace;
    const papel = (cor) =>
      new MeshStandardMaterial({
        color: cor,
        roughness: 0.9,
        emissive: cor,
        emissiveIntensity: REBATIDA,
      });
    // Lápis: a luz difusa vem pronta do Blender (emissiva); a luz da cena só acrescenta o brilho.
    const assadoComBrilho = (opcoes) =>
      new MeshStandardMaterial({
        color: '#000000',
        emissive: '#ffffff',
        emissiveMap: luzAssada,
        ...opcoes,
      });
    return {
      Frente: new MeshStandardMaterial({
        map: textura,
        roughness: 0.88,
        emissive: '#ffffff',
        emissiveMap: textura,
        emissiveIntensity: REBATIDA,
      }),
      Papel: papel(PAPEL),
      Folha: papel(FOLHA_COR),
      Marca: new MeshStandardMaterial({
        color: GRAFITE,
        roughness: 0.42,
        metalness: 0.3,
        emissive: GRAFITE,
        emissiveIntensity: REBATIDA,
      }),
      Tinta: assadoComBrilho({ roughness: 0.28 }),
      Madeira: assadoComBrilho({ roughness: 0.8 }),
      Grafite: assadoComBrilho({ roughness: 0.35, metalness: 1, color: '#6b7176' }),
      Virola: assadoComBrilho({ roughness: 0.3, metalness: 1, color: '#c9cfd2' }),
      Borracha: assadoComBrilho({ roughness: 0.85 }),
      Farelo: new MeshBasicMaterial({ map: luzAssada }),
      Sombra: new MeshBasicMaterial({
        color: SOMBRA_COR,
        alphaMap: mapaSombras,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
    };
  }, [assado, sombras, textura]);

  const marcaGeometria = useMemo(() => new CircleGeometry(1, 40), []);

  // Layout: desktop com o cartão à direita; celular com o cartão no alto.
  const largo = viewport.width / viewport.height >= 1;
  const perto = viewport.getCurrentViewport(camera, [0, 0, Z_PERTO]);
  const escala = largo
    ? Math.min(0.82, (viewport.height * 0.74) / CARTAO_A)
    : Math.min(0.66, (viewport.width * 0.9) / CARTAO_L);
  const baseCartao = largo ? [viewport.width * 0.22, -0.05, 0] : [0, viewport.height * 0.2, 0];
  const baseFolha = largo
    ? [viewport.width * 0.3, -0.35, Z_FOLHA]
    : [0.35, viewport.height * 0.17, Z_FOLHA];
  const escalaPerto = largo ? 1 : 0.6;
  // O lápis entra pelo canto da luz e aponta para a borda direita do cartão, sem cobrir as bolhas.
  const baseLapis = largo
    ? [perto.width * 0.566, perto.height * 0.471, Z_PERTO]
    : [perto.width * 0.772, perto.height * 0.486, Z_PERTO];
  const baseFarelos = largo
    ? [perto.width * 0.36, -perto.height * 0.4, Z_PERTO]
    : [perto.width * 0.3, -perto.height * 0.44, Z_PERTO];

  const cartao = useRef();
  const marcas = useRef();
  const folha = useRef();
  const lapis = useRef();
  const farelos = useRef();
  const sombraCartao = useRef();
  const sombraFolha = useRef();
  const sombraLapis = useRef();
  const mesa = useRef();
  const pronto = useRef(false);
  const auxiliarMarca = useMemo(() => new Object3D(), []);
  const giroBase = useMemo(() => new Quaternion(), []);

  // O scroll chama a cena só quando muda (frameloop "demand"): parada, ela não desenha nada.
  useEffect(() => {
    progress.aoMudar = invalidate;
    return () => {
      progress.aoMudar = null;
    };
  }, [invalidate]);

  useFrame(({ camera: cam }) => {
    const p = progress.hero;

    // Câmera: aproxima e desce, então cada camada se desloca numa velocidade diferente.
    cam.position.set(p * 0.4, -p * 0.5, 8 - p * 1.2);
    cam.lookAt(0, -p * 0.2, 0);

    // Assunto: sobe e gira um pouco, mais devagar que o perto e mais rápido que o meio.
    cartao.current.position.set(baseCartao[0], baseCartao[1] + p * 0.9, baseCartao[2]);
    cartao.current.rotation.set(
      ROT_CARTAO[0] + p * 0.16,
      ROT_CARTAO[1] + p * 0.22,
      ROT_CARTAO[2] - p * 0.05,
    );
    MARCAS.forEach((marca, i) => {
      const t = suave(limitar((p * 1.35 - i * 0.03) / 0.45));
      auxiliarMarca.position.set(
        marca.deX + (marca.paraX - marca.deX) * t,
        marca.y,
        curva(marca.y) + 0.004,
      );
      auxiliarMarca.rotation.set(Math.atan(inclinacao(marca.y)), 0, 0);
      auxiliarMarca.scale.set(RAIO_MARCA_X, RAIO_MARCA_Y, 1);
      auxiliarMarca.updateMatrix();
      marcas.current.setMatrixAt(i, auxiliarMarca.matrix);
    });
    marcas.current.instanceMatrix.needsUpdate = true;

    // Meio e perto.
    folha.current.position.set(baseFolha[0], baseFolha[1] + p * 0.5, baseFolha[2]);
    lapis.current.position.set(baseLapis[0], baseLapis[1] + p * 2.2, baseLapis[2]);
    farelos.current.position.set(baseFarelos[0], baseFarelos[1] + p * 2.2, baseFarelos[2]);

    // Sombras: a do cartão e a do lápis caem na folha; a da folha, na mesa.
    cartao.current.updateMatrixWorld();
    folha.current.updateMatrixWorld();
    lapis.current.updateMatrixWorld();
    projetarSombra(sombraCartao.current, cartao.current, folha.current, escala);
    // O cartão gira com o scroll; a sombra acompanha o giro no próprio plano.
    giroBase.setFromAxisAngle(EIXO_Z, -p * 0.05);
    sombraCartao.current.quaternion.multiply(giroBase);
    projetarSombra(sombraLapis.current, lapis.current, folha.current, escalaPerto);
    projetarSombra(sombraFolha.current, folha.current, mesa.current, 1);

    if (!pronto.current) {
      pronto.current = true;
      aoPronto();
    }
  });

  return (
    <>
      <directionalLight position={LUZ} intensity={SOL} />

      <group ref={mesa} position={[0, 0, Z_MESA]} />

      <group ref={folha} rotation={ROT_FOLHA}>
        <mesh material={materiais.Folha}>
          <planeGeometry args={FOLHA} />
        </mesh>
      </group>

      <mesh ref={sombraFolha} geometry={geometrias.SombraFolha} material={materiais.Sombra} />
      <mesh ref={sombraCartao} geometry={geometrias.SombraCartao} material={materiais.Sombra} />
      <mesh ref={sombraLapis} geometry={geometrias.SombraLapis} material={materiais.Sombra} />

      <group ref={cartao} scale={escala}>
        <mesh geometry={geometrias.Frente} material={materiais.Frente} />
        <mesh geometry={geometrias.Papel} material={materiais.Papel} />
        <instancedMesh
          ref={marcas}
          args={[marcaGeometria, materiais.Marca, MARCAS.length]}
          frustumCulled={false}
        />
      </group>

      <group ref={lapis} rotation={ROT_LAPIS} scale={escalaPerto}>
        {['Tinta', 'Madeira', 'Grafite', 'Virola', 'Borracha'].map((parte) => (
          <mesh key={parte} geometry={geometrias[parte]} material={materiais[parte]} />
        ))}
      </group>

      <group ref={farelos} scale={escalaPerto}>
        <mesh geometry={geometrias.Farelo} material={materiais.Farelo} />
      </group>
    </>
  );
}

// A cena só desenha enquanto o hero está na tela. Um loop que ninguém vê não roda.
function useHeroNaTela() {
  const [naTela, setNaTela] = useState(true);
  useEffect(() => {
    const hero = document.querySelector('#cena');
    if (!hero || !('IntersectionObserver' in window)) return undefined;
    const observador = new IntersectionObserver(([entrada]) => setNaTela(entrada.isIntersecting));
    observador.observe(hero);
    return () => observador.disconnect();
  }, []);
  return naTela;
}

// Se um arquivo da cena não carregar, a imagem estática continua na tela.
class SemCena extends Component {
  state = { erro: false };

  static getDerivedStateFromError() {
    return { erro: true };
  }

  render() {
    return this.state.erro ? null : this.props.children;
  }
}

export default function Scene() {
  const naTela = useHeroNaTela();
  const [mesaPronta, setMesaPronta] = useState(false);
  const [cenaPronta, setCenaPronta] = useState(false);
  const mesa = useRef();

  useEffect(() => {
    if (mesa.current?.complete && mesa.current.naturalWidth > 0) setMesaPronta(true);
  }, []);

  // As camadas aparecem juntas, por cima da imagem estática, quando a mesa e os modelos chegaram.
  const pronta = mesaPronta && cenaPronta;
  return (
    <div className={pronta ? 'cena__camadas cena__camadas--pronta' : 'cena__camadas'}>
      <picture>
        <source media="(max-width: 600px)" srcSet="/cena/longe-390.webp" />
        <img
          ref={mesa}
          className="cena__longe"
          src="/cena/longe-1440.webp"
          alt=""
          decoding="async"
          onLoad={() => setMesaPronta(true)}
        />
      </picture>
      <Canvas
        className="cena__perto"
        frameloop={naTela ? 'demand' : 'never'}
        flat
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 8], fov: 35 }}
        gl={{ alpha: true, antialias: true }}
      >
        <SemCena>
          <Suspense fallback={null}>
            <Cena aoPronto={() => setCenaPronta(true)} />
          </Suspense>
        </SemCena>
      </Canvas>
    </div>
  );
}
