"""Ícones 3D pré-renderizados dos itens do INVENTÁRIO do jogador (ADR 0255): armas, equipamentos, poções, comidas, moedas e loots raros do Sul.

Os 82 ícones do `app-item-icon` (um por `ItemIconId`) viram modelos 3D no mesmo estúdio dos ícones de monstro (`loot_icons.py`: mesma câmera de 28 graus,
mesma luz, mesmos materiais do kit). As cores de cada ícone saem de `items/palettes.json` (as do desenho em SVG, até quatro tons: a principal, b sombra, c brilho, d detalhe),
então o ícone 3D continua reconhecível pela cor. O SVG de `item-icon.component.ts` fica de reserva (conjuntos de cor do Mago e ícone novo ainda sem render).

Uso (com o `python` que tem `bpy`):  python item_icons.py -- <pasta de saída> <resolução> <amostras> [filtro]
  `filtro` (opcional): só os ícones cujo id comece assim, ex.: `sword-` ou `sword-forge,helm`.
Saída: `<pasta>/icon_<n>.png` e `<pasta>/items.index.json`; a folha sai de `build_item_atlas.py`.
"""
import os, sys, math, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import *
import bpy
import loot_icons as LI
from loot_icons import poly, tt, arc, lin, D

HERE_ = os.path.dirname(os.path.abspath(__file__))
PAL = json.load(open(os.path.join(HERE_, 'items', 'palettes.json'), encoding='utf-8'))


def mats(iid):
    """Materiais do ícone: a/b/c/d dos tons do SVG, mais os materiais comuns (metal, madeira, vidro...)."""
    cols = (PAL[iid] + ['#888888'] * 4)[:4]
    M = LI.paint({'a': cols[0], 'b': cols[1], 'c': cols[2]})
    M['d'] = mat('d', lin(cols[3], .8), rough=.5, spec=.5)
    M['gem'] = glow_mat('gem', lin(cols[3], .9), 1.6)
    M['gemc'] = crystal_mat('gemc', lin(cols[3], 1.0), glow=.9)
    M['cloth'] = mat('cloth', lin(cols[0], .8), rough=.85, bump=(40, .25))
    M['leather'] = mat('leather', lin(cols[0], .75), rough=.65, bump=(70, .3))
    return M


# ---------- armas: espada, cajado, bordão, arco ----------
def sword(M, L=1.5, w=.16, guard='bar', gem=False, curve=0.0, rough=False):
    bl = M['a']
    if curve:
        tt('blade', [(0, 0, .2), (curve * .3, 0, .2 + L * .5), (curve, 0, .2 + L)], w * 1.4, bl, w * .3)
        cone('tip', (curve, 0, .2 + L + .05), w * .45, .0, .3, bl, verts=4)
    else:
        cyl('blade', (0, 0, .2 + L / 2), w, L, bl, verts=4, scale=(1, .22, 1))
        cone('tip', (0, 0, .2 + L + .13), w, .0, .3, bl, verts=4)
        cyl('edge', (0, -.05, .2 + L / 2), w * .2, L * .94, M['c'], verts=4)
    if rough:
        for i in range(4): cone(f'chip{i}', (w * (1 if i % 2 else -1), 0, .5 + i * L / 5), .06, 0, .12, M['b'], rot=(0, D(90), 0), verts=4)
    gw = {'bar': .62, 'cross': .8, 'wide': 1.0}[guard]
    cyl('guard', (0, 0, .15), .1, gw, M['b'], rot=(0, D(90), 0), verts=8)
    if guard != 'bar':
        for s in (-1, 1): cone(f'gt{s}', (s * (gw / 2 + .04), 0, .15 + .1), .09, 0, .3, M['b'], rot=(0, s * D(-20), 0), verts=6)
    cyl('grip', (0, 0, -.12), .1, .5, M['d'], verts=10)
    sphere('pommel', (0, 0, -.42), (.15, .15, .15), M['b'])
    if gem: sphere('gem', (0, -.08, .3), (.1, .06, .13), M['gem'])


def staff_shaft(M, L=1.9, flare=False):
    tt('shaft', [(0, 0, 0), (0, 0, L * .5), (0, 0, L)], .12, M['b'], .13)
    if flare: cone('cap', (0, 0, L), .14, .28, .26, M['b'], verts=10, flat=False)
    return L


def head_orb(M, z):
    sphere('orb', (0, 0, z + .28), (.26, .26, .26), M['gem']); [cone(f'cl{i}', (math.cos(i * 2.1) * .2, math.sin(i * 2.1) * .2, z + .1), .06, 0, .4, M['a'], rot=(math.sin(i * 2.1) * .3, -math.cos(i * 2.1) * .3, 0), verts=5) for i in range(3)]
