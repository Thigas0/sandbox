import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Mesh,
  Points,
  ShaderMaterial,
  Vector2,
  Vector4,
} from 'three';

// Os rastros são faixas viradas para a câmera: cada ponto do fio vira dois vértices, um de cada lado,
// afastados na tela pela largura do brilho. O shader desenha um núcleo fino e um halo suave, revela o
// fio só até o progresso da exposição e acende a ponta. Mistura aditiva: onde os fios se cruzam, a luz
// soma e estoura para o branco, como numa foto de longa exposição.

const VERTICE = /* glsl */ `
  uniform float uRevelado;
  uniform vec2 uResolucao;
  uniform float uLargura;
  uniform vec2 uPonteiro;
  uniform float uPuxao;
  attribute vec3 anterior;
  attribute vec3 seguinte;
  attribute float lado;
  attribute float u;
  attribute vec3 cor;
  attribute float brilho;
  attribute float atraso;
  varying float vLado;
  varying float vU;
  varying vec3 vCor;
  varying float vBrilho;
  varying float vAtraso;
  varying float vDeLado;

  void main() {
    // Onde o fio aponta para a câmera, a faixa vista de frente vira um leque de dentes: lá ela apaga.
    vec3 rumo = (modelViewMatrix * vec4(seguinte - anterior, 0.0)).xyz;
    vDeLado = smoothstep(0.12, 0.42, length(rumo.xy) / max(length(rumo), 1e-6));
    mat4 m = projectionMatrix * modelViewMatrix;
    vec4 p = m * vec4(position, 1.0);
    vec4 a = m * vec4(anterior, 1.0);
    vec4 s = m * vec4(seguinte, 1.0);
    vec2 tela = p.xy / p.w;
    vec2 direcao = normalize((s.xy / s.w - a.xy / a.w) * uResolucao + 1e-6);
    vec2 normal = vec2(-direcao.y, direcao.x);
    // A ponta da luz entorta na direção do ponteiro, só no trecho mais novo.
    float limite = uRevelado - atraso;
    float perto = (1.0 - smoothstep(0.0, 0.03, limite - u)) * step(u, limite);
    tela += (uPonteiro - tela) * 0.08 * perto * uPuxao;
    tela += normal * lado * uLargura / uResolucao * 2.0;
    gl_Position = vec4(tela * p.w, p.z, p.w);
    vLado = lado;
    vU = u;
    vCor = cor;
    vBrilho = brilho;
    vAtraso = atraso;
  }
`;

const FRAGMENTO = /* glsl */ `
  uniform float uRevelado;
  uniform float uFlash;
  uniform float uIntensidade;
  uniform vec2 uResolucao;
  uniform vec4 uVeu;
  uniform sampler2D uTexto;
  uniform float uSobTexto;
  varying float vLado;
  varying float vU;
  varying vec3 vCor;
  varying float vBrilho;
  varying float vAtraso;
  varying float vDeLado;

  // Atrás dos blocos de texto a luz fica baixa, para a leitura não disputar com os rastros.
  float sobTexto() {
    return mix(1.0, uSobTexto, texture2D(uTexto, gl_FragCoord.xy / uResolucao).r);
  }

  // O véu apaga a luz do lado do texto. x, y: onde ele começa e termina (fração da tela); z: eixo
  // (0 = horizontal, luz à direita; 1 = vertical, luz no alto); w: quanto de luz sobra sob ele.
  float veu() {
    vec2 tela = gl_FragCoord.xy / uResolucao;
    float eixo = mix(tela.x, tela.y, uVeu.z);
    return mix(uVeu.w, 1.0, smoothstep(uVeu.x, uVeu.y, eixo));
  }

  // Queda de luz nas bordas da foto: em cima, embaixo e na borda direita.
  float vinheta() {
    vec2 tela = gl_FragCoord.xy / uResolucao;
    float vertical = smoothstep(0.0, 0.2, min(tela.y, 1.0 - tela.y));
    float direita = smoothstep(0.0, 0.14, 1.0 - tela.x);
    return mix(0.6, 1.0, vertical) * mix(0.7, 1.0, direita);
  }

  void main() {
    // No fim da exposição a luz apaga e o nó fecha sem emenda: some o bico, o brilho da ponta e as bordas.
    float fechar = smoothstep(0.97, 1.0, uRevelado);
    // Os fios de fora ficam um pouco atrás dos do meio: o feixe termina em bico, não num corte reto.
    float limite = uRevelado - vAtraso * (1.0 - fechar);
    if (vU > limite) discard;
    float d = abs(vLado);
    // Núcleo fino e halo fraco: a cor de cada fio aparece. Lendo, o halo apaga mais rápido que o
    // núcleo, para a luz cair em brilho sem virar fumaça cinza.
    float nucleo = exp(-pow(d / 0.13, 2.0));
    float halo = exp(-pow(d / 0.5, 2.0)) * 0.16 * uIntensidade;
    float ponta = smoothstep(limite - 0.018, limite, vU) * (1.0 - fechar);
    // A luz mais nova brilha mais; quando a exposição fecha, a foto revelada fica com a luz por igual
    // (sem isso, a emenda da volta mostra a luz nova encostada na mais velha, num degrau).
    float idade = mix(mix(0.45, 1.0, smoothstep(limite - 0.4, limite, vU)), 0.85, fechar);
    // O começo acende devagar e a ponta termina macia, sem corte seco.
    float bordas = mix(
      smoothstep(0.0, 0.015, vU) * (1.0 - smoothstep(limite - 0.0025, limite, vU)),
      1.0,
      fechar
    );
    float forca = (nucleo + halo) * vBrilho * idade * (1.0 + 1.6 * ponta + 0.7 * uFlash);
    vec3 luz = vCor * forca + vec3(1.0) * nucleo * ponta * 0.45;
    float apagar = bordas * vDeLado * veu() * vinheta() * sobTexto();
    gl_FragColor = vec4(luz * apagar * uIntensidade, 1.0);
  }
`;

