"""Gera os arquivos da cena 3D do hero no Blender, sem interface.

O Blender roda como módulo Python (bpy). Requer Python 3.13 e bpy 5.3.0:

    python3.13 -m venv .venv-blender
    .venv-blender/bin/pip install bpy==5.3.0
    .venv-blender/bin/python tools/cena-blender/gerar_cena.py

Saídas (o README desta pasta explica cada uma):
    public/assets/assunto/cena.glb      geometria do cartão, do lápis, dos farelos e das sombras
    public/assets/assunto/assado.webp   luz difusa pré-calculada do lápis e dos farelos
    public/assets/assunto/sombras.webp  sombras suaves do cartão, da folha e do lápis
    public/cena/longe-1440.webp e longe-390.webp   a camada de longe (a mesa, desfocada)

As coordenadas abaixo estão no referencial do three.js (y para cima, a câmera olha para -z). As poses,
a luz e as medidas precisam bater com src/scene/Scene.jsx: mudou lá, rode este script de novo.
"""

import argparse
import math
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy  # precisa vir antes: bmesh e mathutils são módulos do próprio bpy
import bmesh
from mathutils import Euler, Matrix, Vector

RAIZ = Path(__file__).resolve().parents[2]

# --- Constantes compartilhadas com src/scene/Scene.jsx ---------------------------------------------

# A única luz, no alto à direita, na frente da cena (direção de onde ela vem).
LUZ = Vector((4.0, 5.0, 6.0))

# Cartão-resposta: proporção da textura desenhada no navegador (1024 x 1448).
CARTAO_L = 3.2
CARTAO_A = CARTAO_L * 1448 / 1024
CARTAO_E = 0.012
# As bordas de cima e de baixo sobem em direção à câmera: z(y) = CURVA * (2y / CARTAO_A)^2.
CURVA = 0.07
ROT_CARTAO = (-0.3, -0.3, 0.09)

# Folha em branco embaixo do cartão (camada do meio) e a mesa, que recebe as sombras.
FOLHA = (2.7, 3.8)
ROT_FOLHA = (-0.22, -0.18, -0.16)
# A mesa fica atrás da folha inclinada, sem tocá-la (a borda de cima da folha recua 0,4).
DIST_FOLHA_MESA = 0.95
DIST_CARTAO_FOLHA = 0.95

# Lápis (perto): eixo em y, ponta para -y.
ROT_LAPIS = (0.35, -0.25, -0.8)
# O lápis está a 2,6 na frente da origem; a folha, a 0,65 atrás: a sombra dele cai na folha.
DIST_LAPIS_FOLHA = 3.25
HEX_GIRO = math.radians(12)

# Câmera do three.js: em (0, 0, 8), olhando para a origem, campo vertical de 35 graus.
CAMERA_Z = 8.0
CAMERA_FOV = 35.0
MESA_Z = -1.6

# Cores (os tokens de src/style.css, em hex) e as do lápis.
PAPEL = '#f8fbf9'
VERDE = '#055c3e'
GRAFITE = '#30353a'
MADEIRA_CLARA = '#ebd3aa'
MADEIRA_ESCURA = '#d5ad7c'
METAL = '#cfd4d6'
BORRACHA = '#f0f1ec'
MESA = '#b9cdc1'

# Luz difusa: sol de 2,0 W/m² e um ambiente fraco, a luz que volta do papel e da mesa. Na cena do
# navegador, a mesma proporção vira a luz direcional e o REBATIDA.
SOL_FORCA = 2.0
SOL_ANGULO = math.radians(7)
AMBIENTE = '#e3ece6'
AMBIENTE_FORCA = 0.38

C = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))  # three.js -> Blender


def b(x, y, z):
    """Ponto do referencial do three.js no referencial do Blender (z para cima)."""
    return Vector((x, -z, y))


def rot_three(r):
    """Matriz da rotação Euler 'XYZ' do three.js (Rx * Ry * Rz), no referencial do three.js."""
    return Euler(r, 'ZYX').to_matrix()