def head_feather(M, z):
    poly('f1', [(0, 0, z), (-.35, 0, z + .3), (-.15, 0, z + .8), (.1, 0, z + .5)], M['c'], thick=.05); poly('f2', [(0, 0, z), (.4, 0, z + .25), (.3, 0, z + .75), (.05, 0, z + .5)], M['a'], thick=.05)
    sphere('gm', (0, 0, z + .05), (.13, .13, .13), M['gem'])
def head_rock(M, z):
    sphere('rk', (0, 0, z + .3), (.34, .3, .36), M['a'], disp=(.08, .4)); sphere('gm', (.05, -.25, z + .35), (.12, .08, .14), M['gem'])
    for i in range(3): cone(f'sp{i}', (math.cos(i * 2.1) * .25, math.sin(i * 2.1) * .25, z + .55), .08, 0, .25, M['c'], rot=(0, 0, 0), verts=5)
def head_wave(M, z):
    tt('crest', arc(10, .35, D(20), D(250), z + .4), .07, M['a'], .07); sphere('pearl', (0, 0, z + .42), (.15, .15, .15), M['gem'])
def head_flame(M, z):
    sphere('base', (0, 0, z + .1), (.2, .2, .15), M['a']); cone('fl1', (0, 0, z + .5), .24, 0, .75, M['gem'], verts=7, flat=False); cone('fl2', (.15, 0, z + .4), .13, 0, .5, M['c'], verts=6, flat=False)
def head_thorn(M, z):
    for i in range(5):
        a = i * 1.26; cone(f'th{i}', (math.cos(a) * .22, math.sin(a) * .22, z + .3 + (i % 2) * .15), .06, 0, .4, M['c'], rot=(math.sin(a) * .9, -math.cos(a) * .9, 0), verts=5)
    sphere('bud', (0, 0, z + .3), (.18, .18, .22), M['gem'])
def head_crystal(M, z):
    cone('cr', (0, 0, z + .5), .24, 0, .95, M['gemc'], verts=6); cone('cr2', (.22, 0, z + .3), .12, 0, .5, M['cry'], rot=(0, D(-18), 0), verts=6)
def head_sun(M, z):
    sphere('sun', (0, 0, z + .38), (.3, .12, .3), M['gem'])
    for i in range(10): a = i * math.pi / 5; cone(f'ry{i}', (math.cos(a) * .42, 0, z + .38 + math.sin(a) * .42), .05, 0, .24, M['c'], rot=(0, D(90) - a, 0), verts=4)
def head_moon(M, z):
    tt('cres', arc(14, .36, D(-60), D(220), z + .45, 0), .09, M['a'], .06); sphere('mn', (.06, 0, z + .45), (.1, .1, .1), M['gem'])
def head_bolt(M, z):
    poly('bolt', [(.1, 0, z + .8), (-.18, 0, z + .38), (0, 0, z + .38), (-.12, 0, z), (.22, 0, z + .5), (.03, 0, z + .5)], M['gem'], thick=.1)
def head_star(M, z):
    pts = []
    for i in range(10):
        r = .4 if i % 2 == 0 else .17; a = math.pi / 2 + i * math.pi / 5; pts.append((math.cos(a) * r, 0, z + .42 + math.sin(a) * r))
    poly('star', pts, M['gem'], thick=.12); tt('ring', arc(20, .5, 0, 2 * math.pi, z + .42), .04, M['b'], .04)


HEADS = {'apprentice': head_orb, 'breeze': head_feather, 'stone': head_rock, 'tide': head_wave, 'ember': head_flame, 'thorn': head_thorn, 'frost': head_crystal,
         'sun': head_sun, 'moon': head_moon, 'storm': head_bolt, 'astral': head_star}


def staff(M, kind):
    z = staff_shaft(M, flare=True); HEADS[kind](M, z)


def crook(M, kind):
    tt('shaft', [(0, 0, 0), (0, 0, 1.1), (0, 0, 2.0)], .09, M['d'] if kind == 'moss' else M['b'], .09)
    tt('hook', arc(12, .38, D(180), D(-60), 2.0, .38), .09, M['d'] if kind == 'moss' else M['b'], .07)
    top = (.38 + .38 * math.cos(D(-60)), 0, 2.0 + .38 * math.sin(D(-60)))
    for i in range(3):
        poly(f'lf{i}', [(-.0, 0, 0), (.14, 0, .12), (.0, 0, .3), (-.14, 0, .12)], M['a'] if i != 1 else M['c'], thick=.03, loc=(i * .06 - .2, 0, 1.5 + i * .25), rot=(0, D(-40 + i * 40), 0))
    if kind == 'ivy': sphere('gm', top, (.12, .12, .12), M['gem'])
    elif kind == 'willow': cone('dr', (top[0], 0, top[2] - .15), .09, 0, .3, M['gemc'], rot=(D(180), 0, 0), verts=6)
    elif kind == 'moss': sphere('mo', (0, 0, 2.15), (.2, .17, .12), M['a']); sphere('mo2', (.05, 0, 1.6), (.13, .12, .1), M['a'])
    else: sphere('bud', top, (.1, .1, .1), M['c'])


