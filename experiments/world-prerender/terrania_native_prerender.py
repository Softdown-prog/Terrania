"""Original Terrania procedural surfaces and sprites, assembled as layered 3D meshes.
Not for runtime integration; render experiment only. The geometry is real Blender geometry
but the aesthetic identity comes ONLY from the current game Canvas renderer, not generic models.
"""
import bpy
import json
import math
import sys
from pathlib import Path
from mathutils import Vector

args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
input_dir=Path(args[0]) if args else Path('/tmp/terrania-native')
output=Path(args[1]) if len(args)>1 else Path('/tmp/terrania-native-world-prerender.png')
meta=json.loads((input_dir/'manifest.json').read_text(encoding='utf-8'))
assert meta['contract']=='TERRANIA_NATIVE_WORLD_SLICE_V1'
assert len(meta['props'])>0,'Native renderer did not export any trees or rocks'
W,H=meta['width'],meta['height']
P=32.0
worldW,worldH=W/P,H/P
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def textured_material(path,name,is_opaque,physical_blend):
    img=bpy.data.images.load(str(path),check_existing=False)
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    nodes=m.node_tree.nodes
    nodes.clear()
    links=m.node_tree.links
    out=nodes.new('ShaderNodeOutputMaterial')
    tex=nodes.new('ShaderNodeTexImage')
    tex.image=img
    tex.interpolation='Linear'
    em=nodes.new('ShaderNodeEmission')
    em.inputs['Strength'].default_value=1.0
    pb=nodes.new('ShaderNodeBsdfPrincipled')
    pb.inputs['Roughness'].default_value=0.98
    blend=nodes.new('ShaderNodeMixShader')
    blend.inputs[0].default_value=physical_blend
    links.new(tex.outputs['Color'],em.inputs['Color'])
    links.new(tex.outputs['Color'],pb.inputs['Base Color'])
    links.new(em.outputs[0],blend.inputs[1])
    links.new(pb.outputs[0],blend.inputs[2])
    shader=blend.outputs[0]
    if not is_opaque:
        clear=nodes.new('ShaderNodeBsdfTransparent')
        alpha=nodes.new('ShaderNodeMixShader')
        links.new(tex.outputs['Alpha'],alpha.inputs[0])
        links.new(clear.outputs[0],alpha.inputs[1])
        links.new(shader,alpha.inputs[2])
        shader=alpha.outputs[0]
    links.new(shader,out.inputs['Surface'])
    return m

def mesh_plane(name,px,py,width,height,depth,material,cols=1,rows=1,top_height=0):
    # pixel positions: source (0,0) upper-left. Blender +Y points upward.
    vertices=[]
    faces=[]
    uvs=[]
    for iy in range(rows+1):
        fy=iy/rows
        for ix in range(cols+1):
            fx=ix/cols
            xx=(px+width*fx-W/2)/P
            yy=(H/2-(py+height*(1-fy)))/P
            zz=depth+top_height*fy
            if cols>1:
                zz+=0.019*math.sin(xx*1.4+yy*2.8)+0.014*math.sin(xx*3.0-yy*1.1)
            vertices.append((xx,yy,zz))
            uvs.append((fx,fy))
    for iy in range(rows):
        for ix in range(cols):
            a=iy*(cols+1)+ix
            faces.append((a,a+1,a+cols+2,a+cols+1))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    uv=mesh.uv_layers.new(name='Terrania real Canvas coordinates')
    for poly in mesh.polygons:
        poly.use_smooth=cols>1
        for li in poly.loop_indices:
            uv.data[li].uv=uvs[mesh.loops[li].vertex_index]
    mesh.materials.append(material)
    return obj

ground_mat=textured_material(input_dir/'terrain-from-game.png','original terrain from current Canvas',True,0.14)
mesh_plane('Terrain mesh, no arbitrary cubes',0,0,W,H,0,ground_mat,cols=112,rows=84)

# Each source sprite is kept as its OWN file and its own depth-aware mesh.
# Raising the canopy edge produces a little physical shading and shadows while
# keeping exact in-game artwork and alpha silhouette.
for index,entry in enumerate(meta['props']):
    x,y,w,h=entry['bbox']
    kind=entry['kind']
    mat=textured_material(input_dir/entry['file'],f'{kind} original Canvas sprite {index}',False,0.04)
    top=0.52 if kind=='tree' else 0.16
    base=0.06+(y/H)*0.035
    mesh_plane('original '+kind+' '+str(index),x,y,w,h,base,mat,cols=4,rows=6,top_height=top)

world=bpy.context.scene.world
world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(0.66,0.69,0.65,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=0.75

bpy.ops.object.light_add(type='AREA',location=(-4.0,5.5,11))
light=bpy.context.object
light.name='soft north-west light'
light.data.energy=650
light.data.shape='DISK'
light.data.size=5.0

bpy.ops.object.camera_add(location=(0,0,24))
cam=bpy.context.object
cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
cam.data.ortho_scale=worldW*1.035
bpy.context.scene.camera=cam

scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=32
scene.cycles.use_denoising=False
for vl in scene.view_layers:
    vl.cycles.use_denoising=False
scene.render.resolution_x=1280
scene.render.resolution_y=960
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.film_transparent=True
scene.view_settings.view_transform='Standard'
try:
    scene.view_settings.look='None'
except TypeError:
    pass
output.parent.mkdir(parents=True,exist_ok=True)
scene.render.filepath=str(output)
bpy.ops.render.render(write_still=True)
print('TERRANIA_NATIVE_BLENDER_RENDER',str(output),'props',len(meta['props']))
