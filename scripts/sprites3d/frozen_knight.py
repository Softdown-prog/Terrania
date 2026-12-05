"""Cavaleiro Congelado em 3D (ADR 0233, lote 6 do Norte). Números em recipes/frozen-knight.recipe.json.

    python scripts/sprites3d/frozen_knight.py -- /tmp/knight/f 432 64 all
    python scripts/sprites3d/build_atlas.py /tmp/knight/f public/creatures/frozen-knight.png 144 palette
Teste de um quadro: ... -- /tmp/knight 288 32 test <yaw> <preparo 0..1> <fase em graus>
Armadura de placas azul-acinzentada coberta de geada: elmo fechado com fenda azul brilhante e penacho de cristais, ombreiras enormes, peitoral rachado, capa rasgada,
espada longa de gelo na mão +X e escudo redondo com brasão rachado na mão -X; no preparo a espada sobe acima da cabeça e a fenda do elmo brilha mais.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from biped import biped

R = recipe('frozen-knight')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
B = biped(M, skin='plate', cloth='plate', sleeve='plate', legs='plate', trim='frost', boot='plate', w=1.15, skirt=True, face=False)
PLATE, FROST, GLOW, CRYS, CAPE, DARK = (M[k] for k in ('plate', 'frost', 'glow', 'crystal', 'cape', 'dark'))
HP, TO = B.headp, B.torso

# elmo fechado: calota, queixo, fenda de viseira brilhante e penacho de cristais
sphere('helm', (0, 0, 2.2), (.46, .44, .5), PLATE, sub=4, parent=HP)
sphere('chin', (0, -.15, 1.9), (.34, .3, .17), PLATE, sub=3, parent=HP)
sphere('visor', (0, -.4, 2.22), (.31, .06, .06), GLOW, sub=2, parent=HP)
sphere('ridge', (0, -.05, 2.62), (.07, .45, .1), FROST, sub=2, parent=HP)
for i, (x, z, h, tl) in enumerate(((0, 2.78, .6, 0), (-.12, 2.74, .45, -.3), (.12, 2.74, .45, .3), (-.2, 2.7, .3, -.55), (.2, 2.7, .3, .55))):
    cone(f'crest{i}', (x, 0, z + h / 2), .07, .0, h, CRYS, rot=(0, tl, 0), parent=HP, verts=5, flat=True)
# ombreiras enormes com pontas de gelo, peitoral rachado, cinto
for s in (-1, 1):
    sphere(f'pauld{s}', (s * .65, 0, 1.9), (.32, .28, .15), PLATE, sub=3, parent=B.SHD[s])
    for k in range(3):
        cone(f'sp{s}{k}', (s * (.68 + k * .08), 0, 2.08 + k * .02), .06, .0, .2, CRYS, rot=(0, s * (.3 + k * .3), 0), parent=B.SHD[s], verts=5, flat=True)
    sphere(f'gaunt{s}', (s * .6, 0, .93), (.17, .17, .16), PLATE, sub=3, parent=B.ELB[s])
sphere('breast', (0, -.12, 1.55), (.52, .26, .42), PLATE, sub=3, parent=TO)
tube('crack', [(-.1, -.37, 1.8), (.0, -.38, 1.55), (-.05, -.38, 1.35), (.12, -.37, 1.12)], [.025, .03, .02, .02], GLOW, parent=TO)
for i in range(10):
    th = math.radians(-60 + i * 13)
    cone(f'frost{i}', (math.sin(th) * .5, -math.cos(th) * .4, 1.75), .05, .0, .18, FROST, rot=(-.3, 0, 0), parent=TO, verts=5, flat=True)
# capa rasgada atrás
sphere('cape', (0, .38, 1.35), (.5, .05, .75), CAPE, sub=3, parent=TO)
for i, x in enumerate((-.35, -.12, .12, .35)):
    cone(f'tat{i}', (x, .4, .62 - (i % 2) * .1), .12, .0, .3, CAPE, rot=(math.pi, 0, 0), parent=TO, verts=4, flat=True)
# espada de gelo (+X): lâmina comprida de cristal, guarda e punho
G = B.GRIP[1]
sphere('blade', (.6, -.05, 1.75), (.045, .1, .95), CRYS, sub=3, parent=G)
cone('bladetip', (.6, -.05, 2.8), .1, .0, .3, CRYS, parent=G, verts=4, flat=True)
sphere('guard', (.6, -.05, .98), (.28, .06, .05), PLATE, sub=2, parent=G)
cyl('hilt', (.6, -.05, .83), .035, .3, DARK, parent=G, verts=8)
# escudo redondo (-X): disco com aro de gelo e brasão rachado
S_ = B.ELB[-1]
cyl('shield', (-.78, -.2, 1.15), .5, .1, PLATE, rot=(math.pi / 2, 0, 0), parent=S_, verts=28)
cyl('shrim', (-.78, -.15, 1.15), .54, .05, FROST, rot=(math.pi / 2, 0, 0), parent=S_, verts=28)
cyl('boss', (-.78, -.3, 1.15), .13, .09, PLATE, rot=(math.pi / 2, 0, 0), parent=S_, verts=16)
tube('shcrack', [(-.78, -.34, 1.55), (-.7, -.34, 1.3), (-.82, -.34, 1.05), (-.72, -.34, .78)], [.025, .03, .025, .02], GLOW, parent=S_)

root = B.root
rs = R['model']['rootScale']; bx, by = R['model'].get('bulk', (1, 1))   # engorda o corpo de lado (x) e de frente (y), sem mudar a altura
root.scale = (rs * bx, rs * by, rs)
build(R)


def pose(ph, wind=0.0):
    s = B.walk(ph, arms=True, swing=.3, stride=.42, bob=.03)
    B.SHD[1].rotation_euler.x = -.3
    B.ELB[1].rotation_euler.x = -.9
    B.aim(1, .35)
    B.SHD[-1].rotation_euler.x = -.1
    B.ELB[-1].rotation_euler.x = -.4
    if wind > 0:                                    # preparo: espada sobe acima da cabeça
        B.SHD[1].rotation_euler.x = -1.5 * wind - .3 * (1 - wind)
        B.ELB[1].rotation_euler.x = -.3
        B.aim(1, -.1 * wind + .35 * (1 - wind))
        B.torso.rotation_euler.x = -.1 * wind


run(a, root, pose)