def linear(hexa):
    canais = [int(hexa[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in canais)


def posar(obj, rot=(0.0, 0.0, 0.0), pos=(0.0, 0.0, 0.0)):
    """Põe um objeto modelado no referencial do three.js na pose (rotação e posição) do three.js."""
    m = (C @ rot_three(rot) @ C.transposed()).to_4x4()
    m.translation = b(*pos)
    obj.matrix_world = m


def mirar(obj, frente_three, pos_three=(0.0, 0.0, 0.0), cima_three=Vector((0, 1, 0))):
    """Põe uma câmera ou luz em `pos_three`, olhando na direção `frente_three` (referencial do three.js)."""
    z = -(frente_three.normalized())
    x = cima_three.cross(z).normalized()
    y = z.cross(x)
    m = (C @ Matrix((x, y, z)).transposed()).to_4x4()
    m.translation = b(*pos_three)
    obj.matrix_world = m


# --- Malhas ----------------------------------------------------------------------------------------


def nova_malha(nome, materiais):
    malha = bpy.data.meshes.new(nome)
    obj = bpy.data.objects.new(nome, malha)
    bpy.context.scene.collection.objects.link(obj)
    for m in materiais:
        obj.data.materials.append(m)
    return obj


def aneis_para_faces(bm, aneis, mats):
    """Liga anéis consecutivos (listas de vértices com o mesmo número de pontos, ou um polo só).

    A ordem dos pontos em cada anel gira de +x para +z e os anéis seguem o perfil; com isso as faces
    apontam para fora (a normal é tangente do perfil x tangente do giro).
    """
    for k, (a, c) in enumerate(zip(aneis, aneis[1:])):
        n = max(len(a), len(c))
        for i in range(n):
            j = (i + 1) % n
            if len(a) == 1:
                face = bm.faces.new((a[0], c[i], c[j]))
            elif len(c) == 1:
                face = bm.faces.new((a[i], c[0], a[j]))
            else:
                face = bm.faces.new((a[i], c[i], c[j], a[j]))
            face.material_index = mats[k]
            face.smooth = True


def anel(bm, pontos_xz, y):
    return [bm.verts.new(b(x, y, z)) for x, z in pontos_xz]


def circulo(r, n, giro=0.0):
    return [(r * math.cos(giro + 2 * math.pi * i / n), r * math.sin(giro + 2 * math.pi * i / n)) for i in range(n)]


def torno(bm, perfil, n, mat, giro=0.0):
    """Sólido de revolução em torno do eixo y; `perfil` é uma lista de (y, raio). Raio 0 vira polo."""
    aneis = []
    for y, r in perfil:
        if r < 1e-6:
            aneis.append([bm.verts.new(b(0, y, 0))])
        else:
            aneis.append(anel(bm, circulo(r, n, giro), y))
    aneis_para_faces(bm, aneis, [mat] * (len(aneis) - 1))


def arestas_vivas(bm, angulo=math.radians(48)):
    """Marca como vivas as arestas entre materiais diferentes e as dobras mais fechadas que `angulo`."""
    bm.normal_update()
    for e in bm.edges:
        if len(e.link_faces) != 2:
            continue
        f1, f2 = e.link_faces
        if f1.material_index != f2.material_index or f1.normal.angle(f2.normal, 0) > angulo:
            e.smooth = False


def fechar(bm, obj):
    arestas_vivas(bm)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()
    return obj


def perimetro_hex(R, raio_canto, n_face=10, n_canto=4, giro=0.0):
    """Hexágono de raio externo R com cantos arredondados, no plano xz, girando de +x para +z."""
    apotema = R * math.cos(math.pi / 6)
    r_interno = (apotema - raio_canto) / math.cos(math.pi / 6)
    pontos = []
    for j in range(6):
        phi = giro + j * math.pi / 3
        normal = Vector((math.cos(phi), math.sin(phi)))
        c0 = r_interno * Vector((math.cos(phi - math.pi / 6), math.sin(phi - math.pi / 6)))
        c1 = r_interno * Vector((math.cos(phi + math.pi / 6), math.sin(phi + math.pi / 6)))
        p0, p1 = c0 + raio_canto * normal, c1 + raio_canto * normal
        for k in range(n_face):
            p = p0.lerp(p1, k / n_face)
            pontos.append((p.x, p.y))
        for k in range(n_canto):
            ang = phi + (math.pi / 3) * k / n_canto
            p = c1 + raio_canto * Vector((math.cos(ang), math.sin(ang)))
            pontos.append((p.x, p.y))
    return pontos


def lapis(mats):
    """Lápis sextavado: corpo pintado, ponta apontada com a borda recortada, grafite, virola e borracha.

    A ponta é a interseção do prisma sextavado com o cone do apontador. Em cada face, o cone corta a
    pintura numa curva que avança em direção à ponta no meio da face e recua nos cantos.
    """
    obj = nova_malha('Lapis', mats)
    bm = bmesh.new()
    R, raio_canto = 0.075, 0.0075
    tan_cone = 0.25
    y_ponta = -1.67
    r_grafite = 0.0215
    y_topo = 1.25

    perimetro = perimetro_hex(R, raio_canto, giro=HEX_GIRO)
    angulos = [math.atan2(z, x) for x, z in perimetro]
    raios = [math.hypot(x, z) for x, z in perimetro]

    ponta = [bm.verts.new(b(0, y_ponta, 0))]
    meio_grafite = [
        bm.verts.new(b(0.5 * r_grafite * math.cos(t), y_ponta + 0.5 * r_grafite / tan_cone, 0.5 * r_grafite * math.sin(t)))
        for t in angulos
    ]
    grafite = [
        bm.verts.new(b(r_grafite * math.cos(t), y_ponta + r_grafite / tan_cone, r_grafite * math.sin(t)))
        for t in angulos
    ]
    # Um anel no meio do cone de madeira deixa a madeira sombrear liso até o recorte.
    meio_madeira = []
    for t, r in zip(angulos, raios):
        rm = 0.5 * (r_grafite + r)
        meio_madeira.append(bm.verts.new(b(rm * math.cos(t), y_ponta + rm / tan_cone, rm * math.sin(t))))
    recorte = [bm.verts.new(b(x, y_ponta + r / tan_cone, z)) for (x, z), r in zip(perimetro, raios)]
    topo = anel(bm, perimetro, y_topo)
    centro = [bm.verts.new(b(0, y_topo, 0))]
    aneis_para_faces(bm, [ponta, meio_grafite, grafite, meio_madeira, recorte, topo, centro], [2, 2, 1, 1, 0, 0])

    # Virola de alumínio com dois grupos de frisos, de 1,20 a 1,40.
    perfil_virola = [(1.200, 0.0705), (1.201, 0.0770), (1.205, 0.0790)]
    for base in (1.218, 1.350):
        for k in range(3):
            y0 = base + k * 0.012
            perfil_virola += [(y0, 0.0790), (y0 + 0.004, 0.0812), (y0 + 0.008, 0.0790)]
    perfil_virola += [(1.300, 0.0786), (1.395, 0.0790), (1.399, 0.0770), (1.400, 0.0700)]
    perfil_virola.sort()
    torno(bm, perfil_virola, 48, 3)

    # Borracha com o topo arredondado.
    perfil_borracha = [(1.39, 0.0), (1.39, 0.0712), (1.552, 0.0712)]
    raio = 0.02
    for k in range(1, 7):
        ang = (math.pi / 2) * k / 6
        perfil_borracha.append((1.552 + raio * math.sin(ang), 0.0712 - raio + raio * math.cos(ang)))
    perfil_borracha.append((1.572, 0.0))
    torno(bm, perfil_borracha, 48, 4)
    return fechar(bm, obj)


# Farelos de borracha: posição (no grupo do perto), raio da curva, abertura, espessura e giro.
FARELOS = [
    ((-0.30, -0.05, 0.00), 0.040, 2.6, 0.020, (0.4, 1.1, 0.2)),
    ((-0.08, 0.12, 0.15), 0.030, 1.9, 0.015, (1.2, 0.3, 2.0)),
    ((0.16, -0.10, -0.10), 0.036, 3.1, 0.018, (2.3, 1.9, 0.7)),
    ((0.36, 0.06, 0.10), 0.024, 1.6, 0.012, (0.9, 2.6, 1.4)),
    ((0.05, -0.24, 0.05), 0.020, 2.2, 0.010, (1.7, 0.8, 2.9)),
    ((0.48, -0.18, -0.05), 0.016, 1.4, 0.009, (2.8, 1.5, 0.3)),
    ((-0.46, 0.14, 0.08), 0.018, 1.8, 0.009, (0.2, 2.2, 1.1)),
]


FARELO_ESCALA = 1.7


def farelos(mats):
    """Farelos de borracha: tubos curtos, enrolados e encaroçados, mais grossos no meio."""
    obj = nova_malha('Farelos', mats)
    bm = bmesh.new()
    for indice, (pos, raio_arco, abertura, espessura, giro) in enumerate(FARELOS):
        raio_arco, espessura = raio_arco * FARELO_ESCALA, espessura * FARELO_ESCALA
        rot = rot_three(giro)
        passos, lados = 12, 9
        aneis = []
        for s in range(passos + 1):
            t = s / passos
            ang = abertura * (t - 0.5)
            torcao = 0.35 * math.sin(2.3 * ang + indice)
            centro = Vector((raio_arco * math.cos(ang), raio_arco * math.sin(ang), 0.3 * raio_arco * math.sin(3 * ang + indice)))
            tangente = Vector((-math.sin(ang), math.cos(ang), 0.9 * math.cos(3 * ang + indice) / 3)).normalized()
            normal = Vector((math.cos(ang), math.sin(ang), 0)).normalized()
            binormal = tangente.cross(normal).normalized()
            if s in (0, passos):
                ponto = centro - tangente * espessura * 0.35 * (1 if s == passos else -1)
                aneis.append([bm.verts.new(b(*(rot @ ponto + Vector(pos))))])
                continue
            r = espessura * (0.5 + 0.5 * math.sin(math.pi * t)) * (1 + 0.22 * math.sin(9 * t + 2 * indice))
            pontos = []
            for k in range(lados):
                phi = 2 * math.pi * k / lados + torcao
                caroco = 1 + 0.16 * math.sin(3 * phi + 5 * t + indice) + 0.1 * math.cos(5 * phi - 3 * t)
                achatado = 1 - 0.3 * math.cos(phi) ** 2
                p = centro + r * caroco * achatado * (math.cos(phi) * normal + math.sin(phi) * binormal)
                pontos.append(bm.verts.new(b(*(rot @ p + Vector(pos)))))
            aneis.append(pontos)
        aneis_para_faces(bm, aneis, [0] * passos)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return fechar(bm, obj)


def curva_cartao(y):
    return CURVA * (2 * y / CARTAO_A) ** 2


def cartao(mats):
    """Cartão com as bordas de cima e de baixo levantadas. A frente (material 0) recebe a textura."""
    obj = nova_malha('Cartao', mats)
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('UVMap')
    nx, ny = 4, 48
    xs = [CARTAO_L * (i / nx - 0.5) for i in range(nx + 1)]
    ys = [CARTAO_A * (j / ny - 0.5) for j in range(ny + 1)]
    frente = [[bm.verts.new(b(x, y, curva_cartao(y))) for x in xs] for y in ys]
    verso = [[bm.verts.new(b(x, y, curva_cartao(y) - CARTAO_E)) for x in xs] for y in ys]

    def face(vs, mat, uvs=None):
        f = bm.faces.new(vs)
        f.material_index = mat
        f.smooth = True
        if uvs:
            for loop, coord in zip(f.loops, uvs):
                loop[uv].uv = coord
        return f

    for j in range(ny):
        for i in range(nx):
            u0, u1 = i / nx, (i + 1) / nx
            v0, v1 = j / ny, (j + 1) / ny
            face((frente[j][i], frente[j][i + 1], frente[j + 1][i + 1], frente[j + 1][i]), 0, ((u0, v0), (u1, v0), (u1, v1), (u0, v1)))
            face((verso[j][i], verso[j + 1][i], verso[j + 1][i + 1], verso[j][i + 1]), 1)
    borda = [frente[0][i] for i in range(nx + 1)] + [frente[j][nx] for j in range(1, ny + 1)]
    borda += [frente[ny][i] for i in range(nx - 1, -1, -1)] + [frente[j][0] for j in range(ny - 1, 0, -1)]
    borda_verso = [verso[0][i] for i in range(nx + 1)] + [verso[j][nx] for j in range(1, ny + 1)]
    borda_verso += [verso[ny][i] for i in range(nx - 1, -1, -1)] + [verso[j][0] for j in range(ny - 1, 0, -1)]
    for k in range(len(borda)):
        k1 = (k + 1) % len(borda)
        face((borda[k], borda_verso[k], borda_verso[k1], borda[k1]), 1)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return fechar(bm, obj)


def plano(nome, largura, altura, mats, uv_ret=(0, 0, 1, 1), centro=(0.0, 0.0)):
    """Retângulo no plano xy do three.js (virado para +z), com o centro em `centro`."""
    obj = nova_malha(nome, mats)
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('UVMap')
    u0, v0, u1, v1 = uv_ret
    cx, cy = centro
    cantos = [(-largura / 2, -altura / 2), (largura / 2, -altura / 2), (largura / 2, altura / 2), (-largura / 2, altura / 2)]
    vs = [bm.verts.new(b(cx + x, cy + y, 0)) for x, y in cantos]
    f = bm.faces.new(vs)
    for loop, coord in zip(f.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))):
        loop[uv].uv = coord
    bm.to_mesh(obj.data)
    bm.free()
    return obj


