"""Ícones 3D pré-renderizados dos itens que os monstros deixam (ADR 0251).

Cada item do jogo é uma FORMA (44) pintada com uma PALETA de três tons (principal `a`, sombra `b`, brilho `c`): é a mesma regra de `src/app/loot-icons.ts` (ADR 0239).
Aqui cada forma vira um modelo 3D de verdade (Blender por código, mesma luz e mesma câmera de 28 graus das criaturas) e cada combinação forma + paleta que o jogo usa é um ícone.

Uso (com o `python` que tem `bpy`):  python loot_icons.py -- <pasta de saída> <resolução> <amostras> [looks.json] [filtro]
  `looks.json`: `{"looks": [{"shape": ..., "palette": {"a","b","c"}}]}` (gerado por `dump-loot-looks.mts`); padrão: `loot/looks.json` ao lado deste arquivo.
  `filtro` (opcional): só as formas cujo nome comece assim (para testes), ex.: `fang` ou `fang,vial`.
Saída: `<pasta>/icon_<n>.png` (n = posição em `looks`) e `<pasta>/looks.index.json`. A folha sai de `build_loot_atlas.py`.
"""
import os, sys, math, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import *
import bpy
from mathutils import Vector


# ---------- cores ----------
def lin(h, k=1.0):
    """#rrggbb (sRGB) para RGB linear, com fator de brilho `k` (a luz do estúdio lava as cores claras: o ícone pede cores um pouco mais densas)."""
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(max(0.0, min(1.0, (((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92) * k)) for x in c)


def paint(pal):
    return dict(
        a=mat('a', lin(pal['a'], .8), rough=.5, spec=.5),
        b=mat('b', lin(pal['b'], .8), rough=.6),
        c=mat('c', lin(pal['c'], .9), rough=.4, spec=.6),
        dark=mat('dark', (.03, .028, .03), rough=.7),
        bone=mat('bone', lin('#efe6cf', .8), rough=.55),
        metal=mat('metal', lin('#a9b2bb', .8), rough=.28, metal=.85),
        wood=mat('wood', lin('#8a5a2c', .6), rough=.7),
        glass=mat('glass', lin(pal['c'], .9), rough=.05, trans=.85, spec=1.0, ior=1.45),
        liquid=mat('liquid', lin(pal['a'], .8), rough=.1, trans=.45, spec=.8, sss=.3, emit=lin(pal['a'], .4), emit_s=.5),
        gelm=mat('gel', lin(pal['a'], .8), rough=.12, trans=.55, spec=1.0, ior=1.4, sss=.4, sss_col=(.6, .8, .5)),
        glow=glow_mat('glow', lin(pal['c'], .9), 2.5),
        cry=crystal_mat('cry', lin(pal['a'], 1.0), glow=.7),
    )


# ---------- peças ----------
def poly(name, pts, m, thick=.03, rot=(0, 0, 0), loc=(0, 0, 0)):
    """Folha plana de contorno `pts` (x, y, z) com espessura: asas, nadadeiras, escudos."""
    me = bpy.data.meshes.new(name); me.from_pydata([Vector(p) for p in pts], [], [list(range(len(pts)))]); me.update()
    ob = bpy.data.objects.new(name, me); kit.sc.collection.objects.link(ob)
    ob.rotation_euler = rot; ob.location = loc
    md = ob.modifiers.new('s', 'SOLIDIFY'); md.thickness = thick; md.offset = 0
    ob.data.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    return ob


def grid(name, nx, ny, w, h, fz, m, loc=(0, 0, 0), rot=(0, 0, 0), thick=.04):
    """Malha nx x ny de w x h com altura fz(x, y): panos, couros e pergaminhos ondulados."""
    me = bpy.data.meshes.new(name); vs = []; fs = []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x = (i / nx - .5) * w; y = (j / ny - .5) * h; vs.append((x, y, fz(x, y)))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i; fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    me.from_pydata(vs, [], fs); me.update()
    ob = bpy.data.objects.new(name, me); kit.sc.collection.objects.link(ob); ob.location = loc; ob.rotation_euler = rot
    md = ob.modifiers.new('s', 'SOLIDIFY'); md.thickness = thick; md.offset = 0
    ss = ob.modifiers.new('ss', 'SUBSURF'); ss.levels = 1; ss.render_levels = 2
    ob.data.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    return ob


def arc(n, r, a0, a1, z=0.0, c=0.0):
    """Pontos de um arco no plano xz (de frente para a câmera)."""
    out = []
    for i in range(n):
        t = a0 + (a1 - a0) * i / (n - 1)
        out.append((c + r * math.cos(t), 0, z + r * math.sin(t)))
    return out


def tt(name, pts, r0, m, r1=.02):
    """Tubo que afina de r0 a r1 ao longo dos pontos."""
    return tube(name, pts, [r0 + (r1 - r0) * i / (len(pts) - 1) for i in range(len(pts))], m)


D = math.radians


# ---------- formas (cada uma cria as peças perto da origem, apoiadas em z = 0; o tamanho final é ajustado depois) ----------
def s_fang(M):
    tt('fang', [(-.15, 0, 0), (-.1, 0, .45), (.05, 0, .9), (.38, 0, 1.25)], .3, M['a'], .015)
    sphere('root', (-.15, 0, .02), (.34, .3, .17), M['b'])
    tt('hl', [(-.22, -.08, .1), (-.18, -.08, .5), (-.04, -.08, .85)], .05, M['c'], .015)


def s_claw(M):
    tt('claw', arc(8, .9, D(200), D(320), .9), .2, M['a'], .012)
    sphere('base', (-.84, 0, .8), (.26, .22, .2), M['b'])
    tt('hl', [(p[0], -.07, p[2] + .02) for p in arc(6, .9, D(215), D(290), .9)], .04, M['c'], .01)


def s_horn(M):
    tt('horn', arc(9, 1.0, D(190), D(290), .95), .36, M['a'], .02)
    for i, t in enumerate((205, 225, 245, 265)):
        a = D(t); x, z = math.cos(a), math.sin(a) + .95
        sphere(f'ring{i}', (x, 0, z), (.32 - i * .05, .32 - i * .05, .07), M['b'], rot=(0, a + math.pi / 2, 0))


def s_hide(M):
    sphere('hide', (0, 0, .12), (.95, .78, .09), M['a'], sub=4, disp=(.05, .7))
    for (x, y, r) in ((-.8, .55, .3), (.8, .55, .3), (-.78, -.5, .26), (.78, -.5, .26), (0, .85, .22)):
        sphere('leg', (x, y, .12), (r, r, .08), M['a'])
    sphere('tailp', (0, -.95, .12), (.14, .3, .07), M['a'])
    sphere('shade', (.15, -.1, .2), (.55, .4, .03), M['b'])
    sphere('hi', (-.25, .2, .22), (.35, .22, .025), M['c'])


def s_fur(M):
    s_hide(M)
    rnd = random.Random(3)
    for i in range(46):
        a = rnd.uniform(0, 6.28); r = rnd.uniform(.1, .8)
        x, y = math.cos(a) * r * 1.05, math.sin(a) * r * .85
        cone('t', (x, y, .3), .11, .0, .4, M['c'] if i % 3 == 0 else M['a'], rot=(rnd.uniform(-.4, .4), rnd.uniform(-.4, .4), 0), verts=5)


def s_meat(M):
    sphere('meat', (0, 0, .5), (.85, .62, .5), M['a'], disp=(.07, .5))
    sphere('fat', (-.2, -.2, .78), (.5, .34, .2), M['c'])
    sphere('shade', (.3, .15, .38), (.5, .4, .3), M['b'])
    cyl('bone', (.78, .12, .64), .12, .85, M['bone'], rot=(0, D(90), D(15)))
    sphere('knob', (1.2, .2, .66), (.2, .2, .18), M['bone'])


def s_feather(M):
    sphere('vane', (0, 0, .85), (.34, .05, 1.0), M['a'], rot=(0, D(18), 0))
    sphere('vane2', (.05, -.02, .6), (.26, .04, .62), M['c'], rot=(0, D(18), 0))
    tt('spine', [(-.22, 0, -.08), (-.02, 0, .8), (.2, 0, 1.78)], .035, M['b'], .012)
    for i in range(6):
        z = .35 + i * .22; x = -.02 + (z - .8) * .13
        tt('barb', [(x, -.04, z), (x + .3, -.04, z + .18)], .018, M['b'], .008); tt('barb', [(x, -.04, z), (x - .3, -.04, z + .18)], .018, M['b'], .008)


def s_bone(M):
    cyl('shaft', (0, 0, .5), .15, 1.3, M['a'], rot=(0, D(90 + 25), 0))
    for sx in (-1, 1):
        for dy in (-.1, .1):
            sphere('k', (sx * .62, dy, .5 - sx * .28), (.2, .18, .2), M['a'])
    sphere('hi', (0, -.14, .56), (.5, .03, .05), M['c'], rot=(0, D(-65), 0))


def s_scale(M):
    sphere('scale', (0, 0, .62), (.85, .14, 1.0), M['a'], rot=(D(-8), 0, 0))
    for i, r in enumerate((.62, .42, .22)):
        sphere(f'ridge{i}', (0, -.09 - i * .02, .62 - i * .07), (r, .05, r * 1.1), M['c'] if i % 2 else M['b'])


def s_shell(M):
    sphere('shell', (0, 0, .35), (1.0, .82, .66), M['a'])
    for i in range(5):
        a = D(-60 + 30 * i)
        tt(f'rib{i}', [(math.sin(a) * .1, -.05, .9), (math.sin(a) * .5, -.45 * math.cos(a), .72), (math.sin(a) * .88, -.72 * math.cos(a), .25)], .05, M['b'], .035)
    sphere('hi', (-.3, -.3, .78), (.3, .2, .12), M['c'])


def s_cap(M):
    sphere('cap', (0, 0, .9), (.95, .95, .62), M['a'])
    sphere('under', (0, 0, .62), (.8, .8, .16), M['bone'])
    cyl('stem', (0, 0, .35), .24, .8, M['bone'])
    for i, (x, y) in enumerate(((-.3, -.3), (.35, -.15), (0, .4), (.1, -.5), (-.5, .15))):
        sphere(f'spot{i}', (x, y, 1.28 - (x * x + y * y) * .35), (.14, .14, .06), M['c'])


def s_spores(M):
    rnd = random.Random(7)
    sphere('heap', (0, 0, .22), (.8, .65, .32), M['a'], disp=(.07, .4))
    for i in range(22):
        sphere(f's{i}', (rnd.uniform(-.7, .7), rnd.uniform(-.5, .5), rnd.uniform(.4, 1.0)), (.1, .1, .1), M['c'] if i % 2 else M['a'], sub=2)
    for i in range(4): sphere(f'g{i}', (rnd.uniform(-.5, .5), rnd.uniform(-.3, .3), .3), (.18, .18, .14), M['b'], sub=2)


def s_gel(M):
    sphere('gel', (0, 0, .5), (.7, .7, .58), M['gelm'])
    cone('tip', (0, 0, 1.05), .36, .0, .55, M['gelm'], verts=14, flat=False)
    sphere('core', (.1, .05, .5), (.28, .28, .24), M['a'])
    sphere('hi', (-.25, -.3, .75), (.14, .08, .18), M['c'], rot=(0, D(20), 0))


def s_vial(M):
    sphere('body', (0, 0, .5), (.62, .62, .62), M['glass'])
    sphere('liq', (0, 0, .4), (.54, .54, .46), M['liquid'])
    cyl('neck', (0, 0, 1.1), .2, .5, M['glass'])
    cyl('cork', (0, 0, 1.42), .24, .22, M['wood'])
    sphere('hi', (-.3, -.42, .72), (.08, .05, .2), M['c'], rot=(0, D(20), 0))


def s_crystal(M):
    for i, (x, y, h, r, tilt) in enumerate(((0, 0, 1.55, .3, 0), (-.5, -.1, 1.0, .22, -.3), (.48, .08, 1.15, .24, .28), (.08, -.4, .75, .18, .1))):
        cone(f'c{i}', (x, y, h / 2), r, r * .2, h, M['cry'], rot=(0, tilt, 0), verts=6)


def s_log(M):
    ang = D(-18)
    cyl('log', (0, 0, .42), .42, 1.5, M['wood'], rot=(0, D(90), ang), verts=18)
    cyl('end', (-.7, .2, .48), .38, .06, M['c'], rot=(0, D(90), ang), verts=18)
    cyl('ring', (-.74, .21, .49), .22, .05, M['a'], rot=(0, D(90), ang), verts=18)
    sphere('knot', (.2, -.38, .68), (.12, .1, .12), M['b'])


def s_root(M):
    tt('r1', [(-.7, 0, .2), (-.2, .1, .5), (.3, -.05, .5), (.8, 0, 1.0)], .22, M['a'], .06)
    tt('r2', [(-.1, .05, .45), (.1, .3, .8), (.4, .35, 1.2)], .12, M['a'], .035)
    tt('r3', [(.2, -.05, .5), (.5, -.3, .35), (.9, -.35, .15)], .1, M['b'], .03)
    sphere('knot', (-.4, -.18, .38), (.2, .15, .15), M['b'])


def s_leaf(M):
    for sgn, ang in ((1, 20), (-1, -35)):
        sphere('leaf', (sgn * .3, 0, .62), (.46, .05, .95), M['a'], rot=(0, D(ang), 0))
        sa, ca = math.sin(D(ang)), math.cos(D(ang))
        tt('vein', [(sgn * .3 - sa * .85, -.04, .62 - ca * .85), (sgn * .3, -.04, .62), (sgn * .3 + sa * .85, -.04, .62 + ca * .85)], .03, M['b'], .02)
    sphere('hi', (-.25, -.07, .8), (.1, .02, .45), M['c'], rot=(0, D(20), 0))


def s_flower(M):
    tt('stem', [(0, 0, 0), (.05, 0, .5), (0, 0, .9)], .06, M['b'], .05)
    for i in range(6):
        a = i * math.pi / 3
        sphere(f'p{i}', (math.cos(a) * .42, math.sin(a) * .42, 1.0), (.3, .18, .08), M['a'], rot=(0, 0, a))
    sphere('mid', (0, 0, 1.07), (.2, .2, .16), M['c'])
    sphere('leaf', (.35, 0, .35), (.3, .1, .06), M['b'], rot=(0, 0, .5))


def s_wing(M):
    poly('mem', [(-.9, 0, .1), (-.55, 0, 1.25), (-.1, 0, .85), (.2, 0, 1.35), (.55, 0, .75), (.9, 0, 1.1), (.85, 0, .05)], M['a'], thick=.03)
    for p in ((-.55, 1.25), (.2, 1.35), (.9, 1.1)):
        tt('f', [(-.9, -.03, .1), ((-.9 + p[0]) / 2, -.03, (.1 + p[1]) / 2 + .1), (p[0], -.03, p[1])], .05, M['b'], .025)
    sphere('arm', (-.92, -.03, .12), (.14, .12, .14), M['b'])


def s_fin(M):
    poly('fin', [(-.3, 0, 0), (-.8, 0, .4), (-.6, 0, 1.0), (0, 0, 1.5), (.6, 0, 1.0), (.8, 0, .4), (.3, 0, 0)], M['a'], thick=.04)
    for x in (-.5, -.2, .1, .4):
        tt('r', [(0, -.03, .05), (x * .8, -.03, .6), (x, -.03, 1.15 - abs(x) * .5)], .04, M['b'], .02)


def s_tail(M):
    tt('tail', [(-.8, 0, .1), (-.3, .15, .35), (.2, -.1, .2), (.6, .05, .55), (.9, 0, 1.0)], .17, M['a'], .035)
    sphere('stub', (-.85, 0, .12), (.22, .2, .2), M['b'])


def s_tentacle(M):
    pts = [(-.2, 0, 0), (0, .1, .4), (.4, 0, .8), (.55, -.1, 1.25), (.3, -.1, 1.55)]
    tt('t', pts, .3, M['a'], .05)
    for i, (x, y, z) in enumerate(pts[1:4]):
        sphere(f's{i}', (x + .02, y - .2, z), (.1, .08, .1), M['c'])
        sphere(f'u{i}', (x + .25, y - .08, z + .2), (.07, .06, .07), M['c'], sub=2)


def s_eye(M):
    sphere('ball', (0, 0, .65), (.62, .62, .62), M['bone'])
    sphere('iris', (0, -.5, .65), (.34, .1, .34), M['a'])
    sphere('pupil', (0, -.58, .65), (.17, .06, .17), M['dark'])
    sphere('hi', (-.1, -.62, .78), (.06, .03, .06), M['c'])
    tt('nerve', [(0, .5, .6), (.2, .9, .3), (.5, 1.1, .05)], .12, M['b'], .06)


def s_heart(M):
    sphere('l', (-.32, 0, .95), (.5, .45, .5), M['a']); sphere('r', (.32, 0, .95), (.5, .45, .5), M['a'])
    cone('p', (0, 0, .5), .72, .08, 1.0, M['a'], rot=(D(180), 0, 0), verts=18, flat=False)
    sphere('hi', (-.42, -.3, 1.2), (.14, .08, .2), M['c'])
    sphere('shade', (.25, -.15, .6), (.35, .2, .4), M['b'])


def s_orb(M):
    sphere('orb', (0, 0, .7), (.7, .7, .7), M['gelm'], sub=4)
    sphere('core', (0, 0, .7), (.34, .34, .34), M['glow'])
    sphere('core2', (.05, 0, .7), (.5, .5, .5), M['liquid'])
    sphere('hi', (-.3, -.45, .98), (.12, .06, .18), M['c'], rot=(0, D(25), 0))


def s_cloth(M):
    grid('cloth', 12, 10, 1.7, 1.4, lambda x, y: .1 * math.sin(x * 4) + .12 * math.cos(y * 3 + x) + .15, M['a'], loc=(0, 0, .22), thick=.04)
    grid('fold', 8, 6, .8, .5, lambda x, y: .1 * math.sin(x * 6), M['c'], loc=(.3, -.2, .5), thick=.03)


def s_stone(M):
    sphere('stone', (0, 0, .5), (.9, .72, .55), M['a'], disp=(.2, .6), flat=True)
    sphere('chip', (-.3, -.3, .75), (.3, .22, .12), M['c'], disp=(.1, .5), flat=True)
    sphere('chip2', (.4, .1, .35), (.35, .3, .25), M['b'], disp=(.1, .5), flat=True)


def s_coins(M):
    for k, (x, y, n) in enumerate(((-.35, -.1, 4), (.45, .05, 3), (.0, .5, 2))):
        for i in range(n):
            cyl(f'c{k}_{i}', (x + (i % 2) * .03, y, .09 + i * .17), .45, .15, M['a'], verts=24)
            cyl(f'r{k}_{i}', (x + (i % 2) * .03, y, .09 + i * .17), .4, .17, M['c'], verts=24, scale=(1, 1, .9))
    cyl('face', (-.35, -.1, .09 + 3 * .17 + .08), .28, .03, M['b'], verts=24)


def s_web(M):
    rad = 8
    for i in range(rad):
        a = i * 2 * math.pi / rad
        tt('s', [(0, 0, .75), (math.cos(a) * .85, 0, .75 + math.sin(a) * .85)], .03, M['a'], .03)
    for r in (.25, .5, .78):
        pts = [(math.cos(i * 2 * math.pi / rad) * r * (1 - .06 * (i % 2)), 0, .75 + math.sin(i * 2 * math.pi / rad) * r * (1 - .06 * (i % 2))) for i in range(rad + 1)]
        tt('ring', pts, .025, M['c'], .025)


def s_rope(M):
    pts = [(math.cos(t) * (.7 - t * .05), math.sin(t) * (.55 - t * .04), .12 + (t // 6.28) * .22 + t * .02) for t in [i * .35 for i in range(30)]]
    tt('rope', pts, .12, M['a'], .12)
    tt('tail', [pts[-1], (pts[-1][0] + .3, pts[-1][1] - .3, .15)], .12, M['a'], .1)
    for i in range(0, 28, 3): sphere('twist', pts[i], (.14, .05, .14), M['b'], sub=2)


def s_blade(M):
    cyl('blade', (0, 0, 1.0), .15, 1.6, M['metal'], verts=4, scale=(1, .22, 1))
    cone('tip', (0, 0, 1.95), .15, .0, .32, M['metal'], verts=4)
    cyl('guard', (0, 0, .15), .1, .62, M['b'], rot=(0, D(90), 0), verts=8)
    cyl('grip', (0, 0, -.12), .1, .45, M['wood'], verts=10)
    sphere('pommel', (0, 0, -.4), (.14, .14, .14), M['a'])
    cyl('edge', (0, -.04, 1.0), .03, 1.5, M['c'], verts=4)


def s_club(M):
    tt('shaft', [(-.6, 0, .1), (0, 0, .7), (.6, 0, 1.3)], .1, M['wood'], .1)
    sphere('head', (.7, 0, 1.45), (.34, .3, .38), M['a'], disp=(.07, .5))
    for i in range(4): cone(f'sp{i}', (.7 + math.cos(i * 1.6) * .3, math.sin(i * 1.6) * .28, 1.45 + (i % 2) * .2), .07, 0, .2, M['bone'], rot=(i, 1, 0), verts=5)


def s_spear(M):
    tt('shaft', [(-.7, 0, .05), (0, 0, .75), (.7, 0, 1.45)], .06, M['wood'], .06)
    cone('head', (.88, 0, 1.63), .16, .0, .5, M['a'], rot=(0, D(45), 0), verts=4)
    for i in range(2): cone(f'fl{i}', (-.55 + i * .1, 0, .12 + i * .1), .1, .0, .3, M['c'], rot=(0, D(45 + 180), 0), verts=3)


def s_axe(M):
    tt('shaft', [(-.7, 0, .0), (0, 0, .8), (.5, 0, 1.3)], .08, M['wood'], .08)
    poly('head', [(.2, 0, 1.0), (.1, 0, 1.75), (.9, 0, 1.9), (1.05, 0, 1.25), (.62, 0, 1.15)], M['metal'], thick=.12)
    poly('edge', [(.9, 0, 1.9), (1.05, 0, 1.25), (1.0, 0, 1.25), (.86, 0, 1.88)], M['c'], thick=.14)


def s_trident(M):
    cyl('shaft', (0, 0, .7), .06, 1.8, M['wood'], verts=10)
    tt('bar', arc(8, .46, D(190), D(350), 1.6), .06, M['a'], .06)
    for x in (-.46, 0, .46):
        tt('prong', [(x, 0, 1.55), (x, 0, 2.0)], .06, M['a'], .06)
        cone('pt', (x, 0, 2.15), .1, 0, .34, M['c'], verts=6)


def s_helm(M):
    sphere('dome', (0, 0, .7), (.78, .78, .72), M['a'])
    cyl('brim', (0, 0, .28), .8, .12, M['b'], verts=24)
    poly('visor', [(-.3, -.74, .5), (.3, -.74, .5), (.26, -.8, .72), (-.26, -.8, .72)], M['dark'], thick=.05)
    cyl('nose', (0, -.78, .55), .06, .5, M['b'], verts=8)
    for i in range(7):
        a = D(-70 + i * 23); sphere(f'rv{i}', (math.sin(a) * .8, -math.cos(a) * .8, .3), (.05, .05, .05), M['c'], sub=2)


def s_shield(M):
    poly('sh', [(-.8, 0, 1.5), (.8, 0, 1.5), (.8, 0, .75), (.4, 0, .25), (0, 0, .05), (-.4, 0, .25), (-.8, 0, .75)], M['a'], thick=.12)
    poly('ln', [(-.06, -.08, 1.55), (.06, -.08, 1.55), (.06, -.08, .15), (-.06, -.08, .15)], M['c'], thick=.04)
    sphere('boss', (0, -.15, 1.1), (.26, .12, .26), M['c'])
    poly('bar', [(-.8, -.08, 1.1), (.8, -.08, 1.1), (.8, -.08, 1.0), (-.8, -.08, 1.0)], M['b'], thick=.04)


def s_necklace(M):
    pts = arc(15, .85, D(190), D(350), 1.15)
    for i, p in enumerate(pts): sphere(f'b{i}', p, (.12, .12, .12), M['bone'] if i % 2 else M['a'], sub=2)
    tt('cord', pts, .03, M['b'], .03)
    tt('fang', [(0, 0, .55), (0, 0, .2), (.05, 0, -.1)], .17, M['a'], .02)
    sphere('cap', (0, 0, .58), (.14, .14, .08), M['b'])


def s_bracelet(M):
    bpy.ops.mesh.primitive_torus_add(major_radius=.65, minor_radius=.16, location=(0, 0, .6), rotation=(D(62), 0, 0), major_segments=32, minor_segments=14)
    ob = bpy.context.active_object; ob.name = 'ring'; finish(ob, M['a'])
    for i in range(6):
        a = i * math.pi / 3
        R = .8; sphere('st', (math.cos(a) * R, math.sin(a) * R * math.cos(D(62)), .6 + math.sin(a) * R * math.sin(D(62))), (.13, .13, .13), M['c'], sub=2)


def s_bag(M):
    sphere('bag', (0, 0, .55), (.8, .72, .62), M['a'], disp=(.05, .5))
    cone('neck', (0, 0, 1.15), .3, .2, .35, M['a'], verts=14, flat=False)
    cyl('tie', (0, 0, 1.12), .27, .09, M['b'], verts=14)
    sphere('flap', (0, 0, 1.4), (.35, .3, .16), M['a'])
    sphere('hi', (-.35, -.5, .8), (.2, .1, .26), M['c'])


def s_bread(M):
    sphere('loaf', (0, 0, .45), (1.0, .62, .45), M['a'])
    for x in (-.4, 0, .4): sphere('cut', (x, -.12, .8), (.18, .05, .06), M['c'], rot=(0, 0, .5))
    sphere('shade', (.2, .1, .3), (.9, .5, .25), M['b'])


def s_cheese(M):
    cone('wedge', (0, 0, .4), .95, .95, .8, M['a'], verts=3)
    for i, (x, y, z) in enumerate(((-.2, -.1, .82), (.3, .1, .82), (.0, .25, .6), (-.4, -.35, .55))):
        sphere(f'h{i}', (x, y, z), (.12, .12, .04), M['b'])


def s_fruit(M):
    sphere('fruit', (0, 0, .55), (.5, .5, .7), M['a'], disp=(.04, .4))
    tt('stem', [(0, 0, 1.2), (.1, 0, 1.4)], .06, M['b'], .04)
    sphere('hi', (-.2, -.4, .8), (.1, .05, .2), M['c'])


def s_pile(M):
    for i, (x, y, z, r) in enumerate(((0, 0, .26, .85), (.1, -.1, .6, .55), (-.1, .1, .85, .32))):
        sphere(f'p{i}', (x, y, z), (r, r * .85, r * .5), M['a'], disp=(.07, .5))
    for i in range(8):
        a = i * .8; sphere(f'd{i}', (math.cos(a) * .55, math.sin(a) * .45, .2 + (i % 3) * .25), (.12, .12, .08), M['b'])
    sphere('hi', (-.25, -.3, .85), (.25, .1, .1), M['c'])


SHAPES = {k[2:]: v for k, v in dict(globals()).items() if k.startswith('s_') and callable(v)}
YAW = 18.0                      # giro do modelo na vitrine, para mostrar volume
# (inclinação x, rolagem y, giro z) por forma: peças planas se erguem para a câmera; peças longas ficam na diagonal para ocupar o quadrado
ORIENT = {'hide': (40, 0, 0), 'fur': (40, 0, 0), 'cloth': (40, 0, 8), 'blade': (0, 38, 0), 'trident': (0, 22, 0), 'feather': (0, 20, 0), 'bone': (0, 0, 0),
          'log': (0, 0, 60), 'web': (0, 0, 0), 'wing': (0, 0, 0), 'fin': (0, 0, 0), 'bracelet': (0, 0, 0), 'cheese': (0, 0, -25), 'coins': (0, 0, 0)}


# ---------- cena ----------
def model_points():
    """Vértices avaliados (com modificadores) de todas as malhas e curvas da cena, em coordenadas do mundo."""
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); pts = []
    for ob in kit.sc.objects:
        if ob.type not in ('MESH', 'CURVE'): continue
        ev = ob.evaluated_get(dg)
        try: me = ev.to_mesh()
        except Exception: continue
        pts.extend(ev.matrix_world @ v.co for v in me.vertices)
        ev.to_mesh_clear()
    return pts


def screen_box(pts):
    """Caixa do modelo na tela (x e altura aparente com a câmera a 28 graus)."""
    el = math.radians(28)
    sx = [p.x for p in pts]; sy = [p.z * math.cos(el) + p.y * math.sin(el) for p in pts]
    return min(sx), max(sx), min(sy), max(sy)


def build_icon(shape, pal):
    M = paint(pal)
    SHAPES[shape](M)
    root = empty('root', (0, 0, 0))
    for ob in list(kit.sc.objects):
        if ob is not root and ob.type in ('MESH', 'CURVE') and ob.parent is None: P(ob, root)
    ox, oy, oz = ORIENT.get(shape, (0, 0, YAW))
    root.rotation_euler = (math.radians(ox), math.radians(oy), math.radians(oz if shape in ORIENT else YAW))
    x0, x1, y0, y1 = screen_box(model_points())
    k = 1.55 / max(x1 - x0, y1 - y0)                     # o lado maior do ícone ocupa 1,55 da caixa de 2,0 (77%)
    root.scale = (k, k, k)
    x0, x1, y0, y1 = screen_box(model_points())
    root.location = (-(x0 + x1) / 2, 0, 0)
    return (y0 + y1) / 2 / math.cos(math.radians(28))     # altura para onde a câmera deve olhar


def main():
    argv = sys.argv[sys.argv.index('--') + 1:]
    out, res, samples = argv[0], int(argv[1]), int(argv[2])
    rest = argv[3:]
    looks_path = next((x for x in rest if x.endswith('.json')), os.path.join(os.path.dirname(os.path.abspath(__file__)), 'loot', 'looks.json'))
    flt = [f for x in rest if not x.endswith('.json') for f in x.split(',') if f]
    looks = json.load(open(looks_path, encoding='utf-8'))['looks']
    os.makedirs(out, exist_ok=True)
    index = []
    for n, lk in enumerate(looks):
        if flt and not any(lk['shape'].startswith(f) for f in flt): continue
        reset()
        tz = build_icon(lk['shape'], lk['palette'])
        stage(2.0, tz)
        kit.sc.cycles.samples = samples
        kit.sc.render.resolution_x = kit.sc.render.resolution_y = res
        kit.sc.render.filepath = os.path.join(out, f'icon_{n}.png')
        bpy.ops.render.render(write_still=True)
        index.append({'n': n, 'shape': lk['shape'], 'palette': lk['palette']})
        print(f'ICON {n} {lk["shape"]}', flush=True)
    json.dump(index, open(os.path.join(out, 'looks.index.json'), 'w'))


if __name__ == '__main__':
    main()