export function criarRastros(fios, cores, brilhos, atrasos, texto) {
  const pontosPorFio = fios[0].length / 3;
  const total = fios.length * pontosPorFio * 2;
  const posicao = new Float32Array(total * 3);
  const anterior = new Float32Array(total * 3);
  const seguinte = new Float32Array(total * 3);
  const lado = new Float32Array(total);
  const u = new Float32Array(total);
  const cor = new Float32Array(total * 3);
  const brilho = new Float32Array(total);
  const atraso = new Float32Array(total);
  const indices = new Uint32Array(fios.length * (pontosPorFio - 1) * 6);

  let v = 0;
  let k = 0;
  fios.forEach((fio, f) => {
    const inicio = v;
    // Fio fechado (o último ponto repete o primeiro): a direção na emenda usa os vizinhos do outro lado,
    // para a faixa não mudar de largura nem de ângulo onde a volta se fecha.
    const ultimo = (pontosPorFio - 1) * 3;
    const fechado =
      Math.hypot(fio[0] - fio[ultimo], fio[1] - fio[ultimo + 1], fio[2] - fio[ultimo + 2]) < 1e-4;
    for (let i = 0; i < pontosPorFio; i++) {
      const a = i > 0 ? i - 1 : fechado ? pontosPorFio - 2 : 0;
      const s = i < pontosPorFio - 1 ? i + 1 : fechado ? 1 : pontosPorFio - 1;
      for (const l of [-1, 1]) {
        posicao.set(fio.subarray(i * 3, i * 3 + 3), v * 3);
        anterior.set(fio.subarray(a * 3, a * 3 + 3), v * 3);
        seguinte.set(fio.subarray(s * 3, s * 3 + 3), v * 3);
        lado[v] = l;
        u[v] = i / (pontosPorFio - 1);
        cor.set(cores[f], v * 3);
        brilho[v] = brilhos[f];
        atraso[v] = atrasos[f];
        v++;
      }
    }
    for (let i = 0; i < pontosPorFio - 1; i++) {
      const b = inicio + i * 2;
      indices.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], k);
      k += 6;
    }
  });

  const geometria = new BufferGeometry();
  geometria.setAttribute('position', new BufferAttribute(posicao, 3));
  geometria.setAttribute('anterior', new BufferAttribute(anterior, 3));
  geometria.setAttribute('seguinte', new BufferAttribute(seguinte, 3));
  geometria.setAttribute('lado', new BufferAttribute(lado, 1));
  geometria.setAttribute('u', new BufferAttribute(u, 1));
  geometria.setAttribute('cor', new BufferAttribute(cor, 3));
  geometria.setAttribute('brilho', new BufferAttribute(brilho, 1));
  geometria.setAttribute('atraso', new BufferAttribute(atraso, 1));
  geometria.setIndex(new BufferAttribute(indices, 1));

  const material = new ShaderMaterial({
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    uniforms: {
      uRevelado: { value: 0 },
      uResolucao: { value: new Vector2(1, 1) },
      uLargura: { value: 8 },
      uPonteiro: { value: new Vector2(0, 0) },
      uPuxao: { value: 0 },
      uFlash: { value: 0 },
      uIntensidade: { value: 1 },
      uVeu: { value: new Vector4(0.3, 0.62, 0, 0.3) },
      uTexto: { value: texto },
      uSobTexto: { value: 0.15 },
    },
    blending: AdditiveBlending,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    // A faixa é montada na tela sempre com o mesmo giro (horário); sem isso, a GPU a descarta inteira.
    side: DoubleSide,
  });

  const malha = new Mesh(geometria, material);
  malha.frustumCulled = false;
  return malha;
}

