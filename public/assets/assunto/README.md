# Assunto

Os arquivos do assunto real da página (regra 1 da skill `depth-scene`). Tudo aqui é servido como
está, em `/assets/assunto/...`.

- `modelo.glb`: o modelo 3D do produto, abaixo de 2 MB (comprima com Draco ou Meshopt). Carregue com
  o `GLTFLoader` do three.js em `src/cena/montar.js`, no lugar da esfera provisória.
- `assunto.png`: foto recortada com fundo transparente, quando não houver modelo 3D. Use como
  textura num plano na cena.
- `fotos/`: fotos do lugar, da equipe ou do produto em uso, em WebP ou AVIF, com no máximo 2400 px no
  lado maior.

Registre a origem e a licença de cada arquivo em `PRODUCT.md` (seção Evidence on Hand). Depois de
trocar o assunto, gere de novo as imagens estáticas em `public/cena/` (skill `depth-scene`).
