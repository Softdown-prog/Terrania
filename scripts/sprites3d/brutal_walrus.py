"""Morsa Brutal em 3D (ADR 0229, lote 3 do Norte). Números (escala, materiais, registro) em recipes/brutal-walrus.recipe.json.

    python scripts/sprites3d/brutal_walrus.py -- /tmp/morsa 480 64 all
    python scripts/sprites3d/build_atlas.py /tmp/morsa public/creatures/brutal-walrus.png 160
Teste de um quadro: ... -- /tmp/morsa 288 32 test <yaw> <preparo 0..1> <fase em graus>
Corpo enorme e enrugado; as nadadeiras da frente sustentam e se arrastam em passos curtos, as de trás vão atrás em leque; no preparo a cabeça avança e as presas descem.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('brutal-walrus')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
FUR, FURL, FURD, TUSK, DARK, EYE, GLINT, WHISK = (M[k] for k in ('fur', 'furl', 'furd', 'tusk', 'dark', 'eye', 'glint', 'whisker'))

root = empty('root', (0, 0, 0))
body = empty('body', (0, 0.1, .8), root)
headp = empty('head', (0, -1.3, .86), body)
SHF = {s_: empty(f'shf{s_}', (s_ * .62, -.55, .55), root) for s_ in (-1, 1)}      # nadadeiras da frente
SHB = {s_: empty(f'shb{s_}', (s_ * .38, 1.2, .4), root) for s_ in (-1, 1)}        # nadadeiras de trás
bpy.context.view_layer.update()

# tronco: peito largo, lombo caído e traseiro mais fino, num só volume enrugado; ventre mais claro
merge('torso', [sphere('core', (0, .3, .82), (.8, 1.35, .72), FUR, sub=4),
                sphere('chest', (0, -.5, .82), (.74, .62, .68), FUR, sub=4),
                sphere('rear', (0, 1.05, .62), (.5, .65, .45), FUR, sub=4)], FUR, parent=body, voxel=.045, disp=(.12, .35))
sphere('belly', (0, .3, .4), (.55, 1.0, .25), FURL, sub=3, parent=body)
locks(body, [(x * .7, y, .9 + .12 * (1 - abs(x))) for x in (-.8, -.4, 0, .4, .8) for y in (-.3, .3, .9)], FURD, L=.14, r=.1, seed=3, down=False)   # dobras do dorso
# cabeça pequena: crânio, focinho largo e bigodudo, bigodes, olhos pequenos e duas presas longas de marfim
sphere('neck', (0, -1.2, .84), (.5, .42, .46), FUR, sub=3, disp=(.05, .4), parent=headp)
sphere('skull', (0, -1.55, .9), (.36, .4, .34), FUR, sub=4, disp=(.03, .5), parent=headp)
sphere('muzzle', (0, -1.9, .72), (.34, .26, .22), FURL, sub=3, parent=headp)
sphere('lipL', (-.17, -2.0, .66), (.2, .2, .17), FURL, sub=3, parent=headp)
sphere('lipR', (.17, -2.0, .66), (.2, .2, .17), FURL, sub=3, parent=headp)
sphere('nose', (0, -2.14, .84), (.1, .07, .06), DARK, sub=2, parent=headp)
for s_ in (-1, 1):
    sphere(f'eye{s_}', (s_ * .27, -1.78, .98), (.05, .045, .05), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .285, -1.81, 1.0), (.014, .01, .014), GLINT, sub=2, parent=headp)
    cone(f'tusk{s_}', (s_ * .2, -2.02, .32), .07, .012, .86, TUSK, rot=(math.radians(8), 0, s_ * math.radians(-4)), parent=headp, verts=10, flat=False)
    for k in range(6):                                              # bigodes: cerdas grossas no focinho
        ang = (k - 2.5) * .22
        cyl(f'wh{s_}{k}', (s_ * (.2 + .06 * k % 3 * .5), -2.05 - .06 * (k % 2), .62 + .03 * (k % 3)), .012, .26, WHISK, rot=(0, math.pi / 2, ang * s_ + s_ * .4), parent=headp, verts=5)
# nadadeiras da frente: braço grosso até o chão, pé achatado que se abre à frente; as de trás, achatadas, em leque
for s_ in (-1, 1):
    e = SHF[s_]
    tube(f'armf{s_}', [(s_ * .62, -.55, .62), (s_ * .78, -.62, .3), (s_ * .84, -.72, .08)], [.26, .2, .13], FUR, parent=e)
    sphere(f'fin{s_}', (s_ * .86, -.88, .05), (.2, .34, .06), FURD, sub=3, parent=e)
    for k in (-1, 0, 1):
        cone(f'nail{s_}{k}', (s_ * (.86 + k * .08), -1.2, .04), .018, .0, .07, DARK, rot=(math.pi / 2, 0, 0), parent=e, verts=5)
    b = SHB[s_]
    sphere(f'finb{s_}', (s_ * .5, 1.75, .1), (.32, .5, .06), FURD, sub=3, parent=b, rot=(0, 0, s_ * .35))
    sphere(f'legb{s_}', (s_ * .42, 1.35, .3), (.24, .4, .26), FUR, sub=3, parent=b)

root.scale = (R['model']['rootScale'],) * 3
build(R)


def pose(ph, wind=0.0):
    s = math.sin(ph); c = math.cos(ph)
    for s_ in (-1, 1):                                              # a da frente alcança e arrasta, a de trás a acompanha em oposição
        SHF[s_].rotation_euler.x = s_ * s * .5
        SHF[s_].location.z = .55 + max(0.0, -s_ * s) * .06
        SHB[s_].rotation_euler.x = -s_ * s * .22
        SHB[s_].rotation_euler.z = s_ * .08 * c
    body.location.z = .8 + abs(s) * .05
    body.rotation_euler.z = s * .025
    body.rotation_euler.x = c * .02
    headp.rotation_euler.x = -c * .03
    headp.location.y = -1.3 + 0
    if wind > 0:                                                    # bote: ergue o peito, a cabeça avança e as presas descem
        for s_ in (-1, 1):
            SHF[s_].rotation_euler.x = -wind * .55
        body.rotation_euler.x = -wind * .12
        body.location.z = .8 + wind * .06
        headp.rotation_euler.x = wind * .45
        headp.location.y = -1.3 - wind * .35
        headp.location.z = .86 + wind * .02


run(a, root, pose)
