"""Moradores (NPCs) em 3D pré-renderizado (ADR 0256): UM modelo paramétrico, 33 folhas. Cada NPC vem de npcs/roster.json (cores, cabelo, barba, avental,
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
# No jogo: roster.json + npc.recipe.json ao lado do script. No CH Blender (cada morador é um "ativo"): o invólucro `<id>.py` entrega a ficha do morador
# em NPC_ENTRY (JSON) e a receita do ativo em NPC_RECIPE, porque lá só existem o kit, o estúdio e os arquivos do ativo.
L = json.loads(os.environ['NPC_ENTRY']) if os.environ.get('NPC_ENTRY') else next(x for x in json.load(open(os.path.join(HERE_, 'npcs', 'roster.json'), encoding='utf-8')) if x['id'] == nid)
R = kit._load(os.environ.get('NPC_RECIPE') or os.path.join(HERE_, 'npcs', 'npc.recipe.json'))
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
if L.get('hat'): mats['hat'] = plain(L.get('hatColor', L['trim']), .8, .15)
if L.get('cloak'): mats['cloak'] = plain(L['cloak'], .85, .1, bump=[60, .35])
if L.get('beard'): mats['beard'] = plain(L['beard'], .8, .15)
if L.get('apron'): mats['apron'] = plain(L['apron'], .85, .1)
a = parse_args(default_res=R['render']['resolution'], default_samples=R['render']['samples'])
R['materials'] = mats
M = materials(R)

w = L.get('width', 1.0)
h = L.get('height', 1.0)        # altura do corpo (0.7 criança/goblin ... 1.14 orc grande)
hd = L.get('head', 1.0)         # tamanho da cabeça (crianças e goblins têm cabeça maior)
stoop = L.get('stoop', 0.0)     # curvado para a frente (rad): velhos, imp
B = biped(M, skin='skin', cloth='robe', trim='trim', boot='boot', w=w, h=h, head=hd, hand='skin')
HP, TO = B.headp, B.torso
SP = L.get('species')
HAIR = M['hair']


def BZ(z):
    """altura de uma peça do corpo desenhada para h = 1."""
    return z * h


def HZ(z):
    """altura de uma peça da cabeça desenhada para h = 1 e cabeça 1: sobe com o corpo e se afasta do centro do crânio com o tamanho da cabeça."""
    return 2.15 * h + (z - 2.15) * hd


def HP3(x, y, z):
    return (x * hd, y * hd, HZ(z))


def S3(*v):
    return tuple(c * hd for c in v)


# ---- cabelo ----
st = L.get('hairStyle', 'short')
hat = L.get('hat')
if st != 'bald':
    sphere('hcap', HP3(0, .1, 2.3), S3(.42, .4, .35), HAIR, sub=3, parent=HP)
    sphere('hfringe', HP3(0, -.12, 2.44), S3(.4, .2, .14), HAIR, sub=3, parent=HP, rot=(.25, 0, 0))
if st == 'long':
    sphere('hback', HP3(0, .2, 1.98), S3(.42, .26, .55), HAIR, sub=3, parent=HP)
    for s in (-1, 1): sphere(f'hside{s}', HP3(s * .36, .02, 2.0), S3(.1, .16, .4), HAIR, sub=2, parent=HP)
if st == 'bun':
    sphere('bun', HP3(0, .06, 2.72), S3(.2, .19, .17), HAIR, sub=3, parent=HP)
if nid == 'mira':   # capuz azul de pano com faixa
    sphere('hood', HP3(0, .12, 2.34), S3(.45, .42, .34), M['hood'], sub=3, parent=HP)
    cyl('hoodband', HP3(0, .02, 2.36), .43 * hd, .07, M['trim'], parent=HP, verts=20)
if L.get('beard'):
    sphere('beard', HP3(0, -.3, 1.9), S3(.27, .19, .24), M['beard'], sub=3, parent=HP)
    sphere('mustache', HP3(0, -.4, 2.03), S3(.2, .07, .05), M['beard'], sub=2, parent=HP)

# ---- chapéu: a silhueta da cabeça muda (aba larga, ponta de mago, boné, mitra, lenço, turbante) ----
if hat == 'brim':
    cyl('brim', HP3(0, 0, 2.5), .66 * hd, .05, M['hat'], parent=HP, verts=24)
    cone('crown', HP3(0, 0, 2.66), .42 * hd, .3 * hd, .3 * hd, M['hat'], parent=HP, verts=18, flat=False)
    cyl('hatband', HP3(0, 0, 2.55), .43 * hd, .06, M['trim'], parent=HP, verts=18)
elif hat == 'wizard':
    cyl('brim', HP3(0, 0, 2.48), .64 * hd, .05, M['hat'], parent=HP, verts=24)
    cone('wiz', HP3(0, .02, 2.9), .46 * hd, .02, .86 * hd, M['hat'], parent=HP, verts=16, flat=False, rot=(.16, 0, 0))
    cyl('hatband', HP3(0, 0, 2.54), .46 * hd, .07, M['trim'], parent=HP, verts=18)
elif hat == 'cap':
    sphere('capdome', HP3(0, -.02, 2.5), S3(.44, .44, .26), M['hat'], sub=3, parent=HP)
    sphere('capvisor', HP3(0, -.4, 2.42), S3(.3, .22, .05), M['hat'], sub=2, parent=HP, rot=(.12, 0, 0))
elif hat == 'mitre':
    cone('mitre', HP3(0, 0, 2.88), .36 * hd, .14 * hd, .7 * hd, M['hat'], parent=HP, verts=4, flat=True)
    cyl('mitreband', HP3(0, 0, 2.56), .37 * hd, .08, M['trim'], parent=HP, verts=16)
elif hat == 'scarf':
    sphere('scarf', HP3(0, .14, 2.46), S3(.45, .4, .26), M['hat'], sub=3, parent=HP)          # cobre só o alto e a nuca: o cabelo da testa aparece
    cyl('scarfband', HP3(0, .02, 2.5), .43 * hd, .07, M['hat'], parent=HP, verts=20)
    sphere('scarfknot', HP3(.16, .36, 2.3), S3(.12, .12, .12), M['hat'], sub=2, parent=HP)
elif hat == 'turban':
    sphere('turban', HP3(0, 0, 2.5), S3(.5, .5, .3), M['hat'], sub=3, parent=HP)
    sphere('turbangem', HP3(0, -.46, 2.52), S3(.07, .05, .07), M['accent'], sub=2, parent=HP)

# ---- espécie ----
ear = {'goblin': .6, 'elf': .38, 'orc': .22}.get(SP)
if ear:
    for s in (-1, 1):
        cone(f'ear{s}', HP3(s * (.4 + ear / 2), 0, 2.22), .09 * hd, .0, ear * hd, M['skin'], rot=(0, s * math.pi / 2, s * 0), parent=HP, verts=6, flat=False)
if SP in ('orc', 'troll'):
    for s in (-1, 1): cone(f'tusk{s}', HP3(s * .13, -.38, 2.0), .045 * hd, .0, .2 * hd, M['bone'], rot=(0, 0, 0), parent=HP, verts=5, flat=False)
if SP == 'troll':
    sphere('bignose', HP3(0, -.45, 2.08), S3(.1, .1, .09), M['skin'], sub=2, parent=HP)
if SP == 'imp':
    for s in (-1, 1): cone(f'horn{s}', HP3(s * .22, -.02, 2.7), .07 * hd, .0, .3 * hd, M['bone'], rot=(0, s * -.35, 0), parent=HP, verts=6, flat=False)

# ---- silhueta do corpo: saia longa, barriga, ombreiras, capa ----
if L.get('skirt') == 'long':
    cone('lskirt', (0, 0, BZ(.6)), .66 * w, .4 * w, .9 * h, M['robe'], parent=TO, verts=22, flat=False)
    cyl('lhem', (0, 0, BZ(.17)), .67 * w, .08 * h, M['trim'], parent=TO, verts=24)
if L.get('belly'):
    sphere('bellyx', (0, -.16, BZ(1.17)), (.4 * w * L['belly'], .32 * L['belly'], .32 * h), M['robe'], sub=3, parent=TO)
if L.get('pauldrons'):
    for s in (-1, 1):
        sphere(f'pauld{s}', (s * .5 * w, 0, BZ(1.9)), (.3 * w, .27 * w, .17 * h), M['steel'], sub=3, parent=B.SHD[s])
        sphere(f'pauldrim{s}', (s * .52 * w, 0, BZ(1.82)), (.27 * w, .24 * w, .05 * h), M['trim'], sub=2, parent=B.SHD[s])
if L.get('cloak'):
    sphere('cloak', (0, .26, BZ(1.38)), (.6 * w, .2, .78 * h), M['cloak'], sub=3, parent=TO)
    sphere('cloakhem', (0, .3, BZ(.78)), (.5 * w, .16, .34 * h), M['cloak'], sub=3, parent=TO)
    cyl('collar', (0, 0, BZ(1.87)), .36 * w, .1 * h, M['cloak'], parent=TO, verts=18)

# ---- roupa: avental ou faixa central, barra, cinto com fivela ----
if L.get('apron'):
    cone('apron', (0, -.3 * w, BZ(.85)), .27 * w, .33 * w, .62 * h, M['apron'], parent=TO, verts=14, flat=False)
    cyl('apronbib', (0, -.33 * w, BZ(1.35)), .26 * w, .45 * h, M['apron'], parent=TO, verts=14, scale=(1, .25, 1))
else:
    cyl('sash', (0, -.34 * w, BZ(1.2)), .05, .85 * h, M['trim'], parent=TO, verts=8, scale=(1, .3, 1))
cyl('buckle', (0, -.43 * w, BZ(1.06)), .07, .02, M['trim'], rot=(math.pi / 2, 0, 0), parent=TO, verts=12)

# ---- adereço na mão direita do desenho (+X) ----
PR = B.ELB[1]; hx = .55 * w; pr = L.get('prop', 'staff')
if pr == 'staff':
    SL = min(2.9 * h, 2.55)   # o cajado não passa do quadro da câmera (o CH Blender recusa o corte: margem de 2 px)
    cyl('shaft', (hx, 0, SL / 2), .045, SL, M['wood'], parent=PR, verts=10)
    sphere('orb', (hx, 0, SL + .08), (.19, .19, .19), M['accent'], sub=3, parent=PR)
    for k in range(3): cone(f'claw{k}', (hx + math.cos(k * 2.1) * .17, math.sin(k * 2.1) * .17, SL - .04), .04, .0, .22, M['wood'], parent=PR, verts=5, flat=False)
elif pr == 'scroll':
    cyl('roll', (hx, -.12, BZ(1.08)), .1, .6, M['paper'], rot=(0, .9, .0), parent=PR, verts=14)
    for e in (-1, 1): cyl(f'rollend{e}', (hx + e * .21, -.12, BZ(1.08) + e * .17), .115, .05, M['trim'], rot=(0, .9, 0), parent=PR, verts=14)
elif pr == 'hammer':
    cyl('handle', (hx, 0, BZ(1.2)), .05, 1.0 * h, M['wood'], parent=PR, verts=10)
    cyl('hhead', (hx, 0, BZ(1.78)), .24, .62, M['steel'], rot=(0, math.pi / 2, 0), parent=PR, verts=14)
    cyl('hface', (hx + .33, 0, BZ(1.78)), .26, .06, M['trim'], rot=(0, math.pi / 2, 0), parent=PR, verts=14)
elif pr == 'dagger':
    cyl('grip', (hx, 0, BZ(.98)), .045, .3, M['wood'], parent=PR, verts=8)
    cyl('guard', (hx, 0, BZ(1.15)), .05, .3, M['gold'], rot=(0, math.pi / 2, 0), parent=PR, verts=8)
    cone('blade', (hx, 0, BZ(1.68)), .09, .0, .95, M['steel'], parent=PR, verts=4, flat=True)
elif pr == 'scales':
    cyl('post', (hx, 0, BZ(1.4)), .035, 1.0 * h, M['gold'], parent=PR, verts=8)
    cyl('beam', (hx, 0, BZ(1.9)), .03, 1.0, M['gold'], rot=(0, math.pi / 2, 0), parent=PR, verts=8)
    for e in (-1, 1):
        cone(f'pan{e}', (hx + e * .5, 0, BZ(1.58)), .22, .04, .12, M['gold'], parent=PR, verts=12, flat=False)
        cyl(f'cord{e}', (hx + e * .5, 0, BZ(1.74)), .01, .34, M['gold'], parent=PR, verts=5)
elif pr == 'vial':
    sphere('flask', (hx, -.1, BZ(1.15)), (.2, .2, .22), M['accentglass'], sub=3, parent=PR)
    cyl('neck', (hx, -.1, BZ(1.38)), .07, .16, M['accentglass'], parent=PR, verts=10)
    cyl('cork', (hx, -.1, BZ(1.5)), .075, .08, M['wood'], parent=PR, verts=10)
elif pr == 'whip':
    pts = [(hx, 0, BZ(1.0)), (hx + .2, -.1, BZ(1.45)), (hx + .5, -.1, BZ(1.8)), (hx + .25, -.1, BZ(2.1)), (hx - .15, -.1, BZ(1.85)), (hx - .1, -.1, BZ(1.45))]
    tube('whipcoil', pts, [.04, .04, .035, .03, .03, .025], M['wood'], parent=PR)
    cyl('whipgrip', (hx, 0, BZ(.98)), .05, .3, M['belt'], parent=PR, verts=8)
else:   # lanterna pendurada da mão
    tube('lring', [(hx, 0, BZ(1.0)), (hx, 0, BZ(1.25)), (hx, 0, BZ(1.4))], [.025, .025, .025], M['wood'], parent=PR)
    cyl('lbase', (hx, 0, BZ(.92)), .13, .06, M['wood'], parent=PR, verts=8)
    cyl('lglass', (hx, 0, BZ(.74)), .11, .3, M['accentglass'], parent=PR, verts=8)
    sphere('lflame', (hx, 0, BZ(.74)), (.07, .07, .09), M['accent'], sub=2, parent=PR)
    cyl('ltop', (hx, 0, BZ(.54)), .14, .05, M['wood'], parent=PR, verts=8)

root = B.root
build(R)


def pose(ph, wave=0.0):
    # 6 quadros com sin(ph) repetiam poses (1=2, 4=5, 0=3: só 3 passos); o desvio .45*sin abre o ciclo em 5 poses (o CH Blender exige 4 ou mais); ph=0 (parado e preparo) não muda
    s = B.walk(ph + .45 * math.sin(ph), arms=True, swing=.32)
    B.torso.rotation_euler.x = stoop          # curvado para a frente; a cabeça compensa um pouco
    B.headp.rotation_euler.x = -stoop * .6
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
