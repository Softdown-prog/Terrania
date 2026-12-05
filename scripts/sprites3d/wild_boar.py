"""Javali Selvagem em 3D (ADR 0236, lote 1 do Centro). Números em recipes/wild-boar.recipe.json.

    python scripts/sprites3d/wild_boar.py -- /tmp/javali 480 64 all
    python scripts/sprites3d/build_atlas.py /tmp/javali public/creatures/wild-boar.png 160 palette
Teste de um quadro: ... -- /tmp/javali 288 32 test <yaw> <preparo 0..1> <fase em graus>
Corpo atarracado de pernas curtas, cernelha alta com crina de cerdas escuras, focinho de disco, duas presas curvas e rabo fino enroscado.
Trota de pernas curtas (o jogo faz o galope no corpo); no preparo baixa a cabeça, raspa uma pata e recua o corpo para a investida.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('wild-boar')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
FUR, FURL, FURD, DARK, TUSK, EYE, SNOUT, GLINT = (M[k] for k in ('fur', 'furl', 'furd', 'dark', 'tusk', 'eye', 'snout', 'glint'))

root = empty('root', (0, 0, 0))
body = empty('body', (0, 0.1, .95), root)
headp = empty('head', (0, -1.0, .98), body)
tailp = empty('tail', (0, 1.25, 1.0), body)
FRONT = dict(top_y=-.55, top_z=.95, knee_y=-.62, knee_z=.5, paw_y=-.68)
BACK = dict(top_y=.8, top_z=.95, knee_y=.88, knee_z=.5, paw_y=.8)
SH, HP, KN = quad_legs(root, .3, FRONT, BACK, FUR, claw=DARK, up=(.25, .18, .14), lo=(.13, .1, .09), paw=(.13, .15, .1))
bpy.context.view_layer.update()

# tronco: ombros altos e pesados, lombo mais baixo, ancas redondas, num volume só
merge('torso', [sphere('core', (0, .2, .98), (.55, 1.15, .52), FUR, sub=4),
                sphere('shoulder', (0, -.5, 1.05), (.6, .6, .62), FUR, sub=4),
                sphere('haunch', (0, .85, .95), (.5, .5, .48), FUR, sub=4)], FUR, parent=body, voxel=.04, disp=(.08, .4))
sphere('belly', (0, .2, .66), (.4, .9, .26), FURL, sub=3, parent=body)
# crina de cerdas escuras do pescoço à garupa (mais alta na cernelha)
locks(body, [(math.sin(t) * .12, -.75 + k * .22, 1.62 - abs(k - 2) * .04) for k in range(9) for t in (0, 2.1, 4.2)], FURD, L=.3, r=.07, seed=6, down=False)
# cabeça: crânio pesado, focinho em cunha terminado em disco, bochechas, orelhas pequenas, olhos miúdos, presas
sphere('skull', (0, -1.0, 1.03), (.42, .46, .4), FUR, sub=4, disp=(.03, .5), parent=headp)
sphere('snoutc', (0, -1.42, .88), (.2, .42, .17), FUR, sub=3, parent=headp)
sphere('disc', (0, -1.82, .86), (.17, .06, .15), SNOUT, sub=3, parent=headp)
for s_ in (-1, 1):
    sphere(f'nostril{s_}', (s_ * .06, -1.88, .87), (.03, .02, .03), DARK, sub=2, parent=headp)
    sphere(f'cheek{s_}', (s_ * .3, -1.1, .95), (.16, .3, .22), FURL, sub=3, parent=headp)
    cone(f'ear{s_}', (s_ * .3, -.88, 1.38), .14, .02, .32, FUR, rot=(0, s_ * .55, 0), parent=headp, verts=8, flat=False)
    sphere(f'eye{s_}', (s_ * .27, -1.28, 1.08), (.055, .045, .05), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .29, -1.32, 1.1), (.014, .01, .014), GLINT, sub=2, parent=headp)
    tube(f'tusk{s_}', [(s_ * .14, -1.62, .84), (s_ * .24, -1.74, .98), (s_ * .26, -1.7, 1.2)], [.05, .04, .012], TUSK, parent=headp)
    sphere(f'brow{s_}', (s_ * .22, -1.2, 1.16), (.15, .08, .05), FURD, sub=2, parent=headp, rot=(0, 0, s_ * .3))
# rabo fino que enrosca para cima
tube('tailc', [(0, 1.3, 1.1), (0, 1.55, 1.2), (.04, 1.62, 1.42), (-.02, 1.52, 1.5)], [.07, .05, .04, .03], FURD, parent=tailp)
sphere('tailtuft', (-.02, 1.5, 1.55), (.06, .06, .1), FURD, sub=2, parent=tailp)

build(R)


def pose(ph, wind=0.0):
    s, c = trot_pose(SH, HP, KN, ph, amp=.5, knee=.8)
    body.location.z = .95 - abs(s) * .05
    body.rotation_euler.x = s * .03
    headp.rotation_euler.x = -s * .03
    headp.rotation_euler.z = s * .04
    tailp.rotation_euler.z = c * .2
    if wind > 0:                                            # investida: corpo recua e baixa, cabeça baixa com as presas à frente, uma pata raspa o chão
        for kind, E in (('f', SH), ('b', HP)):
            for s_ in (-1, 1):
                E[s_].rotation_euler.x = wind * (.3 if kind == 'f' else .5) * (1 if kind == 'f' else -1)
                KN[(kind, s_)].rotation_euler.x = wind * (.5 if kind == 'f' else -.5)
        SH[1].rotation_euler.x = -wind * .7
        KN[('f', 1)].rotation_euler.x = wind * .9
        body.location.z = .95 - wind * .22
        body.rotation_euler.x = wind * .18
        headp.rotation_euler.x = wind * .45
        tailp.rotation_euler.x = -wind * .3


run(a, root, pose)