def bow(M):
    tt('limb', arc(16, 1.15, D(-60), D(60), 1.15, -.55), .16, M['a'], .08)
    a0, a1 = D(-60), D(60); p0 = (-.55 + 1.15 * math.cos(a0), 0, 1.15 + 1.15 * math.sin(a0)); p1 = (-.55 + 1.15 * math.cos(a1), 0, 1.15 + 1.15 * math.sin(a1))
    tt('string', [p0, (p0[0] - .15, 0, 1.15), p1], .03, M['c'], .03)
    cyl('grip', (.6, 0, 1.15), .17, .5, M['d'], verts=8)
    for p in (p0, p1): sphere('nock', p, (.07, .07, .07), M['b'])
    sphere('gm', (.6, -.1, 1.15), (.07, .06, .07), M['gem'])


# ---------- equipamentos do Cavaleiro (e partes comuns) ----------
def ring(M):
    bpy.ops.mesh.primitive_torus_add(major_radius=.55, minor_radius=.12, location=(0, 0, .6), rotation=(D(75), 0, 0), major_segments=32, minor_segments=12)
    ob = bpy.context.active_object; ob.name = 'band'; finish(ob, M['a'])
    sphere('stone', (0, -.1, 1.18), (.2, .16, .22), M['gemc']); [cone(f'cl{i}', (math.cos(i * 1.6) * .17, -.1 + math.sin(i * 1.6) * .1, 1.05), .04, 0, .14, M['a'], verts=4) for i in range(4)]


def helm(M):
    sphere('dome', (0, 0, .75), (.78, .78, .72), M['a']); cyl('brim', (0, 0, .3), .8, .14, M['b'], verts=24)
    poly('visor', [(-.34, -.74, .46), (.34, -.74, .46), (.3, -.8, .72), (-.3, -.8, .72)], M['dark'], thick=.05); cyl('nose', (0, -.78, .55), .06, .5, M['b'], verts=8)
    poly('crest', [(0, .5, 1.3), (0, -.5, 1.5), (0, -.6, 1.1), (0, .6, 1.0)], M['d'] if False else M['c'], thick=.06)
    for i in range(7): a = D(-70 + i * 23); sphere(f'rv{i}', (math.sin(a) * .8, -math.cos(a) * .8, .3), (.05, .05, .05), M['c'], sub=2)


def pendant(M):
    pts = arc(15, .85, D(190), D(350), 1.25)
    for i, p in enumerate(pts): sphere(f'l{i}', p, (.07, .07, .07), M['b'], sub=2)
    tt('chain', pts, .025, M['b'], .025)
    sphere('stone', (0, -.05, .55), (.24, .14, .3), M['gemc']); cyl('mount', (0, 0, .85), .1, .15, M['b'], verts=8)
    for i in range(6): a = i * math.pi / 3; sphere(f'pr{i}', (math.cos(a) * .24, -.05, .55 + math.sin(a) * .3), (.05, .05, .05), M['b'], sub=2)


def shield(M):
    poly('sh', [(-.85, 0, 1.6), (.85, 0, 1.6), (.85, 0, .8), (.45, 0, .25), (0, 0, .0), (-.45, 0, .25), (-.85, 0, .8)], M['a'], thick=.14)
    poly('rim', [(-.85, -.08, 1.6), (.85, -.08, 1.6), (.85, -.08, 1.5), (-.85, -.08, 1.5)], M['c'], thick=.05)
    poly('cross', [(-.07, -.1, 1.5), (.07, -.1, 1.5), (.07, -.1, .15), (-.07, -.1, .15)], M['d'], thick=.04)
    poly('bar', [(-.8, -.1, 1.05), (.8, -.1, 1.05), (.8, -.1, .95), (-.8, -.1, .95)], M['d'], thick=.04); sphere('boss', (0, -.18, 1.0), (.28, .14, .28), M['c'])


def chest(M):
    sphere('torso', (0, 0, .85), (.85, .5, .7), M['a'], disp=(.04, .5)); sphere('sh1', (-.95, 0, 1.2), (.4, .36, .3), M['b'], disp=(.03, .5)); sphere('sh2', (.95, 0, 1.2), (.4, .36, .3), M['b'], disp=(.03, .5)); [sphere(f'rv{i}', (s_ * .95, -.34, 1.2 + (i - 1) * .07), (.05, .05, .05), M['c'], sub=2) for s_ in (-1, 1) for i in range(3)]
    cyl('belt', (0, 0, .35), .8, .14, M['b'], verts=24, scale=(1, .62, 1)); poly('plate', [(-.3, -.5, 1.3), (.3, -.5, 1.3), (.22, -.55, .5), (-.22, -.55, .5)], M['c'], thick=.05)
    cyl('buckle', (0, -.52, .38), .1, .05, M['d'], rot=(D(90), 0, 0), verts=6); cyl('neck', (0, 0, 1.45), .36, .22, M['dark'], verts=14)


