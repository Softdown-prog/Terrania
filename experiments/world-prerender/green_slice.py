"""Terrania isolated organic green-area preview, not runtime content.
Blender: blender -b -t 2 --python experiments/world-prerender/green_slice.py -- /tmp/terrania-green-slice.png
All geometry is real 3D. This artistic proof is NOT an extraction of the existing map.
"""
import bpy
import math
import random
import sys
from pathlib import Path
from mathutils import Vector

rng = random.Random(20261206)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def mat(name, color, rough=0.93):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Roughness'].default_value = rough
    return m

grass = [mat('grama escura', (0.14, 0.31, 0.12)),
         mat('grama media', (0.22, 0.42, 0.17)),
         mat('grama iluminada', (0.30, 0.48, 0.21))]
dirt = [mat('terra firme', (0.40, 0.28, 0.17)),
        mat('terra iluminada', (0.51, 0.38, 0.23)),
        mat('borda solo', (0.31, 0.38, 0.19))]
bark = mat('casca castanha', (0.28, 0.17, 0.09))
leaves = [mat('folhagem sombra', (0.10, 0.25, 0.10)),
          mat('folhagem media', (0.17, 0.36, 0.13)),
          mat('folhagem sol', (0.26, 0.45, 0.17))]
rockmat = [mat('rocha base', (0.39,0.40,0.36)),
           mat('rocha destaque', (0.50,0.50,0.44))]
yellow = mat('flores amarelas', (0.90,0.73,0.22))
white = mat('flores claras', (0.81,0.82,0.62))

# One contiguous mesh with a winding, irregular path: no tiled rectangles.
N = 72
verts = []
faces = []
for iy in range(N+1):
    y = -6 + 12*iy/N
    for ix in range(N+1):
        x = -6 + 12*ix/N
        h = 0.07*math.sin(x*1.35+y*0.9)+0.035*math.sin(x*2.7-y*1.9)
        verts.append((x,y,h))
for iy in range(N):
    for ix in range(N):
        a=iy*(N+1)+ix
        faces.append((a,a+1,a+N+2,a+N+1))
mesh=bpy.data.meshes.new('chao_organico')
mesh.from_pydata(verts,[],faces)
mesh.update()
ground=bpy.data.objects.new('solo continuo — trilha sinuosa',mesh)
bpy.context.collection.objects.link(ground)
for m in grass+dirt:
    mesh.materials.append(m)
for face in mesh.polygons:
    c=face.center
    x,y=c.x,c.y
    mid=0.4*x+0.45*math.sin(x*0.85)
    width=0.95+0.10*math.sin(x*2.4)+0.08*math.sin(y*3)
    distance=abs(y-mid)
    variation=0.1*math.sin(x*5.5+y*2.1)
    if distance < width*0.72+variation:
        face.material_index=3 if math.sin(x*1.9+y*2.3)>0.15 else 4
    elif distance < width*1.05+variation:
        face.material_index=5
    elif math.sin(x*3+y*2.2)>0.55:
        face.material_index=2
    else:
        face.material_index=1 if math.sin(x*2.1-y*1.7)>-0.4 else 0
    face.use_smooth=True
sol=ground.modifiers.new('suavizacao_solo','SUBSURF')
sol.levels=1
sol.render_levels=1

def ellipsoid(name,x,y,z,sx,sy,sz,material):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1, location=(x,y,z))
    ob=bpy.context.object
    ob.name=name
    ob.scale=(sx,sy,sz)
    ob.data.materials.append(material)
    bpy.ops.object.shade_smooth()
    return ob

def trunk(x,y,height,seed):
    bpy.ops.mesh.primitive_cone_add(vertices=20,radius1=height*0.16,radius2=height*0.10,depth=height,
                                    location=(x,y,height/2))
    o=bpy.context.object
    o.name='tronco arvore'
    o.data.materials.append(bark)
    bpy.ops.object.shade_smooth()

def tree(x,y,size):
    trunk(x,y,1.65*size,0)
    # Overlapping smooth lobes make a dense silhouette rather than visible facets.
    for k in range(15):
        theta=2*math.pi*k/15
        r=(0.32+0.32*rng.random())*size
        cx=x+math.cos(theta)*r
        cy=y+math.sin(theta)*r
        z=(1.65+0.60*rng.random())*size
        radius=(0.36+0.13*rng.random())*size
        ellipsoid('folhagem densa',cx,cy,z,radius,radius*0.96,radius*0.78,leaves[k%3])
    ellipsoid('coroa principal',x,y,2.24*size,0.65*size,0.62*size,0.55*size,leaves[1])

for x,y,s in [(-4.5,3.6,0.94),(-2.95,4.15,0.78),(4.0,3.7,1.03),
              (4.6,-3.8,0.85),(-4.6,-3.5,0.9)]:
    tree(x,y,s)
for x,y,s in [(-3.4,-2.95,0.55),(2.9,3.05,0.66),(4.0,-0.1,0.42)]:
    ellipsoid('rocha arredondada',x,y,s*0.30,s,s*0.74,s*0.58,rockmat[0])
    ellipsoid('realce rocha',x-0.17*s,y+0.05*s,s*0.62,s*0.60,s*0.48,s*0.15,rockmat[1])

for i in range(190):
    x,y=rng.uniform(-5.7,5.7),rng.uniform(-5.7,5.7)
    mid=0.4*x+0.45*math.sin(x*0.85)
    if abs(y-mid)<1.17: continue
    z=0.11
    if i%9==0:
        ellipsoid('flor do campo',x,y,z,0.055,0.055,0.075,yellow if i%2 else white)
    else:
        ellipsoid('moita de grama',x,y,z,0.11+0.08*rng.random(),0.09,0.08+0.07*rng.random(),grass[i%3])

world=bpy.context.scene.world
world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(0.26,0.30,0.32,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=0.65

bpy.ops.object.light_add(type='AREA',location=(-4,-6,10))
sun=bpy.context.object
sun.name='luz suave noroeste'
sun.data.energy=1500
sun.data.shape='DISK'
sun.data.size=7.5

bpy.ops.object.camera_add(location=(14,-17,19))
camera=bpy.context.object
camera.rotation_euler=(Vector((0,0,0.6))-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.type='ORTHO'
camera.data.ortho_scale=17.8
bpy.context.scene.camera=camera

scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=64
scene.cycles.use_denoising=False
for layer in scene.view_layers:
    layer.cycles.use_denoising=False
scene.render.resolution_x=1024
scene.render.resolution_y=1024
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.film_transparent=True
scene.view_settings.view_transform='AgX'
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
output=Path(args[0]) if args else Path('/tmp/terrania-green-slice.png')
output.parent.mkdir(parents=True,exist_ok=True)
scene.render.filepath=str(output)
bpy.ops.render.render(write_still=True)
print('Organic 3D prerender:',output)
