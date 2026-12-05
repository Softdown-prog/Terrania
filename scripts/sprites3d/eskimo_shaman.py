"""Xamã Esquimó em 3D (ADR 0233, lote 6 do Norte). Números em recipes/eskimo-shaman.recipe.json.

    python scripts/sprites3d/eskimo_shaman.py -- /tmp/shaman/f 432 64 all
    python scripts/sprites3d/build_atlas.py /tmp/shaman/f public/creatures/eskimo-shaman.png 144
Teste de um quadro: ... -- /tmp/shaman 288 32 test <yaw> <preparo 0..1> <fase em graus>
Manto longo azul-acinzentado com faixa de zigue-zague branca, barra de pele, capuz de pele com galhada de osso, rosto pintado de azul e olhos de gelo.
Cajado do totem (poste com caveira e cristal de geada) na mão do lado de +X; no preparo ele sobe, o cristal cresce e brilha e a outra mão se levanta.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from biped import biped

R = recipe('eskimo-shaman')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
B = biped(M, cloth='robe', trim='fur', boot='boot', eye='eye', w=.95)
FUR, ROBE, ZIG, PAINT, WOOD, BONE, SOCK, CRYS = (M[k] for k in ('fur', 'robe', 'zig', 'paint', 'wood', 'bone', 'sock', 'crystal'))
HP = B.headp

# capuz de pele com anel em volta do rosto
sphere('hoodback', (0, .1, 2.17), (.47, .42, .46), ROBE, sub=3, parent=HP)
for i in range(11):
    th = math.radians(55 + i * 25)
    sphere(f'ruff{i}', (math.sin(th) * .43, -math.cos(th) * .4, 2.16), (.15, .15, .16), FUR, sub=2, parent=HP)
sphere('ruffbrow', (0, -.38, 2.45), (.34, .14, .12), FUR, sub=2, parent=HP)
# galhada de osso: duas hastes com pontas, saindo do capuz
for s in (-1, 1):
    tube(f'ant{s}', [(s * .3, 0, 2.5), (s * .5, 0, 2.8), (s * .55, 0, 3.15)], [.045, .04, .025], BONE, parent=HP)
    tube(f'antb{s}', [(s * .45, 0, 2.7), (s * .72, 0, 2.85)], [.035, .02], BONE, parent=HP)
    tube(f'antc{s}', [(s * .53, 0, 2.95), (s * .38, 0, 3.1)], [.03, .018], BONE, parent=HP)
# pintura azul no rosto: duas faixas nas bochechas e uma na testa
for s in (-1, 1):
    sphere(f'paint{s}', (s * .2, -.36, 2.1), (.1, .03, .035), PAINT, sub=2, parent=HP, rot=(0, s * .4, s * -.3))
sphere('paintf', (0, -.38, 2.33), (.13, .03, .025), PAINT, sub=2, parent=HP)
# faixa de zigue-zague branca no manto e cinto de contas de osso
for i in range(26):
    th = i * math.pi * 2 / 26
    cone(f'zig{i}', (math.sin(th) * .5, math.cos(th) * .5, .86 + (i % 2) * .09), .05, .0, .14, ZIG, rot=(math.pi if i % 2 else 0, 0, 0), parent=B.torso, verts=4, flat=True)
for i in range(18):
    th = i * math.pi * 2 / 18
    sphere(f'bead{i}', (math.sin(th) * .44, math.cos(th) * .44, 1.0), (.045, .045, .06), BONE, sub=2, parent=B.torso)
for i in range(22):
    th = i * math.pi * 2 / 22
    cone(f'fr{i}', (math.sin(th) * .5, math.cos(th) * .5, .52), .05, .0, .17, FUR, rot=(math.pi, 0, 0), parent=B.torso, verts=5, flat=False)
# cajado do totem: poste, caveira de osso no alto e cristal de geada que cresce no preparo
ST = B.ELB[1]
cyl('pole', (.55, 0, 1.45), .04, 2.8, WOOD, parent=ST, verts=10)
sphere('skull', (.55, 0, 2.95), (.17, .16, .19), BONE, sub=3, parent=ST)
sphere('jaw', (.55, -.07, 2.78), (.1, .08, .06), BONE, sub=2, parent=ST)
for s in (-1, 1):
    sphere(f'sock{s}', (.55 + s * .07, -.14, 2.99), (.04, .03, .05), SOCK, sub=2, parent=ST)
crys = empty('crys', (.55, 0, 3.15), ST)
cone('crystal', (.55, 0, 3.4), .1, .0, .45, CRYS, parent=crys, verts=6, flat=True)
for s in (-1, 1):
    cone(f'cr{s}', (.55 + s * .09, 0, 3.28), .05, .0, .26, CRYS, rot=(0, s * .5, 0), parent=crys, verts=5, flat=True)
# lascas de gelo na mão livre: aparecem no preparo
shards = empty('shards', (-.55, 0, .98), B.ELB[-1])
for i, (dx, dy, dz, tl) in enumerate(((0, -.1, .15, 0), (.12, -.12, .08, .6), (-.1, -.12, .1, -.6))):
    cone(f'sh{i}', (-.55 + dx, dy, .98 + dz), .05, .0, .26, CRYS, rot=(math.pi / 2 + tl * .3, 0, tl), parent=shards, verts=5, flat=True)

root = B.root
rs = R['model']['rootScale']; bx, by = R['model'].get('bulk', (1, 1))   # engorda o corpo de lado (x) e de frente (y), sem mudar a altura
root.scale = (rs * bx, rs * by, rs)
build(R)


def pose(ph, wind=0.0):
    s = B.walk(ph, arms=True, swing=.35)
    B.SHD[1].rotation_euler.x = -.1 + s * .04
    B.ELB[1].rotation_euler.x = -.25
    sc_ = max(.01, wind)
    crys.scale = (1 + wind * .3,) * 3
    shards.scale = (sc_,) * 3
    if wind > 0:                                   # chama o frio: cajado sobe, mão livre estende as lascas para a frente
        B.SHD[1].rotation_euler.x = -.3 * wind
        B.ELB[1].rotation_euler.x = -.4 * wind
        B.SHD[-1].rotation_euler.x = .9 * wind
        B.ELB[-1].rotation_euler.x = .5 * wind
        B.headp.rotation_euler.x = -.2 * wind


run(a, root, pose)
