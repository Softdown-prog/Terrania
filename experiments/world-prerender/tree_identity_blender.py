"""Terrania broadleaf tree: isolated TRUE 3D geometry candidate.
Reconstructs the current Canvas broadleaf silhouette from src/render/scenery.ts.
Model consists of tapered trunk, nine overlapping organic canopy volumes and
individually modeled leaf blades. No old PNG is mapped onto the new 3D tree.
This is an ART EXPERIMENT, never an approved runtime asset.
"""
import bpy
import math
import random
import sys
from pathlib import Path
from mathutils import Vector

rng = random.Random(8459)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

def lin(c):
    c = c / 255.0
    return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4

def color(hexcode):
    return tuple(lin(int(hexcode[i:i + 2], 16)) for i in (1, 3, 5))

def material(name, shade, rough=.98):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    rgb = color(shade)
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*rgb, 1)
    bsdf.inputs["Roughness"].default_value = rough
    m.diffuse_color = (*rgb, 1)
    return m

bark = material("corteza Terrania #4c3624", "#4c3624")
bark_light = material("casca luz", "#76613b")
bark_shadow = material("casca sombra", "#30241c")
leaf_mats = [
    material("folha sombra profunda", "#1b3a2c"),
    material("folha sombra esmeralda", "#2b5238"),
    material("folha base verde", "#3d6844"),
    material("folha verde media", "#69904f"),
    material("folha luz noroeste", "#a6c06c"),
    material("folha detalhe brilhante", "#b7cd7f"),
    material("folha detalhe escuro", "#254b31"),
]

# Cone tapered with an actual curved trunk, not a flat sprite.
rings = 14
segments = 24
verts = []
faces = []
trunk_height = 1.28
for ring in range(rings + 1):
    t = ring / rings
    z = t * trunk_height
    bend_x = .045 * math.sin(t * 2.3)
    bend_y = .035 * math.sin(t * 1.8)
    radius = (.125 * (1.0 - .25*t)) + (.04 * (1-t)**8)
    for seg in range(segments):
        a = math.tau * seg / segments
        r = radius * (1 + .035 * math.sin(a * 7 + t * 3))
        verts.append((bend_x + r * math.cos(a), bend_y + r * math.sin(a), z))
for ring in range(rings):
    for seg in range(segments):
        a = ring * segments + seg
        b = ring * segments + (seg + 1) % segments
        faces.append((a, b, b + segments, a + segments))
me = bpy.data.meshes.new("tronco afunilado")
me.from_pydata(verts, [], faces)
me.update()
tr = bpy.data.objects.new("tronco curvo 3D", me)
bpy.context.collection.objects.link(tr)
me.materials.append(bark)
for p in me.polygons: p.use_smooth = True

# Bark highlights: tubes follow trunk, rather than a painted rectangle.
for k in range(11):
    angle = (k / 11) * math.tau
    vertices = []
    for step in range(15):
        t = step / 14
        z = .08 + t * 1.03
        a = angle + t * .14
        rad = .13 * (1-.25 * (z / trunk_height)) + .006
        vertices.append((rad*math.cos(a)+.045*math.sin(2.3*z/trunk_height),
                         rad*math.sin(a), z))
    cu=bpy.data.curves.new("veio de casca",type="CURVE")
    cu.dimensions="3D"
    spline=cu.splines.new("POLY")
    spline.points.add(len(vertices)-1)
    for point, coord in zip(spline.points,vertices):
        point.co=(*coord,1)
    cu.bevel_depth=.007 if k%3 else .010
    cu.bevel_resolution=2
    o=bpy.data.objects.new("veio de casca "+str(k),cu)
    bpy.context.collection.objects.link(o)
    cu.materials.append(bark_light if k<5 else bark_shadow)

