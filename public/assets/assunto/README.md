# Assunto

Os arquivos do assunto real da página (regra 1 da skill `depth-scene`). Tudo aqui é servido como
está, em `/assets/assunto/...`.

Neste site, o assunto é o cartão-resposta do Glaux, com o lápis e os farelos de borracha. Os três
arquivos saem do Blender, por `tools/cena-blender/gerar_cena.py` (o README de lá explica cada um):

- `cena.glb`: geometria do cartão, do lápis, dos farelos e das sombras (cerca de 200 KB, sem
  compressão). A cena carrega com o `GLTFLoader` do three.js em `src/scene/Scene.jsx`.
- `assado.webp`: luz difusa pré-calculada do lápis e dos farelos.
- `sombras.webp`: sombras suaves pré-renderizadas.

Não edite esses arquivos à mão: mude o script e gere de novo. Depois, gere de novo as imagens
estáticas em `public/cena/` (veja a skill `depth-scene`).

Para outro assunto: um modelo `.glb` do produto (abaixo de 2 MB), ou uma foto recortada com fundo
transparente usada como textura num plano. Registre a origem e a licença de cada arquivo em
`PRODUCT.md` (seção Evidence on Hand).
