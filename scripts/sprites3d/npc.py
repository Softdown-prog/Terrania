"""Moradores (NPCs) em 3D pré-renderizado (ADR 0254): UM modelo paramétrico, 33 folhas. Cada NPC vem de npcs/roster.json (cores, cabelo, barba, avental,
adereço, espécie, largura); o estúdio, a escala e o registro vêm de npcs/npc.recipe.json. Mesmo corpo do kit (biped.py), mesma câmera e luz das criaturas.

    NPC_ID=aela python scripts/sprites3d/npc.py -- /tmp/npc/aela 288 40 all
    python3 scripts/sprites3d/build_atlas.py /tmp/npc/aela public/creatures/npcs/aela.png 96 palette=80
Teste de um quadro: NPC_ID=aela ... -- /tmp/npc 288 32 test <yaw> <aceno 0..1> <fase em graus>
Linhas da folha: frente, costas, leste, oeste. Colunas 0-5: caminhada (0 = parado); 6 e 7: aceno (a mão esquerda do desenho sobe), usado quando o jogador está perto.
"""
import os, sys, math, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import *
from biped import biped

HERE_ = os.path.dirname(os.path.abspath(__file__))
nid = os.environ['NPC_ID']
L = next(x for x in json.load(open(os.path.join(HERE_, 'npcs', 'roster.json'), encoding='utf-8')) if x['id'] == nid)
R = kit._load(os.path.join(HERE_, 'npcs', 'npc.recipe.json'))
R['assetId'] = nid


