"""Kit compartilhado dos sprites 3D de criaturas (ADR 0225, guia em docs/CRIATURAS_3D.md).

Toda criatura nova importa este módulo em vez de copiar código. O que ele fixa é o que mantém todas as criaturas parecendo do mesmo jogo:
a MESMA câmera (ortográfica, 28 graus de elevação), a MESMA luz (sol quente de cima à esquerda e contraluz azul), o mesmo renderizador e o mesmo formato de quadros.

Uso (a partir de um script de criatura, rodado com o `python` que tem `bpy`):

    import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from kit import *
    a = parse_args()          # -- <pasta> <resolução> <amostras> <all|test> [yaw] [preparo 0..1]
    ...modela com sphere/cone/cyl/tube/empty/P e os materiais...
    stage(box=3.2, target_z=1.0)    # `box` = lado da célula em unidades do Blender (1 unidade do Blender = 10 do mundo)
    run(a, root, pose)              # pose(fase, preparo) mexe nos empties

Convenções de modelagem (valem para todas):
- 1 unidade do Blender = 10 unidades do mundo (o herói tem ~3,7). O chão é z = 0 e o ponto (0, 0) fica sob o centro da criatura.
- A criatura olha para -Y no modelo (para a câmera = vista "de frente"). O kit gira o `root` para as outras vistas.
- Quadro 0 da caminhada (fase 0) = a pose PARADA: o jogo mostra esse quadro quando a criatura está quieta. Quadros 1 a 5 completam o ciclo (fase = 2π n/6).
- Preparo do golpe: `pose(0, k)` com k = 0,5 (a meio caminho) e 1,0 (no auge).
- O jogo já sacode, ergue e inclina a criatura pelo jeito de andar (`monsterPose`): asse nos quadros só o movimento de membros, asas e cabeça.
"""
import bpy, json, math, os, random, sys
from mathutils import Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))


def _tup(v):
    """JSON só tem listas; o Blender quer tuplas."""
    if isinstance(v, list): return tuple(_tup(x) for x in v)
    if isinstance(v, dict): return {k: _tup(x) for k, x in v.items()}
    return v


def _load(path):
    with open(path, encoding='utf-8') as f: return _tup(json.load(f))


# O estúdio (câmera, luz, renderizador) vem de studio/terrania_creature_studio_v1.json: igual para todas as criaturas.
STUDIO = _load(os.path.join(HERE, 'studio', 'terrania_creature_studio_v1.json'))
ELEVATION = STUDIO['camera']['elevationDegrees']
VIEWS = tuple((v['name'], math.radians(v['rootYawDegrees'])) for v in STUDIO['camera']['views'])   # linha da folha, giro do root (a criatura olha para +X de lado)
sc = None


def recipe(kind):
    """Receita da criatura (recipes/<kind>.recipe.json): escala, materiais, registro, resolução e amostras. Os números moram LÁ, não no script."""
    return _load(os.path.join(HERE, 'recipes', f'{kind}.recipe.json'))


def materials(R):
    """Cria no Blender os materiais da receita (`R['materials']`): devolve {chave: material}. Tipos: fur, feather, plain, glow, crystal."""
    out = {}
    for key, spec in R['materials'].items():
        spec = dict(spec); kind = spec.pop('kind')
        if kind == 'fur': out[key] = fur_mat(key, spec.pop('base'), spec.pop('tip'), **spec)
        elif kind == 'feather': out[key] = feather_mat(key, spec.pop('base'), spec.pop('sheen'), **spec)
        elif kind == 'plain': out[key] = mat(key, spec.pop('color'), **spec)
        elif kind == 'glow': out[key] = glow_mat(key, spec.pop('color'), **spec)
        elif kind == 'crystal': out[key] = crystal_mat(key, spec.pop('color'), **spec)
        else: raise ValueError(f'material {key}: tipo desconhecido {kind}')
    return out


# ---------- argumentos ----------
class Args:
    pass


