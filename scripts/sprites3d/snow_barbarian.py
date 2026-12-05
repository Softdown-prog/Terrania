"""Bárbaro da Neve em 3D (ADR 0233, lote 6 do Norte). Números em recipes/snow-barbarian.recipe.json.

    python scripts/sprites3d/snow_barbarian.py -- /tmp/barb/f 432 64 all
    python scripts/sprites3d/build_atlas.py /tmp/barb/f public/creatures/snow-barbarian.png 144 palette
Teste de um quadro: ... -- /tmp/barb 288 32 test <yaw> <preparo 0..1> <fase em graus>
Largo e musculoso: peito e braços nus pintados de azul, colete e capa de pele de urso, calça de couro, botas de pele, capacete de couro com chifres e tranças, barba cheia
e um machado de gelo na mão do lado de +X; no preparo da machadada o machado sobe acima da cabeça.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from biped import biped

R = recipe('snow-barbarian')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
B = biped(M, cloth='skin', sleeve='skin', legs='pants', trim='fur', boot='boot', w=1.3, skirt=False)
FUR, PAINT, HELM, HORN, HAIR, WOOD, ICE, SKIN = (M[k] for k in ('fur', 'paint', 'helm', 'horn', 'hair', 'wood', 'ice', 'skin'))
HP, TO = B.headp, B.torso

# colete e capa de pele de urso: ombreiras, gola e capa atrás
for s in (-1, 1):
    sphere(f'pad{s}', (s * .62, 0, 1.92), (.3, .27, .17), FUR, sub=3, parent=B.SHD[s])
sphere('collar', (0, 0, 1.95), (.55, .4, .16), FUR, sub=3, parent=TO)
sphere('cape', (0, .34, 1.45), (.66, .14, .62), FUR, sub=3, parent=TO)
sphere('vest', (0, .06, 1.35), (.5, .36, .4), FUR, sub=3, parent=TO)
# tinta azul nos braços e no peito
for s in (-1, 1):
    for i, z in enumerate((1.7, 1.55, 1.3, 1.15)):
        sphere(f'war{s}{i}', (s * (.58 + i * .01) * 1.3, -.02, z), (.14, .17, .035), PAINT, sub=2, parent=B.SHD[s] if i < 2 else B.ELB[s])
for i, x in enumerate((-.15, 0, .15)):
    sphere(f'chestp{i}', (x, -.4, 1.75 - abs(x)), (.05, .03, .1), PAINT, sub=2, parent=TO)
# calça de couro com franja de pele nos joelhos e botas peludas
for s in (-1, 1):
    sphere(f'bootfur{s}', (s * .26, -.02, .3), (.25, .25, .1), FUR, sub=2, parent=B.KNE[s])
# cabeça: capacete de couro, chifres, tranças e barba cheia
sphere('helm', (0, 0, 2.3), (.45, .43, .27), HELM, sub=3, parent=HP)
cyl('helmband', (0, 0, 2.18), .43, .07, HELM, parent=HP, verts=20)
for s in (-1, 1):
    tube(f'horn{s}', [(s * .4, 0, 2.3), (s * .62, 0, 2.55), (s * .55, 0, 2.95)], [.075, .06, .02], HORN, parent=HP)
    tube(f'braid{s}', [(s * .42, .02, 2.05), (s * .45, .06, 1.75), (s * .42, .08, 1.45)], [.07, .06, .045], HAIR, parent=HP)
sphere('beard', (0, -.3, 1.88), (.34, .22, .3), HAIR, sub=3, parent=HP)
for s in (-1, 1):
    sphere(f'must{s}', (s * .13, -.4, 2.0), (.14, .07, .06), HAIR, sub=2, parent=HP, rot=(0, s * .3, 0))
# machado de gelo: cabo de madeira na mão +X, lâmina de cristal virada para a frente
G = B.GRIP[1]
cyl('haft', (.7, 0, 1.4), .045, 1.7, WOOD, parent=G, verts=10)
sphere('blade', (.7, -.22, 2.05), (.04, .34, .24), ICE, sub=3, parent=G)
cone('spike', (.7, .05, 2.28), .07, .0, .3, ICE, parent=G, verts=5, flat=True)

root = B.root
rs = R['model']['rootScale']; bx, by = R['model'].get('bulk', (1, 1))   # engorda o corpo de lado (x) e de frente (y), sem mudar a altura
root.scale = (rs * bx, rs * by, rs)
build(R)


def pose(ph, wind=0.0):
    s = B.walk(ph, arms=True, swing=.4, stride=.45)
    B.SHD[1].rotation_euler.x = -.35
    B.ELB[1].rotation_euler.x = -.7
    B.aim(1, .1)
    B.torso.rotation_euler.z = s * .07
    if wind > 0:                                    # preparo: o machado sobe acima da cabeça, o corpo se arqueia
        B.SHD[1].rotation_euler.x = -1.6 * wind - .35 * (1 - wind)
        B.ELB[1].rotation_euler.x = -.3
        B.aim(1, -.25 * wind)
        B.SHD[-1].rotation_euler.x = -.6 * wind
        B.torso.rotation_euler.x = -.15 * wind


run(a, root, pose)
