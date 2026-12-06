"""Ent Apodrecido do Pântano em 3D (ADR 0253, lote do Pântano do Sul). Números (escala, materiais, registro) em recipes/rotten-marsh-ent.recipe.json.

    python scripts/sprites3d/rotten_marsh_ent.py -- /tmp/ent 576 48 all
    python scripts/sprites3d/build_atlas.py /tmp/ent public/creatures/rotten-marsh-ent.png 192 palette
Teste de um quadro: ... -- /tmp/ent 288 32 test <yaw> <preparo 0..1> <fase em graus>
Árvore velha de pé: tronco de casca em sulcos fundos com nós e uma faixa de musgo nos ombros, no peito um vão escuro com o Coração de Madeira aceso, duas pernas de raiz grossas de casco partido,
dois braços de galho de dedos de graveto, cabeça com sobrancelha pesada, olhos de brasa verde, nariz de nó, boca em fenda, barba de musgo e coroa de galhos com folhas.
Anda a passos pesados (pernas e braços em oposição); preparo do golpe: ergue os dois braços, levanta a perna da frente para o pisão e abre a boca.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from wood import *

R = recipe('rotten-marsh-ent')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
BARK, BARKL, BARKD, MOSS, MOSSL, LEAF, HEART, CAVITY, EYE, SOCKET, TOOTH, HOOF, TWIG, GLINT, FUNGUS, FUNGUSD, SPORE = (M[k] for k in ('bark', 'barkl', 'barkd', 'moss', 'mossl', 'leaf', 'heart', 'cavity', 'eye', 'socket', 'tooth', 'hoof', 'twig', 'glint', 'fungus', 'fungusd', 'spore'))

HIP_Z = 2.05
CHEST_Z = 3.4
HEAD_Z = 4.95
root = empty('root', (0, 0, 0))
rig = empty('rig', (0, 0, 0), root)
body = empty('body', (0, 0, 0), rig)
headp = empty('head', (0, 0, HEAD_Z), body)
jaw = empty('jaw', (0, -.5, HEAD_Z - .3), headp)
bpy.context.view_layer.update()

# tronco: quadril, barriga, peito largo, ombros; casca com relevo fundo
merge('trunk', [sphere('t0', (0, .02, HIP_Z + .1), (.9, .8, .5), BARK, sub=4), sphere('t1', (0, .0, HIP_Z + .75), (1.05, .92, .85), BARK, sub=4),
                sphere('t2', (0, .02, CHEST_Z + .35), (1.15, .96, .9), BARK, sub=4), sphere('t3', (0, .0, CHEST_Z + 1.0), (1.18, .86, .5), BARK, sub=4),
                sphere('s1', (-1.0, .02, CHEST_Z + .95), (.4, .36, .38), BARK, sub=3), sphere('s2', (1.0, .02, CHEST_Z + .95), (.4, .36, .38), BARK, sub=3),
                sphere('bk', (0, .4, CHEST_Z), (.8, .5, 1.1), BARK, sub=3)], BARK, parent=body, voxel=.04, disp=(.1, .35))
PROF = ((HIP_Z - .3, .85, .78), (HIP_Z + .75, 1.03, .92), (CHEST_Z + .35, 1.13, .96), (CHEST_Z + 1.0, 1.14, .86), (CHEST_Z + 1.45, .85, .6))


def rad(z):
    for (z0, x0, y0), (z1, x1, y1) in zip(PROF, PROF[1:]):
        if z0 <= z <= z1:
            t = (z - z0) / (z1 - z0); return x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
    return PROF[-1][1:] if z > PROF[-1][0] else PROF[0][1:]


for k in range(13):                                          # sulcos fundos e retorcidos
    ang0 = math.radians(-110 + k * (360 / 13)); lean = (k % 3 - 1) * .5
    pts = []
    for j in range(8):
        z = HIP_Z - .25 + j * 2.7 / 7; rx, ry = rad(z); ang = ang0 + lean * j / 7 * 1.1
        pts.append((math.cos(ang) * rx * .93, math.sin(ang) * ry * .93 + .02, z))
    tube(f'gr{k}', pts, [.04, .055, .055, .05, .055, .045, .04, .02], BARKD, parent=body, res=6)
for k, (x, y, z, r) in enumerate(((-.62, -.5, HIP_Z + .7, .24), (.7, -.4, HIP_Z + 1.1, .2), (-.78, -.1, CHEST_Z + .3, .22), (.8, .1, CHEST_Z + .9, .2), (.05, .62, HIP_Z + 1.3, .3), (-.3, -.6, HIP_Z + .15, .15))):
    sphere(f'kno{k}', (x, y, z), (r, r * .8, r * .85), BARKL if k % 2 else BARKD, sub=3, parent=body, disp=(.03, .15))
# o vão do peito com o Coração de Madeira e as frestas que ele ilumina
sphere('cav', (0, -.66, CHEST_Z + .1), (.46, .14, .64), CAVITY, sub=4, parent=body)
sphere('rimc', (0, -.6, CHEST_Z + .1), (.6, .16, .8), BARKD, sub=4, parent=body)
sphere('cav2', (0, -.68, CHEST_Z + .1), (.45, .14, .63), CAVITY, sub=4, parent=body)
sphere('heart', (0, -.8, CHEST_Z + .1), (.28, .11, .34), HEART, sub=4, parent=body)
for k, ang in enumerate((0, 1.2, 2.4, 3.6, 4.8)):
    sphere(f'cr{k}', (math.cos(ang) * .36, -.82, CHEST_Z + .1 + math.sin(ang) * .5), (.05, .04, .22), HEART, sub=2, parent=body, rot=(0, ang, 0))
# musgo: faixa nos ombros e manchas
sphere('mband', (0, .0, CHEST_Z + 1.2), (1.12, .74, .22), MOSS, sub=4, parent=body, disp=(.05, .15))
for k, (x, y, z, r) in enumerate(((-.75, -.45, CHEST_Z + 1.25, .26), (.6, -.5, CHEST_Z + 1.2, .22), (.0, -.6, CHEST_Z + 1.1, .2), (-.9, .2, CHEST_Z + 1.1, .22), (.85, .1, CHEST_Z + 1.0, .2), (.3, .6, CHEST_Z + 1.1, .26), (-.55, .55, HIP_Z + 1.3, .2))):
    sphere(f'ms{k}', (x, y, z), (r, r * .9, r * .4), MOSS if k % 2 else MOSSL, sub=3, parent=body, disp=(.03, .12))
locks(body, [(math.cos(k * 2.399) * (.2 + .8 * ((k * .618) % 1)), math.sin(k * 2.399) * (.15 + .5 * ((k * .618) % 1)), CHEST_Z + 1.5 - .15 * ((k * .618) % 1)) for k in range(18)], MOSSL, L=.4, r=.06, seed=41, down=False)

# cabeça: crânio largo, sobrancelha pesada, olhos de brasa, nariz de nó, boca em fenda, barba de musgo
merge('head', [sphere('h1', (0, -.02, HEAD_Z), (.66, .6, .62), BARK, sub=4), sphere('h2', (0, -.28, HEAD_Z - .22), (.5, .42, .4), BARK, sub=3), sphere('h3', (0, .08, HEAD_Z + .18), (.56, .52, .5), BARK, sub=3)],
      BARK, parent=headp, voxel=.03, disp=(.05, .3))
for s_ in (-1, 1):
    ex, ey, ez = s_ * .25, -.52, HEAD_Z + .02
    sphere(f'soc{s_}', (ex, ey + .03, ez), (.19, .11, .2), SOCKET, sub=3, parent=headp)
    sphere(f'eye{s_}', (ex, ey - .03, ez), (.11, .07, .13), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (ex - s_ * .04, ey - .085, ez + .05), (.024, .016, .024), GLINT, sub=2, parent=headp)
    sphere(f'brow{s_}', (s_ * .26, -.5, HEAD_Z + .25), (.3, .13, .1), BARKD, sub=3, parent=headp, rot=(0, s_ * .3, s_ * -.14))
sphere('nose', (0, -.6, HEAD_Z - .2), (.12, .14, .17), BARKL, sub=3, parent=headp, disp=(.02, .15))
sphere('mouth', (0, -.5, HEAD_Z - .55), (.28, .1, .08), SOCKET, sub=3, parent=jaw)
for k in range(5):
    cone(f'tooth{k}', ((k - 2) * .1, -.53, HEAD_Z - .47), .03, .0, .12, TOOTH, rot=(math.pi, 0, 0), parent=jaw, verts=4, flat=True)
locks(headp, [((k - 3.5) * .13, -.45 - .08 * abs(k - 3.5) * 0 + (0.02 * (k % 2)), HEAD_Z - .66 - .06 * abs(k - 3.5)) for k in range(8)], MOSSL, L=.5, r=.075, seed=42, down=True)   # barba
# apodrecido: prateleiras de fungo no tronco, sacos de esporos nos ombros e lama nos pés
for k, (x, y, z, r, rt) in enumerate(((-.95, -.35, HIP_Z + .9, .34, .5), (.98, -.2, HIP_Z + 1.5, .3, -.5), (-.9, .3, CHEST_Z + .1, .3, .4), (.85, .35, CHEST_Z + .6, .28, -.4), (.3, .66, HIP_Z + .8, .36, 0.0), (-.55, -.62, CHEST_Z + .75, .22, .2))):
    sphere(f'fs{k}', (x, y, z), (r, r * .8, r * .18), FUNGUS if k % 2 else FUNGUSD, sub=3, parent=body, rot=(rt * .4, 0, rt), disp=(.03, .2))
for k, (x, y, z, r) in enumerate(((-1.12, -.1, CHEST_Z + 1.12, .26), (1.12, .0, CHEST_Z + 1.08, .22), (-.5, .62, CHEST_Z + 1.2, .2), (.55, .6, CHEST_Z + 1.15, .18))):
    sphere(f'sp{k}', (x, y, z), (r, r, r), SPORE, sub=3, parent=body)
# coroa de galhos: sete galhos em leque, cada um com folhas
for k in range(7):
    ang = math.radians(-70 + k * 23.3); lx, lz = math.sin(ang), math.cos(ang)
    P0 = (lx * .3, .0, HEAD_Z + .58); P1 = (lx * .7, .02 + ((k % 2) - .5) * .12, HEAD_Z + .58 + lz * .7); P2 = (lx * 1.05, .0, HEAD_Z + .58 + lz * 1.15)
    tube(f'cb{k}', [P0, P1, P2], [.075, .05, .02], BARKL, parent=headp, res=6)
    for j in range(3):
        sphere(f'lf{k}{j}', (P2[0] + (j - 1) * .13, P2[1] + (j % 2) * .07, P2[2] + .02 + (1 - abs(j - 1)) * .07), (.15, .06, .045), LEAF, sub=2, parent=headp, rot=(0, (j - 1) * .7 + lx * .3, k + j))
bpy.context.view_layer.update()
build(R)

LEGS, ARMS = [], []


def gait(x):
    """Onda do passo com 2º harmônico: com sin puro os quadros 1/2 e 4/5 saem idênticos (só 3 poses distintas nos 6 quadros)."""
    return math.sin(x) + .3 * math.sin(2 * x)


def pose(ph, wind=0.0):
    clear(LEGS); clear(ARMS)
    standing = (ph == 0.0 and wind == 0.0)
    bob = 0.0 if standing else abs(math.sin(ph)) * .08
    body.location.z = bob
    body.rotation_euler.x = -wind * .1
    body.rotation_euler.z = 0.0 if standing else math.sin(ph) * .05
    headp.rotation_euler.x = -wind * .1
    jaw.rotation_euler.x = wind * .6
    jaw.scale = (1 + wind * .4, 1 + wind * .7, 1 + wind * 2.8)
    B = body.matrix_basis
    for s_ in (-1, 1):
        stp = 0.0 if standing else gait(ph + (0 if s_ > 0 else math.pi))
        stomp = wind if s_ < 0 else 0.0                                    # a perna de perto (esquerda do desenho) sobe para o pisão
        F = (s_ * .62, -(0.0 if standing else stp * .5) - stomp * .15, .05 + max(0.0, stp) * .45 + stomp * .9)
        H = tuple(B @ Vector((s_ * .5, 0, HIP_Z)))
        limb(rig, LEGS, f'L{s_}', H, F, 1.0, 1.1, (.54, .42, .36), BARK, BARKL, claw=HOOF, bend=(0, -1, 0), claw_n=3, claw_len=1.2)
        sw = 0.0 if standing else gait(ph + (math.pi if s_ > 0 else 0))
        raise_ = wind
        Hs = tuple(B @ Vector((s_ * 1.02, 0, CHEST_Z + .95)))
        hand = (s_ * (1.6 - raise_ * .55), -.15 - sw * .5 - raise_ * .5, CHEST_Z - .95 + raise_ * 2.8 + max(0.0, sw) * .05)
        limb(rig, ARMS, f'A{s_}', Hs, hand, 1.35, 1.45, (.36, .27, .21), BARK, BARKL, claw=TWIG, bend=(0, 0.35, -1), claw_n=4, claw_len=2.7, twigs=2)


run(a, root, pose)
