"""Urso Polar Rúnico em 3D (ADR 0227, lote 2 do Norte). Números (escala, materiais, registro) em recipes/runic-polar-bear.recipe.json.

    python scripts/sprites3d/runic_polar_bear.py -- /tmp/urso 480 64 all
    python scripts/sprites3d/build_atlas.py /tmp/urso public/creatures/runic-polar-bear.png 160
Teste de um quadro: ... -- /tmp/urso 288 32 test <yaw> <preparo 0..1> <fase em graus>
Runas azuis brilhantes no ombro, flanco, anca e testa; no preparo da mordida elas acendem (a emissão do material sobe com o preparo).
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('runic-polar-bear')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
FUR, FURD, RUNE, CRYS, DARK, TOOTH, EYE, GLINT = (M[k] for k in ('fur', 'furd', 'rune', 'crystal', 'dark', 'tooth', 'eye', 'glint'))
RUNE_STRENGTH = R['materials']['rune']['strength']

root = empty('root', (0, 0, 0))
body = empty('body', (0, 0.1, 1.3), root)
headp = empty('head', (0, -1.15, 1.5), body)
jaw = empty('jaw', (0, -1.55, 1.35), headp)
FRONT = dict(top_y=-.7, top_z=1.4, knee_y=-.78, knee_z=.72, paw_y=-.9)
BACK = dict(top_y=.95, top_z=1.3, knee_y=1.12, knee_z=.68, paw_y=1.0)
SH, HP, KN = quad_legs(root, .36, FRONT, BACK, FUR, claw=CRYS, up=(.4, .32, .26), lo=(.25, .21, .19), paw=(.27, .35, .15))
bpy.context.view_layer.update()

# tronco: corcunda de ombros altos, peito fundo e ancas pesadas num só volume; barriga mais escura
merge('torso', [sphere('core', (0, .2, 1.32), (.62, 1.15, .62), FUR, sub=4),
                sphere('hump', (0, -.55, 1.62), (.6, .55, .55), FUR, sub=4),
                sphere('chest', (0, -.78, 1.25), (.6, .5, .6), FUR, sub=4),
                sphere('haunch', (0, .95, 1.28), (.58, .5, .55), FUR, sub=4),
                sphere('neck', (0, -1.15, 1.5), (.42, .45, .42), FUR, sub=4)], FUR, parent=body, voxel=.045, disp=(.07, .4))
sphere('belly', (0, .2, .92), (.42, .9, .3), FURD, sub=3, parent=body)
locks(body, [(math.sin(t) * .5, -1.0 + math.cos(t) * .1, 1.35 - abs(math.sin(t)) * .25) for t in [i * math.pi / 5 for i in range(-4, 5)]], FUR, L=.3, r=.12, seed=2)   # juba do pescoço
locks(body, [(x, y, 1.82 - abs(x) * .3) for x in (-.3, 0, .3) for y in (-.7, -.3, .2)], FUR, L=.2, r=.1, seed=4, down=False)   # dorso
# cabeça: crânio, focinho comprido de nariz preto, orelhas pequenas e redondas, olhos pequenos
sphere('skull', (0, -1.38, 1.52), (.34, .38, .32), FUR, sub=4, disp=(.02, .5), parent=headp)
sphere('snout', (0, -1.82, 1.4), (.19, .4, .16), FUR, sub=3, parent=headp)
sphere('nose', (0, -2.2, 1.45), (.09, .07, .07), DARK, sub=2, parent=headp)
for s_ in (-1, 1):
    sphere(f'ear{s_}', (s_ * .26, -1.28, 1.8), (.11, .08, .11), FUR, sub=3, parent=headp)
    sphere(f'earin{s_}', (s_ * .26, -1.34, 1.79), (.06, .04, .06), FURD, sub=2, parent=headp)
    sphere(f'cheek{s_}', (s_ * .27, -1.6, 1.4), (.13, .22, .13), FUR, sub=3, parent=headp)
    sphere(f'eye{s_}', (s_ * .22, -1.64, 1.64), (.05, .045, .05), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .24, -1.68, 1.67), (.014, .01, .014), GLINT, sub=2, parent=headp)
    for k, yy in enumerate((-2.0, -1.9)):                           # presas de cima
        cone(f'fang{s_}{k}', (s_ * .12, yy, 1.28), .022, .0, .11, TOOTH, rot=(math.pi, 0, 0), parent=headp, verts=5, flat=False)
sphere('jaw', (0, -1.85, 1.24), (.13, .36, .07), FURD, sub=3, parent=jaw)
for s_ in (-1, 1):
    cone(f'fangl{s_}', (s_ * .1, -2.05, 1.3), .02, .0, .09, TOOTH, parent=jaw, verts=5, flat=False)
sphere('tail', (0, 1.52, 1.32), (.15, .15, .15), FUR, sub=3, parent=body)


def rune(name, side, y, z, size=.34, glyph=0, parent=None, x=.6):
    """Uma runa brilhante gravada no flanco (lado `side`): haste e duas diagonais, achatadas contra o pelo. Ângulos em graus a partir da vertical."""
    L = size
    segs = {0: [((0, 0), 0, L), ((-.06, L * .22), 55, L * .5), ((-.06, -.02), 55, L * .5)],            # ᚱ
            1: [((0, 0), 0, L), ((-.08, L * .3), 50, L * .55), ((.08, L * .3), -50, L * .55)],          # ᛉ
            2: [((0, 0), 0, L), ((0, 0), 35, L * .62), ((0, 0), -35, L * .62)]}[glyph]                   # ᛇ
    for i, ((dy, dz), ang, ln) in enumerate(segs):
        cyl(f'{name}{i}', (side * x, y + dy, z + dz), .05, ln, RUNE, rot=(math.radians(ang), 0, 0), parent=parent, verts=6)


# runas: ombro, flanco e anca de cada lado, e uma na testa
for s_ in (-1, 1):
    rune(f'rs{s_}', s_, -.55, 1.55, .5, 0, body, x=.72)
    rune(f'rf{s_}', s_, .2, 1.4, .55, 1, body, x=.74)
    rune(f'rh{s_}', s_, .95, 1.4, .48, 2, body, x=.68)
cyl('rfh0', (0, -1.7, 1.78), .028, .26, RUNE, rot=(math.radians(-35), 0, 0), parent=headp, verts=6)
cyl('rfh1', (0, -1.62, 1.78), .028, .2, RUNE, rot=(math.radians(25), 0, 0), parent=headp, verts=6)

build(R)


def pose(ph, wind=0.0):
    s, c = trot_pose(SH, HP, KN, ph, amp=.5, knee=.85)
    body.location.z = 1.3 - abs(s) * .05
    body.rotation_euler.x = s * .03
    headp.rotation_euler.x = -s * .04
    headp.rotation_euler.z = s * .06
    jaw.rotation_euler.x = 0.0
    glow = RUNE_STRENGTH * (1 + 1.6 * wind)
    RUNE.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = glow
    if wind > 0:                                            # mordida rúnica: ergue o peito e lança a cabeça, mandíbula aberta
        for kind, E in (('f', SH), ('b', HP)):
            for s_ in (-1, 1):
                E[s_].rotation_euler.x = -wind * .45 if kind == 'f' else wind * .3
                KN[(kind, s_)].rotation_euler.x = wind * .6 if kind == 'f' else -wind * .5
        body.location.z = 1.3 - wind * .22
        body.rotation_euler.x = wind * .12
        headp.rotation_euler.x = wind * .2
        jaw.rotation_euler.x = wind * .65


run(a, root, pose)
