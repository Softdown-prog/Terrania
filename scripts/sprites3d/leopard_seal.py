"""Foca-Leopardo em 3D (ADR 0229, lote 3 do Norte). Números (escala, materiais, registro) em recipes/leopard-seal.recipe.json.

    python scripts/sprites3d/leopard_seal.py -- /tmp/foca 576 64 all
    python scripts/sprites3d/build_atlas.py /tmp/foca public/creatures/leopard-seal.png 192
Teste de um quadro: ... -- /tmp/foca 288 32 test <yaw> <preparo 0..1> <fase em graus>
Corpo comprido de fuso, cinza-azulado com manchas escuras e barriga clara; ao andar o corpo ondula (gomos em onda da cabeça à cauda); no preparo a boca abre e a cabeça avança.
"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('leopard-seal')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
FUR, FURL, SPOT, TOOTH, EYE, GLINT, DARK = (M[k] for k in ('fur', 'furl', 'spot', 'tooth', 'eye', 'glint', 'dark'))

root = empty('root', (0, 0, 0))
B0 = empty('b0', (0, -.7, .45), root)           # peito
B1 = empty('b1', (0, .2, .42), B0)              # meio
B2 = empty('b2', (0, 1.1, .36), B1)             # traseiro
B3 = empty('b3', (0, 1.8, .32), B2)             # cauda
headp = empty('head', (0, -1.3, .52), B0)
jaw = empty('jaw', (0, -1.7, .43), headp)
FL = {s_: empty(f'fl{s_}', (s_ * .5, -.55, .3), B0) for s_ in (-1, 1)}
bpy.context.view_layer.update()

# gomos do corpo: sobrepostos para a onda dobrar sem emenda visível; manchas escuras espalhadas no dorso
sphere('s0', (0, -.7, .46), (.52, .75, .44), FUR, sub=4, disp=(.03, .4), parent=B0)
sphere('s1', (0, .2, .43), (.47, .85, .4), FUR, sub=4, disp=(.03, .4), parent=B1)
sphere('s2', (0, 1.1, .37), (.36, .8, .31), FUR, sub=4, disp=(.03, .4), parent=B2)
sphere('s3', (0, 1.8, .33), (.2, .5, .2), FUR, sub=3, parent=B3)
sphere('bel0', (0, -.7, .26), (.4, .65, .22), FURL, sub=3, parent=B0)
sphere('bel1', (0, .2, .24), (.36, .75, .2), FURL, sub=3, parent=B1)
rnd = random.Random(7)
for par, y0, zc, rx in ((B0, -.7, .46, .5), (B1, .2, .43, .46), (B2, 1.1, .37, .35)):
    for i in range(9):
        ang = rnd.uniform(-1.15, 1.15); yy = y0 + rnd.uniform(-.55, .55); rr = rnd.uniform(.05, .1)
        sphere(f'sp{y0}{i}', (math.sin(ang) * rx * .97, yy, zc + math.cos(ang) * rx * .85), (rr, rr * 1.3, rr * .45), SPOT, sub=2, parent=par, rot=(0, ang, 0))
# cabeça chata de réptil: crânio largo, focinho achatado, boca larga com dentes, olhos de lado
sphere('neck', (0, -1.15, .5), (.4, .38, .34), FUR, sub=3, parent=headp)
sphere('skull', (0, -1.5, .54), (.34, .46, .24), FUR, sub=4, parent=headp)
sphere('snout', (0, -1.88, .5), (.26, .3, .16), FUR, sub=3, parent=headp)
sphere('nose', (0, -2.15, .54), (.07, .06, .045), DARK, sub=2, parent=headp)
sphere('jawm', (0, -1.82, .42), (.22, .38, .08), FURL, sub=3, parent=jaw)
for s_ in (-1, 1):
    sphere(f'eye{s_}', (s_ * .27, -1.62, .62), (.05, .05, .05), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .295, -1.64, .645), (.014, .01, .014), GLINT, sub=2, parent=headp)
    for k in range(4):
        cone(f'tu{s_}{k}', (s_ * (.1 + k * .03), -1.78 - k * .1, .4), .018, .0, .1, TOOTH, rot=(math.pi, 0, 0), parent=headp, verts=5, flat=False)
        cone(f'tl{s_}{k}', (s_ * (.09 + k * .03), -1.78 - k * .1, .4), .016, .0, .08, TOOTH, parent=jaw, verts=5, flat=False)
    # nadadeiras: da frente pequenas, a traseira em leque na ponta
    sphere(f'fin{s_}', (s_ * .62, -.7, .22), (.24, .12, .05), FUR, sub=3, parent=FL[s_], rot=(0, 0, s_ * .5))
    sphere(f'tail{s_}', (s_ * .22, 2.2, .26), (.26, .42, .05), FURL, sub=3, parent=B3, rot=(0, 0, s_ * .5))

root.scale = (R['model']['rootScale'],) * 3
build(R)


def pose(ph, wind=0.0):
    A = .1
    B0.rotation_euler.x = A * math.sin(ph)
    B1.rotation_euler.x = A * math.sin(ph - 1.3)
    B2.rotation_euler.x = A * math.sin(ph - 2.6)
    B3.rotation_euler.x = A * 1.4 * math.sin(ph - 3.9)
    B0.rotation_euler.z = .05 * math.sin(ph + .6)
    B2.rotation_euler.z = -.09 * math.sin(ph + .6)
    for s_ in (-1, 1):
        FL[s_].rotation_euler.x = s_ * .5 * math.sin(ph)
    headp.rotation_euler.x = -.05 * math.sin(ph - .6)
    jaw.rotation_euler.x = 0.0
    if wind > 0:                                            # bote: peito sobe, cabeça avança e a boca abre
        B0.rotation_euler.x = -.2 * wind
        headp.rotation_euler.x = .25 * wind
        headp.location.y = -1.3 - .3 * wind
        jaw.rotation_euler.x = .75 * wind
        for s_ in (-1, 1):
            FL[s_].rotation_euler.x = -.7 * wind


run(a, root, pose)
