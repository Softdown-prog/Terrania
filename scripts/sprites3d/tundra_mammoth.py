"""Mamute Blindado da Tundra em 3D (ADR 0227, lote 2 do Norte). Números (escala, materiais, registro) em recipes/tundra-mammoth.recipe.json.

    python scripts/sprites3d/tundra_mammoth.py -- /tmp/mamute 576 64 all
    python scripts/sprites3d/build_atlas.py /tmp/mamute public/creatures/tundra-mammoth.png 192
Teste de um quadro: ... -- /tmp/mamute 288 32 test <yaw> <preparo 0..1> <fase em graus>
Lombo em cúpula, quatro pernas-pilar, franja de pelo marrom até perto do chão, tromba em curva, duas presas e placas de gelo (o "blindado") nos ombros e no lombo.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('tundra-mammoth')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
FUR, FURL, FURD, ICE, IVORY, SKIN, EYE, GLINT = (M[k] for k in ('fur', 'furl', 'furd', 'ice', 'ivory', 'skin', 'eye', 'glint'))

root = empty('root', (0, 0, 0))
body = empty('body', (0, 0.1, 1.55), root)
headp = empty('head', (0, -1.45, 1.75), body)
trunk = empty('trunk', (0, -1.95, 1.5), headp)
earp = {s_: empty(f'ear{s_}', (s_ * .55, -1.35, 1.9), headp) for s_ in (-1, 1)}
FRONT = dict(top_y=-.8, top_z=1.55, knee_y=-.85, knee_z=.85, paw_y=-.9)
BACK = dict(top_y=1.0, top_z=1.5, knee_y=1.05, knee_z=.85, paw_y=1.02)
SH, HP, KN = quad_legs(root, .55, FRONT, BACK, FUR, up=(.5, .42, .38), lo=(.36, .32, .3), paw=(.36, .42, .18))
bpy.context.view_layer.update()

# tronco: lombo em cúpula, ombro alto e ancas pesadas num só volume; franja de pelo caindo dos flancos
merge('torso', [sphere('core', (0, .1, 1.6), (.85, 1.35, .85), FUR, sub=4),
                sphere('dome', (0, -.35, 2.05), (.8, .75, .62), FUR, sub=4),
                sphere('haunch', (0, 1.0, 1.55), (.78, .62, .78), FUR, sub=4),
                sphere('neck', (0, -1.05, 1.75), (.6, .55, .62), FUR, sub=4)], FUR, parent=body, voxel=.06, disp=(.1, .4))
fr = []
for k in range(14):                                                  # franja dos flancos: duas fileiras de mechas pendentes
    t = k / 13
    y = -1.0 + t * 2.1
    for s_ in (-1, 1):
        fr.append((s_ * (.8 - abs(t - .5) * .2), y, 1.5 - (.1 if k % 2 else 0)))
locks(body, fr, FURL, L=.7, r=.14, seed=3)
locks(body, [(s_ * .45, y, .95) for s_ in (-1, 1) for y in (-.7, -.2, .3, .8, 1.3)], FURD, L=.55, r=.13, seed=7)   # barriga
locks(body, [(x, y, 2.5 - abs(x) * .4) for x in (-.4, 0, .4) for y in (-.6, -.1, .4, .9)], FURL, L=.3, r=.13, seed=9, down=False)   # topete do lombo
# placas de gelo: sobrepostas nos ombros e no lombo
for i, (x, y, z, rx, ry, sz) in enumerate(((-.6, -.55, 2.35, .0, -.35, 1.0), (.6, -.55, 2.35, .0, .35, 1.0), (0, -.3, 2.62, 0, 0, 1.1),
                                           (-.55, .35, 2.4, 0, -.3, .9), (.55, .35, 2.4, 0, .3, .9), (0, .6, 2.5, 0, 0, .95), (-.5, 1.05, 2.15, 0, -.35, .8), (.5, 1.05, 2.15, 0, .35, .8))):
    sphere(f'plate{i}', (x, y, z), (.4 * sz, .3 * sz, .045 * sz), ICE, sub=2, parent=body, rot=(rx, ry, 0), flat=True)
    cone(f'spike{i}', (x * 1.02, y, z + .05 * sz), .07 * sz, .0, .2 * sz, ICE, rot=(0, ry * .6, 0), parent=body, verts=5, flat=True)
# cabeça: crânio alto de testa abobadada, orelhas pequenas, olhos pequenos, pelo na testa
sphere('skull', (0, -1.7, 1.75), (.5, .52, .55), FUR, sub=4, disp=(.03, .5), parent=headp)
sphere('dome2', (0, -1.62, 2.1), (.42, .4, .32), FUR, sub=3, parent=headp)
sphere('face', (0, -2.0, 1.55), (.34, .35, .42), SKIN, sub=3, parent=headp)
locks(headp, [(x, -1.85, 2.28 - abs(x) * .3) for x in (-.3, -.15, 0, .15, .3)], FURL, L=.28, r=.1, seed=11, down=False)
for s_ in (-1, 1):
    sphere(f'earo{s_}', (s_ * .62, -1.45, 1.92), (.07, .3, .34), FUR, sub=3, parent=earp[s_], rot=(0, 0, s_ * -.2))
    sphere(f'eye{s_}', (s_ * .38, -2.06, 1.82), (.06, .05, .06), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .4, -2.1, 1.85), (.017, .012, .017), GLINT, sub=2, parent=headp)
    # presa: do canto da boca para baixo e para fora, depois sobe em arco para a frente
    tube(f'tusk{s_}', [(s_ * .34, -2.0, 1.2), (s_ * .62, -2.3, .8), (s_ * .62, -2.75, .85), (s_ * .38, -3.0, 1.35)], [.12, .1, .07, .02], IVORY, parent=headp, res=12)
# tromba: curva pendente com anéis; balança na raiz
tube('trunkc', [(0, -2.0, 1.75), (0, -2.35, 1.1), (0, -2.35, .55), (0, -2.1, .3)], [.3, .25, .19, .12], SKIN, parent=trunk, res=12)
for i, (y, z, r) in enumerate(((-2.2, 1.4, .27), (-2.35, 1.0, .23), (-2.36, .7, .2), (-2.3, .45, .16))):
    sphere(f'ring{i}', (0, y, z), (r * 1.05, r * 1.05, .035), SKIN, sub=2, parent=trunk)

build(R)


def pose(ph, wind=0.0):
    s, c = trot_pose(SH, HP, KN, ph, amp=.33, knee=.55)
    body.location.z = 1.55 - abs(s) * .04
    body.rotation_euler.x = s * .02
    headp.rotation_euler.x = -s * .03
    trunk.rotation_euler.x = s * .1
    for e, s_ in ((earp[-1], -1), (earp[1], 1)):
        e.rotation_euler.z = s_ * (.08 + s * .06)
    if wind > 0:                                            # pisão: ergue a pata da frente, baixa a cabeça, ergue a tromba
        SH[-1].rotation_euler.x = -wind * .9
        KN[('f', -1)].rotation_euler.x = wind * 1.2
        SH[1].rotation_euler.x = wind * .15
        for s_ in (-1, 1):
            HP[s_].rotation_euler.x = wind * .12
        headp.rotation_euler.x = wind * .22
        trunk.rotation_euler.x = -wind * .7
        body.rotation_euler.x = wind * .05


run(a, root, pose)