# --- Materiais -------------------------------------------------------------------------------------


def material(nome, cor, rugosidade=0.6, metal=0.0):
    m = bpy.data.materials.new(nome)
    if m.node_tree is None:
        m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*linear(cor), 1)
    bsdf.inputs['Roughness'].default_value = rugosidade
    bsdf.inputs['Metallic'].default_value = metal
    return m


def misturar_ruido(m, cor_a, cor_b, escala, alongar=(1, 1, 1), detalhe=6.0, limites=(0.42, 0.62)):
    """Liga um ruído procedural à cor base (veio da madeira, sujeira de grafite nos farelos)."""
    nos, lig = m.node_tree.nodes, m.node_tree.links
    coord = nos.new('ShaderNodeTexCoord')
    mapa = nos.new('ShaderNodeMapping')
    mapa.inputs['Scale'].default_value = alongar
    ruido = nos.new('ShaderNodeTexNoise')
    ruido.inputs['Scale'].default_value = escala
    ruido.inputs['Detail'].default_value = detalhe
    rampa = nos.new('ShaderNodeValToRGB')
    rampa.color_ramp.elements[0].position, rampa.color_ramp.elements[1].position = limites
    rampa.color_ramp.elements[0].color = (*linear(cor_a), 1)
    rampa.color_ramp.elements[1].color = (*linear(cor_b), 1)
    lig.new(coord.outputs['Object'], mapa.inputs['Vector'])
    lig.new(mapa.outputs['Vector'], ruido.inputs['Vector'])
    lig.new(ruido.outputs['Fac'], rampa.inputs['Fac'])
    lig.new(rampa.outputs['Color'], m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])


