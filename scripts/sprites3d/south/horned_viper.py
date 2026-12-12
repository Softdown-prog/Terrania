"""Víbora-de-Chifre Comum, CH Blender: escamas de areia, dois chifres e onda lateral baixa."""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kit import *
from mathutils import Matrix

R = recipe('horned-viper')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
SKIN, BELLY, DIAMOND, HORN, TONGUE, TOOTH, MOUTH, EYE, PUPIL, GLINT = (M[k] for k in ('skin', 'belly', 'diamond', 'horn', 'tongue', 'tooth', 'mouth', 'eye', 'pupil', 'glint'))

N = 20                                         # pontos da espinha, da cauda (0) à cabeça (N-1)
LENGTH = 2.6
AMP = .56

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
sphere('skull', (0, -.02, .02), (.33, .40, .22), SKIN, sub=4, parent=headp)
sphere('snout', (0, -.36, -.02), (.22, .25, .13), SKIN, sub=3, parent=headp)
sphere('browL', (-.15, -.1, .16), (.07, .16, .05), DIAMOND, sub=2, parent=headp)
sphere('browR', (.15, -.1, .16), (.07, .16, .05), DIAMOND, sub=2, parent=headp)
sphere('chinb', (0, -.04, -.12), (.2, .34, .08), BELLY, sub=3, parent=headp)
sphere('mouthin', (0, -.3, -.06), (.12, .22, .03), MOUTH, sub=2, parent=headp)
sphere('lower', (0, -.2, -.1), (.17, .3, .06), SKIN, sub=3, parent=jaw)
for s_ in (-1, 1):
    sphere(f'eye{s_}', (s_ * .245, -.14, .11), (.06, .07, .06), EYE, sub=3, parent=headp)
    sphere(f'pup{s_}', (s_ * .293, -.15, .12), (.012, .04, .05), PUPIL, sub=2, parent=headp)
    sphere(f'gl{s_}', (s_ * .29, -.19, .145), (.013, .01, .013), GLINT, sub=2, parent=headp)
    cone(f'horn{s_}', (s_ * .26, -.16, .34), .117, .004, .43, HORN,
         rot=(-.15, s_*.30, 0), parent=headp, verts=9, flat=False, bevel=.012)
    cone(f'fang{s_}', (s_ * .08, -.42, -.12), .018, .0, .16, TOOTH, rot=(math.pi, 0, 0), parent=headp, verts=6, flat=False)
    tube(f'tg{s_}', [(0, 0, 0), (s_ * .03, -.2, 0), (s_ * .11, -.36, 0)], [.014, .012, .008], TONGUE, parent=tongue, res=6)
tube('tg', [(0, 0, 0), (0, -.24, 0)], [.018, .014], TONGUE, parent=tongue, res=6)
build(R)


def at(t, ph, wind):
    """Ponto da espinha em t (0 cauda, 1 cabeça): a onda lateral e a vertical andam com a fase; o pescoço sobe, e arqueia para trás no golpe."""
    y = LENGTH / 2 + .3 - t * LENGTH + wind * .45 * smooth(.55, 1, t)
    x = AMP * math.sin(t * 10.0 - ph) * (1 - .45 * t)
    z = radius(t) + .07 * math.sin(t * 10.0 - ph + 1.3) + .93 * smooth(.54, 1, t) + wind * .42 * smooth(.45, 1, t)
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
    # Escamas dorsais mais largas e placas de flanco alternadas, sem ornamentos de cipó.
    for j, k in enumerate(range(3, N - 3, 2)):
        side = 1 if j % 2 else -1
        p = pts[k]; r = rad[k]
        d = pts[k + 1] - pts[k - 1]; yaw = math.atan2(d.x, -d.y)
        PARTS.append(adopt(sphere(f'flank{k}', (p.x + side*r*.81, p.y, p.z + r*.33),
                                  (r*.19, r*.58, r*.34), DIAMOND, sub=2, rot=(0,0,yaw))))
    # cabeça na ponta do corpo, virada para onde a espinha aponta
    hp = pts[-1]; d = pts[-1] - pts[-3]
    headp.location = (hp.x, hp.y, hp.z + .02)
    headp.rotation_euler = (-math.atan2(d.z, math.hypot(d.x, d.y)) * .24 - wind * .28, 0, math.atan2(d.x, -d.y))
    jaw.rotation_euler.x = wind * .6
    tongue.scale = (1, 1, 1) if wind == 0 else (1, 1 + wind * .9, 1)
    tongue.rotation_euler.x = wind * .15


run(a, root, pose)