def parse_args(default_res=288, default_samples=64):
    """`-- <pasta> [resolução] [amostras] [all|test] [yaw em graus] [preparo]`; `test` renderiza um quadro só (test.png)."""
    v = sys.argv[sys.argv.index('--') + 1:]
    a = Args()
    a.out = v[0]
    a.res = int(v[1]) if len(v) > 1 else default_res
    a.samples = int(v[2]) if len(v) > 2 else default_samples
    a.mode = v[3] if len(v) > 3 else 'all'
    a.yaw = float(v[4]) if len(v) > 4 else 0.0
    a.wind = float(v[5]) if len(v) > 5 else 0.0
    a.phase = float(v[6]) if len(v) > 6 else 0.0   # fase em graus, só no modo test
    os.makedirs(a.out, exist_ok=True)
    random.seed(STUDIO['render']['randomSeed'])
    reset()
    return a


def reset():
    global sc
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene


# ---------- materiais ----------
def mat(name, color, rough=.5, trans=0.0, ior=1.45, sss=0.0, sss_col=None, emit=None, emit_s=0, metal=0, spec=.5, bump=None, sheen=0.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree.nodes; l = m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['IOR'].default_value = ior
    b.inputs['Transmission Weight'].default_value = trans
    b.inputs['Subsurface Weight'].default_value = sss
    if sss_col: b.inputs['Subsurface Radius'].default_value = sss_col
    b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec
    if sheen: b.inputs['Sheen Weight'].default_value = sheen
    if coat: b.inputs['Coat Weight'].default_value = coat
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = emit_s
    if bump:
        tex = n.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = bump[0]; tex.inputs['Detail'].default_value = 8
        bm = n.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = bump[1]
        l.new(tex.outputs['Fac'], bm.inputs['Height']); l.new(bm.outputs['Normal'], b.inputs['Normal'])
    return m


def fur_mat(name, base, tip, scale=14, patch=2.0, bump=(90, .5), sss=.15, sheen=.6):
    """Pelo: cor que varia em manchas entre `base` e `tip`, relevo fino de fios e um brilho suave de borda (sheen)."""
    m = mat(name, base, rough=.85, spec=.15, bump=bump, sss=sss, sss_col=(.5, .5, .6), sheen=sheen)
    n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']
    tex = n.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = scale / patch; tex.inputs['Detail'].default_value = 5; tex.inputs['Roughness'].default_value = .65
    ramp = n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (*base, 1); ramp.color_ramp.elements[1].color = (*tip, 1)
    ramp.color_ramp.elements[0].position = .35; ramp.color_ramp.elements[1].position = .7
    l.new(tex.outputs['Fac'], ramp.inputs['Fac']); l.new(ramp.outputs['Color'], b.inputs['Base Color'])
    return m


def feather_mat(name, base, sheen_col, rough=.45, coat=.12):
    """Pena: escura com brilho azulado de um lado (cor de reflexo em `sheen_col`) e relevo de barbas."""
    m = mat(name, base, rough=rough, spec=.45, bump=(220, .25), coat=coat)
    n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']
    lw = n.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .6
    mix = n.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    mix.inputs[6].default_value = (*base, 1); mix.inputs[7].default_value = (*sheen_col, 1)
    l.new(lw.outputs['Facing'], mix.inputs[0]); l.new(mix.outputs[2], b.inputs['Base Color'])
    return m


# ---------- peças ----------
def finish(ob, m, smooth=True, subsurf=0, bevel=0, flat=False):
    ob.data.materials.append(m)
    if flat:
        for p in ob.data.polygons: p.use_smooth = False
    elif smooth:
        for p in ob.data.polygons: p.use_smooth = True
    if bevel:
        md = ob.modifiers.new('bv', 'BEVEL'); md.width = bevel; md.segments = 2; md.limit_method = 'ANGLE'
    if subsurf:
        md = ob.modifiers.new('ss', 'SUBSURF'); md.levels = subsurf; md.render_levels = subsurf
    return ob


def displace(ob, strength=.08, scale=.5, tex='CLOUDS', noise_depth=3):
    t = bpy.data.textures.new('t', tex); t.noise_scale = scale
    if tex == 'CLOUDS': t.noise_depth = noise_depth
    md = ob.modifiers.new('d', 'DISPLACE'); md.texture = t; md.strength = strength; md.mid_level = .5
    return ob


def P(ob, parent):
    """Prende `ob` a `parent` mantendo onde ele está agora (o pai pode girar depois sem arrastar a peça para outro lugar)."""
    ob.parent = parent; ob.matrix_parent_inverse = parent.matrix_world.inverted(); return ob


def merge(name, parts, m, parent=None, voxel=.04, disp=None):
    """Une várias peças (esferas sobrepostas) numa malha só por remalhagem em voxels: some a emenda entre elas e o corpo vira um volume contínuo.
    Crie as peças SEM `disp` e sem pai, e passe o relevo aqui (ele é aplicado depois da fusão). `voxel` menor = mais detalhe (e mais lento)."""
    bpy.ops.object.select_all(action='DESELECT')
    for p_ in parts: p_.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    ob = bpy.context.active_object; ob.name = name
    ob.data.materials.clear()
    md = ob.modifiers.new('rm', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = voxel; md.adaptivity = 0
    bpy.ops.object.modifier_apply(modifier='rm')
    if disp: displace(ob, *disp)
    finish(ob, m)
    if parent: P(ob, parent)
    return ob


def empty(name, loc, parent=None):
    e = bpy.data.objects.new(name, None); sc.collection.objects.link(e); e.location = loc
    e.rotation_mode = 'XYZ'
    bpy.context.view_layer.update()
    if parent:
        e.parent = parent; e.matrix_parent_inverse = parent.matrix_world.inverted()
        bpy.context.view_layer.update()
    return e


def sphere(name, loc, scale, m, sub=3, parent=None, rot=(0, 0, 0), disp=None, flat=False, ss=0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1, location=loc)
    ob = bpy.context.active_object; ob.name = name; ob.scale = scale; ob.rotation_euler = Euler(rot)
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    if disp: displace(ob, *disp)
    finish(ob, m, flat=flat, subsurf=ss)
    if parent: P(ob, parent)
    return ob


def cone(name, loc, r1, r2, h, m, rot=(0, 0, 0), parent=None, verts=7, flat=True, bevel=0.0):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=h, location=loc, rotation=rot)
    ob = bpy.context.active_object; ob.name = name
    finish(ob, m, flat=flat, smooth=not flat, bevel=bevel)
    if parent: P(ob, parent)
    return ob


def cyl(name, loc, r, h, m, rot=(0, 0, 0), parent=None, verts=16, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    ob = bpy.context.active_object; ob.name = name; ob.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    finish(ob, m)
    if parent: P(ob, parent)
    return ob


def tube(name, pts, radii, m, parent=None, res=10):
    """Tubo que passa pelos pontos com raio variável (curva com bevel): pernas finas, caudas, pescoços."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 4; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for i, (p, r) in enumerate(zip(pts, radii)):
        bp = sp.bezier_points[i]; bp.co = p; bp.radius = r; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    cu.resolution_u = res
    ob = bpy.data.objects.new(name, cu); sc.collection.objects.link(ob)
    ob.data.materials.append(m)
    bpy.context.view_layer.update()
    if parent: P(ob, parent)
    return ob


def locks(parent, pts, m, L=.34, r=.1, seed=1, down=True):
    """Tufos de pelo: cones suaves e levemente tortos sobre os pontos (silhueta felpuda sem partículas de cabelo)."""
    rnd = random.Random(seed)
    for i, (x, y, z) in enumerate(pts):
        l = L * (0.7 + rnd.random() * .6)
        tilt = (rnd.uniform(-.25, .25), rnd.uniform(-.25, .25))
        cone(f'lock{seed}_{i}', (x, y, z), r * (0.8 + rnd.random() * .5), 0.0, l, m,
             rot=((math.pi if down else 0) + tilt[0], tilt[1], 0), parent=parent, verts=6, flat=False)


# ---------- esqueleto de quadrúpede ----------
def quad_legs(root, x, front, back, fur, claw=None, up=(.14, .1, .08), lo=(.07, .055, .05), paw=(.1, .16, .065), sc_front=1.0, sc_back=1.0):
    """Quatro pernas de dois ossos para lobo, urso, mamute... `x` = afastamento lateral das pernas; `front`/`back` = dict(top_y, top_z, knee_y, knee_z, paw_y):
    onde a coxa nasce (ombro ou quadril), o joelho e a pata. Devolve (SH, HP, KN): empties do ombro, do quadril e dos joelhos (chave (kind, lado)).
    `up`/`lo` = raios da coxa e da canela; `paw` = escala do pé; `claw` = material das garras (ou None)."""
    SH = {s_: empty(f'sh{s_}', (s_ * x, front['top_y'], front['top_z']), root) for s_ in (-1, 1)}
    HP = {s_: empty(f'hp{s_}', (s_ * x, back['top_y'], back['top_z']), root) for s_ in (-1, 1)}
    KN = {}
    for s_ in (-1, 1):
        KN[('f', s_)] = empty(f'knf{s_}', (s_ * x, front['knee_y'], front['knee_z']), SH[s_])
        KN[('b', s_)] = empty(f'knb{s_}', (s_ * x, back['knee_y'], back['knee_z']), HP[s_])
    bpy.context.view_layer.update()
    for kind, base, d, k_ in (('f', SH, front, sc_front), ('b', HP, back, sc_back)):
        for s_ in (-1, 1):
            e, kn = base[s_], KN[(kind, s_)]
            ty, tz, ky, kz, py = d['top_y'], d['top_z'], d['knee_y'], d['knee_z'], d['paw_y']
            tube(f'up{kind}{s_}', [(s_ * x, ty, tz), (s_ * x, (ty + ky) / 2, (tz + kz) / 2), (s_ * x, ky, kz)], [r * k_ for r in up], fur, parent=e)
            tube(f'lo{kind}{s_}', [(s_ * x, ky, kz), (s_ * x, (ky + py) / 2, kz * .55), (s_ * x, py, .08 * k_)], [r * k_ for r in lo], fur, parent=kn)
            sphere(f'paw{kind}{s_}', (s_ * x, py - .04 * k_, .06 * k_), tuple(p * k_ for p in paw), fur, sub=3, parent=kn)
            if claw:
                for cx in (-.04 * k_, .04 * k_):
                    sphere(f'claw{kind}{s_}{cx}', (s_ * x + cx, py - .19 * k_, .04 * k_), (.018 * k_, .03 * k_, .018 * k_), claw, sub=2, parent=kn)
    return SH, HP, KN


def trot_pose(SH, HP, KN, ph, amp=.55, knee=.9):
    """Passo de trote em diagonal (ombro de um lado com o quadril do outro), em 6 quadros lê melhor que o galope. Devolve (s, c) = (sin, cos) da fase."""
    s = math.sin(ph); c = math.cos(ph)
    for kind, E in (('f', SH), ('b', HP)):
        for s_ in (-1, 1):
            sign = s_ if kind == 'f' else -s_
            swing = sign * s * amp
            E[s_].rotation_euler.x = swing * (1 if kind == 'f' else -1) * -1
            lift = max(0.0, -sign * s)
            KN[(kind, s_)].rotation_euler.x = lift * knee if kind == 'f' else -lift * knee
    return s, c


def glow_mat(name, color, strength=4.0):
    """Material que brilha (runas, olhos de gelo, cristais): cor + emissão."""
    return mat(name, color, rough=.2, spec=1.0, emit=color, emit_s=strength)


def crystal_mat(name, color=(.55, .85, 1.0), glow=.5):
    """Cristal de gelo translúcido com um brilho azul."""
    return mat(name, color, rough=.08, trans=.7, spec=1.0, emit=(color[0] * .4, color[1] * .7, color[2]), emit_s=glow, ior=1.31)


# ---------- cenário, luz e câmera ----------
def stage(box, target_z, world_color=None, world_strength=None):
    """Luz e câmera fixas (do estúdio). `box` é o lado da célula em unidades do Blender; `target_z` a altura do centro da célula."""
    ST = STUDIO
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (*(world_color or ST['world']['color']), 1)
    bg.inputs['Strength'].default_value = world_strength if world_strength is not None else ST['world']['strength']
    for L in ST['lights']:
        ld = bpy.data.lights.new(L['name'], L['type']); ld.energy = L['energy']; ld.angle = math.radians(L['angleDegrees']); ld.color = L['color']
        lo = bpy.data.objects.new(L['name'], ld); sc.collection.objects.link(lo)
        lo.rotation_euler = tuple(math.radians(x) for x in L['rotationDegrees'])
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = box
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    el = math.radians(ELEVATION); d = ST['camera']['distance']
    co.location = Vector((0, 0, target_z)) + Vector((0, -d * math.cos(el), d * math.sin(el)))
    co.rotation_euler = (math.radians(90) - el, 0, 0)
    R = ST['render']
    sc.render.engine = R['engine']; sc.cycles.device = R['device']
    sc.cycles.use_denoising = True
    try: sc.cycles.denoiser = R['denoiser']
    except Exception: pass
    sc.render.film_transparent = R['transparent']
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = R['viewTransform'] if R['viewTransform'] in [x.identifier for x in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
    sc.render.threads = R['threads']
    return footpoint(box, target_z)


def build(R):
    """Monta o estúdio e imprime o registro a partir da receita: `stage` + `report` com os números dela. Devolve (box, targetZ)."""
    st, rg = R['stage'], R['registry']
    stage(st['box'], st['targetZ'])
    report(R['assetId'], st['box'], st['targetZ'], cell=rg['cell'], ppu=rg['pxPerUnit'], shadow=rg['shadowRadius'], bar=rg['barY'])
    return st['box'], st['targetZ']


def footpoint(box, target_z, cell=1):
    """Onde cai o ponto do chão sob a criatura, em fração da célula: x = 0,5; y = 0,5 + target_z * cos(elevação) / box."""
    return 0.5, 0.5 + target_z * math.cos(math.radians(ELEVATION)) / box


def report(kind, box, target_z, cell, ppu, shadow, bar):
    """Imprime a linha pronta do registro `CREATURE_SPRITES` e o quanto o modelo cresce no jogo.
    `cell` = lado da célula em px; `ppu` = pixels da imagem por unidade do mundo (escolha o que dê o tamanho que o desenho antigo tinha: meça na prévia).
    O jogo desenha a célula com `cell / ppu` unidades de lado; o modelo tem `box * 10` unidades do Blender nessa célula, então ele cresce `cell / ppu / (box * 10)` vezes."""
    fx, fy = footpoint(box, target_z)
    grow = cell / ppu / (box * 10)
    print(f'REGISTRO  "{kind}": {{ sheet: "/creatures/{kind}.png", cell: {cell}, pxPerUnit: {ppu}, footX: {round(fx * cell)}, footY: {round(fy * cell)}, shadowRadius: {shadow}, barY: {bar} }},')
    print(f'TAMANHO   o modelo aparece {grow:.2f}x maior no jogo; renderize com resolução = 3 x {cell} = {3 * cell}')


# ---------- renderização ----------
def run(a, root, pose, frames=6):
    """Renderiza as quatro vistas (front, back, side, west) x (6 de caminhada + 2 de preparo) em `a.out`, ou um quadro de teste (`test`), ou só o oeste (`west`).
    Modo test: `-- <pasta> <res> <amostras> test <yaw> <preparo> <fase em graus>`."""
    sc.cycles.samples = a.samples
    sc.render.resolution_x = sc.render.resolution_y = a.res
    if a.mode == 'test':
        root.rotation_euler.z = math.radians(a.yaw)
        pose(math.radians(a.phase), a.wind)
        bpy.context.view_layer.update()
        sc.render.filepath = f'{a.out}/test.png'; bpy.ops.render.render(write_still=True)
        return
    for name, yaw in VIEWS:
        if a.mode == 'west' and name != 'west': continue   # modo west: só a 4ª linha, para acrescentar o oeste a uma folha de 3 linhas
        root.rotation_euler.z = yaw
        for f in range(frames + 2):
            if f < frames: pose(2 * math.pi * f / frames, 0.0)
            else: pose(0.0, .5 if f == frames else 1.0)
            bpy.context.view_layer.update()
            sc.render.filepath = f'{a.out}/{name}_{f}.png'
            bpy.ops.render.render(write_still=True)
