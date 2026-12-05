"""Elemental de Gelo em 3D (ADR 0232, lote 5 do Norte). Números em recipes/ice-elemental.recipe.json.

    python scripts/sprites3d/ice_elemental.py -- /tmp/elemental 480 64 all
    python scripts/sprites3d/build_atlas.py /tmp/elemental public/creatures/ice-elemental.png 160 palette
Teste de um quadro: ... -- /tmp/elemental 288 32 test <yaw> <preparo 0..1> <fase em graus>
Espírito de cristal que flutua: tronco de cristal facetado com núcleo azul que pulsa, cabeça de losango com olhos de fenda e dois chifres, braços de lâmina de gelo,
cauda de cristais no lugar das pernas e estilhaços em órbita. Ao andar balança e os estilhaços giram; no preparo do disparo os braços se erguem e o núcleo cresce.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('ice-elemental')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
CRYS, STEEL, FROSTM, CORE, EYE, GLINT = (M[k] for k in ('crystal', 'steel', 'frost', 'core', 'eye', 'glint'))

HOVER = .55
root = empty('root', (0, 0, 0))
body = empty('body', (0, 0, HOVER), root)
corep = empty('corep', (0, -.5, 1.8), body)
headp = empty('head', (0, 0, 2.75), body)
SHD = {s_: empty(f'shd{s_}', (s_ * .85, 0, 2.2), body) for s_ in (-1, 1)}
ELB = {s_: empty(f'elb{s_}', (s_ * 1.0, -.1, 1.5), SHD[s_]) for s_ in (-1, 1)}
TL = [empty(f'tl{k}', (math.cos(k * 1.26) * .22, math.sin(k * 1.26) * .22, 1.0), body) for k in range(5)]
ORB = empty('orb', (0, 0, 1.9), body)
bpy.context.view_layer.update()

# tronco: cristal facetado, com uma moldura de gelo fosco em volta do núcleo
sphere('torso', (0, 0, 1.8), (.78, .6, .95), CRYS, sub=1, parent=body, flat=True)
sphere('torso2', (0, 0, 1.55), (.6, .5, .7), FROSTM, sub=1, parent=body, flat=True, rot=(0, 0, .6))
sphere('core', (0, -.5, 1.8), (.3, .12, .34), CORE, sub=3, parent=corep)
sphere('ring', (0, -.38, 1.8), (.4, .1, .42), STEEL, sub=1, parent=body, flat=True)
# cabeça de losango com olhos de fenda e dois chifres de cristal
sphere('skull', (0, 0, 2.75), (.34, .3, .46), CRYS, sub=1, parent=headp, flat=True)
for s_ in (-1, 1):
    sphere(f'eye{s_}', (s_ * .13, -.27, 2.78), (.1, .03, .028), EYE, sub=2, parent=headp, rot=(0, 0, -s_ * .5))
    cone(f'horn{s_}', (s_ * .22, 0, 3.15), .07, .0, .38, CRYS, rot=(0, s_ * .5, 0), parent=headp, verts=4, flat=True)
cone('crown', (0, 0, 3.25), .08, .0, .4, CRYS, parent=headp, verts=4, flat=True)
# braços: ombro de cristal, lâmina de gelo longa de cada lado
for s_ in (-1, 1):
    sphere(f'sh{s_}', (s_ * .85, 0, 2.2), (.26, .22, .3), CRYS, sub=1, parent=SHD[s_], flat=True)
    cone(f'ua{s_}', (s_ * .93, -.02, 1.88), .0, .17, .75, STEEL, rot=(0, 0, s_ * .15), parent=SHD[s_], verts=4, flat=True)
    cone(f'fa{s_}', (s_ * 1.0, -.1, 1.25), .0, .15, .95, CRYS, rot=(0, 0, s_ * .08), parent=ELB[s_], verts=4, flat=True)
# cauda de cristais no lugar das pernas
for k in range(5):
    L = 1.35 - (k % 3) * .22
    cone(f'tail{k}', (math.cos(k * 1.26) * .22, math.sin(k * 1.26) * .22, 1.0 - L / 2 - .02), .0, .24 - (k % 2) * .04, L, CRYS if k % 2 else FROSTM, parent=TL[k], verts=5, flat=True)
# estilhaços em órbita (giram uma volta inteira no ciclo de caminhada)
for i in range(6):
    th = i * math.tau / 6; r = 1.35 + (i % 2) * .15; z = 1.9 + math.sin(i * 2.1) * .6
    cone(f'sh_o{i}', (math.cos(th) * r, math.sin(th) * r, z), .0, .09, .36, CRYS, rot=(math.radians(20 * (i % 3 - 1)), math.radians(20), 0), parent=ORB, verts=4, flat=True)

root.scale = (R['model']['rootScale'],) * 3
build(R)


def pose(ph, wind=0.0):
    s = math.sin(ph); c = math.cos(ph)
    body.location.z = HOVER + math.sin(ph * 2) * .06
    body.rotation_euler.y = c * .05
    body.rotation_euler.x = s * .03
    headp.rotation_euler.z = s * .12
    ORB.rotation_euler.z = ph
    for k, tl in enumerate(TL):
        tl.rotation_euler.x = math.sin(ph + k * 1.3) * .12
        tl.rotation_euler.y = math.cos(ph + k * 1.7) * .12
    for s_ in (-1, 1):
        SHD[s_].rotation_euler.x = s_ * s * .12
        SHD[s_].rotation_euler.y = 0
        ELB[s_].rotation_euler.x = -.1
        if wind > 0:                                        # preparo do disparo: braços erguidos, núcleo cresce
            SHD[s_].rotation_euler.y = -s_ * wind * 1.0
            SHD[s_].rotation_euler.x = -wind * .4
    corep.scale = (1 + wind * .5,) * 3


run(a, root, pose)
