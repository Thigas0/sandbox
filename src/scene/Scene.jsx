import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ShaderGradient, ShaderGradientCanvas } from '@shadergradient/react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { progress } from './progress.js';
import { LETRAS, QUESTOES_GLAUX } from '../dados/glaux.js';

// A cena segue a direção de design do projeto (.claude/skills/depth-scene) e a direção "Gabarito":
// o assunto é o cartão-resposta com o gabarito real do Glaux; atrás, a mesa e uma folha (meio) e a
// atmosfera (longe); na frente, o lápis e farelos de borracha (perto). Uma luz só, no alto à direita.

// A única fonte de luz. A camada de longe (gradiente) é iluminada do mesmo lado.
const LUZ = [4, 5, 6];
// Sem segunda luz: o lado da sombra recebe só um tom emissivo baixo, a luz que volta do papel e da
// mesa. Cada material usa a própria cor nessa intensidade, então a sombra fica cinza, não preta.
const REBATIDA = 0.42;

// Cores da paleta (os tokens OKLCH de src/style.css, em hex).
const PAPEL = '#f8fbf9';
const FAIXA = '#e0f7e9';
const TINTA = '#5dc291';
const VERDE = '#055c3e';
const GRAFITE = '#272c31';

// Textura do cartão, desenhada no código. As posições em pixels também servem para pôr as marcas.
const TEX_L = 1024;
const TEX_A = 1448;
const LINHA_TOPO = 318;
const LINHA_ALTURA = 70;
const COLUNAS = { A: 640, B: 730, C: 820, D: 910 };
const RAIO_BOLHA = 24;

// Tamanho do cartão em unidades da cena (proporção da textura).
const CARTAO_L = 3.2;
const CARTAO_A = (CARTAO_L * TEX_A) / TEX_L;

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
  const textura = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = TEX_L;
    canvas.height = TEX_A;
    desenharCartao(canvas);
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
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
    });
    return () => {
      vivo = false;
      textura.dispose();
    };
  }, [textura]);

  return textura;
}

const suave = (t) => t * t * (3 - 2 * t);
const limitar = (v) => Math.min(1, Math.max(0, v));

// As 15 marcas de grafite. Cada uma sai da letra que o modelo escreveu e vai para a letra depois do
// embaralhamento, uma linha depois da outra, conforme o scroll do hero.
function Marcas() {
  const refs = useRef([]);
  const posicoes = useMemo(
    () =>
      QUESTOES_GLAUX.map((questao, i) => {
        const y = paraCartao(0, centroDaLinha(i))[1];
        return {
          y,
          deX: paraCartao(COLUNAS[questao.antes], 0)[0],
          paraX: paraCartao(COLUNAS[questao.depois], 0)[0],
        };
      }),
    [],
  );
  const raioX = (RAIO_BOLHA - 3) * (CARTAO_L / TEX_L);
  const raioY = (RAIO_BOLHA - 7) * (CARTAO_L / TEX_L);

  useFrame(() => {
    const p = progress.hero;
    posicoes.forEach((pos, i) => {
      const t = suave(limitar((p * 1.35 - i * 0.03) / 0.45));
      const marca = refs.current[i];
      if (marca) marca.position.x = pos.deX + (pos.paraX - pos.deX) * t;
    });
  });

  return posicoes.map((pos, i) => (
    <mesh
      key={i}
      ref={(el) => (refs.current[i] = el)}
      position={[pos.deX, pos.y, 0.013]}
      scale={[raioX, raioY, 1]}
      castShadow
    >
      <circleGeometry args={[1, 40]} />
      <meshStandardMaterial color={GRAFITE} roughness={0.45} metalness={0.35} />
    </mesh>
  ));
}

