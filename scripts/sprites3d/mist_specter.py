"""Espectro do Nevoeiro em 3D (ADR 0231, lote 4 do Norte). Números em recipes/mist-specter.recipe.json.

    python scripts/sprites3d/mist_specter.py -- /tmp/specter 480 64 all
    python scripts/sprites3d/build_atlas.py /tmp/specter public/creatures/mist-specter.png 160
Teste de um quadro: ... -- /tmp/specter 288 32 test <yaw> <preparo 0..1> <fase em graus>
Nuvem com rosto que grita: monte de nuvens lilás que incham e murcham, cauda de fiapos, máscara pálida de órbitas vazias e olhos azuis, três chifres de névoa e mangas rasgadas.
Flutua. Ao andar as nuvens respiram e a cauda balança; no preparo a boca se abre, a nuvem incha e as mangas sobem.
A opacidade é decidida pelo jogo, não por esta folha.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('mist-specter')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
MIST, MISTD, MASK, HOLLOW, EYE, CRYS, GLINT = (M[k] for k in ('mist', 'mistd', 'mask', 'hollow', 'eye', 'crystal', 'glint'))

HOVER = .4
root = empty('root', (0, 0, 0))
body = empty('body', (0, 0, HOVER), root)
headp = empty('head', (0, 0, 2.4), body)
jaw = empty('jaw', (0, -.35, 2.3), headp)
SHD = {s_: empty(f'shd{s_}', (s_ * .75, 0, 1.9), body) for s_ in (-1, 1)}
TL = [empty(f'tl{k}', ((k - 2) * .27, 0, 1.0), body) for k in range(5)]
PF = [empty(f'pf{k}', (0, 0, 1.6), body) for k in range(7)]
bpy.context.view_layer.update()

# corpo: monte de nuvens em dois andares, cada uma presa ao seu pivô (para inchar e murchar)
spots = ((0, 0, 1.25, .75, .72, .55), (-.5, 0, 1.6, .55, .55, .5), (.5, 0, 1.6, .55, .55, .5), (-.3, 0, 2.0, .5, .5, .45), (.3, 0, 2.0, .5, .5, .45), (-.8, 0, 1.2, .35, .35, .3), (.8, 0, 1.2, .35, .35, .3))
for k, (x, y, z, rx, ry, rz) in enumerate(spots):
    PF[k].location = (x, y, z); bpy.context.view_layer.update()
    sphere(f'puff{k}', (x, y, z), (rx, ry, rz), MIST, sub=4, disp=(.05, .4), parent=PF[k])
# cauda de fiapos que afinam para baixo
for k in range(5):
    cone(f'tail{k}', ((k - 2) * .27, 0, 1.0 - .35), .17 - (k % 2) * .03, .0, .9 - (k % 2) * .15, MIST if k % 2 else MISTD, parent=TL[k], verts=7, flat=False)
# máscara: oval pálida com órbitas vazias, olhos de gelo, boca de queixo móvel e três chifres de névoa
sphere('mask', (0, -.1, 2.55), (.4, .33, .5), MASK, sub=4, parent=headp)
for s_ in (-1, 1):
    sphere(f'orb{s_}', (s_ * .16, -.38, 2.62), (.11, .07, .13), HOLLOW, sub=3, parent=headp)
    sphere(f'eye{s_}', (s_ * .16, -.43, 2.62), (.06, .035, .075), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .17, -.47, 2.65), (.018, .012, .018), GLINT, sub=2, parent=headp)
sphere('nose', (0, -.43, 2.42), (.04, .04, .07), MISTD, sub=2, parent=headp)
sphere('mouth', (0, -.38, 2.22), (.17, .09, .12), HOLLOW, sub=3, parent=headp)
sphere('chin', (0, -.3, 2.12), (.14, .1, .09), MASK, sub=3, parent=jaw)
for i, (x, tl, h) in enumerate(((-.22, -.4, .46), (0, 0, .58), (.22, .4, .46))):
    cone(f'horn{i}', (x, .02, 3.08 + h / 2 - .08), .09, .0, h, MIST, rot=(0, math.radians(tl * 30), 0), parent=headp, verts=6, flat=False)
# mangas de névoa: tubo largo que pende do ombro, com fiapos na ponta
for s_ in (-1, 1):
    tube(f'sleeve{s_}', [(s_ * .75, 0, 1.9), (s_ * 1.0, -.1, 1.55), (s_ * 1.2, -.2, 1.15)], [.26, .2, .14], MIST, parent=SHD[s_])
    for f in (-1, 0, 1):
        cone(f'frg{s_}{f}', (s_ * 1.2 + f * .09, -.22, .98), .07, .0, .3, MISTD, parent=SHD[s_], verts=5, flat=False)
# lascas de gelo em órbita
for i, (x, y, z, h, tl) in enumerate(((-1.2, .2, 2.3, .3, .4), (1.25, -.1, 1.0, .28, -.3), (-.9, -.4, .9, .26, .2), (1.0, .4, 2.6, .3, -.5))):
    cone(f'ice{i}', (x, y, z), .07, .0, h, CRYS, rot=(math.radians(12 * i), math.radians(tl * 50), 0), parent=root, verts=5, flat=True)

root.scale = (R['model']['rootScale'],) * 3
build(R)


def pose(ph, wind=0.0):
    s = math.sin(ph); c = math.cos(ph)
    body.location.z = HOVER + math.sin(ph * 2) * .07
    body.rotation_euler.y = c * .05
    headp.rotation_euler.z = s * .08
    headp.rotation_euler.x = -wind * .12
    jaw.rotation_euler.x = wind * .9
    swell = 1 + wind * .14
    for k, pf in enumerate(PF):
        pf.scale = (swell * (1 + .06 * math.sin(ph * 1.5 + k * 1.7)),) * 3
    for k, tl in enumerate(TL):
        tl.rotation_euler.x = math.sin(ph + k * 1.4) * .25
        tl.rotation_euler.y = math.cos(ph * 1.2 + k) * .18
    for s_ in (-1, 1):
        SHD[s_].rotation_euler.x = s_ * s * .15
        SHD[s_].rotation_euler.y = -s_ * wind * 1.0                  # manga sobe para o lado no grito
        if wind > 0: SHD[s_].rotation_euler.x = -wind * .5


run(a, root, pose)