# Canvas source lobes from paintBroadleaf; in the native draw each circle
# is around a fixed offset above the foot. We reconstruct as shaded volumes.
# Columns: screen center X, projected vertical position, width, depth, Z.
lobes = [
    # First lobe is the shadowed lower foliage skirt hiding the short trunk.
    (4,-26,25,-.14,1.25),
    (-17,-34,18,-.21,1.43),
    (15,-42,20,-.13,1.75),
    (-3,-52,21,.06,2.17),
    (-18,-49,13,-.10,2.10),
    (7,-61,14,-.03,2.62),
    (-13,-30,18,-.12,1.37),
    (16,-30,18,-.10,1.46),
    (-1,-43,22,-.16,1.78),
]
canopies=[]
for idx,(px,py,pr,dy,z) in enumerate(lobes):
    x=px/30
    rad=pr/30
    ry=rad*.79
    rz=rad*.66
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=1,
                                         location=(x,dy,z))
    ob=bpy.context.object
    ob.name="lobo de copa organica "+str(idx)
    # Reshape vertices in local space to remove exposed perfect sphere contours.
    for v in ob.data.vertices:
        vx,vy,vz=v.co
        angle=math.atan2(vy,vx)
        wave=.065*math.sin(angle*5.0 + idx*1.9 + vz*4.2)
        wave+=.036*math.sin(angle*11.0-vz*8.0+idx)
        wave+=.013*math.sin(angle*19.0+vz*12.0+idx*.8)
        w=1+wave
        v.co=(vx*rad*w,vy*ry*w,vz*rz*(1+.035*math.sin(vx*8+idx)))
    ob.data.materials.append(leaf_mats[3 if idx in (3, 5) else 2 if idx in (1, 4, 8) else 1])
    for face in ob.data.polygons:face.use_smooth=True
    canopies.append((idx,Vector((x,dy,z)),Vector((rad,ry,rz))))


# Model shallow rounded leaf clusters directly on the visible side of each
# canopy volume. These are raised 3D meshes, not textures or camera billboards:
# the tiny sharp edge leaflets alone made the old model look like nine balloons.
# Each cluster is a softly domed, asymmetrical oval with 12 curved outline points.
tuft_vertices=[]
tuft_faces=[]
tuft_materials=[]
for i in range(234):
    idx,base,radii=canopies[i % len(canopies)]
    # The camera is on -Y/+Z; keep enough clusters on its visible surface.
    direction=Vector((rng.uniform(-1,1), rng.uniform(-1.35,.13),
                      rng.uniform(-.46,1.00))).normalized()
    p=base+Vector((direction.x*radii.x*.99,
                   direction.y*radii.y*.99,
                   direction.z*radii.z*.99))
    reference=Vector((1,0,0)) if abs(direction.x)<.88 else Vector((0,0,1))
    across=(reference-direction*reference.dot(direction)).normalized()
    along=direction.cross(across).normalized()
    orientation=rng.uniform(0,math.tau)
    u=across*math.cos(orientation)+along*math.sin(orientation)
    v=direction.cross(u).normalized()
    half_width=rng.uniform(.058,.112)
    half_height=half_width*rng.uniform(.64,.86)
    center=len(tuft_vertices)
    tuft_vertices.append(p+direction*.052)
    for j in range(12):
        theta=j*math.tau/12
        organic=1+.075*math.sin(theta*3+i*1.17)+.035*math.sin(theta*5-i*.41)
        rim=p+u*(half_width*math.cos(theta)*organic)
        rim+=v*(half_height*math.sin(theta)*organic)
        rim+=direction*.008
        tuft_vertices.append(rim)
    for j in range(12):
        tuft_faces.append((center,center+1+j,center+1+(j+1)%12))
    # As in the native Canvas sprite, the upper-left crown catches light while
    # the deep lower/inner patches stay emerald or almost black-green.
    exposure=direction.z*.60-direction.x*.31+(.12 if idx in (3,4,5) else 0)
    pick=rng.random()
    if exposure>.29:
        shade=5 if pick<.08 else 4 if pick<.41 else 3 if pick<.81 else 2
    elif exposure>-.12:
        shade=4 if pick<.09 else 3 if pick<.53 else 2 if pick<.90 else 6
    else:
        shade=3 if pick<.15 else 2 if pick<.63 else 1 if pick<.88 else 6
    tuft_materials.extend([shade]*12)

tuft_mesh=bpy.data.meshes.new("234 tufos foliares arredondados")
tuft_mesh.from_pydata(tuft_vertices,[],tuft_faces)
tuft_mesh.update()
tuft_obj=bpy.data.objects.new("folhas agrupadas em tufos 3D",tuft_mesh)
bpy.context.collection.objects.link(tuft_obj)
for mat in leaf_mats:tuft_mesh.materials.append(mat)
for polygon,shade in zip(tuft_mesh.polygons,tuft_materials):
    polygon.material_index=shade
    polygon.use_smooth=True