def materiais():
    farelo = material('Farelo', BORRACHA, 0.9)
    # Farelo de borracha sai sujo do grafite que apagou.
    misturar_ruido(farelo, BORRACHA, '#9aa19d', 18.0, detalhe=3.0, limites=(0.48, 0.7))
    tinta = material('Tinta', VERDE, 0.3)
    madeira = material('Madeira', MADEIRA_CLARA, 0.75)
    # O veio corre ao longo do eixo do lápis (y do three.js = z do Blender).
    misturar_ruido(madeira, MADEIRA_CLARA, MADEIRA_ESCURA, 3.0, alongar=(60, 60, 2.5), detalhe=4.0)
    return {
        'tinta': tinta,
        'madeira': madeira,
        'grafite': material('Grafite', GRAFITE, 0.4),
        # No bake, a virola é cinza-claro fosco; o brilho de metal vem da luz do navegador.
        'virola': material('Virola', METAL, 0.45),
        'borracha': material('Borracha', BORRACHA, 0.9),
        'farelo': farelo,
        'frente': material('Frente', PAPEL, 0.9),
        'papel': material('Papel', PAPEL, 0.9),
        'sombra': material('Sombra', '#000000', 1.0),
    }


# --- Cena do Blender --------------------------------------------------------------------------------


