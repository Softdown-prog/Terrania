"""Lebre da Neve em 3D (ADR 0225, lote 1 do Norte). Folha: public/creatures/snow-hare.png (célula 112, 1,6 px por unidade do mundo: o modelo aparece ~1,9x maior no jogo (o desenho antigo era desse tamanho)).

    python scripts/sprites3d/snow_hare.py -- /tmp/lebre 336 48 all        # pasta, resolução do quadro (3x a célula = 336), amostras
    python scripts/sprites3d/build_atlas.py /tmp/lebre public/creatures/snow-hare.png 112
Teste de um quadro: ... -- /tmp/lebre 192 32 test <yaw> <preparo 0..1> <fase em graus>
Anda aos saltos (gait hop): o jogo ergue o corpo; aqui se assam só as pernas, as orelhas e o encolher-esticar do corpo.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('snow-hare')                      # escala, materiais e registro moram na receita (recipes/snow-hare.recipe.json)
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
FUR, FURD, EAR, TIP, NOSE, EYE, GLINT = (M[k] for k in ('fur', 'furd', 'ear', 'tip', 'nose', 'eye', 'glint'))

root = empty('root', (0, 0, 0))
body = empty('body', (0, 0.1, .62), root)          # o corpo todo encolhe e estica
headp = empty('head', (0, -.78, .98), body)
earL = empty('earL', (-.17, -.7, 1.12), headp); earR = empty('earR', (.17, -.7, 1.12), headp)
fl = [empty('flL', (-.2, -.5, .62), root), empty('flR', (.2, -.5, .62), root)]     # patas da frente
hl = [empty('hlL', (-.4, .5, .62), root), empty('hlR', (.4, .5, .62), root)]       # patas de trás
bpy.context.view_layer.update()

# corpo: um tronco único e ancas grandes (lebre = traseiro forte); relevo e tufos quebram a superfície lisa
merge('torso', [sphere('core', (0, .12, .64), (.5, 1.0, .5), FUR, sub=4), sphere('chest', (0, -.42, .66), (.44, .5, .46), FUR, sub=4)],
      FUR, parent=body, voxel=.035, disp=(.07, .45))
sphere('belly', (0, .15, .4), (.38, .75, .3), FURD, sub=3, parent=body)
sphere('tail', (0, 1.14, .72), (.26, .26, .26), FUR, sub=4, disp=(.1, .25), parent=body)
locks(body, [(x, -.78 - abs(x) * .1, .5 + abs(x) * .3) for x in (-.3, -.15, 0, .15, .3)], FUR, L=.2, r=.08, seed=4)          # peitilho
locks(body, [(x * .9, y, .98 - abs(x) * .25) for x in (-.3, 0, .3) for y in (-.1, .35, .8)], FUR, L=.18, r=.09, seed=5, down=False)   # dorso
# cabeça: crânio, focinho, nariz, bochechas, olhos com brilho
sphere('skull', (0, -.78, .98), (.31, .36, .31), FUR, sub=4, disp=(.02, .5), parent=body)
sphere('muzzle', (0, -1.1, .9), (.19, .26, .17), FUR, sub=3, parent=body)
sphere('nose', (0, -1.33, .93), (.07, .05, .055), NOSE, sub=2, parent=body)
sphere('cheekL', (-.2, -.95, .86), (.15, .21, .15), FUR, sub=3, parent=body); sphere('cheekR', (.2, -.95, .86), (.15, .21, .15), FUR, sub=3, parent=body)
locks(body, [(s_ * .27, -.98, .8) for s_ in (-1, 1)] + [(s_ * .25, -.85, .72) for s_ in (-1, 1)], FUR, L=.14, r=.06, seed=6)
for s_ in (-1, 1):
    sphere(f'eye{s_}', (s_ * .24, -.9, 1.04), (.07, .06, .075), EYE, sub=3, parent=body)
    sphere(f'gl{s_}', (s_ * .255, -.945, 1.075), (.022, .015, .022), GLINT, sub=2, parent=body)
# orelhas longas com ponta escura e miolo rosado (giram na raiz)
for e, s_ in ((earL, -1), (earR, 1)):
    sphere(f'earout{s_}', (s_ * .18, -.7, 1.62), (.075, .13, .56), FUR, sub=3, parent=e)
    sphere(f'earin{s_}', (s_ * .18, -.74, 1.58), (.045, .06, .46), EAR, sub=3, parent=e)
    sphere(f'eartip{s_}', (s_ * .18, -.7, 2.1), (.07, .08, .13), TIP, sub=3, parent=e)
# pernas: da frente finas; de trás com coxa grande, canela e pé comprido (o jeito da lebre)
for h, s_ in zip(fl, (-1, 1)):
    tube(f'arm{s_}', [(s_ * .2, -.5, .62), (s_ * .2, -.58, .32), (s_ * .2, -.62, .06)], [.12, .075, .06], FUR, parent=h)
    sphere(f'paw{s_}', (s_ * .2, -.66, .05), (.09, .15, .06), FUR, sub=2, parent=h)
for h, s_ in zip(hl, (-1, 1)):
    sphere(f'thigh{s_}', (s_ * .4, .5, .6), (.24, .42, .36), FUR, sub=4, disp=(.03, .5), parent=h)
    tube(f'shin{s_}', [(s_ * .4, .66, .42), (s_ * .4, .86, .22), (s_ * .4, .66, .08)], [.1, .075, .06], FUR, parent=h)
    sphere(f'foot{s_}', (s_ * .4, .58, .055), (.1, .3, .06), FUR, sub=3, parent=h)

build(R)


def pose(ph, wind=0.0):
    s = math.sin(ph); up = max(0.0, s); down = max(0.0, -s)        # up: no ar; down: agachada
    body.location.z = .62 + up * .1 - down * .08
    body.scale = (1 - down * .04, 1 + up * .08 - down * .05, 1 - up * .03 + down * .06)
    body.rotation_euler.x = up * .22 - down * .12                  # nariz sobe na decolagem (x negativo = nariz para cima? ver teste)
    headp.rotation_euler.x = -up * .1 + down * .08
    for e, s_ in ((earL, -1), (earR, 1)):
        e.rotation_euler.x = up * .5 - down * .12                  # orelhas deitam para trás no pulo
        e.rotation_euler.y = s_ * (.08 + up * .05)
    for h in hl: h.rotation_euler.x = up * .8 - down * .35         # pernas de trás se esticam para trás no ar e se dobram na aterrissagem
    for h in fl: h.rotation_euler.x = -up * .5 + down * .15        # da frente recolhem para a frente
    if wind > 0:                                                   # preparo: ergue-se nas patas de trás, patas da frente no alto, orelhas coladas
        body.location.z = .62 + wind * .16
        body.rotation_euler.x = -wind * .45
        for h in hl: h.rotation_euler.x = wind * .2
        for h in fl: h.rotation_euler.x = -wind * 1.1
        for e in (earL, earR): e.rotation_euler.x = wind * .7
        headp.rotation_euler.x = wind * .15


run(a, root, pose)
