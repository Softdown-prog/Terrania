"""Golem de Neve em 3D (ADR 0231, lote 4 do Norte). Números (escala, materiais, registro) em recipes/snow-golem.recipe.json.

    python scripts/sprites3d/snow_golem.py -- /tmp/golem 480 64 all
    python scripts/sprites3d/build_atlas.py /tmp/golem public/creatures/snow-golem.png 160
Teste de um quadro: ... -- /tmp/golem 288 32 test <yaw> <preparo 0..1> <fase em graus>
Boneco de neve gigante de bolas de neve empilhadas, ombros e punhos de rocha, núcleo de gelo brilhando no peito, cabeça com dois chifres de gelo.
Ao andar balança como um bloco; no preparo do golpe os dois punhos sobem juntos por cima da cabeça.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('snow-golem')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
SNOW, ROCK, ICE, CORE, EYE, GLINT = (M[k] for k in ('snow', 'rock', 'ice', 'core', 'eye', 'glint'))

root = empty('root', (0, 0, 0))
pelvis = empty('pelvis', (0, 0, 1.0), root)
torso = empty('torso', (0, 0, 1.0), pelvis)
headp = empty('head', (0, -.05, 2.55), torso)
SHD = {s_: empty(f'shd{s_}', (s_ * 1.0, 0, 2.0), torso) for s_ in (-1, 1)}
ELB = {s_: empty(f'elb{s_}', (s_ * 1.2, 0, 1.25), SHD[s_]) for s_ in (-1, 1)}
HIP = {s_: empty(f'hip{s_}', (s_ * .42, 0, .95), root) for s_ in (-1, 1)}
bpy.context.view_layer.update()

# tronco: três bolas de neve empilhadas (barriga, peito, ombros)
merge('torso', [sphere('belly', (0, 0, 1.3), (.82, .72, .7), SNOW, sub=4),
                sphere('chest', (0, -.03, 1.95), (.86, .66, .62), SNOW, sub=4),
                sphere('pelv', (0, 0, 1.0), (.62, .55, .38), SNOW, sub=4)], SNOW, parent=torso, voxel=.06, disp=(.12, .35))
# núcleo de gelo no peito, pedras presas na barriga e nas costas
sphere('core', (0, -.62, 1.9), (.26, .1, .3), CORE, sub=3, parent=torso)
for i, (x, y, z, r) in enumerate(((-.5, -.55, 1.15, .17), (.45, -.62, 1.35, .13), (-.25, .62, 1.5, .2), (.35, .6, 2.0, .16), (0, .66, 1.1, .15))):
    sphere(f'rk{i}', (x, y, z), (r, r * .85, r * .8), ROCK, sub=2, parent=torso, flat=True, rot=(x, y, z))
for i, (x, z, tl) in enumerate(((-.42, 2.45, -.3), (.42, 2.45, .3), (0, 2.6, 0))):
    cone(f'sp{i}', (x, .35, z + .22), .1, .0, .45, ICE, rot=(math.radians(-20), math.radians(tl * 40), 0), parent=torso, verts=5, flat=True)
# cabeça: bola de neve com olhos de gelo, boca de pedrinhas e dois chifres
sphere('skull', (0, -.05, 2.6), (.52, .48, .45), SNOW, sub=4, disp=(.04, .4), parent=headp)
sphere('brow', (0, -.43, 2.76), (.4, .1, .07), ROCK, sub=3, parent=headp, flat=True)
for s_ in (-1, 1):
    sphere(f'eye{s_}', (s_ * .19, -.46, 2.66), (.09, .05, .075), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .2, -.5, 2.69), (.022, .012, .018), GLINT, sub=2, parent=headp)
    cone(f'horn{s_}', (s_ * .36, -.02, 3.0), .09, .0, .36, ICE, rot=(0, s_ * math.radians(25), 0), parent=headp, verts=5, flat=True)
for k in range(5):
    sphere(f'tooth{k}', ((k - 2) * .09, -.5, 2.4 + (.02 if k % 2 else 0)), (.038, .035, .045), ROCK, sub=2, parent=headp, flat=True)
# braços: ombro de rocha, braço de neve, antebraço, punho de pedra enorme
for s_ in (-1, 1):
    sphere(f'sh{s_}', (s_ * 1.0, 0, 2.0), (.5, .46, .42), ROCK, sub=3, disp=(.06, .5), parent=SHD[s_], flat=True)
    sphere(f'cap{s_}', (s_ * 1.02, 0, 2.2), (.38, .36, .26), SNOW, sub=3, disp=(.05, .4), parent=SHD[s_])
    tube(f'uarm{s_}', [(s_ * 1.0, 0, 2.0), (s_ * 1.1, 0, 1.6), (s_ * 1.2, 0, 1.25)], [.4, .35, .32], SNOW, parent=SHD[s_])
    tube(f'farm{s_}', [(s_ * 1.2, 0, 1.25), (s_ * 1.24, -.04, .9), (s_ * 1.25, -.08, .6)], [.32, .3, .3], SNOW, parent=ELB[s_])
    sphere(f'fist{s_}', (s_ * 1.25, -.1, .48), (.4, .38, .36), ROCK, sub=3, disp=(.06, .5), parent=ELB[s_], flat=True)
# pernas curtas e grossas de rocha com pés largos
for s_ in (-1, 1):
    tube(f'leg{s_}', [(s_ * .42, 0, .95), (s_ * .44, 0, .55), (s_ * .45, 0, .2)], [.38, .34, .33], SNOW, parent=HIP[s_])
    sphere(f'foot{s_}', (s_ * .45, -.1, .15), (.4, .52, .18), ROCK, sub=3, disp=(.04, .5), parent=HIP[s_], flat=True)

root.scale = (R['model']['rootScale'],) * 3
build(R)


def pose(ph, wind=0.0):
    s = math.sin(ph)
    pelvis.location.z = 1.0 - abs(s) * .06
    torso.rotation_euler.z = s * .07
    torso.rotation_euler.x = 0.0
    headp.rotation_euler.z = -s * .05
    for s_ in (-1, 1):
        sw = s_ * s
        HIP[s_].rotation_euler.x = sw * .5
        SHD[s_].rotation_euler.x = -sw * .45
        ELB[s_].rotation_euler.x = -.2 + max(0.0, sw) * -.25
    if wind > 0:                                            # golpe: os dois punhos sobem por cima da cabeça
        for s_ in (-1, 1):
            SHD[s_].rotation_euler.x = -wind * 1.7
            ELB[s_].rotation_euler.x = -wind * .5
        torso.rotation_euler.x = wind * .12


run(a, root, pose)
