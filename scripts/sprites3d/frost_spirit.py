"""Espírito da Geada em 3D (ADR 0234, lote 7 do Norte). Números em recipes/frost-spirit.recipe.json.

    python scripts/sprites3d/frost_spirit.py -- /tmp/spirit 480 64 all
    python scripts/sprites3d/build_atlas.py /tmp/spirit public/creatures/frost-spirit.png 160 palette
Teste de um quadro: ... -- /tmp/spirit 288 32 test <yaw> <preparo 0..1> <fase em graus>
Espírito do vento: redemoinho de geada estreito embaixo e largo em cima, feito de seis anéis de neve que giram cada um no seu ritmo, com um coração de cristal que pulsa por
dentro, máscara pálida de olhos em fenda e dois chifres de gelo curvos; oito cacos de gelo giram em volta. Flutua. No preparo o coração acende e cresce, os cacos se
erguem e abrem e lanças de gelo irradiam do coração. A opacidade (se houver) é decidida pelo jogo, não por esta folha.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('frost-spirit')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
SNOW, SNOWD, MASK, HOLLOW, EYE, CRYS, HEART, GLINT = (M[k] for k in ('snow', 'snowd', 'mask', 'hollow', 'eye', 'crystal', 'heart', 'glint'))

HOVER = .35
root = empty('root', (0, 0, 0))
body = empty('body', (0, 0, HOVER), root)
headp = empty('head', (0, 0, 2.5), body)
heart = empty('heart', (0, -.3, 1.3), body)
ORB = empty('orb', (0, 0, 1.4), root)
RING_Z = (.55, .85, 1.15, 1.45, 1.75, 2.05)
RING_R = (.3, .4, .5, .62, .74, .86)
RG = [empty(f'rg{k}', (0, 0, z), body) for k, z in enumerate(RING_Z)]
SP = [empty(f'sp{k}', (0, 0, 0), heart) for k in range(8)]
bpy.context.view_layer.update()

# miolo escuro do redemoinho (cone invertido) e os anéis de neve, cada um um arco aberto que gira
cone('core', (0, 0, HOVER + 1.3), .16, .62, 1.7, SNOWD, parent=body, verts=20, flat=False)
for k, (z, r) in enumerate(zip(RING_Z, RING_R)):
    n = 14; arc = math.radians(300); off = k * 1.1
    pts = [(math.cos(off + arc * i / (n - 1)) * r, math.sin(off + arc * i / (n - 1)) * r, HOVER + z) for i in range(n)]
    rad = [.05 + .075 * math.sin(math.pi * i / (n - 1)) + .02 * (k % 2) for i in range(n)]
    tube(f'ring{k}', pts, rad, SNOW if k % 2 else SNOWD, parent=RG[k])
    tube(f'ringb{k}', [(x * .8, y * .8, zz + .1) for x, y, zz in pts[::-1]], [rr * .7 for rr in rad], SNOW if k % 2 == 0 else SNOWD, parent=RG[k])
# coração de cristal (dois cones unidos) que sobressai à frente do miolo
cone('heart_up', (0, -.3, HOVER + 1.3 + .2), .25, .0, .4, HEART, parent=heart, verts=6, flat=True)
cone('heart_dn', (0, -.3, HOVER + 1.3 - .2), .25, .0, .4, HEART, rot=(math.pi, 0, 0), parent=heart, verts=6, flat=True)
# lanças que irradiam do coração no ataque (escondidas fora do preparo)
for k in range(8):
    ang = k * math.tau / 8
    cone(f'spear{k}', (math.sin(ang) * .6, -.3, HOVER + 1.3 + math.cos(ang) * .6), .06, .0, .8, CRYS, rot=(0, ang, 0), parent=SP[k], verts=5, flat=True)
# máscara pálida, olhos em fenda e dois chifres de gelo curvos
HZ = HOVER + 2.5
sphere('mask', (0, 0, HZ), (.36, .3, .44), MASK, sub=4, parent=headp)
for s_ in (-1, 1):
    sphere(f'slit{s_}', (s_ * .14, -.26, HZ + .05), (.12, .05, .06), HOLLOW, sub=3, parent=headp, rot=(0, s_ * .4, 0))
    sphere(f'eye{s_}', (s_ * .14, -.29, HZ + .05), (.075, .03, .026), EYE, sub=3, parent=headp, rot=(0, s_ * .4, 0))
    tube(f'horn{s_}', [(s_ * .22, .0, HZ + .22), (s_ * .46, .0, HZ + .38), (s_ * .56, .0, HZ + .66)], [.1, .07, .015], CRYS, parent=headp)
sphere('nose', (0, -.3, HZ - .1), (.04, .05, .07), MASK, sub=2, parent=headp)
# cacos de gelo que giram em volta (os de trás passam atrás do corpo)
for i in range(8):
    ang = i * math.tau / 8
    cone(f'ice{i}', (math.cos(ang) * 1.15, math.sin(ang) * 1.15, 1.4 + (i % 4 - 1.5) * .4), .07, .0, .34, CRYS,
         rot=(math.radians(10), math.radians(15 * (i % 3 - 1)), 0), parent=ORB, verts=5, flat=True)

root.scale = (R['model']['rootScale'],) * 3
build(R)


def pose(ph, wind=0.0):
    s = math.sin(ph); c = math.cos(ph)
    body.location.z = HOVER + math.sin(ph * 2) * .06
    body.rotation_euler.y = c * .035
    headp.rotation_euler.z = s * .08
    for k, rg in enumerate(RG):
        rg.rotation_euler.z = ph * (1 if k % 2 == 0 else -1) * (1 + (k % 3)) + k
        rg.rotation_euler.x = math.sin(ph + k) * .06
    p = 1 + .12 * s + wind * .6
    heart.scale = (p,) * 3
    ORB.rotation_euler.z = ph
    ORB.scale = (1 + wind * .25,) * 3
    ORB.location.z = 1.4 + wind * .15
    for k, sp in enumerate(SP):
        sp.scale = (max(.001, wind),) * 3
    heart.rotation_euler.y = ph


run(a, root, pose)
