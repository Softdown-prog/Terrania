"""Dragão de Gelo Jovem em 3D (ADR 0232, lote 5 do Norte). Números (escala, materiais, registro) em recipes/ice-dragon.recipe.json.

    python scripts/sprites3d/ice_dragon.py -- /tmp/dragon 576 64 all
    python scripts/sprites3d/build_atlas.py /tmp/dragon public/creatures/ice-dragon.png 192 palette
Teste de um quadro: ... -- /tmp/dragon 336 32 test <yaw> <preparo 0..1> <fase em graus>
Dragão esguio de escamas azul-gelo e barriga clara: pescoço em S, cabeça em cunha com dois chifres para trás, espinhos de gelo no dorso, cauda comprida com lâmina de gelo,
duas pernas de garras e duas asas de membrana. Ao andar as asas batem e a cauda balança; no preparo do sopro a cabeça sobe, a boca abre e um cone de cristais de geada cresce diante do focinho.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('ice-dragon')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
SCALE, BELLY, MEMB, BONE, CRYS, CLAW, EYE, GLINT = (M[k] for k in ('scale', 'belly', 'membrane', 'bone', 'crystal', 'claw', 'eye', 'glint'))

root = empty('root', (0, .15, 0))
torso = empty('torso', (0, .1, 1.5), root)
N1 = empty('n1', (0, -.7, 1.8), torso)
N2 = empty('n2', (0, -1.1, 2.4), N1)
headp = empty('head', (0, -1.5, 2.7), N2)
jaw = empty('jaw', (0, -1.78, 2.62), headp)
breath = empty('breath', (0, -2.2, 2.62), headp)
T1 = empty('t1', (0, .85, 1.4), torso)
T2 = empty('t2', (0, 1.5, 1.0), T1)
T3 = empty('t3', (0, 2.0, .7), T2)
HIP = {s_: empty(f'hip{s_}', (s_ * .42, .6, 1.4), root) for s_ in (-1, 1)}
KNE = {s_: empty(f'kne{s_}', (s_ * .46, .35, .85), HIP[s_]) for s_ in (-1, 1)}
ANK = {s_: empty(f'ank{s_}', (s_ * .46, .75, .3), KNE[s_]) for s_ in (-1, 1)}
WING = {s_: empty(f'wing{s_}', (s_ * .4, -.1, 2.0), torso) for s_ in (-1, 1)}
bpy.context.view_layer.update()


def membrane(name, pts, m, parent):
    me = bpy.data.meshes.new(name); me.from_pydata(pts, [], [tuple(range(len(pts)))]); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    md = ob.modifiers.new('sol', 'SOLIDIFY'); md.thickness = .03
    me.materials.append(m)
    for p_ in me.polygons: p_.use_smooth = False
    bpy.context.view_layer.update()
    return P(ob, parent)


# tronco: corpo alongado, peito fundo, barriga clara com placas
merge('body', [sphere('chest', (0, -.25, 1.6), (.68, .8, .66), SCALE, sub=4),
               sphere('mid', (0, .35, 1.45), (.64, .85, .6), SCALE, sub=4),
               sphere('hipb', (0, .85, 1.4), (.56, .6, .5), SCALE, sub=4)], SCALE, parent=torso, voxel=.05, disp=(.03, .3))
sphere('belly', (0, -.05, 1.25), (.36, 1.05, .22), BELLY, sub=4, parent=torso)
for k in range(6):
    sphere(f'plate{k}', (0, -.6 + k * .28, 1.08 - (.02 if k % 2 else 0)), (.27, .13, .06), BELLY, sub=2, parent=torso, flat=True)
# pescoço em S e cabeça de cunha
tube('neck1', [(0, -.6, 1.75), (0, -.85, 2.05), (0, -1.1, 2.4)], [.34, .28, .24], SCALE, parent=N1)
tube('neck2', [(0, -1.1, 2.4), (0, -1.3, 2.62), (0, -1.5, 2.7)], [.24, .21, .2], SCALE, parent=N2)
sphere('skull', (0, -1.65, 2.74), (.26, .38, .22), SCALE, sub=4, parent=headp)
cone('snout', (0, -2.0, 2.7), .17, .09, .55, SCALE, rot=(math.pi / 2, 0, 0), parent=headp, verts=10, flat=False)
sphere('nostril', (0, -2.25, 2.78), (.1, .06, .05), SCALE, sub=2, parent=headp)
for s_ in (-1, 1):
    cone(f'horn{s_}', (s_ * .16, -1.5, 2.95), .07, .0, .45, BONE, rot=(math.radians(-115), 0, s_ * math.radians(14)), parent=headp, verts=6, flat=False)
    sphere(f'eye{s_}', (s_ * .2, -1.82, 2.8), (.055, .08, .055), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .22, -1.87, 2.83), (.014, .02, .014), GLINT, sub=2, parent=headp)
    sphere(f'brow{s_}', (s_ * .2, -1.8, 2.92), (.08, .14, .04), SCALE, sub=2, parent=headp)
# mandíbula inferior com dentes
sphere('jawb', (0, -2.0, 2.52), (.14, .38, .09), BELLY, sub=3, parent=jaw)
for k in range(5):
    for s_ in (-1, 1):
        cone(f'tooth{k}{s_}', (s_ * .11, -1.85 - k * .1, 2.6), .02, .0, .1, CLAW, rot=(0, 0, 0), parent=headp if k % 2 else jaw, verts=4, flat=False)
# espinhos de gelo do pescoço à cauda
for k, (y, z, h) in enumerate(((-.95, 2.3, .26), (-.65, 2.05, .3), (-.2, 2.15, .38), (.25, 2.0, .4), (.7, 1.95, .38), (1.1, 1.88, .3))):
    cone(f'spine{k}', (0, y, z), .08, .0, h, CRYS, rot=(math.radians(-10), 0, 0), parent=torso, verts=5, flat=True)
# cauda: três segmentos que afinam, terminando em lâmina de gelo
tube('tail1', [(0, .85, 1.4), (0, 1.15, 1.2), (0, 1.5, 1.0)], [.36, .3, .24], SCALE, parent=T1)
tube('tail2', [(0, 1.5, 1.0), (0, 1.75, .88), (0, 2.0, .7)], [.24, .18, .14], SCALE, parent=T2)
tube('tail3', [(0, 2.0, .7), (0, 2.25, .6), (0, 2.5, .5)], [.14, .1, .05], SCALE, parent=T3)
cone('blade', (0, 2.72, .45), .1, .0, .5, CRYS, rot=(-math.pi / 2, 0, 0), parent=T3, verts=4, flat=True)
for k, (y, z) in enumerate(((1.2, 1.32), (1.65, 1.1), (2.1, .88))):
    cone(f'tspine{k}', (0, y, z), .06, .0, .2, CRYS, parent=T1 if k == 0 else (T2 if k == 1 else T3), verts=4, flat=True)
# pernas de dragão (andar sobre os dedos), garras
for s_ in (-1, 1):
    tube(f'thigh{s_}', [(s_ * .42, .6, 1.4), (s_ * .47, .5, 1.1), (s_ * .46, .35, .85)], [.36, .3, .2], SCALE, parent=HIP[s_])
    tube(f'shin{s_}', [(s_ * .46, .35, .85), (s_ * .46, .6, .5), (s_ * .46, .72, .14)], [.2, .14, .12], SCALE, parent=KNE[s_])
    sphere(f'foot{s_}', (s_ * .46, .52, .09), (.17, .38, .1), SCALE, sub=3, parent=ANK[s_])
    for f in (-1, 0, 1):
        cone(f'claw{s_}{f}', (s_ * .46 + f * .1, .2, .08), .035, .0, .17, CLAW, rot=(math.pi / 2, 0, 0), parent=ANK[s_], verts=5, flat=False)
# asas: ossos finos + membrana azul-gelo; presas ao ombro, abertas para os lados e erguidas
for s_ in (-1, 1):
    tube(f'arm{s_}', [(s_ * .4, -.1, 2.0), (s_ * .85, -.1, 2.25), (s_ * 1.3, -.05, 2.35)], [.1, .08, .06], BONE, parent=WING[s_])
    tube(f'fa{s_}', [(s_ * 1.3, -.05, 2.35), (s_ * 1.8, -.1, 2.6), (s_ * 2.3, -.15, 2.7)], [.06, .045, .03], BONE, parent=WING[s_])
    for i, tip in enumerate(((s_ * 2.35, .55, 2.15), (s_ * 1.95, 1.05, 1.85), (s_ * 1.35, 1.1, 1.65))):
        tube(f'fng{s_}{i}', [(s_ * 2.3, -.15, 2.7), tip], [.028, .018], BONE, parent=WING[s_]) if i == 0 else tube(f'fng{s_}{i}', [(s_ * 1.8, -.1, 2.6) if i == 1 else (s_ * 1.3, -.05, 2.35), tip], [.028, .018], BONE, parent=WING[s_])
    membrane(f'mem{s_}', [(s_ * .4, -.1, 2.0), (s_ * 1.3, -.05, 2.35), (s_ * 2.3, -.15, 2.7), (s_ * 2.35, .55, 2.15), (s_ * 1.95, 1.05, 1.85), (s_ * 1.35, 1.1, 1.65), (s_ * .45, .8, 1.75)], MEMB, WING[s_])
# cone de geada do sopro: cristais que só aparecem no preparo (a escala do pivô vai de 0 a 1)
import random
rnd = random.Random(7)
for i in range(16):
    d = .12 + (i / 15) * .95; rad = d * .32 * rnd.random()
    th = rnd.random() * math.tau
    cone(f'frost{i}', (math.cos(th) * rad, -2.22 - d, 2.62 + math.sin(th) * rad), .06 + d * .04, .0, .2 + d * .12, CRYS, rot=(math.pi / 2 + rnd.uniform(-.3, .3), rnd.uniform(-.3, .3), 0), parent=breath, verts=5, flat=True)

root.scale = (R['model']['rootScale'],) * 3
build(R)


def pose(ph, wind=0.0):
    s = math.sin(ph); c = math.cos(ph)
    torso.location.z = 1.5 - abs(s) * .04
    torso.rotation_euler.x = s * .03
    N1.rotation_euler.x = -s * .05; N2.rotation_euler.x = s * .05
    headp.rotation_euler.x = 0
    T1.rotation_euler.z = s * .12; T2.rotation_euler.z = s * .2; T3.rotation_euler.z = s * .28
    T1.rotation_euler.x = c * .03
    for s_ in (-1, 1):
        sw = s_ * s
        HIP[s_].rotation_euler.x = sw * .5
        KNE[s_].rotation_euler.x = max(0.0, -sw) * .7
        ANK[s_].rotation_euler.x = max(0.0, sw) * .15
        WING[s_].rotation_euler.y = s_ * (-(.75 + s * .35))     # asas erguidas que batem
    jaw.rotation_euler.x = 0
    if wind > 0:                                            # sopro: cabeça sobe, boca abre, asas abertas, cone de geada
        N2.rotation_euler.x = -wind * .25
        headp.rotation_euler.x = -wind * .1
        jaw.rotation_euler.x = wind * .7
        for s_ in (-1, 1): WING[s_].rotation_euler.y = s_ * (-.4)
    breath.scale = (max(wind, .0001),) * 3


run(a, root, pose)