def cena_vazia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    cena = bpy.context.scene
    cena.render.engine = 'CYCLES'
    cena.cycles.device = 'CPU'
    cena.cycles.use_denoising = False
    cena.view_settings.view_transform = 'Standard'
    cena.view_settings.look = 'None'
    mundo = bpy.data.worlds.new('Ambiente')
    if mundo.node_tree is None:
        mundo.use_nodes = True
    cena.world = mundo
    fundo = mundo.node_tree.nodes['Background']
    fundo.inputs['Color'].default_value = (*linear(AMBIENTE), 1)
    fundo.inputs['Strength'].default_value = AMBIENTE_FORCA
    return cena


def sol(cena):
    luz = bpy.data.lights.new('Sol', 'SUN')
    luz.energy = SOL_FORCA
    luz.angle = SOL_ANGULO
    obj = bpy.data.objects.new('Sol', luz)
    cena.collection.objects.link(obj)
    mirar(obj, -LUZ)
    return obj


def camera(cena, nome='Camera'):
    cam = bpy.data.objects.new(nome, bpy.data.cameras.new(nome))
    cena.collection.objects.link(cam)
    cena.camera = cam
    return cam


def renderizar(cena, caminho, largura, altura, amostras, transparente=False):
    cena.render.resolution_x, cena.render.resolution_y = largura, altura
    cena.render.resolution_percentage = 100
    cena.render.film_transparent = transparente
    cena.render.image_settings.file_format = 'PNG'
    cena.render.image_settings.color_mode = 'RGBA' if transparente else 'RGB'
    cena.cycles.samples = amostras
    cena.render.filepath = str(caminho)
    bpy.ops.render.render(write_still=True)




def orientar(obj, R_three, pos_three):
    """Câmera com os eixos locais de uma rotação do three.js: olha para -z dela, com y para cima."""
    m = (C @ R_three).to_4x4()
    m.translation = b(*pos_three)
    obj.matrix_world = m


def lente(cam, fov_vertical):
    cam.data.sensor_fit = 'VERTICAL'
    cam.data.sensor_height = 24
    cam.data.lens = 12 / math.tan(math.radians(fov_vertical / 2))


def modelos(mats):
    return {
        'cartao': cartao([mats['frente'], mats['papel']]),
        'lapis': lapis([mats['tinta'], mats['madeira'], mats['grafite'], mats['virola'], mats['borracha']]),
        'farelos': farelos([mats['farelo']]),
    }


def selecionar(cena, objetos, ativo=None):
    for o in cena.objects:
        o.select_set(o in objetos)
    bpy.context.view_layer.objects.active = ativo or objetos[0]


# O corpo pintado tem sombreado quase uniforme: recebe menos pixels na textura que a ponta e a virola.
ESCALA_TINTA = 0.35


def desdobrar(cena, objetos):
    """UV automático e todas as ilhas do lápis e dos farelos numa textura só."""
    selecionar(cena, objetos)
    cena.tool_settings.use_uv_select_sync = True
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.0, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in objetos:
        if o.name != 'Lapis':
            continue
        uv = o.data.uv_layers.active.data
        for p in o.data.polygons:
            if p.material_index == 0:
                for i in p.loop_indices:
                    uv[i].uv = uv[i].uv * ESCALA_TINTA
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, margin=0.012)
    bpy.ops.object.mode_set(mode='OBJECT')


def assar(cena, obj, mats, trabalho, amostras, tamanho=1024):
    """Luz difusa (direta e indireta, vezes a cor) do lápis e dos farelos, nas poses da cena."""
    alvos = [obj['lapis'], obj['farelos']]
    imagem = bpy.data.images.new('Assado', tamanho, tamanho, alpha=False)
    for chave in ('tinta', 'madeira', 'grafite', 'virola', 'borracha', 'farelo'):
        nos = mats[chave].node_tree.nodes
        no = nos.new('ShaderNodeTexImage')
        no.image = imagem
        nos.active = no
    posar(obj['lapis'], ROT_LAPIS)
    # Longe do lápis, para um não sombrear o outro; a rotação de cada farelo já está na malha.
    posar(obj['farelos'], (0, 0, 0), (8, 0, 0))
    obj['cartao'].hide_render = True
    selecionar(cena, alvos)
    cena.cycles.samples = amostras
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT', 'COLOR'}, margin=8, use_clear=True)
    obj['cartao'].hide_render = False
    caminho = trabalho / 'assado.png'
    imagem.filepath_raw = str(caminho)
    imagem.file_format = 'PNG'
    imagem.save()
    return caminho


