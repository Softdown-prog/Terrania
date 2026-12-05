"""Corvo da Nevasca em 3D (ADR 0225, lote 1 do Norte). Folha: public/creatures/blizzard-crow.png (célula 128, 1,5 px por unidade do mundo: o modelo aparece ~1,8x maior no jogo).

    python scripts/sprites3d/blizzard_crow.py -- /tmp/corvo 384 64 all
    python scripts/sprites3d/build_atlas.py /tmp/corvo public/creatures/blizzard-crow.png 128
Teste de um quadro: ... -- /tmp/corvo 288 32 test <yaw> <preparo 0..1> <fase em graus>
Quadro 0 = parado, de asas dobradas (o jogo mostra esse quadro quando ele está quieto); quadros 1 a 5 = batida de asa (tabela FLAP: abertura, elevação).
O jogo já ergue o corpo (gait flap): aqui só asas, patas recolhidas, cauda e bico.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('blizzard-crow')                  # escala, materiais e registro moram na receita (recipes/blizzard-crow.recipe.json)
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
FEA, FEAL, BEAK, EYE, PUPIL, GLINT, LEG = (M[k] for k in ('fea', 'feal', 'beak', 'eye', 'pupil', 'glint', 'leg'))

# (abertura 0..1, elevação em rad) de cada quadro da batida: 0 dobradas e paradas; sobe, abre, desce, recolhe
FLAP = ((0.0, -.2), (.55, .5), (1.0, .85), (1.0, .1), (.85, -.55), (.4, -.2))

root = empty('root', (0, 0, 0))
body = empty('body', (0, 0, 1.35), root)
headp = empty('head', (0, -.78, 1.62), body)
jaw = empty('jaw', (0, -1.12, 1.72), headp)
tailp = empty('tail', (0, .8, 1.32), body)
wing = {s_: empty(f'wing{s_}', (s_ * .32, -.1, 1.58), body) for s_ in (-1, 1)}
legs = {s_: empty(f'leg{s_}', (s_ * .17, .05, .72), root) for s_ in (-1, 1)}
bpy.context.view_layer.update()

# corpo: peito cheio e dorso arredondado, num só volume
merge('torso', [sphere('t1', (0, 0, 1.35), (.44, .85, .42), FEA, sub=4), sphere('t2', (0, -.4, 1.4), (.4, .45, .42), FEA, sub=4)],
      FEA, parent=body, voxel=.035, disp=(.03, .4))
locks(body, [(math.sin(t) * .28, -.55 + math.cos(t) * .05, 1.5 - abs(math.sin(t)) * .15) for t in [i * math.pi / 5 for i in range(-4, 5)]], FEAL, L=.16, r=.07, seed=2)   # penas do peito
# cabeça: crânio, bico forte (mandíbula de baixo gira), olho claro, penas eriçadas no pescoço
sphere('skull', (0, -.84, 1.78), (.28, .3, .27), FEA, sub=4, parent=headp)
cone('beakU', (0, -1.22, 1.78), .13, .03, .5, BEAK, rot=(math.pi / 2, 0, 0), parent=headp, verts=10, flat=False)
cone('beakL', (0, -1.16, 1.68), .095, .02, .4, BEAK, rot=(math.pi / 2, 0, 0), parent=jaw, verts=10, flat=False)
for s_ in (-1, 1):
    sphere(f'eye{s_}', (s_ * .2, -1.0, 1.86), (.062, .055, .062), EYE, sub=3, parent=headp)
    sphere(f'pup{s_}', (s_ * .213, -1.04, 1.87), (.03, .02, .036), PUPIL, sub=2, parent=headp)
    sphere(f'gl{s_}', (s_ * .225, -1.055, 1.895), (.016, .011, .016), GLINT, sub=2, parent=headp)
# asas: ombro + cobertura + 6 primárias em leque (cada pena é uma elipse achatada); a asa do lado esquerdo é espelho
for s_ in (-1, 1):
    w = wing[s_]
    sphere(f'arm{s_}', (s_ * .62, -.05, 1.58), (.38, .27, .06), FEAL, sub=3, parent=w, rot=(0, 0, s_ * .05))
    sphere(f'cov{s_}', (s_ * .95, .02, 1.58), (.36, .25, .05), FEAL, sub=3, parent=w, rot=(0, 0, s_ * .1))
    sphere(f'fill{s_}', (s_ * 1.05, .12, 1.57), (.62, .3, .028), FEAL, sub=3, parent=w, rot=(0, 0, s_ * .16))
    for i in range(7):
        ang = s_ * (-.12 + i * .1)                          # leque para trás
        L = 1.35 - abs(i - 2) * .1
        c = (s_ * (.32 + math.cos(ang * s_) * L / 2), -.05 + math.sin(ang * s_) * L / 2, 1.575 - i * .002)
        sphere(f'pf{s_}_{i}', c, (L / 2, .12, .022), FEA, sub=3, parent=w, rot=(0, 0, ang * 1.0))
# cauda: leque de cinco penas
for i in range(5):
    ang = (i - 2) * .15
    L = 1.0 - abs(i - 2) * .06
    sphere(f'tf{i}', (math.sin(ang) * L / 2, .8 + math.cos(ang) * L / 2, 1.3 - L * .12), (.09, L / 2, .02), FEA, sub=3, parent=tailp, rot=(.2, 0, -ang))
# patas finas e escuras com três dedos para a frente e um para trás
for s_ in (-1, 1):
    lg = legs[s_]
    tube(f'thigh{s_}', [(s_ * .17, .05, .78), (s_ * .17, .02, .42), (s_ * .17, -.02, .05)], [.07, .045, .04], LEG, parent=lg)
    for k, ang in enumerate((-.35, 0, .35)):
        cyl(f'toe{s_}{k}', (s_ * .17 + math.sin(ang) * .1, -.02 - math.cos(ang) * .12, .035), .018, .28, LEG, rot=(math.pi / 2, 0, ang), parent=lg, verts=6)
    cyl(f'hind{s_}', (s_ * .17, .12, .035), .018, .14, LEG, rot=(math.pi / 2, 0, 0), parent=lg, verts=6)

BODY_Z = .95          # altura do centro do corpo parado
body.location.z = BODY_Z; bpy.context.view_layer.update()   # os filhos (cabeça, asas, cauda) descem junto
build(R)


def pose(ph, wind=0.0):
    n = int(round(ph / (2 * math.pi) * 6)) % 6
    spread, elev = FLAP[n]
    if wind > 0:                                           # preparo do golpe: asas bem abertas e erguidas, bico aberto, garras para a frente
        spread, elev = 1.0, .35 + .7 * wind
    for s_, w in wing.items():
        w.rotation_euler = (0, -s_ * elev, s_ * (1 - spread) * 1.5)
    tuck = spread if wind == 0 else 1.0                    # voando recolhe as patas para trás; no ataque, as garras vão para a frente
    for lg in legs.values():
        lg.rotation_euler.x = tuck * (1.25 if wind == 0 else -.7 * wind)
        lg.location.z = .72 - .05 * tuck
    body.rotation_euler.x = spread * .12 * (1 if wind == 0 else 0) - wind * .12
    body.location.z = BODY_Z + spread * .06
    tailp.rotation_euler.x = -.08 + spread * .1
    headp.rotation_euler.x = -wind * .25
    jaw.rotation_euler.x = wind * .5


run(a, root, pose)
