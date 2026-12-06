"""Besouro de Raiz em 3D (ADR 0238, lote 2 do Centro). Números (escala, materiais, registro) em recipes/root-beetle.recipe.json.

    python scripts/sprites3d/root_beetle.py -- /tmp/besouro 384 48 all
    python scripts/sprites3d/build_atlas.py /tmp/besouro public/creatures/root-beetle.png 128 palette
Teste de um quadro: ... -- /tmp/besouro 288 32 test <yaw> <preparo 0..1> <fase em graus>
Casco em cúpula de élitros marrom-escuros com a costura no meio, estrias que seguem a curva e musgo nas dobras; pronoto (placa do pescoço); cabeça com olhos de facetas,
antenas de clava e duas mandíbulas dentadas que abrem no golpe; seis patas de dois ossos por cinemática inversa (tripés alternados), refeitas a cada quadro.
Parado fica em pé sobre as seis; no preparo ergue a frente e abre as mandíbulas.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from mathutils import Matrix

R = recipe('root-beetle')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
SHELL, SHELLH, PRON, GROOVE, HEAD, LEG, LEGL, MAND, CLUB, MOSS, EYE, DARK, GLINT = (M[k] for k in ('shell', 'shellh', 'pron', 'groove', 'head', 'leg', 'legl', 'mand', 'club', 'moss', 'eye', 'dark', 'glint'))

BODY_Z = .64
HIP_Y = (-.62, -.1, .46)
FOOT_Y = (-.92, -.12, .78)
FOOT_X = (.98, 1.12, .98)
UPPER, LOWER = .58, .78

root = empty('root', (0, 0, 0))
rig = empty('rig', (0, 0, 0), root)                     # carrega o modelo deslocado em y para ele ficar centrado na célula em todas as vistas
body = empty('body', (0, 0, BODY_Z), rig)
headp = empty('head', (0, -1.1, BODY_Z - .05), body)
mand = {s_: empty(f'mand{s_}', (s_ * .13, -1.5, BODY_Z - .12), headp) for s_ in (-1, 1)}
ant = {s_: empty(f'ant{s_}', (s_ * .13, -1.45, BODY_Z + .1), headp) for s_ in (-1, 1)}
bpy.context.view_layer.update()

# casco: cúpula de élitros, costura no meio, estrias nas laterais, musgo nas dobras
EC, ER = (0, .42, BODY_Z + .05), (.78, 1.08, .62)
merge('elytra', [sphere('e1', EC, ER, SHELL, sub=4)], SHELL, parent=body, voxel=.03, disp=(.025, .5))
sphere('rim', (0, .42, BODY_Z - .2), (.82, 1.1, .3), SHELL, sub=3, parent=body)


def on_dome(x, y, lift=.012):
    v = 1 - ((y - EC[1]) / ER[1]) ** 2 - (x / ER[0]) ** 2
    return (x, y, EC[2] + ER[2] * math.sqrt(max(v, .015)) + lift)


for xo, w in ((0.0, .028), (-.28, .018), (.28, .018), (-.52, .016), (.52, .016)):      # costura e estrias
    pts = [on_dome(xo * (1 - .35 * abs((y - EC[1]) / ER[1]) ** 2), y) for y in [EC[1] - ER[1] * .88 + k * ER[1] * 1.76 / 6 for k in range(7)]]
    tube(f'str{xo}', pts, [w] * 7, GROOVE, parent=body, res=6)
for k, (x, y, r) in enumerate(((-.5, .0, .15), (.55, .3, .14), (-.35, .85, .16), (.3, .95, .12), (.0, -.35, .1), (.62, -.15, .1))):
    px, py, pz = on_dome(x, y, .0)
    sphere(f'moss{k}', (px, py, pz), (r, r, r * .45), MOSS, sub=3, parent=body, disp=(.03, .12))
# pronoto (placa do pescoço) e cabeça
merge('pron', [sphere('p1', (0, -.74, BODY_Z + .05), (.62, .4, .4), PRON, sub=4)], PRON, parent=body, voxel=.03, disp=(.02, .5))
sphere('head', (0, -1.18, BODY_Z - .03), (.34, .32, .27), HEAD, sub=4, parent=headp)
sphere('clyp', (0, -1.42, BODY_Z - .08), (.26, .12, .16), HEAD, sub=3, parent=headp)
for s_ in (-1, 1):
    sphere(f'eye{s_}', (s_ * .27, -1.22, BODY_Z + .05), (.09, .12, .1), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .3, -1.28, BODY_Z + .09), (.02, .015, .02), GLINT, sub=2, parent=headp)
    m_ = mand[s_]
    tube(f'md{s_}', [(s_ * .13, -1.5, BODY_Z - .12), (s_ * .26, -1.7, BODY_Z - .1), (s_ * .16, -1.92, BODY_Z - .12)], [.07, .06, .02], MAND, parent=m_, res=6)
    for k, t in enumerate((.4, .75)):
        cone(f'mt{s_}{k}', (s_ * (.26 - .05 * k), -1.62 - k * .17, BODY_Z - .08), .028, .0, .1, MAND, rot=(0, math.pi * s_ * .5 * -1, 0), parent=m_, verts=5, flat=False)
    c = ant[s_]                                                          # antena: haste curta e clava de três placas
    tube(f'an{s_}', [(s_ * .13, -1.45, BODY_Z + .1), (s_ * .3, -1.62, BODY_Z + .3), (s_ * .45, -1.7, BODY_Z + .5)], [.03, .025, .02], LEG, parent=c, res=6)
    for k in range(3):
        sphere(f'cl{s_}{k}', (s_ * (.43 + .045 * k), -1.7 - .03 * k, BODY_Z + .5 + .05 * k), (.025, .11, .06), CLUB, sub=2, parent=c, rot=(0, s_ * (.2 + .2 * k), 0))

rig.location.y = .27
bpy.context.view_layer.update()
build(R)
LEGS = []


def adopt(ob):
    """Prende a peça ao `root` SEM compensar o giro atual dele (o kit gira o root antes de chamar pose()): assim a pata gira junto nas outras vistas."""
    ob.parent = rig; ob.matrix_parent_inverse = Matrix.Identity(4); return ob


def ik_knee(H, F, up_len=UPPER, lo_len=LOWER):
    h = Vector(H); f = Vector(F); d = f - h
    dist = max(d.length, 1e-6)
    if dist > up_len + lo_len - .02: dist = up_len + lo_len - .02; f = h + d.normalized() * dist; d = f - h
    dirn = d.normalized(); z = Vector((0, 0, 1)); perp = (z - dirn * z.dot(dirn)).normalized()
    along = (up_len ** 2 - lo_len ** 2 + dist ** 2) / (2 * dist); height = math.sqrt(max(up_len ** 2 - along ** 2, 0))
    return h + dirn * along + perp * height, f


def clear_legs():
    for ob in LEGS: bpy.data.objects.remove(ob, do_unlink=True)
    LEGS.clear()


def leg(s_, i, foot):
    H = (s_ * .5, HIP_Y[i], body.location.z - .18)
    K, F = ik_knee(H, foot)
    LEGS.append(adopt(tube(f'fe{s_}{i}', [H, tuple((Vector(H) + K) / 2), tuple(K)], [.14, .115, .095], LEG, res=8)))
    LEGS.append(adopt(tube(f'ti{s_}{i}', [tuple(K), tuple((K + F) / 2), tuple(F)], [.1, .07, .042], LEG, res=8)))
    LEGS.append(adopt(sphere(f'kn{s_}{i}', tuple(K), (.105, .105, .105), LEGL, sub=2)))
    for k in (-1, 1):
        LEGS.append(adopt(cone(f'cl{s_}{i}{k}', (F[0] + k * .03, F[1], F[2] + .03), .022, .0, .1, DARK, verts=5, flat=False)))
    spk = Vector(K) + (Vector(F) - Vector(K)) * .5
    LEGS.append(adopt(cone(f'sp{s_}{i}', tuple(spk + Vector((s_ * .04, 0, .03))), .025, .0, .12, LEGL, rot=(0, s_ * 1.0, 0), verts=5, flat=False)))


def pose(ph, wind=0.0):
    clear_legs()
    standing = (ph == 0.0 and wind == 0.0)
    body.location.z = BODY_Z + wind * .08
    body.rotation_euler.x = wind * .2
    for s_ in (-1, 1):
        for i in range(3):
            off = ((i + (1 if s_ > 0 else 0)) % 2) * math.pi
            ang = ph + off
            dy = 0.0 if standing else math.sin(ang) * .22
            lift = 0.0 if standing else max(0.0, math.cos(ang)) * .24
            fx = s_ * FOOT_X[i] + s_ * lift * .12
            fy = FOOT_Y[i] + dy
            fz = .02 + lift
            if wind > 0 and i == 0:                  # ergue as patas da frente
                fz += wind * .55; fy -= wind * .25
            leg(s_, i, (fx, fy, fz))
    headp.rotation_euler.x = -wind * .18
    for s_, m_ in mand.items():
        m_.rotation_euler.z = s_ * wind * .55
    for s_, c in ant.items():
        c.rotation_euler.z = -s_ * wind * .15


run(a, root, pose)