# Cada sombra: quem projeta, a pose dele, a orientação de quem recebe e a distância entre os dois ao
# longo da luz. No navegador, o retângulo da sombra segue quem projeta, no plano de quem recebe.
SOMBRAS = (
    ('SombraCartao', 'cartao', ROT_CARTAO, ROT_FOLHA, DIST_CARTAO_FOLHA),
    ('SombraFolha', 'folha', ROT_FOLHA, (0.0, 0.0, 0.0), DIST_FOLHA_MESA / LUZ.normalized().z),
    ('SombraLapis', 'lapis', ROT_LAPIS, ROT_FOLHA, DIST_LAPIS_FOLHA / LUZ.normalized().z),
)


def sombras(cena, obj, mats, trabalho, amostras, ladrilho=512):
    """Renderiza cada sombra com um apanhador de sombras e uma câmera ortográfica perpendicular a ele."""
    L = LUZ.normalized()
    folha = plano('FolhaProjeta', *FOLHA, [mats['papel']])
    projeta = {'cartao': obj['cartao'], 'folha': folha, 'lapis': obj['lapis']}
    receptor = plano('Receptor', 60, 60, [mats['papel']])
    receptor.is_shadow_catcher = True
    cam = camera(cena, 'CameraSombra')
    cam.data.type = 'ORTHO'
    cam.data.clip_end = 40
    retangulos = []
    for k, (nome, chave, rot_p, rot_r, dist) in enumerate(SOMBRAS):
        fonte = projeta[chave]
        for o in list(projeta.values()) + [obj['farelos']]:
            o.hide_render = o is not fonte
        fonte.visible_camera = False
        R_p, R_r = rot_three(rot_p), rot_three(rot_r)
        normal = R_r @ Vector((0, 0, 1))
        ancora = L * dist
        posar(fonte, rot_p, tuple(ancora))
        posar(receptor, rot_r)
        # Onde a sombra cai: cada vértice projetado ao longo da luz, no referencial de quem recebe.
        pontos = []
        for v in fonte.data.vertices:
            p = R_p @ Vector((v.co.x, v.co.z, -v.co.y)) + ancora
            p = p - L * (p.dot(normal) / L.dot(normal))
            local = R_r.transposed() @ p
            pontos.append((local.x, local.y))
        xs, ys = zip(*pontos)
        margem = 2.5 * dist * math.tan(SOL_ANGULO) + 0.08
        x0, x1, y0, y1 = min(xs) - margem, max(xs) + margem, min(ys) - margem, max(ys) + margem
        lado = max(x1 - x0, y1 - y0)
        centro = ((x0 + x1) / 2, (y0 + y1) / 2)
        cam.data.ortho_scale = lado
        orientar(cam, R_r, tuple(R_r @ Vector((*centro, 0)) + normal * 20))
        renderizar(cena, trabalho / f'{nome}.png', ladrilho, ladrilho, amostras, transparente=True)
        fonte.visible_camera = True
        retangulos.append((nome, lado, centro, k))
    for o in list(projeta.values()) + [obj['farelos']]:
        o.hide_render = False
    bpy.data.objects.remove(folha)
    bpy.data.objects.remove(receptor)
    quads = []
    for nome, lado, centro, k in retangulos:
        n = len(retangulos)
        quads.append(plano(nome, lado, lado, [material(nome, '#000000', 1.0)], (k / n, 0, (k + 1) / n, 1), centro))
        print(f'{nome}: lado {lado:.3f}, centro ({centro[0]:.3f}, {centro[1]:.3f})')
    return quads, [trabalho / f'{nome}.png' for nome, *_ in retangulos]


def exportar_glb(cena, destino, objetos):
    selecionar(cena, objetos)
    for o in objetos:
        o.matrix_world = Matrix.Identity(4)
    bpy.ops.export_scene.gltf(
        filepath=str(destino),
        export_format='GLB',
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_image_format='NONE',
        export_vertex_color='NONE',
        export_extras=False,
        export_animations=False,
    )


# --- Camada de longe ---------------------------------------------------------------------------------


def imagem_de_pixels(nome, pixels):
    """Imagem do Blender a partir de um array (altura, largura, 4) em RGB linear, linha 0 no topo."""
    import numpy as np

    altura, largura = pixels.shape[:2]
    img = bpy.data.images.new(nome, largura, altura, alpha=True, float_buffer=True)
    img.pixels.foreach_set(np.ascontiguousarray(pixels[::-1]).ravel())
    return img


