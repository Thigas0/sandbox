import { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ShaderGradient, ShaderGradientCanvas } from '@shadergradient/react';
import { progress } from './progress.js';

// A cena segue a direção de design do projeto (.claude/skills/depth-scene):
// um assunto, três camadas de profundidade (longe, meio, perto), uma única luz e movimento no scroll.

// A única fonte de luz. A camada de longe (gradiente) é iluminada do mesmo lado.
const LUZ = [4, 5, 6];
// Sem segunda luz: o lado da sombra recebe só um tom emissivo baixo, como luz rebatida do fundo.
const REBATIDA = '#3a2c1f';

// Assunto: troque esta esfera pelo modelo real (por exemplo, useGLTF da @react-three/drei).
function Assunto() {
  const ref = useRef();
  // Em telas estreitas o assunto encolhe para caber com folga.
  const largura = useThree((state) => state.viewport.width);
  const escala = Math.min(1, largura / 4.5);
  useFrame((_, delta) => {
    ref.current.rotation.y += delta * 0.15;
    ref.current.rotation.x = progress.hero * 0.6;
    ref.current.position.y = -progress.hero * 0.8;
  });
  return (
    <mesh ref={ref} scale={escala} castShadow>
      <icosahedronGeometry args={[1.25, 12]} />
      <meshStandardMaterial
        color="#e8dccb"
        roughness={0.35}
        metalness={0.1}
        emissive={REBATIDA}
        emissiveIntensity={0.6}
      />
    </mesh>
  );
}

// Meio: um painel que recebe a sombra do assunto e dois anéis atrás dele.
function Meio() {
  const ref = useRef();
  useFrame(() => {
    ref.current.position.y = progress.hero * 0.6;
  });
  return (
    <group ref={ref} position={[0, 0, -2.5]}>
      <mesh receiveShadow>
        <planeGeometry args={[30, 30]} />
        <shadowMaterial opacity={0.28} />
      </mesh>
      <mesh position={[-2.6, 1.2, 0.4]} rotation={[0.3, 0.5, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.9, 0.08, 24, 96]} />
        <meshStandardMaterial color="#c9b79c" roughness={0.6} emissive={REBATIDA} />
      </mesh>
      <mesh position={[2.9, -1.1, 0.2]} rotation={[-0.4, -0.3, 0.2]} castShadow receiveShadow>
        <torusGeometry args={[0.6, 0.06, 24, 96]} />
        <meshStandardMaterial color="#b9a586" roughness={0.6} emissive={REBATIDA} />
      </mesh>
    </group>
  );
}

// Perto: poucas peças grandes, à frente do assunto, que passam pela câmera mais rápido.
function Perto() {
  const ref = useRef();
  useFrame(() => {
    ref.current.position.y = progress.hero * 2.4;
  });
  return (
    <group ref={ref} position={[0, 0, 3]}>
      <mesh position={[-2.2, -1.6, 0]}>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshStandardMaterial color="#efe6d8" roughness={0.2} emissive={REBATIDA} />
      </mesh>
      <mesh position={[2.4, 1.9, -0.4]}>
        <sphereGeometry args={[0.22, 32, 32]} />
        <meshStandardMaterial color="#efe6d8" roughness={0.2} emissive={REBATIDA} />
      </mesh>
    </group>
  );
}

// A câmera recua e desce com o scroll, então cada camada se desloca numa velocidade diferente.
function Camera() {
  useFrame(({ camera }) => {
    const p = progress.hero;
    camera.position.set(p * 0.6, -p * 0.4, 8 + p * 2);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function Scene() {
  return (
    <>
      <div className="cena__longe">
        <ShaderGradientCanvas pointerEvents="none" pixelDensity={1} lazyLoad={false}>
          <ShaderGradient
            control="props"
            type="waterPlane"
            animate="on"
            uSpeed={0.12}
            uStrength={1.6}
            uDensity={1.1}
            color1="#d9c3a3"
            color2="#8a6f52"
            color3="#f3ece2"
            lightType="3d"
            brightness={1.15}
            grain="off"
            cDistance={3.4}
            cPolarAngle={90}
          />
        </ShaderGradientCanvas>
      </div>
      <Canvas
        className="cena__perto"
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 8], fov: 35 }}
        gl={{ alpha: true, antialias: true }}
      >
        <directionalLight
          position={LUZ}
          intensity={3.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-8}
          shadow-camera-right={8}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
        />
        <Camera />
        <Meio />
        <Assunto />
        <Perto />
      </Canvas>
    </>
  );
}
