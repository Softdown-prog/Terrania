"""Raposa Ártica em 3D (ADR 0225, lote 1 do Norte). Folha: public/creatures/arctic-fox.png (célula 160, 1,5 px por unidade do mundo: o modelo aparece ~2,2x maior no jogo).

    python scripts/sprites3d/arctic_fox.py -- /tmp/raposa 480 64 all
    python scripts/sprites3d/build_atlas.py /tmp/raposa public/creatures/arctic-fox.png 160
Teste de um quadro: ... -- /tmp/raposa 288 32 test <yaw> <preparo 0..1> <fase em graus>
Corre de lado para morder (gait gallop): aqui o passo é de trote em diagonal (pata da frente e de trás opostas), que em 6 quadros lê melhor que o galope.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('arctic-fox')                     # escala, materiais e registro moram na receita (recipes/arctic-fox.recipe.json)
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
FUR, FURD, DARK, EYE, PUPIL, GLINT, PAD = (M[k] for k in ('fur', 'furd', 'dark', 'eye', 'pupil', 'glint', 'pad'))

root = empty('root', (0, 0, 0))
body = empty('body', (0, 0.1, 1.05), root)
headp = empty('head', (0, -1.0, 1.4), body)
tailp = empty('tail', (0, 1.3, 1.08), body)
SH = {s_: empty(f'sh{s_}', (s_ * .24, -.62, 1.05), root) for s_ in (-1, 1)}     # ombros
HP = {s_: empty(f'hp{s_}', (s_ * .24, .85, 1.05), root) for s_ in (-1, 1)}      # quadris
KN = {}                                                                         # joelhos (filhos de ombro/quadril)
for s_ in (-1, 1):
    KN[('f', s_)] = empty(f'knf{s_}', (s_ * .24, -.66, .6), SH[s_])
    KN[('b', s_)] = empty(f'knb{s_}', (s_ * .24, .98, .6), HP[s_])
bpy.context.view_layer.update()

# tronco: peito, lombo e ancas num só volume fino e levemente arqueado; gola de pelo no pescoço
merge('torso', [sphere('core', (0, .2, 1.1), (.4, 1.15, .4), FUR, sub=4),
                sphere('chest', (0, -.62, 1.12), (.4, .46, .44), FUR, sub=4),
                sphere('haunch', (0, .9, 1.08), (.38, .45, .42), FUR, sub=4)], FUR, parent=body, voxel=.035, disp=(.07, .4))
sphere('belly', (0, .2, .88), (.3, .85, .26), FURD, sub=3, parent=body)
locks(body, [(math.sin(t) * .28, -.98 + math.cos(t) * .1, 1.1 - abs(math.sin(t)) * .22) for t in [i * math.pi / 5 for i in range(-4, 5)]], FUR, L=.26, r=.1, seed=2)   # gola
# cabeça: crânio, focinho fino, nariz escuro, bochechas felpudas, orelhas pontudas, olhos âmbar
sphere('skull', (0, -1.2, 1.46), (.28, .32, .27), FUR, sub=4, disp=(.02, .5), parent=headp)
sphere('muzzle', (0, -1.55, 1.36), (.14, .3, .12), FUR, sub=3, parent=headp)
sphere('nose', (0, -1.83, 1.38), (.065, .055, .055), DARK, sub=2, parent=headp)
for s_ in (-1, 1):
    sphere(f'cheek{s_}', (s_ * .23, -1.32, 1.36), (.15, .23, .15), FUR, sub=3, parent=headp)
    locks(headp, [(s_ * .28, -1.4, 1.33), (s_ * .26, -1.22, 1.27), (s_ * .22, -1.3, 1.23)], FUR, L=.16, r=.07, seed=10 + s_)
    cone(f'ear{s_}', (s_ * .2, -1.12, 1.82), .15, .02, .46, FUR, rot=(-.12, s_ * .18, 0), parent=headp, verts=8, flat=False)
    cone(f'earin{s_}', (s_ * .2, -1.16, 1.8), .09, .01, .34, FURD, rot=(-.12, s_ * .18, 0), parent=headp, verts=8, flat=False)
    sphere(f'eye{s_}', (s_ * .19, -1.46, 1.52), (.055, .045, .055), EYE, sub=3, parent=headp)
    sphere(f'pup{s_}', (s_ * .195, -1.495, 1.525), (.028, .018, .038), PUPIL, sub=2, parent=headp)
    sphere(f'gl{s_}', (s_ * .21, -1.505, 1.55), (.016, .011, .016), GLINT, sub=2, parent=headp)
# cauda bem felpuda (mais curta: cabe na célula mesmo na vista de costas)
for i, (y, z, r) in enumerate(((1.5, 1.08, .22), (1.88, .98, .27), (2.22, .86, .22))):
    sphere(f'tail{i}', (0, y, z), (r, .42, r), FUR, sub=4, disp=(.08, .3), parent=tailp)
locks(tailp, [(math.sin(t) * .22, 1.65 + k * .35, .98 - k * .1 + math.cos(t) * .18) for k in range(3) for t in [i * math.pi / 3 for i in range(6)]], FUR, L=.18, r=.09, seed=5)
# patas: parte de cima (coxa), de baixo (canela) e pé; o pé de baixo gira no joelho
for kind, base, top, knee_y, paw_y in (('f', SH, (-.62, 1.05), -.66, -.74), ('b', HP, (.85, 1.05), .98, .86)):
    for s_ in (-1, 1):
        e = base[s_]; k = KN[(kind, s_)]
        tube(f'up{kind}{s_}', [(s_ * .24, top[0], top[1]), (s_ * .24, (top[0] + knee_y) / 2, .82), (s_ * .24, knee_y, .6)], [.14, .1, .08], FUR, parent=e)
        tube(f'lo{kind}{s_}', [(s_ * .24, knee_y, .6), (s_ * .24, (knee_y + paw_y) / 2, .33), (s_ * .24, paw_y, .08)], [.07, .055, .05], FUR, parent=k)
        sphere(f'paw{kind}{s_}', (s_ * .24, paw_y - .04, .06), (.1, .16, .065), FUR, sub=3, parent=k)
        for cx in (-.04, .04):
            sphere(f'claw{kind}{s_}{cx}', (s_ * .24 + cx, paw_y - .19, .04), (.018, .03, .018), DARK, sub=2, parent=k)

root.scale = (R['model']['rootScale'],) * 3
build(R)


def pose(ph, wind=0.0):
    s = math.sin(ph); c = math.cos(ph); amp = .55
    # trote em diagonal: ombro E + quadril D juntos
    for kind, E, D in (('f', SH, KN), ('b', HP, KN)):
        for s_ in (-1, 1):
            sign = s_ if kind == 'f' else -s_
            swing = sign * s * amp
            E[s_].rotation_euler.x = swing * (1 if kind == 'f' else -1) * -1
            lift = max(0.0, -sign * s)                      # a pata que volta para a frente dobra no joelho
            D[(kind, s_)].rotation_euler.x = (lift * .9 if kind == 'f' else -lift * .9)
    body.location.z = 1.05 - abs(s) * .05
    body.rotation_euler.x = s * .03
    headp.rotation_euler.x = -s * .03
    headp.rotation_euler.z = s * .05
    tailp.rotation_euler.z = c * .14
    tailp.rotation_euler.x = -.12 - abs(s) * .08
    if wind > 0:                                            # preparo do bote: agacha, recolhe a cabeça e levanta a cauda
        for kind, E in (('f', SH), ('b', HP)):
            for s_ in (-1, 1):
                E[s_].rotation_euler.x = -wind * .55 if kind == 'f' else wind * .35
                KN[(kind, s_)].rotation_euler.x = wind * .7 if kind == 'f' else -wind * .6
        body.location.z = 1.05 - wind * .3
        body.rotation_euler.x = wind * .18
        headp.rotation_euler.x = wind * .35
        tailp.rotation_euler.x = -.12 - wind * .5


run(a, root, pose)
