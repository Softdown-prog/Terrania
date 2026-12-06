"""Peças de madeira e raiz para as criaturas de árvore (ADR 0241: Raiz-Viva e Ent Ancião): membro de dois ossos por cinemática inversa, tubo de casca com sulcos e nós.
As peças que mudam a cada quadro (pernas, braços, chicotes) são criadas de novo a cada pose e presas ao `rig` SEM compensar o giro atual (lição do ADR 0238).

Uso: `from wood import *` depois de `from kit import *`."""
import math
from kit import *
from mathutils import Matrix, Vector


def adopt(ob, rig):
    """Prende a peça ao `rig` sem compensar o giro atual do root (o kit gira o root antes de chamar pose())."""
    ob.parent = rig; ob.matrix_parent_inverse = Matrix.Identity(4); return ob


def ik_knee(H, F, up_len, lo_len, bend=(0, 0, 1)):
    """Joelho de um membro de dois ossos que vai do quadril H ao pé F; `bend` é o lado para onde o joelho dobra. Devolve (joelho, pé alcançado)."""
    h = Vector(H); f = Vector(F); d = f - h
    dist = max(d.length, 1e-6)
    if dist > up_len + lo_len - .02: dist = up_len + lo_len - .02; f = h + d.normalized() * dist; d = f - h
    dirn = d.normalized(); z = Vector(bend); perp = (z - dirn * z.dot(dirn))
    perp = perp.normalized() if perp.length > 1e-6 else Vector((1, 0, 0))
    along = (up_len ** 2 - lo_len ** 2 + dist ** 2) / (2 * dist); height = math.sqrt(max(up_len ** 2 - along ** 2, 0))
    return h + dirn * along + perp * height, f


def limb(rig, parts, tag, H, F, up_len, lo_len, radii, bark, knot, claw=None, bend=(0, 0, 1), claw_n=2, twigs=None, claw_len=4.2):
    """Um membro de madeira (perna ou braço) de dois ossos com nó no joelho e, se `claw` for dado, uma garra de gravetos na ponta. `radii` = (topo, joelho, pé).
    Devolve o pé alcançado; as peças criadas entram na lista `parts` (o chamador as apaga na pose seguinte)."""
    K, Fr = ik_knee(H, F, up_len, lo_len, bend)
    Km = tuple((Vector(H) + K) / 2); Fm = tuple((K + Fr) / 2)
    parts.append(adopt(tube(f'up{tag}', [tuple(H), Km, tuple(K)], [radii[0], (radii[0] + radii[1]) / 2, radii[1]], bark, res=8), rig))
    parts.append(adopt(tube(f'lo{tag}', [tuple(K), Fm, tuple(Fr)], [radii[1], (radii[1] + radii[2]) / 2, radii[2]], bark, res=8), rig))
    parts.append(adopt(sphere(f'kn{tag}', tuple(K), (radii[1] * 1.25,) * 3, knot, sub=2, disp=(.025, .12)), rig))
    if claw:
        dirn = (Fr - K).normalized()
        side = dirn.cross(Vector((0, 1, 0))); side = side.normalized() if side.length > 1e-6 else Vector((1, 0, 0))
        ln = radii[2] * claw_len
        for k in range(claw_n):
            off = (k - (claw_n - 1) / 2) * radii[2] * 1.7
            c_ = cone(f'cl{tag}{k}', tuple(Fr + side * off + dirn * ln * .35), radii[2] * .85, .0, ln, claw, verts=5, flat=False)
            c_.rotation_mode = 'QUATERNION'; c_.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(dirn + side * off * .6)
            parts.append(adopt(c_, rig))
    if twigs:
        for k in range(twigs):
            t = (k + 1) / (twigs + 1); P_ = Vector(K) + (Fr - K) * t
            parts.append(adopt(cone(f'tw{tag}{k}', tuple(P_ + Vector((0, 0, radii[1] * .6))), radii[1] * .3, .0, radii[1] * 3, claw or knot, rot=(.5 + k * .4, k * .9, 0), verts=4, flat=False), rig))
    return Fr


def clear(parts):
    for ob in parts: bpy.data.objects.remove(ob, do_unlink=True)
    parts.clear()