// Assunto: o cartão-resposta, à direita no desktop e no alto no celular. Ele gira um pouco com o
// scroll, mais devagar que o perto e mais rápido que o meio.
function Assunto() {
  const ref = useRef();
  const textura = useTexturaDoCartao();
  const { width, height } = useThree((state) => state.viewport);
  const largo = width / height >= 1;
  const escala = largo
    ? Math.min(0.82, (height * 0.74) / CARTAO_A)
    : Math.min(0.66, (width * 0.9) / CARTAO_L);
  const base = largo ? [width * 0.22, -0.05, 0] : [0, height * 0.2, 0];

  useFrame(() => {
    const p = progress.hero;
    ref.current.position.set(base[0], base[1] + p * 0.9, base[2]);
    ref.current.rotation.set(-0.3 + p * 0.16, -0.3 + p * 0.22, 0.09 - p * 0.05);
  });

  return (
    <group ref={ref} scale={escala}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[CARTAO_L, CARTAO_A, 0.02]} />
        <meshStandardMaterial
          attach="material-0"
          color={PAPEL}
          roughness={0.9}
          emissive={PAPEL}
          emissiveIntensity={REBATIDA}
        />
        <meshStandardMaterial
          attach="material-1"
          color={PAPEL}
          roughness={0.9}
          emissive={PAPEL}
          emissiveIntensity={REBATIDA}
        />
        <meshStandardMaterial
          attach="material-2"
          color={PAPEL}
          roughness={0.9}
          emissive={PAPEL}
          emissiveIntensity={REBATIDA}
        />
        <meshStandardMaterial
          attach="material-3"
          color={PAPEL}
          roughness={0.9}
          emissive={PAPEL}
          emissiveIntensity={REBATIDA}
        />
        <meshStandardMaterial
          attach="material-4"
          map={textura}
          roughness={0.88}
          emissive="#ffffff"
          emissiveMap={textura}
          emissiveIntensity={REBATIDA * 0.85}
        />
        <meshStandardMaterial attach="material-5" color={PAPEL} roughness={0.9} />
      </mesh>
      <Marcas />
    </group>
  );
}

// Meio: a mesa que recebe as sombras e uma folha em branco embaixo do cartão.
function Meio() {
  const ref = useRef();
  const { width, height } = useThree((state) => state.viewport);
  const largo = width / height >= 1;
  useFrame(() => {
    ref.current.position.y = progress.hero * 0.5;
  });
  return (
    <group ref={ref} position={[0, 0, -0.9]}>
      <mesh receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={0.17} />
      </mesh>
      <mesh
        position={largo ? [width * 0.3, -0.35, 0.25] : [0.35, height * 0.17, 0.25]}
        rotation={[-0.22, -0.18, -0.16]}
        castShadow
        receiveShadow
      >
        <planeGeometry args={[2.7, 3.8]} />
        <meshStandardMaterial
          color="#e6eee9"
          roughness={0.95}
          emissive="#e6eee9"
          emissiveIntensity={REBATIDA}
        />
      </mesh>
    </group>
  );
}

// Perto: um lápis de madeira entrando pelo canto da luz, com a ponta voltada para o cartão, e farelos
// de borracha embaixo. São grandes, cortados pela borda, e passam pela câmera mais rápido que tudo.
const MADEIRA = '#e4c7a0';

function Lapis() {
  return (
    <group>
      <mesh castShadow>
        <cylinderGeometry args={[0.075, 0.075, 2.4, 6]} />
        <meshStandardMaterial
          color={MADEIRA}
          roughness={0.7}
          emissive={MADEIRA}
          emissiveIntensity={REBATIDA * 0.7}
        />
      </mesh>
      <mesh position={[0, -1.39, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.075, 0.38, 6]} />
        <meshStandardMaterial
          color="#d2ab7c"
          roughness={0.85}
          emissive="#d2ab7c"
          emissiveIntensity={REBATIDA * 0.7}
        />
      </mesh>
      <mesh position={[0, -1.625, 0]}>
        <coneGeometry args={[0.022, 0.09, 16]} />
        <meshStandardMaterial color={GRAFITE} roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0, 1.3, 0]} castShadow>
        <cylinderGeometry args={[0.079, 0.079, 0.2, 24]} />
        <meshStandardMaterial color="#c3c8cb" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh position={[0, 1.49, 0]} castShadow>
        <cylinderGeometry args={[0.074, 0.074, 0.18, 24]} />
        <meshStandardMaterial
          color="#f1f3f0"
          roughness={0.85}
          emissive="#f1f3f0"
          emissiveIntensity={REBATIDA * 0.7}
        />
      </mesh>
    </group>
  );
}

