import bpy, bmesh, math, sys, random
from mathutils import Vector, Euler
random.seed(7)
OUT = sys.argv[sys.argv.index('--')+1]
RES = int(sys.argv[sys.argv.index('--')+2]) if len(sys.argv)>sys.argv.index('--')+2 else 256
SAMPLES = int(sys.argv[sys.argv.index('--')+3]) if len(sys.argv)>sys.argv.index('--')+3 else 48
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------- materials ----------
def mat(name, color, rough=.5, trans=0.0, ior=1.31, sss=0.0, sss_col=None, emit=None, emit_s=0, metal=0, spec=.5, bump=None):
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
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = emit_s
    if bump:
        tex = n.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = bump[0]; tex.inputs['Detail'].default_value = 8
        bm = n.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = bump[1]
        l.new(tex.outputs['Fac'], bm.inputs['Height']); l.new(bm.outputs['Normal'], b.inputs['Normal'])
    return m

def ice_mat(name, deep, pale, rough, bscale, bstr):
    m = mat(name, deep, rough=rough, sss=.4, sss_col=(.6,1.2,2.0), spec=1.0)
    n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']
    tex = n.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = 2.2; tex.inputs['Detail'].default_value = 6; tex.inputs['Roughness'].default_value=.6
    ramp = n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color=(*deep,1); ramp.color_ramp.elements[1].color=(*pale,1)
    ramp.color_ramp.elements[0].position=.3; ramp.color_ramp.elements[1].position=.75
    l.new(tex.outputs['Fac'], ramp.inputs['Fac']); l.new(ramp.outputs['Color'], b.inputs['Base Color'])
    vor = n.new('ShaderNodeTexVoronoi'); vor.inputs['Scale'].default_value = bscale; vor.feature='DISTANCE_TO_EDGE' if False else 'F1'
    bm = n.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = bstr
    l.new(vor.outputs['Distance'], bm.inputs['Height']); l.new(bm.outputs['Normal'], b.inputs['Normal'])
    return m
ICE   = ice_mat('ice', (.06,.26,.58), (.58,.86,1.0), .12, 7, .6)
ICE_L = ice_mat('icel', (.35,.65,.92), (.85,.96,1.0), .1, 9, .4)
CRYS  = mat('crys', (.55,.9,1.0), rough=.05, trans=.8, sss=.0, spec=1.0, emit=(.2,.7,1.0), emit_s=.35)
FUR   = mat('fur',  (.93,.95,.97), rough=.9, spec=.1, bump=(40,.4))
FURD  = mat('furd', (.62,.7,.8), rough=.9, spec=.1)
BONE  = mat('bone', (.9,.84,.68), rough=.6, spec=.2, bump=(30,.15))
LEATH = mat('leath',(.28,.2,.12), rough=.75, spec=.2, bump=(50,.3))
EYE   = mat('eye',  (.8,1,1), rough=.1, emit=(.5,.95,1.0), emit_s=14)
DARK  = mat('dark', (.08,.12,.2), rough=.6)

def finish(ob, m, smooth=True, subsurf=0, bevel=0, flat=False):
    ob.data.materials.append(m)
    if flat:
        for p in ob.data.polygons: p.use_smooth = False
    elif smooth:
        for p in ob.data.polygons: p.use_smooth = True
    if bevel:
        md = ob.modifiers.new('bv','BEVEL'); md.width = bevel; md.segments = 2; md.limit_method='ANGLE'
    if subsurf:
        md = ob.modifiers.new('ss','SUBSURF'); md.levels = subsurf; md.render_levels = subsurf
    return ob

def displace(ob, strength=.08, scale=.5, tex='CLOUDS', noise_depth=3, seed=0):
    t = bpy.data.textures.new('t', tex); t.noise_scale = scale
    if tex == 'CLOUDS': t.noise_depth = noise_depth
    md = ob.modifiers.new('d','DISPLACE'); md.texture = t; md.strength = strength; md.mid_level = .5
    return ob

def sphere(name, loc, scale, m, sub=3, ico=True, parent=None, rot=(0,0,0), disp=None, flat=False, ss=0):
    if ico: bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1, location=loc)
    else: bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1, location=loc)
    ob = bpy.context.active_object; ob.name = name; ob.scale = scale; ob.rotation_euler = Euler(rot)
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    if disp: displace(ob, *disp)
    finish(ob, m, flat=flat, subsurf=ss)
    if parent: ob.parent = parent; ob.matrix_parent_inverse = parent.matrix_world.inverted()
    return ob

