"""Rato das Dunas: adaptação candidata da armação do Rato Gigante à referência procedural Sul."""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kit import *

R = recipe('dune-rat')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
FUR, FURL, FURD, SKIN, TOOTH, EYE, DARK, GLINT = (M[k] for k in ('fur', 'furl', 'furd', 'skin', 'tooth', 'eye', 'dark', 'glint'))

root = empty('root', (0, 0, 0))
body = empty('body', (0, 0.1, .52), root)
headp = empty('head', (0, -.8, .55), body)
jaw = empty('jaw', (0, -1.1, .48), headp)
tailp = empty('tail', (0, 1.0, .5), body)
FRONT = dict(top_y=-.42, top_z=.5, knee_y=-.48, knee_z=.28, paw_y=-.55)
BACK = dict(top_y=.62, top_z=.55, knee_y=.7, knee_z=.3, paw_y=.62)
SH, HP, KN = quad_legs(root, .256, FRONT, BACK, FUR, claw=DARK, up=(.14, .1, .08), lo=(.07, .055, .05), paw=(.09, .13, .06))
bpy.context.view_layer.update()

# tronco arqueado: ombros baixos, lombo alto, ancas redondas
merge('torso', [sphere('core', (0, .15, .6), (.47, .8, .34), FUR, sub=4),
                sphere('chest', (0, -.4, .52), (.445, .4, .3), FUR, sub=4),
                sphere('haunch', (0, .62, .6), (.398, .4, .36), FUR, sub=4)], FUR, parent=body, voxel=.03, disp=(.05, .4))
sphere('belly', (0, .15, .38), (.32, .6, .16), FURL, sub=3, parent=body)
locks(body, [(math.cos(t) * .174, -.3 + k * .24, .88 - abs(k - 2.5) * .02) for k in range(6) for t in (0, math.pi)], FURD, L=.2, r=.06, seed=3, down=False)   # pelos eriçados no lombo
# cabeça: crânio, focinho pontudo, nariz rosado, olhos vermelhos, orelhas redondas e rosadas, bigodes, dentes
sphere('skull', (0, -.82, .6), (.363, .3, .24), FUR, sub=4, parent=headp)
sphere('muzzle', (0, -1.12, .52), (.185, .3, .13), FURL, sub=3, parent=headp)
sphere('nose', (0, -1.42, .52), (.06, .05, .055), SKIN, sub=2, parent=headp)
sphere('chin', (0, -1.1, .42), (.08, .22, .05), FURL, sub=3, parent=jaw)
for s_ in (-1, 1):
    sphere(f'ear{s_}', (s_ * .278, -.74, .835), (.165, .065, .203), FURD, sub=3, parent=headp, rot=(0, s_ * .25, 0))
    sphere(f'earin{s_}', (s_ * .278, -.790, .835), (.112, .042, .149), SKIN, sub=3, parent=headp, rot=(0, s_ * .25, 0))
    sphere(f'eye{s_}', (s_ * .230, -.982, .675), (.045, .04, .045), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .242, -1.016, .693), (.012, .01, .012), GLINT, sub=2, parent=headp)
    cone(f'tooth{s_}', (s_ * .03, -1.38, .4), .02, .0, .1, TOOTH, rot=(math.pi, 0, 0), parent=headp, verts=5, flat=False)
    for k, ang in enumerate((-.35, 0, .35)):                      # bigodes
        cone(f'wh{s_}{k}', (s_ * .243, -1.34, .5 + (k - 1) * .04), .005, .0, .36, DARK, rot=(0, math.pi / 2 * s_ + ang * .4, ang), parent=headp, verts=4, flat=False)
# cauda longa e pelada
tube('tailc', [(0, 1.0, .55), (0, 1.3, .48), (.12, 1.61, .63), (.19, 1.71, .84)], [.07, .06, .045, .02], SKIN, parent=tailp, res=12)

build(R)


def pose(ph, wind=0.0):
    s, c = trot_pose(SH, HP, KN, ph, amp=.61, knee=.86)
    body.location.z = .52 - abs(s) * .035
    body.rotation_euler.x = s * .05
    headp.rotation_euler.x = -s * .05
    headp.rotation_euler.z = s * .1
    tailp.rotation_euler.z = c * .35
    tailp.rotation_euler.x = -.05
    jaw.rotation_euler.x = 0.0
    if wind > 0:                                            # bote: se encolhe, cabeça baixa e boca aberta
        for kind, E in (('f', SH), ('b', HP)):
            for s_ in (-1, 1):
                E[s_].rotation_euler.x = -wind * .22 if kind == 'f' else wind * .4
                KN[(kind, s_)].rotation_euler.x = wind * .6 if kind == 'f' else -wind * .55
        body.location.z = .52 - wind * .08
        body.rotation_euler.x = wind * .03
        headp.rotation_euler.x = wind * .05
        jaw.rotation_euler.x = wind * .38
        tailp.rotation_euler.x = -.05 - wind * .35


run(a, root, pose)