const FARELOS = [
  [-0.3, -0.05, 0, 0.07],
  [-0.02, 0.1, 0.15, 0.045],
  [0.2, -0.12, -0.1, 0.06],
  [0.38, 0.04, 0.1, 0.035],
];

const PROFUNDIDADE_PERTO = 2.6;

function Perto() {
  const ref = useRef();
  // A área visível na profundidade do perto, para cortar o lápis na borda certa.
  const { width, height } = useThree((state) =>
    state.viewport.getCurrentViewport(state.camera, [0, 0, PROFUNDIDADE_PERTO]),
  );
  const largo = width / height >= 1;
  useFrame(() => {
    ref.current.position.y = progress.hero * 2.2;
  });
  return (
    <group ref={ref} position={[0, 0, PROFUNDIDADE_PERTO]}>
      <group
        position={largo ? [width * 0.42, height * 0.36, 0] : [width * 0.38, height * 0.4, 0]}
        rotation={[0.35, -0.25, -0.8]}
        scale={largo ? 1 : 0.6}
      >
        <Lapis />
      </group>
      <group position={largo ? [width * 0.36, -height * 0.4, 0] : [width * 0.3, -height * 0.44, 0]}>
        {FARELOS.map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[i, i * 1.3, i * 0.7]}>
            <dodecahedronGeometry args={[r, 0]} />
            <meshStandardMaterial
              color="#f1f3f0"
              roughness={0.9}
              emissive="#f1f3f0"
              emissiveIntensity={REBATIDA}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// A câmera se aproxima e desce com o scroll, então cada camada se desloca numa velocidade diferente.
function Camera() {
  useFrame(({ camera }) => {
    const p = progress.hero;
    camera.position.set(p * 0.4, -p * 0.5, 8 - p * 1.2);
    camera.lookAt(0, -p * 0.2, 0);
  });
  return null;
}

// A cena só desenha enquanto o hero está na tela: fora dela, o canvas de perto para de renderizar e o
// de longe é desmontado (a imagem estática embaixo cobre a volta). Um loop que ninguém vê não roda.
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

export default function Scene() {
  const naTela = useHeroNaTela();
  return (
    <>
      <div className="cena__longe">
        {naTela && (
          <ShaderGradientCanvas pointerEvents="none" pixelDensity={1} lazyLoad={false}>
            <ShaderGradient
              control="props"
              type="waterPlane"
              animate="on"
              uSpeed={0.08}
              uStrength={1.4}
              uDensity={1.1}
              color1="#dcece3"
              color2="#a5c4b4"
              color3="#f5f9f6"
              lightType="3d"
              brightness={1.15}
              grain="off"
              cDistance={3.4}
              cPolarAngle={90}
            />
          </ShaderGradientCanvas>
        )}
      </div>
      <Canvas
        className="cena__perto"
        frameloop={naTela ? 'always' : 'never'}
        shadows="soft"
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 8], fov: 35 }}
        gl={{ alpha: true, antialias: true }}
      >
        <directionalLight
          position={LUZ}
          intensity={3.1}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-camera-near={1}
          shadow-camera-far={20}
          shadow-bias={-0.0004}
          shadow-normalBias={0.02}
        />
        <Camera />
        <Meio />
        <Assunto />
        <Perto />
      </Canvas>
    </>
  );
}
