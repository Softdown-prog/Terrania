"""Slime inicial: candidato, sem musgo e sem alterar o bestiário."""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = recipe('slime')
a = parse_args(R['render']['resolution'], R['render']['samples'])
M = materials(R)
root = empty('root', (0, 0, 0))
gel = empty('gel motion', (0, 0, 0), root)
bpy.context.view_layer.update()

# Superfície única com a base larga e topo mole ligeiramente assimétrico.
profile = [(0.018, .32), (.04, .64), (.12, .84), (.29, .96), (.51, .98),
           (.74, .91), (.96, .77), (1.14, .60), (1.28, .40), (1.35, .20)]
n = 48
verts = [(0, 0, .018)]
for z, r in profile:
    for j in range(n):
        angle = math.tau * j / n
        lobes = 1 + .035 * math.cos(3 * angle + z) + .025 * math.sin(2 * angle - z)
        verts.append((.09 * z + r * lobes * math.cos(angle), -.045 * z + .79 * r * lobes * math.sin(angle), z))
verts.append((.12, -.065, 1.38))
faces = [(0, 1 + (j+1)%n, 1+j) for j in range(n)]
for i in range(len(profile)-1):
    for j in range(n):
        p, q = 1+i*n+j, 1+i*n+(j+1)%n
        faces.append((p,q,q+n,p+n))
faces += [(len(verts)-1, 1+(len(profile)-1)*n+j, 1+(len(profile)-1)*n+(j+1)%n) for j in range(n)]
mesh = bpy.data.meshes.new('gel body')
mesh.from_pydata(verts, [], faces)
mesh.update()
body = bpy.data.objects.new('gel body', mesh)
bpy.context.collection.objects.link(body)
body.parent = gel
body.data.materials.append(M['gel'])
mod = body.modifiers.new('soft contour', 'SUBSURF')
mod.levels = mod.render_levels = 2
for poly in mesh.polygons: poly.use_smooth = True

sphere('core', (.15, .04, .52), (.45,.31,.29), M['core'], parent=gel)
for i,(x,y,z,s) in enumerate(((-.45,-.31,.67,.11),(.43,-.28,.85,.09),(-.10,.14,.87,.09),(.49,.26,.49,.08),(.23,.09,1.08,.056),(-.59,.27,.36,.073))):
    sphere(f'bubble {i}', (x,y,z), (s,s,s), M['bubble'], sub=3, parent=gel)

for side in (-1,1):
    x=side*.34+.045
    sphere(f'eye {side}', (x,-.632,.73), (.19,.113,.204), M['eye'], sub=4, parent=gel)
    sphere(f'pupil {side}', (x+side*.025,-.733,.728), (.078,.037,.109), M['pupil'], sub=3, parent=gel)
    sphere(f'glint {side}', (x-.022,-.763,.769), (.025,.016,.028), M['glint'], sub=2, parent=gel)
mouth=sphere('mouth',(.02,-.738,.404),(.205,.071,.058),M['mouth'],sub=4,parent=gel)
build(R)
# Preenchimento exclusivo do Slime; não muda o estúdio usado pelo bestiário.
bpy.context.scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = R["render"]["ambientStrength"]

def pose(phase, wind):
    b = math.sin(phase) + .20 * math.sin(2*phase)
    air, land = max(0,b), max(0,-b)
    gel.location.z = .30*air
    gel.scale = (1-.10*air+.17*land+.15*wind, 1-.09*air+.13*land+.11*wind, 1+.18*air-.16*land-.19*wind)
    gel.rotation_euler.x = .14*wind
    mouth.scale.z = 1 + 1.14*wind

run(a,root,pose)
