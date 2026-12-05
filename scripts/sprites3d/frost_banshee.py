"""Banshee da Geada em 3D (ADR 0234, lote 7 do Norte). Números em recipes/frost-banshee.recipe.json.

    python scripts/sprites3d/frost_banshee.py -- /tmp/banshee 480 64 all
    python scripts/sprites3d/build_atlas.py /tmp/banshee public/creatures/frost-banshee.png 160 palette
Teste de um quadro: ... -- /tmp/banshee 288 32 test <yaw> <preparo 0..1> <fase em graus>
Espectro de mulher que flutua um palmo acima do chão: vestido rasgado que se desfaz em fiapos, cabelo comprido e pálido que corre ao vento, rosto de olhos ocos com brilho
gelado, coroa de cristais e braços longos de mãos finas. Ao andar desliza: a barra e o cabelo ondulam, os braços balançam. No preparo (o lamento) a boca se abre, os braços sobem
abertos e os cacos de gelo em volta crescem. A opacidade (se houver) é decidida pelo jogo, não por esta folha.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('frost-banshee')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
DRESS, DRESSD, SKIN, HAIR, HOLLOW, EYE, CRYS, GLINT = (M[k] for k in ('dress', 'dressd', 'skin', 'hair', 'hollow', 'eye', 'crystal', 'glint'))

HOVER = .45
LIFT = .9                                                         # sobe tudo: ela flutua acima da sombra, como o desenho antigo
root = empty('root', (0, 0, 0))
body = empty('body', (0, 0, HOVER), root)
hem = empty('hem', (0, 0, HOVER), body)
headp = empty('head', (0, 0, 2.2), body)
jaw = empty('jaw', (0, -.3, 2.0), headp)
SHD = {s_: empty(f'shd{s_}', (s_ * .42, 0, 1.85), body) for s_ in (-1, 1)}
ELB = {s_: empty(f'elb{s_}', (s_ * .72, -.1, 1.45), SHD[s_]) for s_ in (-1, 1)}
FR = [empty(f'fr{k}', (math.cos(k * math.tau / 10) * .7, math.sin(k * math.tau / 10) * .7, HOVER), hem) for k in range(10)]
HR = [empty(f'hr{k}', ((k - 2) * .17, .28, 2.35), headp) for k in range(5)]
ORB = empty('orb', (0, 0, 1.6), root)
bpy.context.view_layer.update()

# vestido: cone liso do ombro à barra com dobras escuras e uma faixa de gelo na cintura
cone('dress', (0, 0, (HOVER + 2.0) / 2), .72, .3, 1.55, DRESS, parent=body, verts=24, flat=False)
for k in range(9):
    ang = k * math.tau / 9 + .15
    x1, y1 = math.cos(ang) * .3, math.sin(ang) * .3
    x2, y2 = math.cos(ang) * .7, math.sin(ang) * .7
    tube(f'fold{k}', [(x1, y1, 1.9), ((x1 + x2) / 2 * 1.04, (y1 + y2) / 2 * 1.04, 1.25), (x2, y2, HOVER + .06)], [.03, .045, .04], DRESSD, parent=body)
cyl('sash', (0, 0, 1.5), .4, .08, DRESSD, parent=body, verts=20)
# barra rasgada: fiapos de tamanhos diferentes, cada um no seu pivô
for k in range(10):
    ang = k * math.tau / 10; L = .28 + (k % 3) * .07 + (.1 if math.sin(ang) > .3 else 0)
    cone(f'fr_c{k}', (math.cos(ang) * .7, math.sin(ang) * .7, HOVER - L / 2 + .05), .13, .0, L, DRESS if k % 2 else DRESSD, parent=FR[k], verts=6, flat=False)
# ombros e pescoço
sphere('shoulder', (0, 0, 1.92), (.46, .34, .22), DRESS, sub=4, parent=body)
cyl('neck', (0, 0, 2.0), .12, .2, SKIN, parent=body, verts=10)
# cabeça pálida, cabelo, rosto de olhos ocos, boca móvel e coroa de cristais
sphere('skull', (0, 0, 2.3), (.33, .31, .4), SKIN, sub=4, parent=headp)
sphere('hairtop', (0, .08, 2.38), (.37, .35, .4), HAIR, sub=4, disp=(.02, .5), parent=headp)
sphere('hairbg', (0, .24, 2.1), (.42, .28, .6), HAIR, sub=4, disp=(.03, .5), parent=headp)
for s_ in (-1, 1):
    sphere(f'orbit{s_}', (s_ * .12, -.27, 2.34), (.07, .05, .095), HOLLOW, sub=3, parent=headp)
    sphere(f'eye{s_}', (s_ * .12, -.31, 2.33), (.04, .025, .055), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .14, -.34, 2.36), (.015, .01, .015), GLINT, sub=2, parent=headp)
    sphere(f'brow{s_}', (s_ * .13, -.29, 2.46), (.1, .03, .02), HAIR, sub=2, parent=headp, rot=(0, s_ * -.35, 0))
sphere('nose', (0, -.32, 2.2), (.035, .045, .07), SKIN, sub=2, parent=headp)
sphere('mouth', (0, -.27, 2.0), (.1, .06, .1), HOLLOW, sub=3, parent=headp)
sphere('chin', (0, -.2, 1.93), (.12, .1, .08), SKIN, sub=3, parent=jaw)
for k in range(5):
    ang = math.radians(-60 + k * 30)
    cone(f'crown{k}', (math.sin(ang) * .3, -.1 + (math.cos(ang) - 1) * .12, 2.68 + .04 * (2 - abs(k - 2))), .06, .0, .3 + .12 * (2 - abs(k - 2)) / 2, CRYS,
         rot=(0, math.radians(k * 14 - 28) * 1.0, 0), parent=headp, verts=5, flat=True)
# cabelo comprido: mechas que descem pelas costas e balançam
for k in range(5):
    L = 1.2 + .25 * (2 - abs(k - 2))
    tube(f'lock{k}', [((k - 2) * .17, .28, 2.35), ((k - 2) * .22, .42, 1.8), ((k - 2) * .24, .46, 1.2 - .0)], [.12, .1, .03], HAIR, parent=HR[k])
# braços longos: manga, antebraço fino e mão de dedos de gelo
for s_ in (-1, 1):
    sphere(f'sh{s_}', (s_ * .42, 0, 1.85), (.17, .17, .17), DRESS, sub=3, parent=SHD[s_])
    tube(f'uarm{s_}', [(s_ * .42, 0, 1.85), (s_ * .62, -.05, 1.65), (s_ * .72, -.1, 1.45)], [.14, .12, .1], DRESS, parent=SHD[s_])
    tube(f'farm{s_}', [(s_ * .72, -.1, 1.45), (s_ * .8, -.25, 1.2), (s_ * .84, -.4, .98)], [.1, .08, .06], SKIN, parent=ELB[s_])
    sphere(f'hnd{s_}', (s_ * .84, -.42, .94), (.08, .08, .11), SKIN, sub=3, parent=ELB[s_])
    for f in (-1, 0, 1):
        cone(f'fng{s_}{f}', (s_ * .84 + f * .06, -.45, .8), .02, .0, .24, SKIN, rot=(math.radians(180), f * .25, 0), parent=ELB[s_], verts=5, flat=False)
# cacos de gelo que giram em volta
for i in range(6):
    ang = i * math.tau / 6
    cone(f'ice{i}', (math.cos(ang) * 1.05, math.sin(ang) * 1.05, 0.7 + 0.3 * (i % 3)), .07, .0, .3 + .06 * (i % 2), CRYS,
         rot=(math.radians(15), math.radians(20 * (i % 3 - 1)), 0), parent=ORB, verts=5, flat=True)

root.scale = (R['model']['rootScale'],) * 3
build(R)


def pose(ph, wind=0.0):
    s = math.sin(ph); c = math.cos(ph)
    body.location.z = HOVER + LIFT + math.sin(ph * 2) * .06
    ORB.location.z = 1.6 + LIFT
    body.rotation_euler.x = s * .035
    body.rotation_euler.y = c * .04
    hem.rotation_euler.y = -c * .1
    headp.rotation_euler.z = s * .08
    headp.rotation_euler.x = -wind * .14
    jaw.rotation_euler.x = wind * .95
    for k, fr in enumerate(FR):
        fr.rotation_euler.x = math.sin(ph + k * 1.1) * .22
        fr.rotation_euler.y = math.cos(ph * 1.3 + k * .9) * .18
    for k, hr in enumerate(HR):
        hr.rotation_euler.x = .12 + math.sin(ph + k * 1.2) * .2 + wind * .35
        hr.rotation_euler.y = math.cos(ph + k) * .08
    ORB.rotation_euler.z = ph
    ORB.scale = (1 + wind * .3,) * 3
    for s_ in (-1, 1):
        SHD[s_].rotation_euler.x = s_ * s * .16
        ELB[s_].rotation_euler.x = -.12 + s_ * c * .1
        if wind > 0:                                        # lamento: os braços sobem abertos
            SHD[s_].rotation_euler.x = 0
            SHD[s_].rotation_euler.y = -s_ * wind * 1.3
            ELB[s_].rotation_euler.x = 0
            ELB[s_].rotation_euler.y = -s_ * wind * .15


run(a, root, pose)
