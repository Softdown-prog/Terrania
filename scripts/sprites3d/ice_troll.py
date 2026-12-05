"""Troll do Gelo em 3D (ADR 0229, lote 3 do Norte). Números (escala, materiais, registro) em recipes/ice-troll.recipe.json.

    python scripts/sprites3d/ice_troll.py -- /tmp/troll 480 64 all
    python scripts/sprites3d/build_atlas.py /tmp/troll public/creatures/ice-troll.png 160
Teste de um quadro: ... -- /tmp/troll 288 32 test <yaw> <preparo 0..1> <fase em graus>
Troll corcunda de pele azul-acinzentada com placas de geada, ombros enormes, cabeça pequena e baixa, presas e barba de pingentes; cacete de gelo na mão direita,
apoiado no ombro e erguido por cima da cabeça no preparo do golpe.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('ice-troll')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
SKIN, SKIND, FROST, CRYS, TOOTH, EYE, GLINT, WOOD = (M[k] for k in ('skin', 'skind', 'frost', 'crystal', 'tooth', 'eye', 'glint', 'wood'))

LEAN = .55
root = empty('root', (0, 0, 0))
pelvis = empty('pelvis', (0, .1, 1.2), root)
torso = empty('torso', (0, .1, 1.2), pelvis)
headp = empty('head', (0, -.45, 2.35), torso)
jaw = empty('jaw', (0, -.9, 2.15), headp)
SHD = {s_: empty(f'shd{s_}', (s_ * 1.0, -.1, 2.2), torso) for s_ in (-1, 1)}
ELB = {s_: empty(f'elb{s_}', (s_ * 1.15, -.1, 1.3), SHD[s_]) for s_ in (-1, 1)}
HIP = {s_: empty(f'hip{s_}', (s_ * .42, .05, 1.15), root) for s_ in (-1, 1)}
KNE = {s_: empty(f'kne{s_}', (s_ * .44, -.05, .6), HIP[s_]) for s_ in (-1, 1)}
bpy.context.view_layer.update()

# tronco: peito e ombros enormes, barriga, corcunda, quadris — um volume só
merge('torso', [sphere('chest', (0, -.1, 1.95), (1.0, .72, .8), SKIN, sub=4),
                sphere('belly', (0, .05, 1.45), (.78, .7, .62), SKIN, sub=4),
                sphere('hump', (0, .3, 2.3), (.8, .6, .5), SKIN, sub=4),
                sphere('pelv', (0, .1, 1.2), (.6, .52, .4), SKIN, sub=4)], SKIN, parent=torso, voxel=.055, disp=(.1, .4))
# placas de geada espalhadas e espinhos de gelo nas costas
for i, (x, y, z, r) in enumerate(((-.55, -.5, 2.1, .2), (.5, -.55, 2.05, .22), (-.3, .65, 2.45, .24), (.35, .7, 2.4, .2), (0, -.7, 1.6, .18), (-.7, .1, 1.7, .18), (.72, .15, 1.75, .2))):
    sphere(f'plate{i}', (x, y, z), (r, r * .85, r * .35), FROST, sub=3, parent=torso, rot=(.3 * (1 if y < 0 else -1), x, 0))
for i, (x, y, z, h, tl) in enumerate(((-.25, .5, 2.65, .62, -.3), (.25, .55, 2.68, .56, .3), (0, .2, 2.72, .5, 0), (-.7, .1, 2.45, .46, -.5), (.7, .1, 2.45, .46, .5))):
    cone(f'cr{i}', (x, y, z + h / 2 - .04), .13, .0, h, CRYS, rot=(math.radians(15), math.radians(tl * 30), 0), parent=torso, verts=5, flat=True)
# cabeça pequena e baixa entre os ombros: crânio, testa saliente, olhos azuis fundos, nariz largo, duas presas de gelo e barba de pingentes
sphere('skull', (0, -.55, 2.4), (.4, .4, .36), SKIN, sub=4, disp=(.03, .5), parent=headp)
sphere('brow', (0, -.85, 2.55), (.36, .15, .1), SKIND, sub=3, parent=headp)
sphere('mouth', (0, -.88, 2.3), (.3, .2, .22), SKIND, sub=3, parent=headp)
sphere('nose', (0, -1.05, 2.36), (.12, .09, .09), SKIND, sub=2, parent=headp)
sphere('chin', (0, -.86, 2.1), (.26, .2, .13), SKIN, sub=3, parent=jaw)
for s_ in (-1, 1):
    sphere(f'eye{s_}', (s_ * .16, -.98, 2.48), (.07, .045, .06), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .18, -1.02, 2.5), (.018, .012, .018), GLINT, sub=2, parent=headp)
    cone(f'tusk{s_}', (s_ * .16, -1.0, 2.1), .05, .0, .3, TOOTH, rot=(math.radians(165), 0, 0), parent=jaw, verts=6, flat=False)
    cone(f'ear{s_}', (s_ * .4, -.5, 2.45), .1, .02, .24, SKIND, rot=(0, s_ * 1.2, 0), parent=headp, verts=6, flat=False)
for k in range(7):                                                  # pingentes da barba
    x = (k - 3) * .08
    cone(f'ic{k}', (x, -.95, 1.98 - (k % 2) * .06), .035, .0, .28 + (3 - abs(k - 3)) * .05, CRYS, rot=(math.pi, 0, 0), parent=jaw, verts=5, flat=True)
# braços: ombro, braço grosso, antebraço e punho enorme; o cacete de gelo vai preso ao punho direito
for s_ in (-1, 1):
    sphere(f'sh{s_}', (s_ * 1.0, -.1, 2.2), (.48, .44, .42), SKIN, sub=3, disp=(.05, .5), parent=SHD[s_])
    tube(f'uarm{s_}', [(s_ * 1.0, -.1, 2.2), (s_ * 1.1, -.1, 1.75), (s_ * 1.15, -.1, 1.3)], [.42, .36, .3], SKIN, parent=SHD[s_])
    tube(f'farm{s_}', [(s_ * 1.15, -.1, 1.3), (s_ * 1.17, -.15, .85), (s_ * 1.17, -.2, .5)], [.3, .27, .25], SKIN, parent=ELB[s_])
    sphere(f'fist{s_}', (s_ * 1.17, -.22, .42), (.34, .34, .34), SKIN, sub=3, disp=(.04, .5), parent=ELB[s_])
# cacete: cabo de madeira para a frente a partir do punho, cabeça de gelo com cristais
cyl('clubh', (1.17, -.75, .42), .09, 1.0, WOOD, rot=(math.pi / 2, 0, 0), parent=ELB[1], verts=10)
sphere('clubb', (1.17, -1.35, .42), (.3, .34, .3), FROST, sub=3, disp=(.05, .4), parent=ELB[1])
for i, (dx, dz, tl) in enumerate(((0, .3, 0), (.26, .1, 70), (-.26, .1, -70), (0, -.28, 180))):
    cone(f'clubc{i}', (1.17 + dx, -1.35, .42 + dz), .08, .0, .3, CRYS, rot=(0, math.radians(tl), 0), parent=ELB[1], verts=5, flat=True)
# pernas curtas e grossas, pés largos
for s_ in (-1, 1):
    tube(f'thigh{s_}', [(s_ * .42, .05, 1.2), (s_ * .43, -.02, .9), (s_ * .44, -.05, .6)], [.38, .32, .27], SKIN, parent=HIP[s_])
    tube(f'shin{s_}', [(s_ * .44, -.05, .6), (s_ * .44, -.03, .35), (s_ * .44, 0, .13)], [.27, .23, .21], SKIN, parent=KNE[s_])
    sphere(f'foot{s_}', (s_ * .44, -.15, .12), (.3, .45, .14), SKIND, sub=3, parent=KNE[s_])
    for k in (-1, 0, 1):
        cone(f'toe{s_}{k}', (s_ * .44 + k * .12, -.6, .1), .05, .0, .1, TOOTH, rot=(math.pi / 2, 0, 0), parent=KNE[s_], verts=5, flat=False)

ZS = .8   # troll atarracado: achata na altura para caber na célula com a largura do desenho antigo
root.scale = (R['model']['rootScale'], R['model']['rootScale'], R['model']['rootScale'] * ZS)
build(R)


def pose(ph, wind=0.0):
    s = math.sin(ph); c = math.cos(ph)
    pelvis.location.z = 1.2 - abs(s) * .05
    torso.rotation_euler.x = -LEAN + s * .03
    torso.rotation_euler.z = s * .05
    headp.rotation_euler.x = LEAN * .55 - s * .03
    jaw.rotation_euler.x = 0.0
    for s_ in (-1, 1):
        sw = s_ * s
        HIP[s_].rotation_euler.x = sw * .5
        KNE[s_].rotation_euler.x = max(0.0, -sw) * .8
        SHD[s_].rotation_euler.x = LEAN * .75 - sw * .5
        ELB[s_].rotation_euler.x = -.25 + max(0.0, sw) * -.2
    # cacete apoiado no ombro: o antebraço direito dobrado para cima
    SHD[1].rotation_euler.x = LEAN * .75 - .4 + s * .1
    ELB[1].rotation_euler.x = -1.25
    if wind > 0:                                            # golpe: cacete sobe por cima da cabeça, boca abre
        SHD[1].rotation_euler.x = LEAN * .75 - .4 - wind * .3
        ELB[1].rotation_euler.x = -1.25 + wind * .35
        SHD[-1].rotation_euler.x = LEAN * .75 + wind * .3
        torso.rotation_euler.x = -LEAN + wind * .2
        jaw.rotation_euler.x = wind * .5


run(a, root, pose)
