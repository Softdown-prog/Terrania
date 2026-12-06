"""Aranha das Raízes em 3D (ADR 0238, lote 2 do Centro). Números (escala, materiais, registro) em recipes/root-spider.recipe.json.

    python scripts/sprites3d/root_spider.py -- /tmp/aranha 384 48 all
    python scripts/sprites3d/build_atlas.py /tmp/aranha public/creatures/root-spider.png 128 palette
Teste de um quadro: ... -- /tmp/aranha 288 32 test <yaw> <preparo 0..1> <fase em graus>
Cefalotórax de carapaça com oito olhos, quelíceras com presas, abdômen peludo com o desenho de raízes e um tufo de musgo nas costas, e oito patas de dois ossos
(quatro de cada lado) com cinemática inversa: o joelho sobe alto e o pé desce até o apoio. Anda em tetrápode alternado; parada fica em pé sobre as oito;
no preparo ergue as patas da frente e abre as quelíceras. As patas são refeitas a cada quadro (ficam presas ao `root`).
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from mathutils import Matrix

R = recipe('root-spider')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
FUR, SHELL, SHELLH, LEG, LEGL, ROOT, MOSS, TOOTH, EYE, DARK, GLINT = (M[k] for k in ('fur', 'shell', 'shellh', 'leg', 'legl', 'root', 'moss', 'tooth', 'eye', 'dark', 'glint'))

BODY_Z = .72
HIP_Y = (-.6, -.38, -.16, .06)                     # onde cada par de patas nasce no cefalotórax (y)
FOOT_Y = (-1.1, -.5, .22, .95)                      # onde cada par apoia o pé (y) e o quanto abre para o lado
FOOT_X = (1.0, 1.25, 1.25, 1.1)
UPPER, LOWER = .85, 1.2

root = empty('root', (0, 0, 0))
body = empty('body', (0, 0, BODY_Z), root)
headp = empty('head', (0, -.7, BODY_Z + .02), body)
chel = {s_: empty(f'chel{s_}', (s_ * .1, -.98, BODY_Z - .02), headp) for s_ in (-1, 1)}
bpy.context.view_layer.update()

# cefalotórax: carapaça abaulada com placa mais clara no dorso
merge('thorax', [sphere('t1', (0, -.34, BODY_Z), (.46, .56, .34), SHELL, sub=4), sphere('t2', (0, -.74, BODY_Z - .02), (.34, .34, .3), SHELL, sub=4)],
      SHELL, parent=body, voxel=.03, disp=(.03, .4))
sphere('plate', (0, -.4, BODY_Z + .17), (.3, .38, .17), SHELLH, sub=3, parent=body)
# abdômen: grande, de pelo curto, com o desenho de raízes e o tufo de musgo
AC, AR = (0, .5, BODY_Z + .1), (.58, .72, .52)
merge('abdomen', [sphere('a1', AC, AR, FUR, sub=4)], FUR, parent=body, voxel=.035, disp=(.05, .35))
sphere('pedicel', (0, .0, BODY_Z), (.14, .14, .13), SHELL, sub=3, parent=body)
for k, xo in enumerate((-.34, -.12, .12, .34)):
    pts = []
    for t in (0.05, .3, .55, .8, .95):
        y = AC[1] - AR[1] * .85 + t * AR[1] * 1.55
        v = 1 - ((y - AC[1]) / AR[1]) ** 2 - (xo / AR[0]) ** 2
        z = AC[2] + AR[2] * math.sqrt(max(v, .02)) + .012
        pts.append((xo + math.sin(t * 5 + k) * .05, y, z))
    tube(f'rt{k}', pts, [.028, .034, .03, .026, .02], ROOT, parent=body, res=8)
for k, (x, y, z, r) in enumerate(((0, .45, AC[2] + .5, .2), (.14, .62, AC[2] + .5, .16), (-.12, .7, AC[2] + .46, .15), (.05, .82, AC[2] + .36, .13), (-.2, .52, AC[2] + .46, .12))):
    sphere(f'moss{k}', (x, y, z), (r, r, r * .8), MOSS, sub=3, parent=body, disp=(.04, .12))
cone('spin', (0, 1.17, BODY_Z + .02), .08, .03, .16, DARK, rot=(-math.pi / 2, 0, 0), parent=body, verts=8, flat=False)
# cabeça: oito olhos (dois grandes na frente, seis menores acima), palpos e quelíceras com presas
for s_ in (-1, 1):
    sphere(f'eyeA{s_}', (s_ * .11, -1.0, BODY_Z + .14), (.05, .04, .05), EYE, sub=3, parent=headp)
    sphere(f'glA{s_}', (s_ * .12, -1.035, BODY_Z + .16), (.014, .01, .014), GLINT, sub=2, parent=headp)
    for k, (ex, ey, ez, er) in enumerate(((.2, -.9, .2, .034), (.07, -.92, .26, .03), (.27, -.78, .2, .03))):
        sphere(f'eye{s_}{k}', (s_ * ex, ey, BODY_Z + ez), (er, er, er), EYE, sub=2, parent=headp)
    tube(f'palp{s_}', [(s_ * .2, -.9, BODY_Z - .06), (s_ * .27, -1.1, BODY_Z - .14), (s_ * .2, -1.28, BODY_Z - .2)], [.04, .035, .03], LEG, parent=headp)
    c = chel[s_]
    sphere(f'cb{s_}', (s_ * .1, -1.0, BODY_Z - .02), (.075, .1, .1), SHELL, sub=3, parent=c)
    cone(f'fang{s_}', (s_ * .1, -1.08, BODY_Z - .17), .03, .0, .17, TOOTH, rot=(math.pi + .3, 0, 0), parent=c, verts=6, flat=False)

build(R)
LEGS = []                                          # peças das patas do quadro atual (apagadas e refeitas por pose())


def ik_knee(H, F, up_len=UPPER, lo_len=LOWER):
    """Joelho de uma pata de dois ossos: no plano do quadril, do pé e da vertical, dobrado para cima e para fora."""
    h = Vector(H); f = Vector(F); d = (f - h)
    dist = max(d.length, 1e-6)
    if dist > up_len + lo_len - .02: dist = up_len + lo_len - .02; f = h + d.normalized() * dist; d = f - h
    dirn = d.normalized()
    z = Vector((0, 0, 1)); perp = (z - dirn * z.dot(dirn)).normalized()
    along = (up_len ** 2 - lo_len ** 2 + dist ** 2) / (2 * dist)
    height = math.sqrt(max(up_len ** 2 - along ** 2, 0))
    return h + dirn * along + perp * height, f


def adopt(ob):
    """Prende a peça ao `root` SEM compensar o giro atual dele (o kit gira o root antes de chamar pose()): assim a pata gira junto nas outras vistas."""
    ob.parent = root; ob.matrix_parent_inverse = Matrix.Identity(4); return ob


def clear_legs():
    for ob in LEGS:
        bpy.data.objects.remove(ob, do_unlink=True)
    LEGS.clear()


def leg(s_, i, foot, far):
    mt = LEGL if not far else LEG
    H = (s_ * .34, HIP_Y[i] + body.location.y, BODY_Z - .02 + (body.location.z - BODY_Z))
    K, F = ik_knee(H, foot)
    LEGS.append(adopt(tube(f'fe{s_}{i}', [H, tuple((Vector(H) + K) / 2 + Vector((0, 0, .03))), tuple(K)], [.1, .08, .065], LEG, res=8)))
    LEGS.append(adopt(tube(f'ti{s_}{i}', [tuple(K), tuple((K + F) / 2), tuple(F)], [.065, .045, .026], LEG, res=8)))
    LEGS.append(adopt(sphere(f'kn{s_}{i}', tuple(K), (.065, .065, .065), LEGL, sub=2)))
    LEGS.append(adopt(cone(f'cl{s_}{i}', (F[0], F[1], F[2] + .02), .026, .0, .1, DARK, rot=(0, 0, 0), verts=5, flat=False)))


def pose(ph, wind=0.0):
    clear_legs()
    standing = (ph == 0.0 and wind == 0.0)
    body.location.z = BODY_Z - wind * .1
    body.rotation_euler.x = wind * .1
    for s_ in (-1, 1):
        for i in range(4):
            off = ((i + (1 if s_ > 0 else 0)) % 2) * math.pi
            ang = ph + off + i * .35
            dy = 0.0 if standing else math.sin(ang) * .2
            lift = 0.0 if standing else max(0.0, math.cos(ang)) * .26
            fx = s_ * FOOT_X[i] + s_ * lift * .15
            fy = FOOT_Y[i] + dy
            fz = .02 + lift
            if wind > 0 and i == 0:                 # ergue as patas da frente: o pé sobe e vai para a frente
                fz += wind * .6; fy -= wind * .2; fx = s_ * (FOOT_X[i] - wind * .3)
            if wind > 0 and i == 1:
                fz += wind * .25; fy -= wind * .15
            leg(s_, i, (fx, fy, fz), far=(s_ > 0))
    headp.rotation_euler.x = -wind * .08
    for c in chel.values():
        c.rotation_euler.x = -wind * .45


run(a, root, pose)
