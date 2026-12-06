"""Faithful reference-matched 2.5D world-slice render.
Uses ORIGINAL screenshot of Terrania as surface color instead of invented artwork.
Proof of identity-preserving offline Blender prerender; not a runtime tile/sprite pipeline.
Run: blender -b -t 2 --python experiments/world-prerender/terrania_reference_slice.py --
     /tmp/terrania-world-preview/terrania-reference-prerender.png
"""
import bpy
import math
import sys
from pathlib import Path
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
REFERENCE = ROOT / "docs/screenshots/viagem-pelo-mapa-andando.png"
assert REFERENCE.is_file(), f"Missing actual Terrania source image: {REFERENCE}"
# Crop actual grass, stone path, NPC, tree, house, fire: avoid HUD and dialogs.
CROP = (170, 125, 695, 520)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
img = bpy.data.images.load(str(REFERENCE), check_existing=False)
w, h = img.size[:]
left, top, right, bottom = CROP
assert right < w and bottom < h
aspect = (right-left)/(bottom-top)
HEIGHT=10.0
WIDTH=HEIGHT*aspect
nx, ny=126, 96
verts=[]
faces=[]
uvs=[]
for iy in range(ny+1):
    v = iy/ny  # world y increases upward, screenshot y decreases
    for ix in range(nx+1):
        u=ix/nx
        x=(u-0.5)*WIDTH
        y=(v-0.5)*HEIGHT
        # Subtle continuous 3D ground relief; no flat polygon slabs or spheres.
        z=0.022*math.sin(x*1.9+y*1.2)+0.016*math.sin(y*3.1-x*1.1)
        z+=0.017*math.sin(x*4.1)*math.sin(y*3.7)
        verts.append((x,y,z))
        # Blender UV origin bottom-left; screenshot source pixels origin top-left.
        uvs.append(((left+u*(right-left))/w,1.0-(top+(1.0-v)*(bottom-top))/h))
for iy in range(ny):
    for ix in range(nx):
        a=iy*(nx+1)+ix
        faces.append((a,a+1,a+nx+2,a+nx+1))
mesh=bpy.data.meshes.new("Terrania real visual reference on 3D terrain")
mesh.from_pydata(verts,[],faces)
mesh.update()
ground=bpy.data.objects.new("terraria-reference-surface",mesh)
bpy.context.collection.objects.link(ground)
uvlayer=mesh.uv_layers.new(name="original game screenshot UV")
for face in mesh.polygons:
    face.use_smooth=True
    for loopidx in face.loop_indices:
        idx=mesh.loops[loopidx].vertex_index
        uvlayer.data[loopidx].uv=uvs[idx]

mat=bpy.data.materials.new("Terrania original color plus gentle physical shading")
mat.use_nodes=True
nodes=mat.node_tree.nodes
nodes.clear()
out=nodes.new("ShaderNodeOutputMaterial")
tex=nodes.new("ShaderNodeTexImage")
tex.image=img
tex.interpolation='Linear'
tex.extension='CLIP'
emission=nodes.new("ShaderNodeEmission")
emission.inputs["Strength"].default_value=1.0
pbr=nodes.new("ShaderNodeBsdfPrincipled")
pbr.inputs["Roughness"].default_value=1.0
mix=nodes.new("ShaderNodeMixShader")
mix.inputs[0].default_value=0.14  # color fidelity > stylistic lighting
links=mat.node_tree.links
links.new(tex.outputs["Color"],emission.inputs["Color"])
links.new(tex.outputs["Color"],pbr.inputs["Base Color"])
links.new(emission.outputs[0],mix.inputs[1])
links.new(pbr.outputs[0],mix.inputs[2])
links.new(mix.outputs[0],out.inputs["Surface"])
mesh.materials.append(mat)

world=bpy.context.scene.world
world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(0.6,0.65,0.6,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=1.0
bpy.ops.object.light_add(type='AREA',location=(-4,3,7))
light=bpy.context.object
light.name='light matching current Terrania northwest'
light.data.energy=350
light.data.shape='DISK'
light.data.size=7

bpy.ops.object.camera_add(location=(0,0,18))
camera=bpy.context.object
camera.rotation_euler=(Vector((0,0,0))-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.type='ORTHO'
camera.data.ortho_scale=HEIGHT*1.03
bpy.context.scene.camera=camera

scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=32
scene.cycles.use_denoising=False
for layer in scene.view_layers:
    layer.cycles.use_denoising=False
scene.render.resolution_x=1050
scene.render.resolution_y=790
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.film_transparent=True
scene.view_settings.view_transform='Standard'
scene.view_settings.look='Medium High Contrast' if False else 'Medium High Contrast' if False else 'Medium High Contrast' if False else 'Medium High Contrast' if False else 'Medium High Contrast'
# Avoid extra image contrast that would alter the in-game palette.
scene.view_settings.look='Medium High Contrast' if False else 'Medium High Contrast' if False else 'Medium High Contrast' if False else 'Medium High Contrast' if False else 'Medium High Contrast' if False else 'Medium High Contrast' if False else 'Medium High Contrast'
# Set compatible exact look available across Blender versions.
try:
    scene.view_settings.look='Medium High Contrast'
    scene.view_settings.look='Medium High Contrast' if False else 'None'
except TypeError:
    scene.view_settings.look='Medium High Contrast'
scene.view_settings.view_settings_error = False if False else None
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
output=Path(args[0]) if args else Path('/tmp/terrania-reference-prerender.png')
output.parent.mkdir(parents=True,exist_ok=True)
scene.render.filepath=str(output)
bpy.ops.render.render(write_still=True)
print(f'TERRANIA_REFERENCE_PRERENDER: {output}, input={REFERENCE}, crop={CROP}, mesh={nx}x{ny}')
