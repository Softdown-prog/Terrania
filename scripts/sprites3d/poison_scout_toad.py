"""Sapo Batedor Venenoso em 3D (ADR 0253, pântano do Sul). Números (escala, materiais, registro) em recipes/poison-scout-toad.recipe.json.

    python scripts/sprites3d/poison_scout_toad.py -- /tmp/toad 384 48 all
    python scripts/sprites3d/build_atlas.py /tmp/toad public/creatures/poison-scout-toad.png 128 palette
Teste de um quadro: ... -- /tmp/toad 288 32 test <yaw> <preparo 0..1> <fase em graus>
Sapo gordo de pele verde-oliva úmida com verrugas laranja de veneno, papo claro, olhos dourados saltados, boca larga, pernas de trás dobradas e pés espalmados.
Anda aos pulos (estica no ar, achata ao pousar); preparo: agacha, abre a boca e dispara a língua comprida.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('poison-scout-toad')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
SKIN, SKINL, BELLY, WART, EYE, PUPIL, MOUTH, TONGUE, GLINT, TOE = (M[k] for k in ('skin', 'skinl', 'belly', 'wart', 'eye', 'pupil', 'mouth', 'tongue', 'glint', 'toe'))

def O(b, p):
    return (b[0] + p[0], b[1] + p[1], b[2] + p[2])


root = empty('root', (0, 0, 0))
body = empty('body', (0, 0, 0), root)
jaw = empty('jaw', (0, -1.25, .98), body)
tong = empty('tong', (0, -1.3, .93), body)
HIPS = {s_: empty(f'hip{s_}', (s_ * .95, .55, .82), body) for s_ in (-1, 1)}
bpy.context.view_layer.update()

# corpo e cabeça: massa gorda, cabeça larga e achatada na frente, papo claro
merge('torso', [sphere('b1', (0, .1, .95), (1.05, 1.2, .82), SKIN, sub=4), sphere('b2', (0, -.75, 1.05), (.9, .62, .6), SKIN, sub=4),
                sphere('b3', (0, .55, .85), (1.0, .8, .72), SKIN, sub=4)], SKIN, parent=body, voxel=.03, disp=(.04, .5))
sphere('belly', (0, -.1, .55), (.8, 1.0, .42), BELLY, sub=4, parent=body)
sphere('throat', (0, -1.0, .8), (.6, .4, .3), BELLY, sub=3, parent=body)
for k, (x, y, z, r, w) in enumerate(((-.5, .2, 1.65, .2, 1), (.4, .5, 1.62, .18, 1), (0, .0, 1.75, .17, 0), (-.8, .5, 1.3, .16, 1), (.78, .1, 1.35, .17, 1), (.1, .95, 1.4, .16, 0),
                                      (-.3, -.45, 1.62, .13, 0), (.35, -.4, 1.6, .12, 1), (-.62, -.1, 1.5, .12, 0), (.55, .85, 1.2, .13, 1), (0, .45, 1.72, .12, 1), (-.4, .85, 1.35, .13, 0))):
    sphere(f'wt{k}', (x, y, z), (r * 1.25, r * 1.25, r * .8), WART if w else SKINL, sub=2, parent=body)
for s_ in (-1, 1):                                                   # glândulas atrás dos olhos
    sphere(f'par{s_}', (s_ * .62, -.2, 1.5), (.3, .5, .2), WART, sub=3, parent=body, rot=(0, 0, s_ * .3), disp=(.02, .3))
for k in range(16):                                                  # manchas escuras no dorso
    ang = k * 2.399; rr = .25 + .6 * ((k * .618) % 1)
    sphere(f'mt{k}', (math.cos(ang) * rr * .95, .1 + math.sin(ang) * rr * 1.05, 1.5 + (.2 if rr < .5 else 0) - rr * .3), (.24, .2, .07), SKINL if k % 2 else SKIN, sub=2, parent=body)
# olhos saltados
for s_ in (-1, 1):
    ex, ey, ez = s_ * .5, -.78, 1.58
    sphere(f'ball{s_}', (ex, ey, ez), (.3, .28, .3), SKINL, sub=3, parent=body)
    sphere(f'eye{s_}', (ex, ey - .13, ez + .02), (.22, .15, .22), EYE, sub=3, parent=body)
    sphere(f'pup{s_}', (ex, ey - .25, ez + .02), (.16, .035, .045), PUPIL, sub=2, parent=body)
    sphere(f'gl{s_}', (ex - s_ * .07, ey - .26, ez + .1), (.03, .02, .03), GLINT, sub=2, parent=body)
    sphere(f'lid{s_}', (ex, ey - .02, ez + .17), (.31, .27, .13), SKIN, sub=3, parent=body)
# boca larga: linha escura e a mandíbula que abre
sphere('mouth', (0, -1.2, .98), (.78, .12, .09), MOUTH, sub=3, parent=jaw)
sphere('chin', (0, -1.1, .83), (.66, .3, .13), BELLY, sub=3, parent=jaw)
sphere('tong0', (0, -1.22, .92), (.22, .11, .05), TONGUE, sub=2, parent=jaw)
# língua: cilindro que cresce para a frente (escala em Y do `tong`, cuja origem é a boca; as peças usam coordenadas do mundo)
cyl('tongue', (0, -1.8, .93), .1, 1.0, TONGUE, rot=(math.pi / 2, 0, 0), parent=tong, verts=10)
sphere('ttip', (0, -2.3, .93), (.16, .18, .1), TONGUE, sub=2, parent=tong)
# patas da frente: curtas, dedos espalmados
for s_ in (-1, 1):
    tube(f'fl{s_}', [(s_ * .7, -.7, .75), (s_ * .84, -1.0, .38), (s_ * .86, -1.18, .1)], [.23, .17, .13], SKIN, parent=body, res=8)
    for j in range(3):
        sphere(f'ft{s_}{j}', (s_ * (.86 + (j - 1) * .12), -1.34, .07), (.09, .17, .06), TOE, sub=2, parent=body)
# patas de trás: coxa, perna dobrada e pé comprido espalmado, no quadril (gira para esticar no pulo)
for s_ in (-1, 1):
    h = HIPS[s_]; B = (s_ * .95, .55, .82)
    sphere(f'th{s_}', B, (.5, .85, .6), SKIN, sub=3, parent=h)
    tube(f'sh{s_}', [O(B, p) for p in ((s_ * .1, -.55, -.1), (s_ * .35, -.95, -.35), (s_ * .3, -.35, -.62))], [.32, .22, .18], SKIN, parent=h, res=8)
    tube(f'fo{s_}', [O(B, p) for p in ((s_ * .3, -.35, -.66), (s_ * .38, -.9, -.7), (s_ * .4, -1.45, -.74))], [.18, .13, .09], SKIN, parent=h, res=8)
    for j in range(4):
        sphere(f'toe{s_}{j}', O(B, (s_ * (.4 + (j - 1.5) * .12), -1.62, -.74)), (.08, .21, .05), TOE, sub=2, parent=h)
bpy.context.view_layer.update()
build(R)


def pose(ph, wind=0.0):
    hop = (math.sin(ph) + .25 * math.sin(2 * ph)) / 1.08            # +1 no ar (esticado), -1 pousando (achatado); 2º harmônico: os 6 quadros saem todos diferentes
    body.location.z = max(0.0, hop) * .5
    body.rotation_euler.x = -hop * .18 + wind * .12
    body.scale = (1 - hop * .04, 1 + hop * .05, 1 + hop * .06 - wind * .14)
    for s_ in (-1, 1):
        HIPS[s_].rotation_euler.x = hop * .55 - wind * .15           # pernas de trás esticam para trás no ar
    jaw.rotation_euler.x = wind * .5
    jaw.scale = (1, 1 + wind * .4, 1 + wind * 2.6)
    tong.scale = (1, .01 + wind * 1.0, 1)
    tong.location.z = .93 - wind * .05


run(a, root, pose)