def textura_cartao_impresso():
    """Um cartão-resposta simplificado, só para a mesa desfocada: moldura, faixas e marcas."""
    import numpy as np

    largura, altura = 512, 724
    px = np.ones((altura, largura, 4), np.float32)
    px[..., :3] = linear(PAPEL)
    tinta, faixa, verde, grafite = (np.array(linear(c), np.float32) for c in ('#5dc291', '#e0f7e9', VERDE, GRAFITE))
    px[20:95, 20:-20, :3] = faixa
    px[40:70, 40:300, :3] = verde
    for i in range(15):
        y = 160 + i * 34
        if i % 2 == 0:
            px[y : y + 34, 20:-20, :3] = faixa
        px[y + 12 : y + 22, 40:200, :3] = grafite * 0.6 + 0.4 * np.array(linear(PAPEL))
        for c, x in enumerate((320, 365, 410, 455)):
            yy, xx = np.ogrid[: altura, : largura]
            bolha = (xx - x) ** 2 / 12**2 + (yy - (y + 17)) ** 2 / 10**2
            px[(bolha <= 1) & (bolha > 0.55), :3] = tinta
            if c == (i * 7) % 4:
                px[bolha <= 0.8, :3] = grafite * 0.55 + 0.45 * np.array(linear(PAPEL))
    for borda in (14, 22):
        px[borda : borda + 3, borda:-borda, :3] = tinta
        px[-borda - 3 : -borda, borda:-borda, :3] = tinta
        px[borda:-borda, borda : borda + 3, :3] = tinta
        px[borda:-borda, -borda - 3 : -borda, :3] = tinta
    return imagem_de_pixels('CartaoImpresso', px)


def material_com_imagem(nome, imagem, rugosidade):
    m = material(nome, '#ffffff', rugosidade)
    nos, lig = m.node_tree.nodes, m.node_tree.links
    tex = nos.new('ShaderNodeTexImage')
    tex.image = imagem
    lig.new(tex.outputs['Color'], nos['Principled BSDF'].inputs['Base Color'])
    return m


def caixa(nome, largura, altura, espessura, mats):
    """Caixa fina no plano xy do three.js; a face de cima (+z) usa o material 0 com UV 0..1."""
    obj = nova_malha(nome, mats)
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('UVMap')
    l, a, e = largura / 2, altura / 2, espessura
    cima = [bm.verts.new(b(x, y, e)) for x, y in ((-l, -a), (l, -a), (l, a), (-l, a))]
    baixo = [bm.verts.new(b(x, y, 0)) for x, y in ((-l, -a), (l, -a), (l, a), (-l, a))]
    f = bm.faces.new(cima)
    for loop, coord in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        loop[uv].uv = coord
    bm.faces.new(baixo[::-1]).material_index = 1
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((baixo[i], baixo[j], cima[j], cima[i])).material_index = 1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(obj.data)
    bm.free()
    return obj


# Objetos na mesa, por formato: (x, y, giro em z) no referencial do three.js, na altura da mesa.
OBJETOS_MESA = {
    'longe-1440': {'cartoes': (-3.9, 1.7, 0.42)},
    'longe-390': {'cartoes': (-1.8, 2.45, 0.42)},
}
FORMATOS_LONGE = (('longe-1440', 1440, 900, 13), ('longe-390', 780, 1688, 16))


def longe(trabalho, amostras):
    """A mesa sob a mesma luz, com uma pilha de cartões-resposta, para desfocar depois."""
    cena = cena_vazia()
    cena.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.22
    mesa_mat = material('Mesa', MESA, 0.38)
    misturar_ruido(mesa_mat, '#b2c8bb', '#c2d5ca', 40.0, detalhe=8.0, limites=(0.3, 0.7))
    mesa = plano('Mesa', 40, 40, [mesa_mat])
    posar(mesa, (0, 0, 0), (0, 0, MESA_Z))
    papel = material('PapelMesa', PAPEL, 0.9)
    impresso = material_com_imagem('CartaoMesa', textura_cartao_impresso(), 0.85)
    cartoes = []
    for k in range(3):
        c = caixa(f'CartaoMesa{k}', 2.6, 3.68, 0.008, [impresso, papel])
        cartoes.append(c)
    luz = bpy.data.lights.new('Janela', 'AREA')
    luz.shape = 'DISK'
    luz.size = 5.0
    luz.energy = 2100
    janela = bpy.data.objects.new('Janela', luz)
    cena.collection.objects.link(janela)
    mirar(janela, -LUZ, tuple(LUZ * 1.6))
    cam = camera(cena)
    mirar(cam, Vector((0, 0, -1)), (0, 0, CAMERA_Z))
    lente(cam, CAMERA_FOV)
    saidas = []
    for nome, largura, altura, sigma in FORMATOS_LONGE:
        x, y, giro = OBJETOS_MESA[nome]['cartoes']
        for k, c in enumerate(cartoes):
            posar(c, (0, 0, giro + 0.09 * k - 0.09), (x + 0.07 * k, y - 0.05 * k, MESA_Z + 0.01 + 0.009 * k))
        caminho = trabalho / f'{nome}.png'
        renderizar(cena, caminho, largura, altura, amostras)
        saidas.append((nome, caminho, sigma))
    return saidas


