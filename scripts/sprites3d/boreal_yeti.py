"""Yeti Boreal em 3D (ADR 0227, lote 2 do Norte). Números (escala, materiais, registro) em recipes/boreal-yeti.recipe.json.

    python scripts/sprites3d/boreal_yeti.py -- /tmp/yeti 480 64 all
    python scripts/sprites3d/build_atlas.py /tmp/yeti public/creatures/boreal-yeti.png 160
Teste de um quadro: ... -- /tmp/yeti 288 32 test <yaw> <preparo 0..1> <fase em graus>
Gigante curvado de ombros enormes e braços tão longos que os nós dos dedos quase tocam o chão; rosto escuro e chato, olhos de gelo, presas e cristais nas costas.
No arremesso o braço direito sobe sobre a cabeça e aparece a bola de neve (escala 0 fora do preparo).
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('boreal-yeti')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
FUR, FURD, SKIN, CRYS, TOOTH, EYE, SNOW, GLINT = (M[k] for k in ('fur', 'furd', 'skin', 'crystal', 'tooth', 'eye', 'snow', 'glint'))

LEAN = .7          # inclinação do tronco para a frente (rad)
root = empty('root', (0, 0, 0))
pelvis = empty('pelvis', (0, .1, 1.5), root)
torso = empty('torso', (0, .1, 1.5), pelvis)
headp = empty('head', (0, -.5, 2.85), torso)
jaw = empty('jaw', (0, -.95, 2.62), headp)
SHD = {s_: empty(f'shd{s_}', (s_ * .95, -.15, 2.6), torso) for s_ in (-1, 1)}
ELB = {s_: empty(f'elb{s_}', (s_ * 1.1, -.15, 1.55), SHD[s_]) for s_ in (-1, 1)}
HIP = {s_: empty(f'hip{s_}', (s_ * .4, .05, 1.45), root) for s_ in (-1, 1)}
KNE = {s_: empty(f'kne{s_}', (s_ * .42, -.1, .78), HIP[s_]) for s_ in (-1, 1)}
bpy.context.view_layer.update()

# tronco: peito enorme, barriga caída, corcunda e quadris num só volume; mechas pesadas de pelo
merge('torso', [sphere('chest', (0, -.15, 2.3), (.9, .72, .82), FUR, sub=4),
                sphere('belly', (0, .05, 1.8), (.72, .66, .68), FUR, sub=4),
                sphere('hump', (0, .3, 2.62), (.74, .6, .52), FUR, sub=4),
                sphere('pelv', (0, .12, 1.5), (.58, .52, .42), FUR, sub=4)], FUR, parent=torso, voxel=.055, disp=(.09, .4))
locks(torso, [(math.sin(t) * .8, -.55 + math.cos(t) * .08, 2.2 - abs(math.sin(t)) * .3) for t in [i * math.pi / 6 for i in range(-5, 6)]], FUR, L=.4, r=.14, seed=2)   # peito
locks(torso, [(x, y, 2.95 - abs(x) * .25) for x in (-.55, -.2, .2, .55) for y in (.0, .35, .7)], FURD, L=.34, r=.14, seed=5, down=False)   # corcunda
locks(torso, [(x, y, 1.45) for x in (-.4, 0, .4) for y in (-.3, .2, .5)], FUR, L=.4, r=.13, seed=8)   # saia de pelo nos quadris
# cristais de gelo nascendo no lombo e nos ombros
for i, (x, y, z, h, tl) in enumerate(((-.2, .45, 3.05, .62, -.3), (.25, .5, 3.1, .55, .3), (0, .15, 3.1, .5, 0), (-.7, .1, 2.85, .5, -.5), (.7, .1, 2.85, .5, .5), (-.45, .75, 2.75, .4, -.3), (.45, .75, 2.75, .4, .3))):
    cone(f'cr{i}', (x, y, z + h / 2 - .04), .13, .0, h, CRYS, rot=(math.radians(15), math.radians(tl * 30), 0), parent=torso, verts=5, flat=True)
# cabeça: crânio baixo e projetado, testa saliente, rosto escuro e chato, olhos de gelo, nariz largo, presas
sphere('skull', (0, -.6, 2.88), (.46, .45, .42), FUR, sub=4, disp=(.02, .5), parent=headp)
sphere('brow', (0, -.92, 3.06), (.4, .17, .11), FUR, sub=3, parent=headp)
sphere('face', (0, -.98, 2.8), (.34, .2, .34), SKIN, sub=3, parent=headp)
sphere('nose', (0, -1.14, 2.74), (.13, .08, .09), SKIN, sub=2, parent=headp)
locks(headp, [(x, -.55, 3.25 - abs(x) * .4) for x in (-.4, -.2, 0, .2, .4)], FUR, L=.3, r=.12, seed=12, down=False)
locks(headp, [(s_ * .42, -.7, 2.7) for s_ in (-1, 1)] + [(s_ * .36, -.5, 2.55) for s_ in (-1, 1)], FUR, L=.3, r=.12, seed=13)
for s_ in (-1, 1):
    sphere(f'eye{s_}', (s_ * .18, -1.1, 2.9), (.075, .05, .07), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .2, -1.15, 2.93), (.02, .014, .02), GLINT, sub=2, parent=headp)
    cone(f'fangu{s_}', (s_ * .12, -1.12, 2.58), .035, .0, .17, TOOTH, rot=(math.pi, 0, 0), parent=headp, verts=5, flat=False)
sphere('jaw', (0, -1.02, 2.5), (.27, .2, .09), SKIN, sub=3, parent=jaw)
for s_ in (-1, 1):
    cone(f'fangl{s_}', (s_ * .12, -1.12, 2.62), .03, .0, .15, TOOTH, parent=jaw, verts=5, flat=False)
# braços: ombro peludo, braço grosso, antebraço mais fino e punho enorme de nós marcados
for s_ in (-1, 1):
    sphere(f'sh{s_}', (s_ * .95, -.15, 2.6), (.42, .4, .4), FUR, sub=3, disp=(.05, .5), parent=SHD[s_])
    tube(f'uarm{s_}', [(s_ * .95, -.15, 2.6), (s_ * 1.05, -.15, 2.1), (s_ * 1.1, -.15, 1.55)], [.44, .38, .32], FUR, parent=SHD[s_])
    tube(f'farm{s_}', [(s_ * 1.1, -.15, 1.55), (s_ * 1.12, -.2, .95), (s_ * 1.12, -.25, .45)], [.34, .3, .28], FUR, parent=ELB[s_])
    sphere(f'fist{s_}', (s_ * 1.12, -.28, .38), (.36, .36, .36), FUR, sub=3, disp=(.04, .5), parent=ELB[s_])
    locks(SHD[s_], [(s_ * (1.0 + .05 * k), -.15 + (k % 2) * .1, 2.3 - k * .22) for k in range(4)], FUR, L=.3, r=.12, seed=20 + s_)
    locks(ELB[s_], [(s_ * 1.12, -.2 + (k % 2) * .12, 1.2 - k * .2) for k in range(4)], FUR, L=.28, r=.1, seed=30 + s_)
# bola de neve na mão direita (fica em escala 0 fora do preparo)
ball = sphere('ball', (1.12, -.28, -.1), (.5, .5, .5), SNOW, sub=3, disp=(.05, .4), parent=ELB[1])
# pernas curtas e grossas, pés largos e peludos
for s_ in (-1, 1):
    tube(f'thigh{s_}', [(s_ * .4, .05, 1.5), (s_ * .41, -.02, 1.15), (s_ * .42, -.1, .78)], [.36, .3, .26], FUR, parent=HIP[s_])
    tube(f'shin{s_}', [(s_ * .42, -.1, .78), (s_ * .42, -.08, .45), (s_ * .42, -.02, .16)], [.26, .22, .2], FUR, parent=KNE[s_])
    sphere(f'foot{s_}', (s_ * .42, -.2, .14), (.3, .46, .15), FUR, sub=3, parent=KNE[s_])
    for k in (-1, 0, 1):
        sphere(f'toe{s_}{k}', (s_ * .42 + k * .12, -.62, .1), (.07, .1, .07), SKIN, sub=2, parent=KNE[s_])
    locks(HIP[s_], [(s_ * .4, .0 + (k % 2) * .1, 1.15 - k * .17) for k in range(4)], FUR, L=.28, r=.12, seed=40 + s_)

build(R)


def pose(ph, wind=0.0):
    s = math.sin(ph); c = math.cos(ph)
    pelvis.location.z = 1.5 - abs(s) * .05
    torso.rotation_euler.x = -LEAN + s * .03
    headp.rotation_euler.x = LEAN * .55 - s * .03           # a cabeça fica projetada para a frente, olhando adiante
    jaw.rotation_euler.x = 0.0
    for s_ in (-1, 1):
        sw = s * s_ * .55                                   # braços e pernas em oposição
        HIP[s_].rotation_euler.x = -sw * .9
        KNE[s_].rotation_euler.x = max(0.0, sw) * .9
        SHD[s_].rotation_euler.x = LEAN * .75 + sw * .8
        ELB[s_].rotation_euler.x = -.1 - max(0.0, -sw) * .3
    ball.scale = (.0001,) * 3
    if wind > 0:                                            # arremesso: o braço direito sobe sobre a cabeça com a bola de neve; boca aberta
        SHD[1].rotation_euler.x = LEAN * .75 - wind * 1.2
        ELB[1].rotation_euler.x = -wind * .95
        SHD[-1].rotation_euler.x = LEAN * .75 + .3 * wind
        torso.rotation_euler.x = -LEAN + wind * .25
        jaw.rotation_euler.x = wind * .5
        if wind > .3: ball.scale = (1.0,) * 3 if wind >= 1 else (.5 + wind * .5,) * 3


run(a, root, pose)