def pack(M):
    sphere('bag', (0, 0, .75), (.78, .55, .85), M['a'], disp=(.04, .5)); sphere('flap', (0, -.1, 1.12), (.74, .55, .36), M['b']); sphere('pocket', (0, -.5, .5), (.5, .22, .34), M['b'])
    cyl('buck', (0, -.62, 1.02), .1, .07, M['c'], rot=(D(90), 0, 0), verts=8)
    for s in (-1, 1): tt(f'strap{s}', [(s * .5, -.3, 1.25), (s * .6, -.55, .6), (s * .5, -.5, .1)], .05, M['d'], .05)
    tt('roll', arc(10, .75, D(200), D(340), 1.55, 0), .15, M['c'], .15)


def legs(M):
    for s in (-1, 1):
        tt(f'leg{s}', [(s * .38, 0, 1.55), (s * .4, 0, .85), (s * .42, 0, .1)], .42, M['a'], .3); cyl(f'cuff{s}', (s * .42, 0, .22), .31, .16, M['c'], verts=14)
    cyl('belt', (0, 0, 1.55), .85, .2, M['b'], verts=24, scale=(1, .5, 1)); cyl('buckle', (0, -.42, 1.55), .1, .05, M['d'], rot=(D(90), 0, 0), verts=6)


def boots(M, sole=True):
    for s in (-1, 1):
        sphere(f'foot{s}', (s * .45, -.2, .32), (.34, .62, .3), M['a']); tt(f'shaft{s}', [(s * .45, .2, .35), (s * .45, .25, .9), (s * .45, .25, 1.4)], .3, M['a'], .34)
        cyl(f'top{s}', (s * .45, .25, 1.42), .36, .14, M['c'], verts=14); cyl(f'sole{s}', (s * .45, -.2, .05), .3, .1, M['d'], verts=14, scale=(1, 1.9, 1))


def arrows(M):
    for i, x in enumerate((-.35, 0, .35)):
        tt(f'sh{i}', [(x, 0, .05), (x, 0, 1.6)], .045, M['c'], .045); cone(f'hd{i}', (x, 0, 1.78), .12, 0, .38, M['a'], verts=4)
        poly(f'fl{i}', [(x, 0, .05), (x + .16, 0, .0), (x + .16, 0, .35), (x, 0, .45)], M['d'], thick=.03)
        poly(f'fr{i}', [(x, 0, .05), (x - .16, 0, .0), (x - .16, 0, .35), (x, 0, .45)], M['d'], thick=.03)
    tt('tie', [(-.4, 0, .6), (.4, 0, .6)], .06, M['b'], .06)


# ---------- roupas das vocações ----------
def hat(M):   # chapéu do Mago
    cyl('brim', (0, 0, .25), 1.0, .12, M['a'], verts=28); tt('cone', [(0, 0, .3), (.05, 0, 1.0), (.3, 0, 1.6)], .62, M['a'], .06)
    cyl('band', (0, 0, .4), .64, .14, M['c'], verts=24); sphere('gem', (0, -.62, .42), (.12, .06, .12), M['gem']); sphere('tip', (.3, 0, 1.65), (.08, .08, .08), M['c'])


def robe(M):
    cone('skirt', (0, 0, .75), .95, .55, 1.4, M['a'], verts=24, flat=False); sphere('chest', (0, 0, 1.55), (.6, .42, .45), M['a']); [tt(f'sl{s}', [(s * .6, 0, 1.8), (s * .95, 0, 1.35), (s * 1.15, 0, .85)], .24, M['a'], .3) for s in (-1, 1)]; [cyl(f'cf{s}', (s * 1.15, 0, .85), .3, .12, M['c'], verts=12) for s in (-1, 1)]
    cyl('hem', (0, 0, .08), .98, .12, M['b'], verts=28); poly('sash', [(-.1, -.5, 1.9), (.1, -.5, 1.9), (.12, -.62, .1), (-.12, -.62, .1)], M['b'], thick=.04); sphere('gem', (0, -.56, 1.55), (.1, .06, .1), M['gem'])


def trousers(M):
    legs(M)


def mboots(M):
    boots(M)


def book(M):
    poly('back', [(-.7, .12, 0), (.7, .12, 0), (.7, .12, 1.8), (-.7, .12, 1.8)], M['a'], thick=.08); poly('pages', [(-.66, 0, .04), (.66, 0, .04), (.66, 0, 1.76), (-.66, 0, 1.76)], M['b'], thick=.2)
    poly('cover', [(-.7, -.14, 0), (.7, -.14, 0), (.7, -.14, 1.8), (-.7, -.14, 1.8)], M['a'], thick=.1); cyl('spine', (-.72, 0, .9), .12, 1.8, M['d'], verts=10)
    sphere('gem', (.05, -.22, .9), (.19, .06, .19), M['gem']); poly('trim', [(-.55, -.22, 1.6), (.6, -.22, 1.6), (.6, -.22, 1.52), (-.55, -.22, 1.52)], M['c'], thick=.03)


