#!/usr/bin/env python3
"""Miniaturas do mural de /trabalhos/, no tamanho em que o mural mostra cada tela.

O mural (src/portfolio.js) mostra telas pequenas: celulares de 132 px (celular) ou 200 px (computador) de
largura e notebooks com só o topo do site. Baixar as capturas inteiras para isso pesava a página. Aqui:
- public/trabalhos/pc/<id>.webp vira public/trabalhos/mural/<id>-pc.webp: o topo do site, 400 x 250
  (16:10, 2x a tela do notebook do mural);
- public/trabalhos/<id>.webp vira public/trabalhos/mural/<id>-cel.webp: 264 px de largura (2x o celular do
  mural no telefone; telas maiores e de alta densidade pegam a captura de 600 px pelo srcset).
O palco continua com as capturas inteiras. Rode de novo depois de retomar as capturas
(scripts/capturar-trabalhos.mjs).

Uso: python3 scripts/miniaturas-mural.py   (precisa do Pillow: pip install pillow)
"""
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    sys.exit("Pillow não está instalado: pip install pillow")

RAIZ = Path(__file__).resolve().parent.parent
TRABALHOS = RAIZ / "public" / "trabalhos"
DESTINO = TRABALHOS / "mural"


def salvar(imagem, nome, qualidade):
    saida = DESTINO / nome
    imagem.convert("RGB").save(saida, "WEBP", quality=qualidade, method=6)
    print(f"{saida.relative_to(RAIZ)}  {saida.stat().st_size // 1024} KB")


DESTINO.mkdir(exist_ok=True)
capturas = sorted(TRABALHOS.glob("*.webp"))
if not capturas:
    sys.exit(f"nenhuma captura em {TRABALHOS}")
for captura in capturas:
    cliente = captura.stem
    with Image.open(captura) as celular:
        largura, altura = celular.size
        salvar(celular.resize((264, round(264 * altura / largura)), Image.LANCZOS), f"{cliente}-cel.webp", 70)
    with Image.open(TRABALHOS / "pc" / captura.name) as pc:
        largura, _ = pc.size
        topo = pc.crop((0, 0, largura, round(largura * 250 / 400)))
        salvar(topo.resize((400, 250), Image.LANCZOS), f"{cliente}-pc.webp", 64)
