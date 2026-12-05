"""Bárbaro Berserker em 3D (ADR 0233, lote 6 do Norte). Números em recipes/snow-berserker.recipe.json.

    python scripts/sprites3d/snow_berserker.py -- /tmp/bers/f 432 64 all
    python scripts/sprites3d/build_atlas.py /tmp/bers/f public/creatures/snow-berserker.png 144 palette
Teste de um quadro: ... -- /tmp/bers 288 32 test <yaw> <preparo 0..1> <fase em graus>
Magro e nervoso: peito nu riscado de tinta vermelha, colar de dentes, saiote de peles, pernas enfaixadas, cabelo e barba selvagens e dois machadinhos de osso;
no preparo o machadinho do lado de +X sobe e o corpo se joga para trás.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from biped import biped

R = recipe('snow-berserker')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
B = biped(M, cloth='skin', sleeve='skin', legs='wrap', trim='fur', boot='boot', w=1.05, skirt=False)
FUR, PAINT, TOOTH, HAIR, BONE, WOOD, SKIN = (M[k] for k in ('fur', 'paint', 'tooth', 'hair', 'bone', 'wood', 'skin'))
HP, TO = B.headp, B.torso

# riscos de tinta vermelha no peito e nos braços
for i, (x, z, rz) in enumerate(((-.2, 1.75, .5), (.2, 1.75, -.5), (-.14, 1.5, .5), (.14, 1.5, -.5), (0, 1.3, 0))):
    sphere(f'war{i}', (x, -.36, z), (.05, .025, .17), PAINT, sub=2, parent=TO, rot=(0, rz, 0))
for s in (-1, 1):
    sphere(f'warm{s}', (s * .52 * 1.05, -.1, 1.62), (.03, .17, .17), PAINT, sub=2, parent=B.SHD[s])
# colar de dentes
for i in range(13):
    th = math.radians(-80 + i * 13)
    cone(f'tooth{i}', (math.sin(th) * .33, -math.cos(th) * .3, 1.86), .035, .0, .13, TOOTH, rot=(math.pi, 0, 0), parent=TO, verts=5, flat=False)
# saiote de peles com franja
cone('kilt', (0, 0, .85), .5, .4, .48, FUR, parent=TO, verts=18, flat=False)
for i in range(22):
    th = i * math.pi * 2 / 22
    cone(f'fr{i}', (math.sin(th) * .5, math.cos(th) * .5, .6), .05, .0, .2, FUR, rot=(math.pi, 0, 0), parent=TO, verts=5, flat=False)
for s in (-1, 1):
    sphere(f'bootfur{s}', (s * .21, -.02, .3), (.2, .2, .1), FUR, sub=2, parent=B.KNE[s])
# cabelo selvagem em pontas, barba espetada
sphere('hairmass', (0, .08, 2.3), (.46, .42, .3), HAIR, sub=3, parent=HP)
import random
rnd = random.Random(7)
for i in range(22):
    th = rnd.uniform(0, math.pi * 2); ph_ = rnd.uniform(.2, .95)
    x, y, z = math.sin(th) * math.cos(ph_) * .42, math.cos(th) * math.cos(ph_) * .4, 2.15 + math.sin(ph_) * .38
    cone(f'hair{i}', (x * 1.15, y * 1.15, z + .08), .075, .0, .36, HAIR, rot=(math.cos(th) * .9, math.sin(th) * .9, 0), parent=HP, verts=5, flat=False)
for i in range(7):
    x = (i - 3) * .09
    cone(f'bd{i}', (x, -.36, 1.88 - (3 - abs(i - 3)) * .02), .06, .0, .36 - abs(i - 3) * .03, HAIR, rot=(math.pi + .15, 0, 0), parent=HP, verts=5, flat=False)
# dois machadinhos de osso, um em cada mão
for s in (-1, 1):
    G = B.GRIP[s]
    cyl(f'haft{s}', (s * .6, 0, 1.12), .04, .8, WOOD, parent=G, verts=8)
    sphere(f'blade{s}', (s * .6, -.12, 1.5), (.04, .22, .18), BONE, sub=3, parent=G)
    cone(f'back{s}', (s * .6, .1, 1.52), .05, .0, .18, BONE, rot=(-math.pi / 2, 0, 0), parent=G, verts=5, flat=True)

root = B.root
rs = R['model']['rootScale']; bx, by = R['model'].get('bulk', (1, 1))   # engorda o corpo de lado (x) e de frente (y), sem mudar a altura
root.scale = (rs * bx, rs * by, rs)
build(R)


def pose(ph, wind=0.0):
    s = B.walk(ph, arms=True, swing=.5, stride=.55)
    for sd in (-1, 1):
        B.SHD[sd].rotation_euler.x = -.35 - sd * s * .35
        B.ELB[sd].rotation_euler.x = -.8
        B.aim(sd, .35)
    B.torso.rotation_euler.x = .12
    if wind > 0:                                    # preparo: o machadinho +X sobe por cima do ombro, o corpo se joga para trás
        B.SHD[1].rotation_euler.x = -1.6 * wind - .35 * (1 - wind)
        B.ELB[1].rotation_euler.x = -.4
        B.aim(1, -.3 * wind)
        B.torso.rotation_euler.x = .12 - .3 * wind
        B.headp.rotation_euler.x = -.2 * wind


run(a, root, pose)