def hood(M):
    sphere('hood', (0, 0, .8), (.85, .8, .95), M['a']); sphere('face', (0, -.45, .7), (.5, .4, .55), M['b']); cone('tip', (0, .5, 1.1), .3, 0, .9, M['a'], rot=(D(-70), 0, 0), verts=12, flat=False)
    cyl('edge', (0, -.55, .7), .52, .08, M['c'], rot=(D(90), 0, 0), verts=18)


def jerkin(M):
    sphere('torso', (0, 0, .95), (.8, .5, .8), M['a'], disp=(.05, .5)); cyl('belt', (0, 0, .45), .78, .14, M['b'], verts=24, scale=(1, .62, 1))
    for i in range(4): tt(f'lace{i}', [(-.15 + (i % 2) * .3, -.5, 1.3 - i * .22), (.15 - (i % 2) * .3, -.5, 1.2 - i * .22)], .03, M['d'], .03)
    poly('collar', [(-.4, -.4, 1.62), (.4, -.4, 1.62), (.3, -.5, 1.3), (-.3, -.5, 1.3)], M['d'], thick=.05)


def gloves(M):
    for s in (-1, 1):
        sphere(f'palm{s}', (s * .5, 0, .7), (.38, .2, .45), M['a']); tt(f'cuff{s}', [(s * .5, 0, 1.15), (s * .5, 0, 1.45)], .32, M['d'], .34)
        for i in range(4): tt(f'fg{s}{i}', [(s * (.28 + i * .13), 0, .95), (s * (.28 + i * .13), -.03, 1.25)], .08, M['a'], .06)
        tt(f'th{s}', [(s * .78, 0, .7), (s * .95, 0, .95)], .1, M['a'], .07)


def headdress(M):
    sphere('cap', (0, 0, .5), (.7, .6, .45), M['b']); cyl('band', (0, 0, .35), .7, .15, M['a'], verts=24, scale=(1, .86, 1))
    for i in range(5): a = D(-80 + i * 40); poly(f'ft{i}', [(0, 0, 0), (.14, 0, .4), (0, 0, .85), (-.14, 0, .4)], M['a'] if i % 2 else M['c'], thick=.03, loc=(math.sin(a) * .68, -.1, .75), rot=(0, a * .6, 0))
    sphere('gem', (0, -.62, .4), (.09, .06, .09), M['gem'])


def vest(M):
    sphere('torso', (0, 0, .9), (.78, .5, .8), M['a'], disp=(.05, .5)); cyl('belt', (0, 0, .42), .76, .13, M['b'], verts=24, scale=(1, .62, 1))
    for s in (-1, 1): cone(f'fr{s}', (s * .55, -.1, 1.55), .3, .1, .35, M['c'], rot=(0, 0, s * .6), verts=7, flat=False)
    poly('lapel', [(-.12, -.5, 1.6), (.12, -.5, 1.6), (.14, -.55, .5), (-.14, -.55, .5)], M['d'], thick=.04)


def totem(M):
    tt('post', [(0, 0, 0), (0, 0, 1.2), (0, 0, 2.0)], .22, M['b'], .22)
    sphere('face', (0, -.05, 1.6), (.3, .2, .36), M['a']); sphere('eye1', (-.1, -.22, 1.68), (.05, .03, .05), M['dark']); sphere('eye2', (.1, -.22, 1.68), (.05, .03, .05), M['dark'])
    for s in (-1, 1): poly(f'wing{s}', [(s * .25, 0, 1.9), (s * .75, 0, 1.55), (s * .6, 0, 1.15), (s * .25, 0, 1.3)], M['c'], thick=.05)
    sphere('top', (0, 0, 2.05), (.2, .2, .2), M['d']); [cyl(f'rng{i}', (0, 0, .35 + i * .3), .26, .07, M['d'], verts=12) for i in range(2)]


# ---------- consumíveis, comida e materiais ----------
def potion(M, big=False, cork=None):
    R = 1.0 if big else .85
    sphere('flask', (0, 0, .62), (.8 * R, .8 * R, .72 * R), M['glass'] if False else M['b'] if False else M['glass']); sphere('liq', (0, 0, .5), (.7 * R, .7 * R, .55 * R), M['liquid'])
    cyl('neck', (0, 0, 1.3 * R), .26, .5, M['glass'], verts=14); cyl('cork', (0, 0, 1.68 * R), .3, .26, M['d'] if False else M['wood'], verts=12)
    if big: cyl('lab', (0, -.76, .62), .3, .04, M['c'], rot=(D(90), 0, 0), verts=6)


def gel(M):
    sphere('drop', (0, 0, .5), (.82, .78, .6), M['gelm']); cone('top', (0, 0, 1.15), .42, 0, .75, M['gelm'], verts=14, flat=False)
    sphere('hi', (-.3, -.5, .75), (.12, .06, .22), M['c'])


