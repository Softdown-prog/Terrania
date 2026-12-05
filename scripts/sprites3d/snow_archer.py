"""Arqueiro Bárbaro em 3D (ADR 0233, lote 6 do Norte). Números em recipes/snow-archer.recipe.json.

    python scripts/sprites3d/snow_archer.py -- /tmp/arch/f 432 64 all
    python scripts/sprites3d/build_atlas.py /tmp/arch/f public/creatures/snow-archer.png 144 palette
Teste de um quadro: ... -- /tmp/arch 288 32 test <yaw> <preparo 0..1> <fase em graus>
Esguio, com capuz de pele de lobo, colete de couro cru, braços e rosto pintados de azul, perneiras de pele, aljava de flechas de gelo nas costas e um arco longo de osso
e madeira na mão do lado de +X. No preparo do tiro o braço do arco estica para a frente e a outra mão puxa a flecha até o queixo.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from biped import biped

R = recipe('snow-archer')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
B = biped(M, cloth='vest', sleeve='skin', legs='legg', trim='wolf', boot='boot', w=.92, skirt=False)
WOLF, PAINT, WOOD, BONE, ICE, STRING, HAIR, LEATHER = (M[k] for k in ('wolf', 'paint', 'wood', 'bone', 'crystal', 'string', 'hair', 'vest'))
HP, TO = B.headp, B.torso

# capuz de pele de lobo e barba
sphere('hoodback', (0, .1, 2.17), (.47, .42, .46), WOLF, sub=3, parent=HP)
for i in range(11):
    th = math.radians(55 + i * 25)
    sphere(f'ruff{i}', (math.sin(th) * .43, -math.cos(th) * .4, 2.16), (.15, .15, .16), WOLF, sub=2, parent=HP)
sphere('ruffbrow', (0, -.38, 2.45), (.34, .14, .12), WOLF, sub=2, parent=HP)
for s in (-1, 1):
    tube(f'ear{s}', [(s * .25, .1, 2.5), (s * .3, .1, 2.8)], [.09, .02], WOLF, parent=HP)
sphere('beard', (0, -.32, 1.9), (.2, .14, .17), HAIR, sub=3, parent=HP)
# tinta azul no rosto e nos braços
for s in (-1, 1):
    sphere(f'face{s}', (s * .2, -.36, 2.12), (.1, .03, .03), PAINT, sub=2, parent=HP, rot=(0, s * .4, s * -.3))
    sphere(f'arm{s}', (s * .52 * .92, -.1, 1.6), (.05, .16, .16), PAINT, sub=2, parent=B.SHD[s])
    sphere(f'farm{s}', (s * .54 * .92, -.1, 1.2), (.05, .15, .15), PAINT, sub=2, parent=B.ELB[s])
    sphere(f'legg{s}', (s * .2 * .92, -.02, .3), (.18, .18, .1), WOLF, sub=2, parent=B.KNE[s])
# aljava nas costas com flechas de gelo
cyl('quiver', (.18, .38, 1.6), .13, .85, LEATHER, rot=(-.35, 0, .15), parent=TO, verts=12)
for i, (dx, dz) in enumerate(((-.05, 0), (.05, .05), (0, -.04))):
    cyl(f'qa{i}', (.12 + dx + .05, .32, 2.1 + dz), .018, .5, WOOD, rot=(-.35, 0, .15), parent=TO, verts=6)
    cone(f'qt{i}', (.1 + dx + .05, .27, 2.42 + dz), .045, .0, .14, ICE, rot=(-.35, 0, .15), parent=TO, verts=5, flat=True)
cyl('strap', (0, -.02, 1.62), .43, .06, LEATHER, rot=(.5, 0, 0), parent=TO, verts=16)
# arco longo de osso e madeira preso à mão +X (sempre de pé, curvado para a frente) e a corda
G = B.GRIP[1]
tube('bow', [(.65, .15, .02), (.65, -.1, .55), (.65, -.28, 1.05), (.65, -.1, 1.55), (.65, .15, 1.95)], [.03, .045, .06, .045, .03], WOOD, parent=G)
sphere('bowt', (.65, .15, 1.97), (.04, .05, .06), BONE, sub=2, parent=G)
sphere('bowb', (.65, .15, .0), (.04, .05, .06), BONE, sub=2, parent=G)
tube('string', [(.65, .15, .03), (.65, .12, 1.05), (.65, .15, 1.94)], [.008, .008, .008], STRING, parent=G)
# flecha de gelo encaixada: só aparece no preparo, do queixo até o arco, para a frente
ARR = empty('arrow', (.0, -.35, 1.95), TO)
cyl('ashaft', (.0, -.75, 1.95), .02, 1.5, WOOD, rot=(math.pi / 2, 0, 0), parent=ARR, verts=6)
cone('atip', (.0, -1.55, 1.95), .05, .0, .18, ICE, rot=(math.pi / 2, 0, 0), parent=ARR, verts=5, flat=True)

root = B.root
rs = R['model']['rootScale']; bx, by = R['model'].get('bulk', (1, 1))   # engorda o corpo de lado (x) e de frente (y), sem mudar a altura
root.scale = (rs * bx, rs * by, rs)
build(R)


def pose(ph, wind=0.0):
    s = B.walk(ph, arms=True, swing=.35, stride=.5)
    B.SHD[1].rotation_euler.x = -.35
    B.ELB[1].rotation_euler.x = -.7
    B.aim(1, 0)
    ARR.scale = (.001,) * 3
    if wind > 0:                                    # preparo: braço do arco para a frente, mão da corda no queixo, flecha encaixada
        B.SHD[1].rotation_euler.x = -1.45 * wind - .35 * (1 - wind)
        B.ELB[1].rotation_euler.x = -.15
        B.SHD[-1].rotation_euler.x = -1.45 * wind
        B.ELB[-1].rotation_euler.x = 2.1 * wind
        B.aim(1, 0)
        B.torso.rotation_euler.z = -.25 * wind
        ARR.scale = (1, 1, 1) if wind > .4 else (.001,) * 3


run(a, root, pose)
