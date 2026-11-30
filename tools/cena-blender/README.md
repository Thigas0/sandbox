# Cena do hero no Blender

`gerar_cena.py` gera os arquivos da cena 3D do hero (`src/scene/Scene.jsx`) com o Blender rodando
como módulo Python (`bpy`), sem interface. Não faz parte do build: os arquivos gerados ficam no
repositório e o site só os carrega.

## O que sai

| Arquivo | O que é |
| :- | :- |
| `public/assets/assunto/cena.glb` | Geometria do cartão (com a curvatura), do lápis (corpo sextavado, ponta apontada, virola e borracha), dos farelos e dos três retângulos de sombra. Sem texturas e sem compressão. |
| `public/assets/assunto/assado.webp` | Luz difusa pré-calculada (direta e indireta, vezes a cor) do lápis e dos farelos. No navegador ela entra como emissiva; a luz da cena só acrescenta o brilho. |
| `public/assets/assunto/sombras.webp` | As sombras suaves do cartão (na folha), da folha (na mesa) e do lápis (na folha), lado a lado. No navegador, cada uma segue quem a projeta. |
| `public/cena/longe-1440.webp`, `longe-390.webp` | A camada de longe: a mesa sob a mesma luz, com uma pilha de cartões-resposta, desfocada. |

A textura impressa do cartão não vem daqui: o navegador a desenha com os dados de
`src/dados/glaux.js`, e as 15 marcas de grafite andam com o scroll.

## Como rodar

Requisitos: Python 3.13 (o `bpy` 5.3.0 só existe para ele), cerca de 1 GB para o `bpy` e o `ffmpeg`
com `libwebp`.

```bash
python3.13 -m venv .venv-blender
.venv-blender/bin/pip install bpy==5.3.0
.venv-blender/bin/python tools/cena-blender/gerar_cena.py
```

Numa CPU de 4 núcleos, a qualidade padrão leva uns 10 minutos. Para conferir mudanças, use poucas
amostras e a prévia dos modelos (os PNGs ficam na pasta de trabalho):

```bash
.venv-blender/bin/python tools/cena-blender/gerar_cena.py --etapas previa,modelo,longe --amostras 32 --amostras-longe 16 --trabalho /tmp/cena
```

Depois de gerar:

1. Gere de novo as imagens estáticas em `public/cena/cena-*.webp` (veja a skill `depth-scene`).
2. Atualize as capturas de referência: `npm run test:visual:update`, e revise as imagens.
3. Rode `./scripts/verify.sh --full`.

## O que precisa bater com `Scene.jsx`

O script e a cena usam o mesmo referencial (o do three.js: y para cima, a câmera em z = 8). Se mudar
um destes valores num lado, mude no outro e gere de novo:

- a luz (`LUZ`) e a força do sol e do ambiente (`SOL_FORCA` e `AMBIENTE_FORCA` aqui, `SOL` e
  `REBATIDA` lá);
- as rotações do cartão, da folha e do lápis (`ROT_CARTAO`, `ROT_FOLHA`, `ROT_LAPIS`);
- a curvatura e as medidas do cartão (`CURVA`, `CARTAO_L`), o tamanho da folha (`FOLHA`);
- as profundidades da folha, do perto e da mesa (`Z_FOLHA`, `Z_PERTO` e `Z_MESA` lá; `MESA_Z` e as
  distâncias `DIST_*` aqui), que definem a suavidade de cada sombra.

As posições na tela não entram no bake: a luz é direcional, então só a rotação importa.