def material(M):
    sphere('rock', (0, 0, .15), (.9, .6, .22), M['b'], disp=(.06, .5))
    for i, (x, y, h, r, tilt) in enumerate(((0, 0, 1.5, .34, 0), (.5, .1, 1.0, .26, -18), (-.5, 0, .95, .24, 20), (.2, -.35, .7, .2, 8), (-.25, .3, .75, .2, -10))):
        cone(f'c{i}', (x, y, .2 + h / 2), r, 0, h, M['gemc'] if i != 1 else M['a'], rot=(0, D(tilt), 0), verts=6)
        cone(f'cb{i}', (x, y, .2 + h * .1), r, r, h * .2, M['a'], rot=(0, D(tilt), 0), verts=6)


def apple(M):
    sphere('ap', (0, 0, .55), (.7, .66, .62), M['a'], disp=(.04, .5)); tt('stem', [(0, 0, 1.0), (.04, 0, 1.3)], .05, M['d'], .04)
    poly('lf', [(0, 0, 0), (.3, 0, .12), (.5, 0, 0), (.28, 0, -.1)], M['b'], thick=.03, loc=(.05, 0, 1.2)); sphere('hi', (-.3, -.5, .8), (.1, .05, .2), M['c'])


def bread(M):
    sphere('loaf', (0, 0, .45), (1.0, .62, .45), M['a']); sphere('shade', (.2, .1, .3), (.9, .5, .25), M['b'])
    for x in (-.4, 0, .4): sphere(f'cut{x}', (x, -.12, .8), (.18, .05, .06), M['c'], rot=(0, 0, .5))


def meat(M):
    tt('bone', [(.35, 0, .7), (1.0, 0, 1.2)], .09, M['a'], .09); sphere('k1', (1.06, 0, 1.28), (.14, .12, .14), M['a']); sphere('k2', (1.0, 0, 1.1), (.13, .12, .13), M['a'])
    sphere('meat', (0, 0, .55), (.8, .5, .52), M['b'], disp=(.05, .5)); sphere('top', (-.05, -.1, .75), (.6, .36, .3), M['c']); sphere('char', (.1, .12, .35), (.6, .3, .2), M['d'])


def coin(M, sym):
    cyl('disc', (0, 0, .6), 1.0, .22, M['a'], rot=(D(90), 0, 0), verts=36); cyl('rim', (0, -.03, .6), .86, .24, M['b'], rot=(D(90), 0, 0), verts=36)
    cyl('face', (0, -.12, .6), .72, .06, M['c'], rot=(D(90), 0, 0), verts=36)
    if sym == 'gold':
        cyl('bar', (0, -.2, .78), .12, .55, M['d'], rot=(0, D(90), 0), verts=6); cyl('stem', (0, -.2, .5), .12, .55, M['d'], verts=6)
    elif sym == 'crypt':
        sphere('sk', (0, -.2, .62), (.3, .06, .34), M['d']); cyl('b', (0, -.2, .38), .2, .08, M['d'], rot=(0, D(90), 0), verts=6)
    else:
        for i in range(5): cone(f'cr{i}', (-.38 + i * .19, -.2, .52 + (.12 if i % 2 == 0 else 0)), .1, 0, .34 + (i == 2) * .15, M['d'], verts=4)
        cyl('base', (0, -.2, .44), .4, .06, M['d'], rot=(0, D(90), 0), verts=6)


# ---------- loots raros do Sul ----------
def r_fang(M):
    tt('fang', [(-.15, 0, 0), (-.1, 0, .5), (.05, 0, 1.0), (.4, 0, 1.4)], .32, M['a'], .015); tt('shine', [(-.05, -.15, .2), (0, -.15, .7), (.2, -.15, 1.05)], .05, M['c'], .02)
def r_elytron(M):
    poly('w1', [(0, 0, 0), (-.5, 0, .35), (-.55, 0, 1.2), (0, 0, 1.55), (.1, 0, .6)], M['b'], thick=.08); poly('w2', [(0, 0, 0), (.1, 0, .6), (.1, 0, 1.55), (.6, 0, 1.2), (.55, 0, .35)], M['a'], thick=.08)
    poly('s1', [(-.35, -.05, .4), (-.38, -.05, 1.0), (-.1, -.05, 1.3), (-.08, -.05, .55)], M['d'], thick=.03); poly('s2', [(.1, -.05, .55), (.1, -.05, 1.3), (.4, -.05, 1.0), (.38, -.05, .4)], M['c'], thick=.03)
def r_map(M):
    LI.grid('map', 10, 12, 1.5, 1.9, lambda x, y: .08 * math.sin(x * 4 + y * 3), M['b'], loc=(0, 0, .95), rot=(D(80), 0, 0))
    tt('trail', [(-.4, -.1, .55), (-.1, -.1, .8), (.15, -.1, .7), (.4, -.1, 1.15)], .035, M['a'], .035); poly('x1', [(.3, -.12, 1.25), (.5, -.12, 1.05), (.45, -.12, 1.0), (.25, -.12, 1.2)], M['d'], thick=.02); poly('x2', [(.25, -.12, 1.05), (.45, -.12, 1.25), (.5, -.12, 1.2), (.3, -.12, 1.0)], M['d'], thick=.02)