# Single joined leaf mesh: hundreds of *real triangular leaflets* (not PNGs,
# spheres or billboards). Each blade bends out from the canopy surface.
leaf_vertices=[]
leaf_faces=[]
leaf_mat_ids=[]
for i in range(504):
    idx,base,radii=canopies[i%len(canopies)]
    phi=rng.uniform(0,math.tau)
    vertical=rng.uniform(-.77,.97)
    hor=math.sqrt(max(0,1-vertical**2))
    normal=Vector((hor*math.cos(phi), hor*math.sin(phi), vertical))
    # Prefer upper and lateral faces where leaves are observable.
    p=base+Vector((normal.x*radii.x*.98,normal.y*radii.y*.98,normal.z*radii.z*.98))
    outward=Vector((normal.x,normal.y,normal.z*.7)).normalized()
    a=Vector((-.75*outward.y,.75*outward.x,.5)).normalized()
    b=outward.cross(a).normalized()
    blade_len=rng.uniform(.035,.065)
    blade_w=rng.uniform(.046,.078)
    # Broad, shallow leaflets hug the billowing canopy instead of sticking out
    # as thin spikes. Width exceeds projection from the canopy surface.
    tip=p+outward*blade_len*.52 + b*blade_len*.16
    mid=p+outward*blade_len*.32+b*blade_len*.09
    center=len(leaf_vertices)
    leaf_vertices.extend([p,mid+a*blade_w,tip,mid-a*blade_w,mid+outward*.025])
    leaf_faces.extend([(center,center+1,center+4),
                       (center+1,center+2,center+4),
                       (center+2,center+3,center+4),
                       (center+3,center,center+4)])
    intensity=normal.z + normal.x*.28
    midx=4 if intensity>.45 else 3 if intensity>.05 else 2 if intensity>-.37 else 1
    if rng.random()<.18: midx=5 if intensity>.24 else 6
    leaf_mat_ids.extend([midx]*4)

leaf_mesh=bpy.data.meshes.new("504 folhas 3D pequenas e suaves")
leaf_mesh.from_pydata(leaf_vertices,[],leaf_faces)
leaf_mesh.update()
leaf_obj=bpy.data.objects.new("folhas modeladas individualmente",leaf_mesh)
bpy.context.collection.objects.link(leaf_obj)
for mat in leaf_mats:leaf_mesh.materials.append(mat)
for p,midx in zip(leaf_mesh.polygons,leaf_mat_ids):
    p.material_index=midx
    p.use_smooth=True

# Shared soft left/top lighting. Intentionally no world base, to preserve alpha.
world=bpy.context.scene.world
world.use_nodes=True
world.node_tree.nodes["Background"].inputs["Color"].default_value=(.30,.35,.31,1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value=.75
bpy.ops.object.light_add(type="AREA",location=(-4,-6,8))
lamp=bpy.context.object
lamp.name="luz principal superior esquerda"
lamp.data.energy=850
lamp.data.shape="DISK"
lamp.data.size=5.0
bpy.ops.object.light_add(type="AREA",location=(5,4,5))
fill=bpy.context.object
fill.data.energy=260
fill.data.size=4.0

# Stable orthographic camera matching the side/overhead reading of current
# Terrania tree sprites (ground foot at bottom, canopy above).
bpy.ops.object.camera_add(location=(0,-8.2,7.8))
cam=bpy.context.object
target=Vector((0,0,1.65))
cam.rotation_euler=(target-cam.location).to_track_quat("-Z","Y").to_euler()
cam.data.type="ORTHO"
cam.data.ortho_scale=4.6
bpy.context.scene.camera=cam

scene=bpy.context.scene
scene.render.engine="CYCLES"
scene.cycles.samples=48
scene.cycles.use_denoising=False
for lay in scene.view_layers:lay.cycles.use_denoising=False
scene.render.resolution_x=768
scene.render.resolution_y=768
scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.render.image_settings.color_mode="RGBA"
scene.render.film_transparent=True
scene.view_settings.view_transform="Standard"
try:scene.view_settings.look="None"
except (TypeError,ValueError):pass
args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
output=Path(args[0]) if args else Path("/tmp/terrania-broadleaf-3d.png")
output.parent.mkdir(parents=True,exist_ok=True)
scene.render.filepath=str(output)
bpy.ops.render.render(write_still=True)
print("BROADLEAF_GEOMETRY_EXPORT",str(output),"lobes",len(lobes),"3D_leaflets",504,"foliar_tufts",234)