def lin(hexcol, lift=0.0):
    """#rrggbb (sRGB) -> cor linear do Blender; `lift` clareia (+) ou escurece (-) misturando com branco/preto."""
    c = [int(hexcol[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [min(1, max(0, v + (1 - v) * lift)) if lift >= 0 else v * (1 + lift) for v in c]
    return [round(((v + .055) / 1.055) ** 2.4 if v > .04045 else v / 12.92, 4) for v in c]


def plain(h, rough=.6, spec=.25, lift=0.0, **kw):
    return dict(kind='plain', color=lin(h, lift), rough=rough, spec=spec, **kw)


mats = {
    'skin': plain(L['skin'], .55, .3, sss=.15),
    'robe': plain(L['robe'], .85, .1, bump=[60, .35]),
    'trim': plain(L['trim'], .7, .2),
    'hair': plain(L['hair'], .55, .35),
    'boot': plain('#46362b', .8, .1),
    'belt': plain('#6b5338', .7, .15),
    'accent': dict(kind='glow', color=lin(L['accent']), strength=1.1),
    'accentglass': dict(kind='crystal', color=lin(L['accent'], .2), glow=.6),
    'wood': plain('#7d6143', .8, .2, bump=[90, .35]),
    'steel': plain('#8a9096', .3, .7, metal=.8),
    'gold': plain('#e0a24a', .35, .6, metal=.8),
    'paper': plain('#e8dcb9', .8, .1),
    'bone': plain('#efe3c8', .5, .3),
    'eye': plain('#1b2a24', .3, .5),
    'glint': dict(kind='plain', color=[1, 1, 1], rough=.1, emit=[1, 1, 1], emit_s=3),
}
if nid == 'mira': mats['hood'] = plain('#3d5a66', .85, .1)
if L.get('beard'): mats['beard'] = plain(L['beard'], .8, .15)
if L.get('apron'): mats['apron'] = plain(L['apron'], .85, .1)
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
R['materials'] = mats
M = materials(R)

w = L.get('width', 1.0)
B = biped(M, skin='skin', cloth='robe', trim='trim', boot='boot', w=w, h=min(1.04, .92 + .08 * w), head=1.0, hand='skin')
HP, TO = B.headp, B.torso
SP = L.get('species')
HAIR = M['hair']

# ---- cabelo ----
st = L.get('hairStyle', 'short')
if st != 'bald':
    sphere('hcap', (0, .1, 2.3), (.42, .4, .35), HAIR, sub=3, parent=HP)
    sphere('hfringe', (0, -.12, 2.44), (.4, .2, .14), HAIR, sub=3, parent=HP, rot=(.25, 0, 0))
if st == 'long':
    sphere('hback', (0, .2, 1.98), (.42, .26, .55), HAIR, sub=3, parent=HP)
    for s in (-1, 1): sphere(f'hside{s}', (s * .36, .02, 2.0), (.1, .16, .4), HAIR, sub=2, parent=HP)
if st == 'bun':
    sphere('bun', (0, .06, 2.72), (.2, .19, .17), HAIR, sub=3, parent=HP)
if nid == 'mira':   # capuz azul de pano com faixa
    sphere('hood', (0, .12, 2.34), (.45, .42, .34), M['hood'], sub=3, parent=HP)
    cyl('hoodband', (0, .02, 2.36), .43, .07, M['trim'], parent=HP, verts=20)
if L.get('beard'):
    sphere('beard', (0, -.3, 1.9), (.27, .19, .24), M['beard'], sub=3, parent=HP)
    sphere('mustache', (0, -.4, 2.03), (.2, .07, .05), M['beard'], sub=2, parent=HP)

# ---- espécie ----
ear = {'goblin': .6, 'elf': .38, 'orc': .22}.get(SP)
if ear:
    for s in (-1, 1):
        cone(f'ear{s}', (s * (.4 + ear / 2), 0, 2.22), .09, .0, ear, M['skin'], rot=(0, s * math.pi / 2, s * 0), parent=HP, verts=6, flat=False)
if SP in ('orc', 'troll'):
    for s in (-1, 1): cone(f'tusk{s}', (s * .13, -.38, 2.0), .045, .0, .2, M['bone'], rot=(0, 0, 0), parent=HP, verts=5, flat=False)
if SP == 'troll':
    sphere('bignose', (0, -.45, 2.08), (.1, .1, .09), M['skin'], sub=2, parent=HP)
if SP == 'imp':
    for s in (-1, 1): cone(f'horn{s}', (s * .22, -.02, 2.7), .07, .0, .3, M['bone'], rot=(0, s * -.35, 0), parent=HP, verts=6, flat=False)

# ---- roupa: avental ou faixa central, barra, cinto com fivela ----
if L.get('apron'):
    cone('apron', (0, -.3, .85), .27, .33, .62, M['apron'], parent=TO, verts=14, flat=False)
    cyl('apronbib', (0, -.33, 1.35), .26, .45, M['apron'], parent=TO, verts=14, scale=(1, .25, 1))
else:
    cyl('sash', (0, -.34, 1.2), .05, .85, M['trim'], parent=TO, verts=8, scale=(1, .3, 1))
cyl('buckle', (0, -.43, 1.06), .07, .02, M['trim'], rot=(math.pi / 2, 0, 0), parent=TO, verts=12)

# ---- adereço na mão direita do desenho (+X) ----
PR = B.ELB[1]; hx = .55 * w; pr = L.get('prop', 'staff')
if pr == 'staff':
    cyl('shaft', (hx, 0, 1.45), .045, 2.9, M['wood'], parent=PR, verts=10)
    sphere('orb', (hx, 0, 2.98), (.19, .19, .19), M['accent'], sub=3, parent=PR)
    for k in range(3): cone(f'claw{k}', (hx + math.cos(k * 2.1) * .17, math.sin(k * 2.1) * .17, 2.86), .04, .0, .22, M['wood'], parent=PR, verts=5, flat=False)
elif pr == 'scroll':
    cyl('roll', (hx, -.12, 1.08), .1, .6, M['paper'], rot=(0, .9, .0), parent=PR, verts=14)
    for e in (-1, 1): cyl(f'rollend{e}', (hx + e * .21, -.12, 1.08 + e * .17), .115, .05, M['trim'], rot=(0, .9, 0), parent=PR, verts=14)
elif pr == 'hammer':
    cyl('handle', (hx, 0, 1.2), .05, 1.0, M['wood'], parent=PR, verts=10)
    cyl('hhead', (hx, 0, 1.78), .24, .62, M['steel'], rot=(0, math.pi / 2, 0), parent=PR, verts=14)
    cyl('hface', (hx + .33, 0, 1.78), .26, .06, M['trim'], rot=(0, math.pi / 2, 0), parent=PR, verts=14)
elif pr == 'dagger':
    cyl('grip', (hx, 0, .98), .045, .3, M['wood'], parent=PR, verts=8)
    cyl('guard', (hx, 0, 1.15), .05, .3, M['gold'], rot=(0, math.pi / 2, 0), parent=PR, verts=8)
    cone('blade', (hx, 0, 1.68), .09, .0, .95, M['steel'], parent=PR, verts=4, flat=True)
elif pr == 'scales':
    cyl('post', (hx, 0, 1.4), .035, 1.0, M['gold'], parent=PR, verts=8)
    cyl('beam', (hx, 0, 1.9), .03, 1.0, M['gold'], rot=(0, math.pi / 2, 0), parent=PR, verts=8)
    for e in (-1, 1):
        cone(f'pan{e}', (hx + e * .5, 0, 1.58), .22, .04, .12, M['gold'], parent=PR, verts=12, flat=False)
        cyl(f'cord{e}', (hx + e * .5, 0, 1.74), .01, .34, M['gold'], parent=PR, verts=5)
elif pr == 'vial':
    sphere('flask', (hx, -.1, 1.15), (.2, .2, .22), M['accentglass'], sub=3, parent=PR)
    cyl('neck', (hx, -.1, 1.38), .07, .16, M['accentglass'], parent=PR, verts=10)
    cyl('cork', (hx, -.1, 1.5), .075, .08, M['wood'], parent=PR, verts=10)
elif pr == 'whip':
    pts = [(hx, 0, 1.0), (hx + .2, -.1, 1.45), (hx + .5, -.1, 1.8), (hx + .25, -.1, 2.1), (hx - .15, -.1, 1.85), (hx - .1, -.1, 1.45)]
    tube('whipcoil', pts, [.04, .04, .035, .03, .03, .025], M['wood'], parent=PR)
    cyl('whipgrip', (hx, 0, .98), .05, .3, M['belt'], parent=PR, verts=8)
else:   # lanterna pendurada da mão
    tube('lring', [(hx, 0, 1.0), (hx, 0, 1.25), (hx, 0, 1.4)], [.025, .025, .025], M['wood'], parent=PR)
    cyl('lbase', (hx, 0, .92), .13, .06, M['wood'], parent=PR, verts=8)
    cyl('lglass', (hx, 0, .74), .11, .3, M['accentglass'], parent=PR, verts=8)
    sphere('lflame', (hx, 0, .74), (.07, .07, .09), M['accent'], sub=2, parent=PR)
    cyl('ltop', (hx, 0, .54), .14, .05, M['wood'], parent=PR, verts=8)

root = B.root
build(R)


def pose(ph, wave=0.0):
    s = B.walk(ph, arms=True, swing=.32)
    hold_up = pr in ('staff', 'hammer')
    if hold_up:
        B.SHD[1].rotation_euler.x = -.1
        B.ELB[1].rotation_euler.x = -.25
    elif pr == 'lantern':
        B.ELB[1].rotation_euler.x = -.3 + s * .03
    else:
        B.SHD[1].rotation_euler.x = -.45
        B.ELB[1].rotation_euler.x = -.6
    # o braço do aceno volta ao normal quando não há aceno (o Blender guarda a pose do quadro anterior, e a folha tem 4 vistas em sequência)
    B.SHD[-1].rotation_euler.y = 0
    B.ELB[-1].rotation_euler.y = 0
    if wave > 0:   # aceno: o braço esquerdo do desenho sobe de lado e dobra o cotovelo (meio e auge)
        B.SHD[-1].rotation_euler.y = 1.9 * wave + .3
        B.SHD[-1].rotation_euler.x = 0
        B.ELB[-1].rotation_euler.x = 0
        B.ELB[-1].rotation_euler.y = .45 if wave < 1 else -.2
        B.headp.rotation_euler.z = .08 * wave


run(a, root, pose)