def r_horn(M):
    tt('horn', [(-.5, 0, .1), (-.2, 0, .6), (.1, 0, 1.2), (.7, 0, 1.55)], .34, M['b'], .02); cyl('base', (-.5, 0, .1), .34, .12, M['a'], rot=(0, D(-30), 0), verts=14); tt('shine', [(-.35, -.2, .3), (-.05, -.2, .85), (.3, -.2, 1.25)], .05, M['c'], .02)
def r_stinger(M):
    sphere('base', (-.2, 0, .3), (.4, .35, .4), M['b']); cone('st', (.15, 0, .95), .26, 0, 1.3, M['gemc'], rot=(0, D(-20), 0), verts=6); cone('sh', (.34, -.1, 1.15), .07, 0, .5, M['c'], rot=(0, D(-20), 0), verts=4)
def r_club(M):
    tt('hnd', [(-.5, 0, .1), (0, 0, .7), (.6, 0, 1.3)], .12, M['a'], .14); sphere('hd', (.75, 0, 1.45), (.42, .36, .46), M['b'], disp=(.08, .5))
    poly('crack', [(.62, -.34, 1.7), (.8, -.34, 1.35), (.7, -.34, 1.3), (.58, -.34, 1.65)], M['dark'], thick=.02); [cone(f'sp{i}', (.75 + math.cos(i * 1.7) * .38, math.sin(i * 1.7) * .3, 1.45 + (i % 2) * .22), .07, 0, .24, M['d'], rot=(i, 1, 0), verts=5) for i in range(4)]
def r_tear(M):
    cone('drop', (0, 0, .5), .55, 0, 1.4, M['gemc'], verts=18, flat=False); sphere('bulb', (0, 0, .42), (.55, .55, .5), M['gemc']); sphere('hi', (-.2, -.4, .65), (.08, .05, .2), M['c'])
def r_arrow(M):
    tt('sh', [(-.7, 0, .0), (.7, 0, 1.4)], .05, M['d'], .05); cone('hd', (.82, 0, 1.52), .14, 0, .4, M['a'], rot=(0, D(-62), 0), verts=4)
    for i in range(3): poly(f'fl{i}', [(-.7 + i * .12, 0, 0 + i * .12), (-.95 + i * .12, 0, .1 + i * .12), (-.85 + i * .12, 0, .35 + i * .12), (-.62 + i * .12, 0, .2 + i * .12)], M['c'], thick=.03)
    sphere('gm', (.3, 0, .6), (.1, .1, .1), M['gem'])
def r_heart(M):
    sphere('h1', (-.25, 0, .6), (.5, .45, .5), M['b'], disp=(.07, .5)); sphere('h2', (.25, 0, .6), (.5, .45, .5), M['b'], disp=(.07, .5)); cone('h3', (0, 0, .3), .72, 0, .95, M['b'], rot=(D(180), 0, 0), verts=14, flat=False)
    poly('c1', [(0, -.45, 1.1), (.15, -.45, .75), (-.1, -.45, .55), (.1, -.45, .1), (-.05, -.45, .4), (.2, -.45, .7)], M['gem'], thick=.04); sphere('hi', (-.4, -.35, .85), (.12, .06, .2), M['a'])
def r_pearl(M):
    sphere('pearl', (0, 0, .6), (.65, .65, .65), M['gemc'], sub=4); sphere('hi', (-.22, -.5, .85), (.15, .06, .15), M['c']); tt('shell', arc(14, .75, D(190), D(350), .5), .07, M['a'], .05)


FAMILY = {'sword': sword, 'staff': staff, 'crook': crook, 'bow': bow, 'ring': ring, 'helm': helm, 'pendant': pendant, 'shield': shield, 'chest': chest, 'pack': pack,
          'legs': legs, 'boots': boots, 'arrows': arrows, 'hat': hat, 'robe': robe, 'book': book, 'hood': hood, 'jerkin': jerkin, 'gloves': gloves,
          'headdress': headdress, 'vest': vest, 'totem': totem, 'potion': potion, 'gel': gel, 'material': material, 'apple': apple, 'bread': bread, 'meat': meat, 'coin': coin,
          'r_fang': r_fang, 'r_elytron': r_elytron, 'r_map': r_map, 'r_horn': r_horn, 'r_stinger': r_stinger, 'r_club': r_club, 'r_tear': r_tear, 'r_arrow': r_arrow, 'r_heart': r_heart, 'r_pearl': r_pearl}