# --- Conversão para WebP -------------------------------------------------------------------------


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, args)], check=True)


def converter(trabalho, assado, sombras_png, longes):
    destino_assunto = RAIZ / 'public/assets/assunto'
    destino_cena = RAIZ / 'public/cena'
    if assado:
        ffmpeg('-i', assado, '-c:v', 'libwebp', '-quality', '90', destino_assunto / 'assado.webp')
    if sombras_png:
        entradas = []
        for p in sombras_png:
            entradas += ['-i', p]
        n = len(sombras_png)
        filtro = ''.join(f'[{i}]alphaextract[a{i}];' for i in range(n))
        filtro += ''.join(f'[a{i}]' for i in range(n)) + f'hstack={n},gblur=sigma=1.2,format=gray'
        ffmpeg(*entradas, '-filter_complex', filtro, trabalho / 'sombras.png')
        ffmpeg('-i', trabalho / 'sombras.png', '-c:v', 'libwebp', '-quality', '88', destino_assunto / 'sombras.webp')
    for nome, caminho, sigma in longes:
        ffmpeg('-i', caminho, '-vf', f'gblur=sigma={sigma}', '-c:v', 'libwebp', '-quality', '80', destino_cena / f'{nome}.webp')


def previa(trabalho, amostras):
    """Render de conferência dos modelos (não vai para o site)."""
    cena = cena_vazia()
    mats = materiais()
    obj = modelos(mats)
    sol(cena)
    posar(obj['cartao'], ROT_CARTAO, (0.4, 0.0, 0.0))
    posar(obj['lapis'], ROT_LAPIS, (1.6, 1.1, 1.2))
    posar(obj['farelos'], (0, 0, 0), (1.3, -1.9, 1.0))
    cam = camera(cena)
    mirar(cam, Vector((0, 0, -1)), (0, 0, CAMERA_Z))
    lente(cam, CAMERA_FOV)
    renderizar(cena, trabalho / 'previa.png', 1440, 900, amostras)
    posar(obj['lapis'], (0.0, 0.0, -math.pi / 2), (0.0, 0.0, 0.0))
    posar(obj['farelos'], (0.0, 0.0, 0.0), (0.0, -0.4, 0.0))
    obj['cartao'].hide_render = True
    cam.data.lens = 260
    mirar(cam, Vector((0, 0, -1)), (-1.25, 0.06, CAMERA_Z))
    renderizar(cena, trabalho / 'previa-ponta.png', 1200, 500, amostras)
    mirar(cam, Vector((0, 0, -1)), (1.3, 0.06, CAMERA_Z))
    renderizar(cena, trabalho / 'previa-virola.png', 1200, 500, amostras)
    cam.data.lens = 160
    mirar(cam, Vector((0, 0, -1)), (0.05, -0.45, CAMERA_Z))
    renderizar(cena, trabalho / 'previa-farelos.png', 900, 600, amostras)


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--etapas', default='modelo,longe', help='previa, modelo (com bake e sombras), longe')
    parser.add_argument('--trabalho', type=Path, default=None, help='pasta dos arquivos intermediários')
    parser.add_argument('--amostras', type=int, default=512, help='amostras do bake e das sombras')
    parser.add_argument('--amostras-longe', type=int, default=96)
    args = parser.parse_args()
    etapas = set(args.etapas.split(','))
    trabalho = args.trabalho or Path(tempfile.mkdtemp(prefix='cena-blender-'))
    trabalho.mkdir(parents=True, exist_ok=True)
    if not shutil.which('ffmpeg'):
        sys.exit('ffmpeg não encontrado: ele converte as imagens em WebP')

    if 'previa' in etapas:
        previa(trabalho, min(args.amostras, 128))
    assado, sombras_png, longes = None, [], []
    if 'modelo' in etapas:
        cena = cena_vazia()
        mats = materiais()
        obj = modelos(mats)
        sol(cena)
        desdobrar(cena, [obj['lapis'], obj['farelos']])
        assado = assar(cena, obj, mats, trabalho, args.amostras)
        quads, sombras_png = sombras(cena, obj, mats, trabalho, max(64, args.amostras // 2))
        destino = RAIZ / 'public/assets/assunto/cena.glb'
        exportar_glb(cena, destino, [obj['cartao'], obj['lapis'], obj['farelos'], *quads])
        print(f'cena.glb: {destino.stat().st_size / 1024:.0f} KB')
    if 'longe' in etapas:
        longes = longe(trabalho, args.amostras_longe)
    converter(trabalho, assado, sombras_png, longes)
    print(f'arquivos intermediários em {trabalho}')


if __name__ == '__main__':
    main()
