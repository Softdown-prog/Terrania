"""Cobra-Cipó em 3D (ADR 0238, lote 2 do Centro). Números (escala, materiais, registro) em recipes/vine-snake.recipe.json.

    python scripts/sprites3d/vine_snake.py -- /tmp/cobra 480 48 all
    python scripts/sprites3d/build_atlas.py /tmp/cobra public/creatures/vine-snake.png 160 palette
Teste de um quadro: ... -- /tmp/cobra 288 32 test <yaw> <preparo 0..1> <fase em graus>
Corpo comprido em S com escamas verdes, losangos escuros no dorso, barriga amarelada e folhas e gavinhas brotando das costas, que a deixam parecida com um cipó.
O corpo é refeito a cada quadro ao longo de uma onda que anda com a fase (fase 0 = parada, em S). No preparo arqueia o pescoço, abre a boca (presas) e solta a língua.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from mathutils import Matrix

R = recipe('vine-snake')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
SKIN, BELLY, DIAMOND, LEAF, LEAFL, TONGUE, TOOTH, MOUTH, EYE, PUPIL, GLINT = (M[k] for k in ('skin', 'belly', 'diamond', 'leaf', 'leafl', 'tongue', 'tooth', 'mouth', 'eye', 'pupil', 'glint'))

N = 20                                         # pontos da espinha, da cauda (0) à cabeça (N-1)
LENGTH = 3.3
AMP = .3

root = empty('root', (0, 0, 0))
headp = empty('head', (0, 0, 0), root)
jaw = empty('jaw', (0, -.1, -.05), headp)
tongue = empty('tongue', (0, -.62, 0), headp)
bpy.context.view_layer.update()
PARTS = []                                     # peças do corpo do quadro atual (apagadas e refeitas por pose())


def adopt(ob):
    """Prende a peça ao `root` SEM compensar o giro atual dele (o kit gira o root antes de chamar pose()): assim a peça gira junto nas outras vistas."""
    ob.parent = root; ob.matrix_parent_inverse = Matrix.Identity(4); return ob


def smooth(a0, a1, x):
    t = max(0.0, min(1.0, (x - a0) / (a1 - a0))); return t * t * (3 - 2 * t)


def radius(t):
    return .035 + .275 * math.sin(min(1.0, t * 1.15) * math.pi * .55)


# cabeça (em coordenadas locais; `headp` leva ela para a ponta do corpo): crânio em cunha, focinho, olhos amarelos com fenda, presas e língua bifurcada
sphere('skull', (0, -.02, .02), (.27, .4, .2), SKIN, sub=4, parent=headp)
sphere('snout', (0, -.36, -.02), (.18, .24, .13), SKIN, sub=3, parent=headp)
sphere('browL', (-.15, -.1, .16), (.07, .16, .05), DIAMOND, sub=2, parent=headp)
sphere('browR', (.15, -.1, .16), (.07, .16, .05), DIAMOND, sub=2, parent=headp)
sphere('chinb', (0, -.04, -.12), (.2, .34, .08), BELLY, sub=3, parent=headp)
sphere('mouthin', (0, -.3, -.06), (.12, .22, .03), MOUTH, sub=2, parent=headp)
sphere('lower', (0, -.2, -.1), (.17, .3, .06), SKIN, sub=3, parent=jaw)
for s_ in (-1, 1):
    sphere(f'eye{s_}', (s_ * .2, -.14, .08), (.06, .07, .06), EYE, sub=3, parent=headp)
    sphere(f'pup{s_}', (s_ * .245, -.15, .09), (.012, .04, .05), PUPIL, sub=2, parent=headp)
    sphere(f'gl{s_}', (s_ * .24, -.19, .12), (.013, .01, .013), GLINT, sub=2, parent=headp)
    cone(f'fang{s_}', (s_ * .08, -.42, -.12), .018, .0, .16, TOOTH, rot=(math.pi, 0, 0), parent=headp, verts=6, flat=False)
    tube(f'tg{s_}', [(0, 0, 0), (s_ * .03, -.2, 0), (s_ * .11, -.36, 0)], [.014, .012, .008], TONGUE, parent=tongue, res=6)
tube('tg', [(0, 0, 0), (0, -.24, 0)], [.018, .014], TONGUE, parent=tongue, res=6)
build(R)


def at(t, ph, wind):
    """Ponto da espinha em t (0 cauda, 1 cabeça): a onda lateral e a vertical andam com a fase; o pescoço sobe, e arqueia para trás no golpe."""
    y = LENGTH / 2 + .3 - t * LENGTH + wind * .45 * smooth(.55, 1, t)
    x = AMP * math.sin(t * 10.0 - ph) * (1 - .45 * t)
    z = radius(t) + .07 * math.sin(t * 10.0 - ph + 1.3) + .4 * smooth(.7, 1, t) + wind * .75 * smooth(.45, 1, t)
    return Vector((x, y, max(z, radius(t) * .9)))


def clear():
    for ob in PARTS:
        bpy.data.objects.remove(ob, do_unlink=True)
    PARTS.clear()


def pose(ph, wind=0.0):
    clear()
    pts = [at(k / (N - 1), ph, wind) for k in range(N)]
    rad = [radius(k / (N - 1)) for k in range(N)]
    PARTS.append(adopt(tube('body', [tuple(p) for p in pts], rad, SKIN, res=8)))
    PARTS.append(adopt(tube('bellyt', [tuple(p - Vector((0, 0, r * .55))) for p, r in zip(pts, rad)], [r * .72 for r in rad], BELLY, res=6)))
    for k in range(2, N - 3, 2):                                   # losangos escuros no dorso
        t = k / (N - 1); d = pts[k + 1] - pts[k - 1]; yaw = math.atan2(d.x, -d.y)
        p = pts[k]; r = rad[k]
        PARTS.append(adopt(sphere(f'dm{k}', (p.x, p.y, p.z + r * .86), (r * .62, r * .55, r * .13), DIAMOND, sub=2, rot=(0, 0, yaw))))
    # folhas brotando do dorso, de lados alternados
    for j, k in enumerate(range(3, N - 4, 3)):
        side = 1 if j % 2 else -1
        p = pts[k]; r = rad[k]; d = pts[k + 1] - pts[k - 1]; yaw = math.atan2(d.x, -d.y)
        mt = LEAF if j % 2 else LEAFL
        PARTS.append(adopt(sphere(f'lf{k}', (p.x + side * .11, p.y, p.z + r + .12), (.05, .19, .11), mt, sub=3, rot=(0, side * .75, yaw))))
    for k, side in ((6, 1), (12, -1)):                             # gavinhas de cipó que saem das costas
        p = pts[k]; r = rad[k]
        PARTS.append(adopt(tube(f'tend{k}', [(p.x, p.y, p.z + r), (p.x + side * .12, p.y + .06, p.z + r + .3), (p.x + side * .22, p.y - .02, p.z + r + .5), (p.x + side * .12, p.y - .1, p.z + r + .62)],
                          [.03, .024, .018, .01], LEAF, res=6)))
    # cabeça na ponta do corpo, virada para onde a espinha aponta
    hp = pts[-1]; d = pts[-1] - pts[-3]
    headp.location = (hp.x, hp.y, hp.z + .02)
    headp.rotation_euler = (-math.atan2(d.z, math.hypot(d.x, d.y)) * .6 - wind * .35, 0, math.atan2(d.x, -d.y))
    jaw.rotation_euler.x = wind * .6
    tongue.scale = (1, 1, 1) if wind == 0 else (1, 1 + wind * .9, 1)
    tongue.rotation_euler.x = wind * .15


run(a, root, pose)
