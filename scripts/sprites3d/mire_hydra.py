"""Hidra de Lodo em 3D (ADR 0253, pântano do Sul). Números (escala, materiais, registro) em recipes/mire-hydra.recipe.json.

    python scripts/sprites3d/mire_hydra.py -- /tmp/hydra 576 48 all
    python scripts/sprites3d/build_atlas.py /tmp/hydra public/creatures/mire-hydra.png 192 palette=160
Teste de um quadro: ... -- /tmp/hydra 288 32 test <yaw> <preparo 0..1> <fase em graus>
Corpo baixo de réptil coberto de lodo, quatro patas grossas, cauda comprida, espinhos nas costas e três pescoços com cabeça de presas longas e olhos amarelos.
Anda em passo curto com os pescoços balançando em fases diferentes; preparo: a cabeça do meio recua e abre a boca (baba tóxica), as laterais abaixam.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('mire-hydra')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
SCALE, SCALEL, SCALED, BELLY, MUD, EYE, FANG, MOUTH, SPIKE, GLINT, DROOL = (M[k] for k in ('scale', 'scalel', 'scaled', 'belly', 'mud', 'eye', 'fang', 'mouth', 'spike', 'glint', 'drool'))

def O(b, p):
    return (b[0] + p[0], b[1] + p[1], b[2] + p[2])


root = empty('root', (0, 0, 0))
body = empty('body', (0, 0, 0), root)

# corpo, cauda e barriga
merge('torso', [sphere('b1', (0, .3, 1.35), (1.45, 2.0, 1.0), SCALE, sub=4), sphere('b2', (0, -1.05, 1.55), (1.05, .9, .85), SCALE, sub=4), sphere('b3', (0, 1.7, 1.2), (1.1, 1.2, .8), SCALE, sub=4),
                sphere('b4', (0, 2.8, .95), (.7, .9, .55), SCALE, sub=3), sphere('b5', (0, 3.6, .72), (.45, .7, .36), SCALE, sub=3), sphere('b6', (0, 4.3, .55), (.28, .55, .24), SCALE, sub=3)],
      SCALE, parent=body, voxel=.04, disp=(.06, .5))
sphere('belly', (0, .2, .85), (1.0, 1.9, .48), BELLY, sub=4, parent=body)
for k in range(14):                                                    # placas escuras nas costas e espinhos
    y = -.9 + k * .42; z = 2.1 - abs(y - .3) * .13 - max(0, y - 2.0) * .35
    sphere(f'pl{k}', (0, y, z), (.38 - k * .012, .22, .18), SCALED, sub=2, parent=body)
    cone(f'sp{k}', (0, y, z + .1), .09, .0, .45 - k * .018, SPIKE, parent=body, verts=5)
for k, (x, y, z, r) in enumerate(((-.9, .6, 1.9, .3), (.85, 1.2, 1.8, .26), (-.6, 2.0, 1.5, .24), (.7, -.2, 2.0, .24), (-1.1, 1.4, 1.2, .22), (1.05, .3, 1.3, .22))):
    sphere(f'mud{k}', (x, y, z), (r, r * 1.2, r * .5), MUD, sub=3, parent=body, disp=(.04, .3))

# patas: quadril/ombro que gira para o passo; patas grossas com garras
LEGS = {}
for key, (sx, y) in {'fl': (-1, -.85), 'fr': (1, -.85), 'bl': (-1, 1.45), 'br': (1, 1.45)}.items():
    B = (sx * 1.2, y, 1.15); hp = empty(f'leg{key}', B, body); LEGS[key] = hp
    sphere(f'lt{key}', B, (.5, .55, .6), SCALE, sub=3, parent=hp)
    tube(f'll{key}', [O(B, p) for p in ((0, 0, 0), (sx * .22, -.1, -.55), (sx * .26, 0, -1.1))], [.42, .3, .26], SCALE, parent=hp, res=8)
    sphere(f'lf{key}', O(B, (sx * .26, -.12, -1.1)), (.4, .5, .18), MUD, sub=3, parent=hp)
    for j in range(3):
        cone(f'cl{key}{j}', O(B, (sx * .26 + (j - 1) * .16, -.5, -1.12)), .07, .0, .3, FANG, rot=(math.pi / 2 + .2, 0, 0), parent=hp, verts=5)

# três pescoços: grupo que balança a partir da base; cada um com cabeça, olhos, presas e mandíbula
NECKS = []
for i, (bx, by, bz, lat, rise, fwd, sc) in enumerate(((0, -1.4, 1.9, 0, 3.2, -1.6, 1.0), (-.9, -1.2, 1.75, -1, 2.5, -1.3, .86), (.9, -1.2, 1.75, 1, 2.5, -1.3, .86))):
    B = (bx, by, bz); nk = empty(f'neck{i}', B, body)
    jw = empty(f'jaw{i}', O(B, (lat * .62, fwd - .55 * sc, rise - .08 * sc)), nk)
    pts = [O(B, p) for p in ((0, 0, 0), (lat * .25, fwd * .1, rise * .35), (lat * .55, fwd * .45, rise * .75), (lat * .6, fwd * .8, rise * .95), (lat * .6, fwd, rise))]
    tube(f'nk{i}', pts, [.62 * sc, .5 * sc, .38 * sc, .32 * sc, .34 * sc], SCALE, parent=nk, res=12)
    for j, (px, py, pz) in enumerate(pts[1:4]):
        sphere(f'nr{i}{j}', (px, py - .12, pz + .1), (.34 * sc, .2 * sc, .26 * sc), SCALEL, sub=2, parent=nk)
    hx, hy, hz = bx + lat * .62, by + fwd, bz + rise
    sphere(f'hd{i}', (hx, hy - .15, hz + .1), (.5 * sc, .75 * sc, .4 * sc), SCALE, sub=4, parent=nk, disp=(.02, .3))
    sphere(f'sn{i}', (hx, hy - .75 * sc, hz + .02), (.34 * sc, .5 * sc, .27 * sc), SCALE, sub=3, parent=nk)
    sphere(f'cr{i}', (hx, hy + .15 * sc, hz + .3 * sc), (.3 * sc, .5 * sc, .16 * sc), SCALED, sub=3, parent=nk)
    for s_ in (-1, 1):
        sphere(f'ey{i}{s_}', (hx + s_ * .3 * sc, hy - .22 * sc, hz + .27 * sc), (.12 * sc, .1 * sc, .12 * sc), EYE, sub=3, parent=nk)
        sphere(f'gl{i}{s_}', (hx + s_ * .27 * sc, hy - .3 * sc, hz + .33 * sc), (.03 * sc, .02 * sc, .03 * sc), GLINT, sub=2, parent=nk)
        sphere(f'br{i}{s_}', (hx + s_ * .3 * sc, hy - .15 * sc, hz + .38 * sc), (.18 * sc, .22 * sc, .07 * sc), SCALED, sub=2, parent=nk, rot=(0, 0, s_ * .3))
        cone(f'fg{i}{s_}', (hx + s_ * .2 * sc, hy - 1.0 * sc, hz - .1 * sc), .06 * sc, .0, .38 * sc, FANG, rot=(math.pi, 0, 0), parent=nk, verts=5)
    sphere(f'mo{i}', (hx, hy - .95 * sc, hz - .08 * sc), (.3 * sc, .5 * sc, .1 * sc), MOUTH, sub=3, parent=jw)
    sphere(f'jw{i}', (hx, hy - .75 * sc, hz - .22 * sc), (.3 * sc, .55 * sc, .13 * sc), SCALE, sub=3, parent=jw)
    for s_ in (-1, 1):
        cone(f'lf{i}{s_}', (hx + s_ * .17 * sc, hy - 1.05 * sc, hz - .1 * sc), .05 * sc, .0, .3 * sc, FANG, parent=jw, verts=5)
    NECKS.append((nk, jw, i))
bpy.context.view_layer.update()
build(R)


def pose(ph, wind=0.0):
    standing = (ph == 0.0 and wind == 0.0)
    body.location.z = 0.0 if standing else abs(math.sin(ph)) * .09
    body.rotation_euler.z = 0.0 if standing else math.sin(ph) * .035
    for key, hp in LEGS.items():
        grp = 0 if key in ('fl', 'br') else math.pi
        st = 0.0 if standing else math.sin(ph + grp) + .3 * math.sin(2 * (ph + grp))
        hp.rotation_euler.x = st * .42
        hp.location.z = 0.0 if standing else max(0.0, st) * .2
    for nk, jw, i in NECKS:
        sway = 0.0 if standing else math.sin(ph + i * 2.1) + .3 * math.sin(2 * (ph + i * 2.1))
        nk.rotation_euler.z = sway * .16
        nk.rotation_euler.x = (0.0 if standing else math.cos(ph + i * 2.1) * .07)
        jw.rotation_euler.x = 0.0
        jw.scale = (1, 1, 1)
        if i == 0:
            nk.rotation_euler.x += wind * .25                      # a cabeça do meio recua para o bote
            jw.rotation_euler.x = wind * .65
            jw.scale = (1, 1 + wind * .3, 1 + wind * 2.4)
        else:
            nk.rotation_euler.x += -wind * .15                    # as laterais abaixam


run(a, root, pose)