def cone(name, loc, r1, r2, h, m, rot=(0,0,0), parent=None, verts=7):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=h, location=loc, rotation=rot)
    ob = bpy.context.active_object; ob.name = name
    finish(ob, m, flat=True, bevel=.012)
    if parent: ob.parent = parent; ob.matrix_parent_inverse = parent.matrix_world.inverted()
    return ob

def cyl(name, loc, r, h, m, rot=(0,0,0), parent=None, verts=16, scale=(1,1,1)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    ob = bpy.context.active_object; ob.name = name; ob.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    if parent: ob.parent = parent; ob.matrix_parent_inverse = parent.matrix_world.inverted()
    return ob

def empty(name, loc, parent=None):
    e = bpy.data.objects.new(name, None); sc.collection.objects.link(e); e.location = loc
    bpy.context.view_layer.update()
    if parent:
        e.parent = parent; e.matrix_parent_inverse = parent.matrix_world.inverted()
        bpy.context.view_layer.update()
    return e

def tube(name, pts, radii, m, parent=None, res=10, sides=12):
    """tube along points with varying radius via curve bevel."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 4; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for i,(p,r) in enumerate(zip(pts,radii)):
        bp = sp.bezier_points[i]; bp.co = p; bp.radius = r; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    cu.resolution_u = res
    ob = bpy.data.objects.new(name, cu); sc.collection.objects.link(ob)
    ob.data.materials.append(m)
    bpy.context.view_layer.update()
    if parent: ob.parent = parent; ob.matrix_parent_inverse = parent.matrix_world.inverted()
    return ob

# ---------- rig ----------
root = empty('root', (0,0,0))
hips = empty('hips', (0,0,1.38), root)     # whole upper body bobs
torso_p = empty('torso', (0,0,0), hips)
head_p = empty('head', (0,-.05,2.9), torso_p)
hipL = empty('hipL', (-.42,0,1.35), root); hipR = empty('hipR', (.42,0,1.35), root)
shL = empty('shL', (-.98,0,2.62), torso_p); shR = empty('shR', (.98,0,2.62), torso_p)
elL = empty('elL', (-1.12,0,1.95), shL); elR = empty('elR', (1.12,0,1.95), shR)
for e in (hipL, hipR, shL, shR, elL, elR, hips, torso_p, head_p):
    e.rotation_mode = 'XYZ'
# parents are rest-identity so local == world offsets matter: fix by making children offsets relative
# (simplest: we parent meshes with matrix_parent_inverse using the *rest* world matrix; do this after update)
bpy.context.view_layer.update()

def P(ob, parent):
    ob.parent = parent; ob.matrix_parent_inverse = parent.matrix_world.inverted(); return ob

# ---------- torso (barrel chest, hunched, ice with faceting) ----------
chest = sphere('chest', (0,0,2.3), (1.05,.68,.85), ICE, sub=4, disp=(.16,.45), ss=0); P(chest, torso_p)
belly = sphere('belly', (0,.08,1.62), (.82,.6,.62), ICE, sub=4, disp=(.12,.5)); P(belly, torso_p)
pecL = sphere('pecL', (-.42,-.46,2.38), (.46,.3,.38), ICE_L, sub=3, disp=(.05,.6)); P(pecL, torso_p)
pecR = sphere('pecR', (.42,-.46,2.38), (.46,.3,.38), ICE_L, sub=3, disp=(.05,.6)); P(pecR, torso_p)
# back hump / mantle of fur
mantle = sphere('mantle', (0,.22,2.7), (1.2,.7,.5), FUR, sub=4, disp=(.12,.28)); P(mantle, torso_p)
# crack in chest: dark thin glowing slit
crack = tube('crack', [(0.05,-.72,2.78),(-.06,-.78,2.5),(.08,-.8,2.25),(-.02,-.74,2.0)], [.012,.02,.016,.008], CRYS); P(crack, torso_p)
# frozen crystals on shoulders/back
for i,(x,z,s,rz) in enumerate([(-.85,3.05,.5,.35),(.9,3.0,.58,-.3),(-.35,3.12,.4,.1),(.3,3.1,.45,-.1),(0,3.2,.62,0)]):
    cone(f'cr{i}', (x,.1,z+s*.45), .13*s/.5, .0, s, CRYS, rot=(math.radians(-8),math.radians(rz*60),0), parent=torso_p).location = (x,.12,z+s*.45)
    bpy.context.view_layer.update()
# neck
neck = sphere('neck',(0,-.02,2.78),(.38,.34,.28), ICE, sub=3); P(neck, torso_p)

# ---------- head ----------
skull = sphere('skull',(0,-.05,3.02),(.5,.5,.46), ICE, sub=4, disp=(.05,.5)); P(skull, head_p)
brow = sphere('brow',(0,-.38,3.12),(.46,.18,.12), ICE, sub=3); P(brow, head_p)
jaw = sphere('jaw',(0,-.26,2.76),(.4,.36,.26), ICE, sub=3, disp=(.04,.5)); P(jaw, head_p)
nose = sphere('nose',(0,-.5,2.96),(.12,.14,.14), ICE_L, sub=2); P(nose, head_p)
for s in (-1,1):
    sphere(f'eyesock{s}',(s*.2,-.42,3.0),(.16,.1,.1), DARK, sub=2, parent=head_p)
    sphere(f'eye{s}',(s*.2,-.47,3.0),(.075,.05,.05), EYE, sub=2, parent=head_p)
    # horns
    h = tube(f'horn{s}', [(s*.38,0,3.32),(s*.62,-.02,3.55),(s*.74,-.05,3.9),(s*.62,-.05,4.2)], [.15,.12,.08,.015], CRYS, parent=torso_p)
# icicle beard
for i in range(7):
    x = -.3 + i*.1; L = .32 + (i%3)*.16 + (.12 if i==3 else 0)
    cone(f'ic{i}', (x,-.42,2.6-L/2+.05), .055, .0, L, CRYS, parent=head_p, verts=6)
# ears-ish fur tufts / hair mane
for s in (-1,1):
    sphere(f'hairtuft{s}',(s*.46,.05,3.0),(.18,.3,.3), FUR, sub=3, disp=(.08,.2), parent=head_p)
mane = sphere('mane',(0,.22,3.02),(.55,.32,.5), FUR, sub=3, disp=(.1,.22)); P(mane, head_p)

# ---------- arms (tube upper arm + forearm + fist) ----------
def arm(side, sh, el):
    s = side
    upper = sphere(f'upper{s}',(s*1.1,0,2.3),(.38,.34,.62), ICE, sub=4, disp=(.08,.5), rot=(0,math.radians(-s*8),0)); P(upper, sh)
    shoulder = sphere(f'shoulder{s}',(s*.98,0,2.68),(.5,.45,.4), ICE, sub=4, disp=(.1,.4)); P(shoulder, sh)
    fore = sphere(f'fore{s}',(s*1.14,-.04,1.55),(.35,.33,.62), ICE, sub=4, disp=(.07,.5)); P(fore, el)
    fist = sphere(f'fist{s}',(s*1.14,-.04,.95),(.42,.4,.36), ICE_L, sub=3, disp=(.06,.4)); P(fist, el)
    for k in range(3):
        cone(f'sp{s}{k}', (s*1.14+(-.16+k*.16),-.34,.98+(k%2)*.04), .075,.0,.3, CRYS, rot=(math.radians(-80),0,0), parent=el, verts=6)
    # fur cuff
    cuff = sphere(f'cuff{s}',(s*1.12,-.03,1.2),(.4,.38,.14), FUR, sub=3, disp=(.05,.25)); P(cuff, el)
arm(-1, shL, elL); arm(1, shR, elR)

# ---------- ice block for the throw windup ----------
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=(-1.14,-.04,.45))
block = bpy.context.active_object; block.name='block'
displace(block, .12, .4)
finish(block, CRYS, flat=True, bevel=.02)
block.scale = (.0001,)*3
bpy.context.view_layer.update()
P(block, elL)
# ---------- legs ----------
def leg(side, hp):
    s = side
    thigh = sphere(f'thigh{s}',(s*.42,0,.95),(.4,.38,.55), ICE, sub=4, disp=(.07,.5)); P(thigh, hp)
    shin = sphere(f'shin{s}',(s*.42,-.03,.45),(.34,.34,.45), FUR, sub=4, disp=(.1,.25)); P(shin, hp)
    boot = sphere(f'boot{s}',(s*.42,-.14,.2),(.4,.58,.24), FUR, sub=4, disp=(.1,.25)); P(boot, hp)
    sole = sphere(f'sole{s}',(s*.42,-.14,.07),(.42,.6,.08), LEATH, sub=3); P(sole, hp)
    strap = sphere(f'strap{s}',(s*.42,-.04,.6),(.37,.37,.06), LEATH, sub=3); P(strap, hp)
leg(-1, hipL); leg(1, hipR)

# ---------- skirt of fur + belt + skull ----------
skirt = sphere('skirt',(0,.02,1.2),(.88,.7,.4), FUR, sub=4, disp=(.12,.22)); P(skirt, hips)
for i in range(9):
    a = math.radians(-70 + i*17.5)
    x = math.sin(a)*.82; y = -math.cos(a)*.62
    tuft = cone(f'tuft{i}', (x, y, 1.0), .14,.0,.38, FUR, rot=(math.radians(180),0,0), parent=hips, verts=5)
belt = cyl('belt',(0,0,1.55),.85,.17,LEATH,parent=hips,scale=(1,.78,1))
skull_b = sphere('skullb',(0,-.62,1.55),(.17,.14,.19), BONE, sub=3); P(skull_b, hips)
for sx in (-.07,.07): sphere(f'skeye{sx}',(sx,-.74,1.58),(.04,.03,.045), DARK, sub=2, parent=hips)
for i,x in enumerate([-.62,-.4,.4,.62]):
    sphere(f'bone{i}',(x,-.64+abs(x)*.25,1.55),(.07,.07,.13), BONE, sub=2, parent=hips)

# ---------- fur hair (particles) on mantle & skirt for shaggy silhouette ----------
def hairify(ob, count, length, rough=.04):
    ob.modifiers.clear() if False else None
    bpy.context.view_layer.objects.active = ob
    ps = ob.modifiers.new('hair','PARTICLE_SYSTEM').particle_system
    st = ps.settings; st.type = 'HAIR'; st.count = count; st.hair_length = length
    st.child_type = 'INTERPOLATED'; st.rendered_child_count = 10; st.child_radius = .05
    st.root_radius = .006 if False else 1
    st.use_advanced_hair = False
    st.roughness_1 = rough; st.clump_factor = .3
    ps.settings.material = len(ob.data.materials)
    ob.data.materials.append(FUR)
def locks(parent, pts, mat_, L=.34, r=.1, n_dir=(0,0,-1), seed=1):
    rnd = random.Random(seed)
    for i,(x,y,z) in enumerate(pts):
        l = L*(0.7+rnd.random()*.6)
        tilt = (rnd.uniform(-.25,.25), rnd.uniform(-.25,.25))
        ob = cone(f'lock{seed}_{i}', (x,y,z), r*(0.8+rnd.random()*.5), 0.0, l, mat_, rot=(math.radians(180)+tilt[0], tilt[1], 0), parent=parent, verts=6)
        for p in ob.data.polygons: p.use_smooth = True
        ob.modifiers.clear()
# mantle fringe around shoulders (back/front/top of shoulders)
mp=[]
for i in range(18):
    a = math.radians(-100 + i*12.5)
    mp.append((math.sin(a)*1.15, .15-math.cos(a)*.55, 2.72 + (i%3)*.05))
locks(torso_p, mp, FUR, L=.42, r=.13, seed=1)
# skirt hem is above; extra hem fringe lower
sp=[]
for i in range(16):
    a = math.radians(-85 + i*11.3)
    sp.append((math.sin(a)*.86, .02-math.cos(a)*.66, 1.0))
locks(hips, sp, FUR, L=.4, r=.12, seed=2)
# boot fur cuffs
for s_ in (-1,1):
    bp=[(s_*.42+math.cos(a)*.34, -.04+math.sin(a)*.34, .55) for a in [i*math.pi/3 for i in range(6)]]
    locks(hipL if s_<0 else hipR, bp, FUR, L=.24, r=.1, seed=3+s_)
    cp=[(s_*1.12+math.cos(a)*.38, -.03+math.sin(a)*.36, 1.22) for a in [i*math.pi/3 for i in range(6)]]
    locks(elL if s_<0 else elR, cp, FUR, L=.22, r=.09, seed=9+s_)

# ---------- world/lights ----------
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.62,.76,.95,1); bg.inputs['Strength'].default_value = .28
sun = bpy.data.lights.new('sun','SUN'); sun.energy = 3.2; sun.angle = math.radians(6); sun.color = (1,.96,.9)
so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so)
so.rotation_euler = (math.radians(52), 0, math.radians(-38))
rim = bpy.data.lights.new('rim','SUN'); rim.energy = 1.6; rim.color = (.6,.8,1.0); rim.angle = math.radians(10)
ro = bpy.data.objects.new('rim', rim); sc.collection.objects.link(ro); ro.rotation_euler = (math.radians(70), 0, math.radians(150))

# ---------- camera ----------
cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = 6.4
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
el = math.radians(28); d = 20
tgt = Vector((0,0,2.5))
co.location = tgt + Vector((0,-d*math.cos(el), d*math.sin(el)))
co.rotation_euler = (math.radians(90)-el, 0, 0)

# ---------- render ----------
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True
try: sc.cycles.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
sc.render.resolution_x = sc.render.resolution_y = RES; sc.render.film_transparent = True
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'AgX' if 'AgX' in [x.identifier for x in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
sc.render.threads = 4

def pose(ph, raised=0.0, wind=0.0):
    s = math.sin(ph); c = math.cos(ph)
    amp = .5
    hipL.rotation_euler.x = -s*amp;  hipR.rotation_euler.x = s*amp
    # knee lift: raise forward-moving leg a bit
    hipL.location.z = 1.35 + max(0, -s)*.12; hipR.location.z = 1.35 + max(0, s)*.12
    shL.rotation_euler.x = s*amp*.8; shR.rotation_euler.x = -s*amp*.8
    elL.rotation_euler.x = -.35 - max(0,s)*.4; elR.rotation_euler.x = -.35 - max(0,-s)*.4
    torso_p.location.z = abs(s)*-.1
    torso_p.rotation_euler.y = s*.07
    torso_p.rotation_euler.y = s*.04
    torso_p.rotation_euler.x = .08
    head_p.rotation_euler.z = s*.05
    head_p.rotation_euler.x = -.03*c
    if wind > 0:
        hipL.rotation_euler.x = hipR.rotation_euler.x = 0
        hipL.location.z = hipR.location.z = 1.35
        torso_p.location.z = 0; torso_p.rotation_euler.y = 0
        shL.rotation_euler.x = -math.pi*.93*wind; elL.rotation_euler.x = -.25*wind
        shR.rotation_euler.x = .15; elR.rotation_euler.x = -.5
        torso_p.rotation_euler.x = .08 - .12*wind
        head_p.rotation_euler.x = -.1*wind
        bsz = 0.0001 + wind*.6; block.scale = (bsz,)*3
    else:
        block.scale = (.0001,)*3

def render_set(name, yaw, frames=6):
    root.rotation_euler.z = yaw
    for f in range(frames):
        pose(2*math.pi*f/frames)
        bpy.context.view_layer.update()
        sc.render.filepath = f'{OUT}/{name}_{f}.png'
        bpy.ops.render.render(write_still=True)
    for j,k in enumerate((.5,1.0)):
        pose(0, wind=k)
        bpy.context.view_layer.update()
        sc.render.filepath = f'{OUT}/{name}_{frames+j}.png'
        bpy.ops.render.render(write_still=True)

mode = sys.argv[sys.argv.index('--')+4] if len(sys.argv)>sys.argv.index('--')+4 else 'all'
if mode == 'test':
    root.rotation_euler.z = math.radians(float(sys.argv[sys.argv.index('--')+5])) if len(sys.argv)>sys.argv.index('--')+5 else 0
    pose(math.pi/3, wind=float(sys.argv[sys.argv.index('--')+6]) if len(sys.argv)>sys.argv.index('--')+6 else 0); sc.render.filepath = f'{OUT}/test.png'; bpy.ops.render.render(write_still=True)
elif mode == 'west':
    render_set('west', math.radians(90))
else:
    render_set('front', 0)
    render_set('back', math.pi)
    render_set('side', math.radians(-90))
    render_set('west', math.radians(90))      # oeste de verdade (ADR 0236): este modelo olha para o lado oposto ao do kit