// Pontos de luz: a ponta da varinha e os momentos congelados pelo flash (verde-limão), que aparecem
// quando a exposição passa por eles.
const PONTO_VERTICE = /* glsl */ `
  uniform float uRevelado;
  uniform float uEscala;
  uniform float uFlash;
  uniform float uIntensidade;
  attribute float momento;
  attribute float tamanho;
  attribute vec3 cor;
  varying vec3 vCor;
  varying float vVisivel;
  varying float vFato;

  void main() {
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * p;
    // A ponta segue a luz da página; os fatos congelados guardam mais brilho.
    // No fim da exposição, a ponta apaga.
    float apagar = 1.0 - smoothstep(0.97, 1.0, uRevelado);
    float luz = momento < 0.0 ? uIntensidade * apagar : mix(1.0, uIntensidade, 0.4);
    vVisivel = luz * (momento < 0.0 ? 1.0 : smoothstep(momento, momento + 0.01, uRevelado));
    // No flash, a ponta e os fatos já congelados acendem juntos, como num flash múltiplo.
    float pulso = momento < 0.0 ? 1.0 + uFlash : 1.0 + 0.6 * uFlash;
    gl_PointSize = tamanho * uEscala * pulso / max(-p.z, 0.1);
    vCor = cor;
    vFato = momento < 0.0 ? 0.0 : 1.0;
  }
`;

const PONTO_FRAGMENTO = /* glsl */ `
  uniform sampler2D uTexto;
  uniform vec2 uResolucao;
  uniform float uSobTexto;
  varying vec3 vCor;
  varying float vVisivel;
  varying float vFato;

  void main() {
    vec2 q = gl_PointCoord - 0.5;
    float d = length(q) * 2.0;
    float luz = exp(-pow(d / 0.3, 2.0)) + exp(-pow(d / 0.9, 2.0)) * 0.25;
    // O fato congelado pelo flash brilha em cruz, como um ponto de luz estourado na foto.
    float cruz = exp(-pow(q.y / 0.018, 2.0)) * (1.0 - smoothstep(0.0, 0.5, abs(q.x)));
    cruz += exp(-pow(q.x / 0.018, 2.0)) * (1.0 - smoothstep(0.0, 0.5, abs(q.y)));
    luz += cruz * 0.55 * vFato;
    // O brilho vai a zero antes da borda do sprite; sem isso, aparece um quadrado em volta do ponto.
    luz *= 1.0 - smoothstep(0.8, 1.0, d);
    luz *= mix(1.0, uSobTexto, texture2D(uTexto, gl_FragCoord.xy / uResolucao).r);
    gl_FragColor = vec4(vCor * luz * vVisivel, 1.0);
  }
`;

export function criarPontos(quantidade, texto) {
  const geometria = new BufferGeometry();
  geometria.setAttribute('position', new BufferAttribute(new Float32Array(quantidade * 3), 3));
  geometria.setAttribute('momento', new BufferAttribute(new Float32Array(quantidade), 1));
  geometria.setAttribute('tamanho', new BufferAttribute(new Float32Array(quantidade), 1));
  geometria.setAttribute('cor', new BufferAttribute(new Float32Array(quantidade * 3), 3));
  const material = new ShaderMaterial({
    vertexShader: PONTO_VERTICE,
    fragmentShader: PONTO_FRAGMENTO,
    uniforms: {
      uRevelado: { value: 0 },
      uEscala: { value: 1 },
      uFlash: { value: 0 },
      uIntensidade: { value: 1 },
      uTexto: { value: texto },
      uResolucao: { value: new Vector2(1, 1) },
      uSobTexto: { value: 0.3 },
    },
    blending: AdditiveBlending,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const pontos = new Points(geometria, material);
  pontos.frustumCulled = false;
  return pontos;
}