SW = {  # id: (comprimento, largura, guarda, gema, curva, rústica)
    'starter': (1.2, .17, 'bar', False, 0, True), 'forge': (1.5, .17, 'bar', False, 0, False), 'common': (1.55, .18, 'cross', False, 0, False),
    'bronze': (1.5, .19, 'cross', False, 0, False), 'copper': (1.45, .2, 'wide', False, 0, False), 'dunes': (1.5, .2, 'bar', False, .35, False),
    'boreal': (1.7, .2, 'cross', True, 0, False), 'obsidian': (1.7, .22, 'wide', True, 0, False), 'marsh': (1.6, .2, 'cross', True, 0, True),
    'tempest': (1.8, .2, 'wide', True, 0, False), 'astral': (1.9, .22, 'wide', True, 0, False)}
POTION = {'potion': {}, 'greater-potion': {'big': True}, 'antidote': {}}
COIN = {'terrania-gold': 'gold', 'cripta-coin': 'crypt', 'eclipse-crown': 'crown'}
SIMPLE = {'helm': 'helm', 'ring': 'ring', 'pendant': 'pendant', 'shield': 'shield', 'chest': 'chest', 'pack': 'pack', 'legs': 'legs', 'boots': 'boots', 'arrows': 'arrows',
          'gel': 'gel', 'material': 'material', 'apple': 'apple', 'bread': 'bread', 'meat': 'meat',
          'mage-hat': 'hat', 'mage-robe': 'robe', 'mage-trousers': 'legs', 'mage-boots': 'boots', 'mage-book': 'book',
          'archer-hood': 'hood', 'archer-jerkin': 'jerkin', 'archer-trousers': 'legs', 'archer-boots': 'boots', 'archer-gloves': 'gloves',
          'druid-headdress': 'headdress', 'druid-vest': 'vest', 'druid-trousers': 'legs', 'druid-boots': 'boots', 'druid-totem': 'totem'}
RARE = {'rare-gilded-fang': 'r_fang', 'rare-prismatic-elytron': 'r_elytron', 'rare-torn-treasure-map': 'r_map', 'rare-polished-viper-horn': 'r_horn', 'rare-ruby-stinger': 'r_stinger',
        'rare-cracked-clan-club': 'r_club', 'rare-mirage-tear': 'r_tear', 'rare-silver-oasis-arrow': 'r_arrow', 'rare-cracked-clay-heart': 'r_heart', 'rare-sandworm-pearl': 'r_pearl'}
IDS = list(PAL.keys())


def builder(iid):
    """A função que cria as peças do ícone `iid` (já com os materiais)."""
    if iid.startswith('sword-'):
        L, w, g, gem, cv, rg = SW[iid[6:]]; return lambda M: sword(M, L, w, g, gem, cv, rg)
    if iid.startswith('staff-'): return lambda M: staff(M, iid[6:])
    if iid.startswith('crook-'): return lambda M: crook(M, iid[6:])
    if iid.startswith('bow-'): return bow
    if iid in POTION: return lambda M: potion(M, **POTION[iid])
    if iid in COIN: return lambda M: coin(M, COIN[iid])
    if iid in SIMPLE: return FAMILY[SIMPLE[iid]]
    if iid in RARE: return FAMILY[RARE[iid]]
    raise KeyError(iid)


# (inclinação x, rolagem y, giro z): armas e hastes ficam na diagonal para ocupar o quadrado; o resto gira um pouco para mostrar volume
LONG = (0, 38, 0)


def orient(iid):
    if iid.startswith(('sword-', 'staff-', 'crook-')) or iid in ('rare-silver-oasis-arrow', 'rare-cracked-clan-club'): return LONG
    if iid.startswith('bow-') or iid in ('shield', 'mage-book'): return (0, 0, 0)
    if iid in ('arrows',): return (0, 30, 0)
    if iid in ('rare-torn-treasure-map',): return (0, 0, 0)
    return None


def main():
    argv = sys.argv[sys.argv.index('--') + 1:]
    out, res, samples = argv[0], int(argv[1]), int(argv[2])
    flt = [f for x in argv[3:] for f in x.split(',') if f]
    os.makedirs(out, exist_ok=True)
    index = []
    for n, iid in enumerate(IDS):
        if flt and not any(iid.startswith(f) for f in flt): continue
        reset()
        M = mats(iid)
        shape = '_item'
        LI.SHAPES[shape] = lambda _M, _b=builder(iid), _M2=M: _b(_M2)
        o = orient(iid)
        if o: LI.ORIENT[shape] = o
        else: LI.ORIENT.pop(shape, None)
        tz = LI.build_icon(shape, {'a': '#888888', 'b': '#888888', 'c': '#888888'})
        stage(2.0, tz)
        kit.sc.cycles.samples = samples
        kit.sc.render.resolution_x = kit.sc.render.resolution_y = res
        kit.sc.render.filepath = os.path.join(out, f'icon_{n}.png')
        bpy.ops.render.render(write_still=True)
        index.append({'n': n, 'id': iid})
        print(f'ICON {n} {iid}', flush=True)
    json.dump(index, open(os.path.join(out, 'items.index.json'), 'w'))


if __name__ == '__main__':
    main()
