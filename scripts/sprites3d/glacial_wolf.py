"""Lobo de Cristal Glacial em 3D (ADR 0227, lote 2 do Norte). Números (escala, materiais, registro) em recipes/glacial-wolf.recipe.json.

    python scripts/sprites3d/glacial_wolf.py -- /tmp/lobo 480 64 all
    python scripts/sprites3d/build_atlas.py /tmp/lobo public/creatures/glacial-wolf.png 160
Teste de um quadro: ... -- /tmp/lobo 288 32 test <yaw> <preparo 0..1> <fase em graus>
Corre em trote de diagonais (o jogo faz o galope no corpo); no preparo agacha para o bote, baixa a cabeça e abre a mandíbula.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('glacial-wolf')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
FUR, FURL, FURD, CRYS, DARK, TOOTH, EYE, GLINT = (M[k] for k in ('fur', 'furl', 'furd', 'crystal', 'dark', 'tooth', 'eye', 'glint'))

root = empty('root', (0, 0, 0))
body = empty('body', (0, 0.1, 1.12), root)
headp = empty('head', (0, -1.1, 1.4), body)
jaw = empty('jaw', (0, -1.35, 1.35), headp)
tailp = empty('tail', (0, 1.3, 1.25), body)
FRONT = dict(top_y=-.62, top_z=1.12, knee_y=-.7, knee_z=.62, paw_y=-.8)
BACK = dict(top_y=.95, top_z=1.12, knee_y=1.1, knee_z=.62, paw_y=.95)
SH, HP, KN = quad_legs(root, .27, FRONT, BACK, FUR, claw=DARK, up=(.22, .16, .12), lo=(.11, .085, .075), paw=(.12, .17, .1))
bpy.context.view_layer.update()

# tronco: peito fundo, lombo fino e ancas num só volume (sem emendas); gola de pelo claro no pescoço
merge('torso', [sphere('core', (0, .25, 1.18), (.46, 1.2, .5), FUR, sub=4),
                sphere('chest', (0, -.62, 1.16), (.5, .52, .56), FUR, sub=4),
                sphere('haunch', (0, .95, 1.15), (.44, .48, .5), FUR, sub=4)], FUR, parent=body, voxel=.04, disp=(.07, .4))
sphere('belly', (0, .2, .86), (.34, .85, .3), FURL, sub=3, parent=body)
sphere('breast', (0, -.82, 1.08), (.34, .3, .38), FURL, sub=3, parent=body)
locks(body, [(math.sin(t) * .3, -1.0 + math.cos(t) * .1, 1.12 - abs(math.sin(t)) * .2) for t in [i * math.pi / 5 for i in range(-4, 5)]], FURL, L=.28, r=.1, seed=2)   # gola
# cristais de gelo no dorso: fileira do pescoço até a anca, cada um um pouco inclinado para trás
for i, (y, h) in enumerate(((-.7, .42), (-.35, .5), (0, .55), (.35, .5), (.7, .42), (1.05, .34))):
    z = 1.6 - abs(y - .1) * .05
    cone(f'cr{i}', (0, y, z + h / 2 - .02), .1, .0, h, CRYS, rot=(math.radians(14), 0, 0), parent=body, verts=5, flat=True)
    cone(f'crs{i}', (.09, y + .03, z + h / 3), .06, .0, h * .6, CRYS, rot=(math.radians(14), math.radians(-22), 0), parent=body, verts=5, flat=True)
# cabeça: crânio, focinho longo, nariz, bochechas felpudas, orelhas pontudas de ponta cristalina, olhos brilhantes
sphere('skull', (0, -1.18, 1.5), (.32, .36, .3), FUR, sub=4, disp=(.02, .5), parent=headp)
sphere('muzzle', (0, -1.62, 1.4), (.16, .38, .15), FUR, sub=3, parent=headp)
sphere('muzzlel', (0, -1.6, 1.33), (.14, .34, .1), FURL, sub=3, parent=headp)
sphere('nose', (0, -1.99, 1.42), (.075, .065, .065), DARK, sub=2, parent=headp)
for s_ in (-1, 1):
    sphere(f'cheek{s_}', (s_ * .26, -1.32, 1.38), (.14, .24, .14), FUR, sub=3, parent=headp)
    locks(headp, [(s_ * .32, -1.4, 1.34), (s_ * .29, -1.22, 1.28), (s_ * .25, -1.3, 1.24)], FURL, L=.18, r=.07, seed=10 + s_)
    cone(f'ear{s_}', (s_ * .2, -1.1, 1.86), .14, .02, .46, FUR, rot=(-.1, s_ * .16, 0), parent=headp, verts=8, flat=False)
    cone(f'eartip{s_}', (s_ * .22, -1.1, 2.12), .06, .0, .22, CRYS, rot=(-.1, s_ * .16, 0), parent=headp, verts=5, flat=True)
    sphere(f'eye{s_}', (s_ * .2, -1.5, 1.58), (.065, .055, .06), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .22, -1.55, 1.615), (.016, .011, .016), GLINT, sub=2, parent=headp)
    for k, yy in enumerate((-1.78, -1.7)):                          # presas de cima
        cone(f'fang{s_}{k}', (s_ * .1, yy, 1.28), .02 + k * .006, .0, .1 + k * .02, TOOTH, rot=(math.pi, 0, 0), parent=headp, verts=5, flat=False)
# mandíbula de baixo (gira): osso fino de pelo claro com dentes
sphere('jaw', (0, -1.6, 1.28), (.11, .33, .065), FURL, sub=3, parent=jaw)
for s_ in (-1, 1):
    cone(f'fangl{s_}', (s_ * .08, -1.82, 1.34), .018, .0, .08, TOOTH, parent=jaw, verts=5, flat=False)
# cauda de foice: curva para baixo e para trás, termina em lasca de gelo
tube('tailc', [(0, 1.35, 1.3), (0, 1.9, 1.1), (0, 2.3, .78)], [.22, .2, .09], FUR, parent=tailp, res=12)
locks(tailp, [(math.sin(t) * .15, 1.55 + k * .3, 1.2 - k * .17 + math.cos(t) * .12) for k in range(3) for t in [i * math.pi / 3 for i in range(6)]], FUR, L=.22, r=.09, seed=5)
cone('tailcr', (0, 2.43, .66), .07, .0, .3, CRYS, rot=(math.radians(-150), 0, 0), parent=tailp, verts=5, flat=True)

build(R)


def pose(ph, wind=0.0):
    s, c = trot_pose(SH, HP, KN, ph, amp=.62, knee=.95)
    body.location.z = 1.12 - abs(s) * .06
    body.rotation_euler.x = s * .035
    headp.rotation_euler.x = -s * .035
    headp.rotation_euler.z = s * .05
    tailp.rotation_euler.z = c * .12
    tailp.rotation_euler.x = -.1 - abs(s) * .1
    jaw.rotation_euler.x = 0.0
    if wind > 0:                                            # bote: agacha, cabeça baixa à frente, mandíbula aberta, cauda erguida
        for kind, E in (('f', SH), ('b', HP)):
            for s_ in (-1, 1):
                E[s_].rotation_euler.x = -wind * .6 if kind == 'f' else wind * .4
                KN[(kind, s_)].rotation_euler.x = wind * .75 if kind == 'f' else -wind * .65
        body.location.z = 1.12 - wind * .3
        body.rotation_euler.x = wind * .2
        headp.rotation_euler.x = wind * .3
        jaw.rotation_euler.x = wind * .6
        tailp.rotation_euler.x = -.1 - wind * .45


run(a, root, pose)
