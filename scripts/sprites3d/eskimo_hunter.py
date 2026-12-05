"""Caçador Esquimó em 3D (ADR 0233, lote 6 do Norte). Números (escala, materiais, registro) em recipes/eskimo-hunter.recipe.json.

    python scripts/sprites3d/eskimo_hunter.py -- /tmp/hunter/f 432 64 all
    python scripts/sprites3d/build_atlas.py /tmp/hunter/f public/creatures/eskimo-hunter.png 144
Teste de um quadro: ... -- /tmp/hunter 288 32 test <yaw> <preparo 0..1> <fase em graus>
Parka marrom com capuz de pele branca em volta do rosto redondo, bigode e barba brancos, contas azuis no peito, franja de pele na barra, botas escuras.
A lança fica em pé na mão do lado de +X (a que aparece quando ele anda para a direita) e, no preparo do golpe, é puxada para trás com a ponta para a frente.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from biped import biped

R = recipe('eskimo-hunter')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
B = biped(M, cloth='parka', trim='fur', boot='boot', w=1.0)
FUR, PARKA, BEAD, WOOD, STEEL, BONE = (M[k] for k in ('fur', 'parka', 'bead', 'wood', 'steel', 'bone'))
HP = B.headp

# capuz: massa de parka atrás da cabeça e um anel grosso de pele em volta do rosto
sphere('hoodback', (0, .1, 2.17), (.47, .42, .46), PARKA, sub=3, parent=HP)
for i in range(11):
    th = math.radians(55 + i * 25)          # 0 = frente; o anel dá a volta por trás e deixa o rosto aberto
    sphere(f'ruff{i}', (math.sin(th) * .43, -math.cos(th) * .4, 2.16), (.15, .15, .16), FUR, sub=2, parent=HP)
sphere('ruffbrow', (0, -.38, 2.45), (.34, .14, .12), FUR, sub=2, parent=HP)
# bigode e barba brancos
for s in (-1, 1):
    sphere(f'must{s}', (s * .1, -.4, 2.0), (.12, .08, .06), FUR, sub=2, parent=HP, rot=(0, s * .3, 0))
sphere('beard', (0, -.3, 1.86), (.24, .17, .2), FUR, sub=3, parent=HP)
# contas azuis no peito e franja de pele na barra da parka
for i, (x, z) in enumerate(((-.2, 1.72), (0, 1.62), (.2, 1.72), (-.1, 1.45), (.1, 1.45))):
    sphere(f'bead{i}', (x, -.33, z), (.05, .04, .05), BEAD, sub=2, parent=B.torso)
for i in range(24):
    th = i * math.pi * 2 / 24
    cone(f'fr{i}', (math.sin(th) * .47, math.cos(th) * .47, .5), .045, .0, .16, FUR, rot=(math.pi, 0, 0), parent=B.torso, verts=5, flat=False)
# lança: cabo na mão -X, ponta de osso e ferro
SP = B.ELB[1]
cyl('shaft', (.55, 0, 1.5), .035, 2.6, WOOD, parent=SP, verts=10)
cone('tip', (.55, 0, 2.95), .075, .0, .42, STEEL, parent=SP, verts=6, flat=False)
cone('barb', (.55, 0, 2.7), .1, .04, .14, BONE, parent=SP, verts=6, flat=False)

root = B.root
rs = R['model']['rootScale']; bx, by = R['model'].get('bulk', (1, 1))   # engorda o corpo de lado (x) e de frente (y), sem mudar a altura
root.scale = (rs * bx, rs * by, rs)
build(R)


def pose(ph, wind=0.0):
    s = B.walk(ph, arms=True, swing=.4)
    # lança sempre firme na mão esquerda do desenho: o braço quase não balança
    B.SHD[1].rotation_euler.x = -.1 + s * .05
    B.ELB[1].rotation_euler.x = -.25
    B.SHD[1].rotation_euler.y = 0
    if wind > 0:                                   # preparo: recua o braço, a ponta aponta para a frente e para baixo
        B.SHD[1].rotation_euler.x = .3 * wind
        B.ELB[1].rotation_euler.x = .8 * wind
        B.torso.rotation_euler.z = -.3 * wind
        B.SHD[-1].rotation_euler.x = -.6 * wind


run(a, root, pose)
