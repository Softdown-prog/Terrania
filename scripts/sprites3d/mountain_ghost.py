"""Fantasma da Montanha em 3D (ADR 0231, lote 4 do Norte). Números em recipes/mountain-ghost.recipe.json.

    python scripts/sprites3d/mountain_ghost.py -- /tmp/ghost 480 64 all
    python scripts/sprites3d/build_atlas.py /tmp/ghost public/creatures/mountain-ghost.png 160
Teste de um quadro: ... -- /tmp/ghost 288 32 test <yaw> <preparo 0..1> <fase em graus>
Espírito de manto pálido com capuz vazio e dois olhos azuis, franjas rasgadas na barra, braços longos e finos e lascas de gelo boiando em volta. Flutua um palmo acima do chão.
Ao andar desliza: o manto balança de lado e as franjas ondulam, os braços balançam; no preparo os braços se erguem e os olhos brilham mais.
A opacidade (esmaecer e sumir) é decidida pelo jogo, não por esta folha.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('mountain-ghost')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
CLOTH, CLOTHD, HOLLOW, EYE, CRYS, GLINT = (M[k] for k in ('cloth', 'clothd', 'hollow', 'eye', 'crystal', 'glint'))

HOVER = .45
root = empty('root', (0, 0, 0))
body = empty('body', (0, 0, HOVER), root)
hem = empty('hem', (0, 0, HOVER), body)                          # a barra balança mais do que o alto
headp = empty('head', (0, 0, 2.2), body)
SHD = {s_: empty(f'shd{s_}', (s_ * .5, -.05, 1.85), body) for s_ in (-1, 1)}
ELB = {s_: empty(f'elb{s_}', (s_ * .7, -.55, 1.7), SHD[s_]) for s_ in (-1, 1)}
FR = [empty(f'fr{k}', (math.cos(k * math.tau / 9) * .9, math.sin(k * math.tau / 9) * .9, HOVER), hem) for k in range(9)]
bpy.context.view_layer.update()

# manto: um cone liso do capuz à barra, com dobras escuras caindo em linhas
cone('robe', (0, 0, (HOVER + 2.0) / 2 + .05), .95, .4, 1.55 + .05, CLOTH, parent=body, verts=24, flat=False)
for k in range(8):
    ang = k * math.tau / 8 + .2
    x1, y1 = math.cos(ang) * .42, math.sin(ang) * .42
    x2, y2 = math.cos(ang) * .93, math.sin(ang) * .93
    tube(f'fold{k}', [(x1, y1, 1.95), ((x1 + x2) / 2 * 1.04, (y1 + y2) / 2 * 1.04, 1.25), (x2, y2, HOVER + .08)], [.03, .045, .04], CLOTHD, parent=body)
# franjas rasgadas da barra: cada uma presa ao seu pivô, que balança no seu tempo
for k in range(9):
    ang = k * math.tau / 9; L = .38 + (k % 3) * .14
    cone(f'fr_c{k}', (math.cos(ang) * .9, math.sin(ang) * .9, HOVER - L / 2 + .04), .17, .0, L, CLOTH, rot=(0, 0, 0), parent=FR[k], verts=6, flat=False)
# capuz: ombros redondos, capuz alto, rosto vazio escuro e dois olhos de gelo
sphere('shoulder', (0, 0, 1.95), (.62, .5, .3), CLOTH, sub=4, parent=body)
sphere('hood', (0, .02, 2.25), (.5, .5, .55), CLOTH, sub=4, disp=(.03, .5), parent=headp)
cone('hoodtip', (0, .22, 2.88), .28, .0, .42, CLOTH, rot=(math.radians(-25), 0, 0), parent=headp, verts=14, flat=False)
sphere('face', (0, -.3, 2.2), (.32, .24, .38), HOLLOW, sub=4, parent=headp)
for s_ in (-1, 1):
    sphere(f'eye{s_}', (s_ * .14, -.47, 2.27), (.075, .045, .085), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .15, -.5, 2.3), (.02, .012, .02), GLINT, sub=2, parent=headp)
# braços: fios longos e finos que se estendem para a frente, com três dedos de fiapo
for s_ in (-1, 1):
    tube(f'arm{s_}', [(s_ * .5, -.05, 1.85), (s_ * .62, -.35, 1.78), (s_ * .7, -.55, 1.7)], [.08, .055, .045], CLOTH, parent=SHD[s_])
    tube(f'farm{s_}', [(s_ * .7, -.55, 1.7), (s_ * .78, -.95, 1.55), (s_ * .85, -1.3, 1.4)], [.045, .035, .02], CLOTH, parent=ELB[s_])
    for f in (-1, 0, 1):
        cone(f'fng{s_}{f}', (s_ * .85 + f * .07, -1.38, 1.38 - abs(f) * .05), .025, .0, .2, CLOTH, rot=(math.radians(100), f * .3, 0), parent=ELB[s_], verts=5, flat=False)
# lascas de gelo boiando em volta
for i, (x, y, z, h, tl) in enumerate(((-1.15, .3, 1.5, .34, .4), (1.2, .1, 2.0, .3, -.3), (-.95, -.5, 2.4, .26, .2), (1.0, .5, .9, .28, -.5), (.0, .95, 2.3, .3, .1))):
    cone(f'ice{i}', (x, y, z), .07, .0, h, CRYS, rot=(math.radians(10 * i), math.radians(tl * 50), 0), parent=root, verts=5, flat=True)

root.scale = (R['model']['rootScale'],) * 3
build(R)


def pose(ph, wind=0.0):
    s = math.sin(ph); c = math.cos(ph)
    body.location.z = HOVER + math.sin(ph * 2) * .06
    body.rotation_euler.x = s * .04
    body.rotation_euler.y = c * .05
    hem.rotation_euler.y = -c * .12
    hem.rotation_euler.x = s * .06
    headp.rotation_euler.z = s * .1
    for k, fr in enumerate(FR):
        fr.rotation_euler.x = math.sin(ph + k * 1.1) * .22
        fr.rotation_euler.y = math.cos(ph * 1.3 + k * .9) * .18
    for s_ in (-1, 1):
        SHD[s_].rotation_euler.x = s_ * s * .18
        ELB[s_].rotation_euler.x = -.1 + s_ * c * .12
        if wind > 0:                                        # preparo: os braços se erguem para a frente e para cima
            SHD[s_].rotation_euler.x = -wind * .9
            ELB[s_].rotation_euler.x = -wind * .5


run(a, root, pose)
