"""Protótipo isolado: recorte de terreno verde em Blender, sem integração com Terrania.
Executar: blender -b -t 2 --python experiments/world-prerender/green_slice.py -- /tmp/terrania-green-slice.png
"""
import bpy
import math
import random
import sys
from pathlib import Path
from mathutils import Vector

SEED = 20261205
rng = random.Random(SEED)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

def material(name, rgb, roughness=1):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*rgb, 1)
    shader.inputs["Roughness"].default_value = roughness
    return mat

grass = material("grama natural", (0.19, 0.36, 0.13))
grass2 = material("grama clara", (0.29, 0.46, 0.18))
soil = material("terra da trilha", (0.40, 0.27, 0.16))
soil2 = material("terra batida clara", (0.52, 0.36, 0.22))
stone = material("pedra cinza", (0.33, 0.35, 0.33))
stone2 = material("pedra iluminada", (0.49, 0.50, 0.44))
trunk = material("casca", (0.28, 0.17, 0.09))
leaf = material("folhagem", (0.12, 0.29, 0.10))
leaf2 = material("folhagem iluminada", (0.22, 0.40, 0.13))
flower = material("flor", (0.80, 0.65, 0.19))

def cube(name, pos, scale, mat, bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    ob = bpy.context.object
    ob.name = name
    ob.dimensions = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ob.data.materials.append(mat)
    if bevel:
        mod = ob.modifiers.new("arestas suavizadas", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        ob.modifiers.new("normais", "WEIGHTED_NORMAL")
    return ob

def sphere(name, pos, scale, mat):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=pos)
    ob = bpy.context.object
    ob.name = name
    ob.scale = scale
    ob.data.materials.append(mat)
    return ob

def tree(x, y, size):
    cube("tronco", (x, y, size * 0.65), (size * 0.27, size * 0.27, size * 1.3), trunk, 0.06)
    for dx, dy, dz, radius in [(-0.28, 0, 1.7, 0.75), (0.3, 0.1, 1.8, 0.68), (0, -0.18, 2.25, 0.78)]:
        sphere("copa", (x + dx*size, y + dy*size, dz*size), (radius*size, radius*size, 0.57*size), leaf if dx < 0 else leaf2)

# O recorte é um cenário de comparação, não uma extração exata do gerador procedural.
# Base 12x12 unidades, caminho atravessando a área; objetos distribuídos por semente fixa.
cube("base 12x12", (0, 0, -0.16), (12, 12, 0.32), grass, 0.12)
for i in range(12):
    for j in range(12):
        x, y = i - 5.5, j - 5.5
        if abs(y - 0.22*x) < 1.25:
            cube("trilha", (x, y, 0.018), (1.02, 1.02, 0.035), soil if (i+j)%3 else soil2, 0.08)
        elif rng.random() < 0.42:
            sphere("tufo baixo", (x+rng.uniform(-0.3,0.3), y+rng.uniform(-0.3,0.3), 0.08), (0.16,0.12,0.09), grass2)
for x,y,s in [(-4.5,3.6,0.95),(-3.0,4.5,0.8),(3.8,4.0,1.05),(4.5,-3.4,0.85),(-4.3,-3.6,0.9)]:
    tree(x,y,s)
for x,y,s in [(-2.7,-3.7,0.48),(2.7,2.8,0.65),(4.2,0.1,0.4)]:
    sphere("rocha", (x,y,s*0.35), (s,s*0.75,s*0.65), stone)
    sphere("faceta clara", (x-0.08,y+0.07,s*0.67), (s*0.48,s*0.35,s*0.13), stone2)
for _ in range(22):
    x,y = rng.uniform(-5.5,5.5),rng.uniform(-5.5,5.5)
    if abs(y-0.22*x)>1.6:
        sphere("flor", (x,y,0.1), (0.07,0.07,0.09), flower)

world = bpy.context.scene.world
world.color = (0.22,0.22,0.22)
bpy.ops.object.light_add(type="AREA", location=(-4,-6,11))
light=bpy.context.object
light.name="sol noroeste"
light.data.energy=1600
light.data.shape="DISK"
light.data.size=7
bpy.ops.object.camera_add(location=(15,-19,20))
camera=bpy.context.object
target=Vector((0,0,0))
camera.rotation_euler=(target-camera.location).to_track_quat("-Z","Y").to_euler()
camera.data.type="ORTHO"
camera.data.ortho_scale=20
bpy.context.scene.camera=camera
scene=bpy.context.scene
scene.render.engine="CYCLES"
scene.cycles.samples=64
# Ubuntu repository Blender may be built without OpenImageDenoiser.
# Disable denoising explicitly to keep the isolated preview runnable.
scene.cycles.use_denoising = False
for view_layer in scene.view_layers:
    view_layer.cycles.use_denoising = False
scene.render.resolution_x=1024
scene.render.resolution_y=1024
scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.render.image_settings.color_mode="RGBA"
scene.render.film_transparent=True
scene.view_settings.view_transform="AgX"
args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
output=Path(args[0]) if args else Path("/tmp/terrania-green-slice.png")
output.parent.mkdir(parents=True,exist_ok=True)
scene.render.filepath=str(output)
bpy.ops.render.render(write_still=True)
print(f"Protótipo isolado exportado: {output}")
