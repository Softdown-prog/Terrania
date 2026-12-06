"""Morcego de Caverna em 3D (ADR 0238, lote 2 do Centro). Números (escala, materiais, registro) em recipes/cave-bat.recipe.json.

    python scripts/sprites3d/cave_bat.py -- /tmp/morcego 384 48 all
    python scripts/sprites3d/build_atlas.py /tmp/morcego public/creatures/cave-bat.png 128 palette
Teste de um quadro: ... -- /tmp/morcego 288 32 test <yaw> <preparo 0..1> <fase em graus>
Corpo pequeno e peludo, orelhas enormes com o miolo rosado, focinho com folha nasal, olhos amarelos e presas, e duas asas de membrana com quatro dedos e a borda recortada.
Quadro 0 = parado (asas abertas e relaxadas); quadros 1 a 5 = batida de asa (tabela FLAP). Preparo: asas erguidas, boca aberta e garras para a frente.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('cave-bat')
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
M = materials(R)
FUR, FURL, MEM, BONE, EAR, TOOTH, EYE, DARK, GLINT = (M[k] for k in ('fur', 'furl', 'mem', 'bone', 'ear', 'tooth', 'eye', 'dark', 'glint'))

# elevação da asa (rad) em cada quadro: 0 relaxada; sobe, abre no alto, desce rápido, recolhe
FLAP = (-.3, .6, 1.0, .1, -.55, -.3)
BODY_Z = 1.55

root = empty('root', (0, 0, 0))
body = empty('body', (0, 0, BODY_Z), root)
headp = empty('head', (0, -.5, BODY_Z + .32), body)
jaw = empty('jaw', (0, -.78, BODY_Z + .24), headp)
wing = {s_: empty(f'wing{s_}', (s_ * .22, -.12, BODY_Z + .12), body) for s_ in (-1, 1)}
legs = {s_: empty(f'leg{s_}', (s_ * .1, .42, BODY_Z - .22), body) for s_ in (-1, 1)}
bpy.context.view_layer.update()


def membrane(name, pts, m, parent, thick=.012):
    """Membrana da asa: leque de triângulos a partir do pulso, com a borda recortada entre as pontas dos dedos."""
    me = bpy.data.meshes.new(name)
    S, W, H, tips = pts['S'], pts['W'], pts['H'], pts['tips']
    ring = [S, W]
    for i, t in enumerate(tips):
        ring.append(t)
        nxt = tips[i + 1] if i + 1 < len(tips) else H
        mid = tuple((t[k] + nxt[k]) / 2 * .7 + W[k] * .3 for k in range(3))
        ring.append(mid)
    ring.append(H)
    verts = [W] + [p for p in ring if p is not W]
    tris = [(0, i, i + 1) for i in range(1, len(verts) - 1)] + [(0, len(verts) - 1, 1)]
    me.from_pydata(verts, [], tris)
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    md = ob.modifiers.new('sol', 'SOLIDIFY'); md.thickness = thick
    bpy.ops.object.modifier_apply(modifier='sol')
    finish(ob, m)
    P(ob, parent)
    return ob


# tronco peludo: peito cheio, barriga clara, quadril fino
merge('torso', [sphere('core', (0, 0, BODY_Z), (.3, .42, .3), FUR, sub=4),
                sphere('chest', (0, -.22, BODY_Z + .06), (.3, .3, .3), FUR, sub=4),
                sphere('hip', (0, .32, BODY_Z - .06), (.2, .22, .2), FUR, sub=3)], FUR, parent=body, voxel=.03, disp=(.04, .35))
sphere('belly', (0, -.1, BODY_Z - .14), (.2, .34, .16), FURL, sub=3, parent=body)
locks(body, [(math.sin(t) * .24, -.34, BODY_Z + .12 + math.cos(t) * .05) for t in [i * math.pi / 5 for i in range(-4, 5)]], FURL, L=.16, r=.06, seed=4, down=True)   # gola felpuda
# cabeça: crânio redondo, focinho curto com folha nasal rosada, olhos amarelos, orelhas enormes com miolo rosado
sphere('skull', (0, -.54, BODY_Z + .34), (.24, .24, .22), FUR, sub=4, parent=headp)
sphere('muzzle', (0, -.74, BODY_Z + .26), (.13, .17, .1), FURL, sub=3, parent=headp)
cone('leaf', (0, -.86, BODY_Z + .3), .075, .0, .13, EAR, rot=(math.pi / 2, 0, 0), parent=headp, verts=4, flat=False)
sphere('chin', (0, -.72, BODY_Z + .16), (.08, .14, .045), FURL, sub=3, parent=jaw)
for s_ in (-1, 1):
    sphere(f'eye{s_}', (s_ * .13, -.7, BODY_Z + .4), (.05, .04, .05), EYE, sub=3, parent=headp)
    sphere(f'gl{s_}', (s_ * .14, -.74, BODY_Z + .42), (.013, .01, .013), GLINT, sub=2, parent=headp)
    sphere(f'ear{s_}', (s_ * .17, -.5, BODY_Z + .66), (.1, .035, .3), FURL, sub=3, parent=headp, rot=(0, s_ * .28, 0))
    sphere(f'earin{s_}', (s_ * .17, -.535, BODY_Z + .68), (.065, .02, .24), EAR, sub=3, parent=headp, rot=(0, s_ * .28, 0))
    cone(f'fangU{s_}', (s_ * .045, -.83, BODY_Z + .2), .018, .0, .09, TOOTH, rot=(math.pi, 0, 0), parent=headp, verts=5, flat=False)
    cone(f'fangL{s_}', (s_ * .04, -.8, BODY_Z + .2), .014, .0, .07, TOOTH, rot=(0, 0, 0), parent=jaw, verts=5, flat=False)
# asas: braço, quatro dedos em leque, membrana recortada e garra do polegar
for s_ in (-1, 1):
    w = wing[s_]
    S = (s_ * .22, -.12, BODY_Z + .12)
    Wr = (s_ * .95, -.42, BODY_Z + .2)
    tips = [(s_ * 1.6, -.62, BODY_Z + .02), (s_ * 1.68, -.08, BODY_Z - .06), (s_ * 1.4, .42, BODY_Z - .1), (s_ * .95, .76, BODY_Z - .1)]
    H = (s_ * .26, .5, BODY_Z - .06)
    membrane(f'mem{s_}', dict(S=S, W=Wr, H=H, tips=tips), MEM, w)
    tube(f'arm{s_}', [S, ((S[0] + Wr[0]) / 2, -.3, BODY_Z + .2), Wr], [.06, .045, .04], BONE, parent=w)
    for i, t in enumerate(tips):
        tube(f'fin{s_}{i}', [Wr, ((Wr[0] + t[0]) / 2, (Wr[1] + t[1]) / 2, (Wr[2] + t[2]) / 2 + .03), t], [.03, .022, .012], BONE, parent=w)
    cone(f'thumb{s_}', (Wr[0] + s_ * .03, Wr[1] - .1, Wr[2] + .02), .03, .0, .12, DARK, rot=(math.pi / 2 + .3, 0, 0), parent=w, verts=5, flat=False)
# pés pendurados com garras
for s_ in (-1, 1):
    lg = legs[s_]
    tube(f'leg{s_}', [(s_ * .1, .42, BODY_Z - .22), (s_ * .13, .5, BODY_Z - .4), (s_ * .13, .46, BODY_Z - .56)], [.045, .035, .03], FUR, parent=lg)
    for k in (-1, 0, 1):
        cone(f'claw{s_}{k}', (s_ * .13 + k * .03, .4, BODY_Z - .6), .016, .0, .09, DARK, rot=(math.pi - .5, 0, 0), parent=lg, verts=5, flat=False)

# o corpo (com a cabeça, as orelhas e os pés) é maior que a primeira ideia; as asas desfazem a escala para manter a envergadura
BODY_SCALE = 1.32
body.scale = (BODY_SCALE,) * 3
for w in wing.values(): w.scale = (1 / BODY_SCALE,) * 3
bpy.context.view_layer.update()
build(R)


def pose(ph, wind=0.0):
    n = int(round(ph / (2 * math.pi) * 6)) % 6
    elev = FLAP[n]
    if wind > 0:                                            # preparo do golpe: asas erguidas e bem abertas, boca aberta, garras para a frente
        elev = .55 + .55 * wind
    for s_, w in wing.items():
        w.rotation_euler = (-.55 - elev * .15, -s_ * elev, 0)   # a borda de trás pende: a asa vira um leque visto de frente
    body.rotation_euler.x = -.08 - wind * .1
    body.location.z = BODY_Z - elev * .06
    headp.rotation_euler.x = -wind * .12
    jaw.rotation_euler.x = wind * .55
    for lg in legs.values():
        lg.rotation_euler.x = -wind * 1.0


run(a, root, pose)
