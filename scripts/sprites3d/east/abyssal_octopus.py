"""Polvo Abissal: braços flexíveis, ventosas de verdade e manto com pintas."""
import os
import shutil
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kit import *
from mathutils import Matrix
from pathlib import Path

R = recipe('abyssal-octopus')
a = parse_args(R['render']['resolution'], R['render']['samples'])
m = materials(R)
root = empty('Polvo Abissal',(0,0,0))
body = empty('Manto e cabeça',(0,0,0),root)

def ball(name,xyz,scl,k,rot=(0,0,0),par=body,sub=3):
    return sphere(name,xyz,scl,m[k],sub=sub,parent=par,rot=rot)

ball('manto',(0,.17,1.48),(.83,.96,.91),'skin',(.25,0,0),sub=4)
ball('cabeça',(0,-.29,1.04),(.68,.65,.52),'violet',sub=4)
ball('membrana entre os braços',(0,.0,.62),(.80,.75,.34),'skin',sub=4)
for s in [-1,1]:
    ball('órbita',(.46*s,-.67,1.29),(.285,.195,.227),'seam',rot=(0,.20*s,.3*s))
    ball('íris',(.49*s,-.79,1.28),(.176,.10,.119),'eye')
    ball('pupila',(.516*s,-.864,1.27),(.120,.043,.040),'pupil',rot=(0,.09*s,.24*s))
    ball('reflexo',(.482*s,-.902,1.302),(.028,.020,.024),'glint',sub=2)
    ball('pálpebra de cima',(.46*s,-.69,1.44),(.293,.160,.090),'fin',rot=(0,.19*s,.36*s))
ball('sifão',(.55,.52,.91),(.26,.33,.18),'fin',(.20,.48,.20))
ball('abertura do sifão',(.70,.69,.88),(.105,.084,.080),'seam',(.15,.40,0))
# Pintas no manto, assentadas na mesma superfície curva.
tilt=Matrix.Rotation(.25,3,'X')
for j in range(29):
    z=.05+.92*(j+.5)/29
    th=.62+2.39996323*j
    x=math.sqrt(1-z*z)*math.cos(th);y=math.sqrt(1-z*z)*math.sin(th)
    p=Vector((0,.17,1.48))+tilt@Vector((x*.83,y*.96,z*.91))
    normal=(tilt@Vector((x/.83,y/.96,z/.91))).normalized()
    r=.035+.048*((j*.37)%1)
    ball(f'pinta{j:02d}',p-normal*.004,(r*1.18,r*.78,.024),'mint' if j%6==0 else 'spot',
         normal.to_track_quat('Z','Y').to_euler(),sub=2)

# Pequenas placas minerais no alto, como no desenho original.
for j in range(7):
    x=(j-3)*.176; y=.16+.09*math.cos(j*1.6)
    z=1.48+.91*math.sqrt(1-(x/.83)**2-(y/.96)**2)
    b=Vector((x,y+.17,z-.05)); v=Vector((x*.26,.10+(.10 if j%2 else 0),.18+.083*(1-abs(j-3)/3)))
    w=.083+.024*(j%2)
    pts=[b,b+v]+[b+v*.24+Vector(offset) for offset in [(w,0,0),(0,w,0),(-w,0,0),(0,-w,0)]]
    faces=[(0,2+(i+1)%4,2+i) for i in range(4)] + [(1,2+i,2+(i+1)%4) for i in range(4)]
    geo=bpy.data.meshes.new('Placa mineral');geo.from_pydata(pts,[],faces);geo.materials.append(m['crest' if j%2 else 'spot'])
    ob=bpy.data.objects.new('Placa mineral',geo);bpy.context.scene.collection.objects.link(ob);ob.parent=body

# Malha compartilhada das ventosas com um rebaixo escuro no centro.
verts=[];faces=[]; rings=[(.74,-.15),(1,0),(.88,.26),(.60,.25),(.51,.08)]
nside=12
for rad,z in rings:
    for k in range(nside):
        th=math.tau*k/nside
        verts.append((rad*math.cos(th),rad*math.sin(th),z))
for ring in range(len(rings)-1):
    for k in range(nside):
        q=(k+1)%nside
        faces.append((ring*nside+k,ring*nside+q,(ring+1)*nside+q,(ring+1)*nside+k))
faces.append(tuple((len(rings)-1)*nside+i for i in range(nside)))
cup=bpy.data.meshes.new('Ventosa em anel')
cup.from_pydata(verts,[],faces);cup.update()
cup.materials.append(m['mint']);cup.materials.append(m['seam'])
cup.polygons[-1].material_index=1
for f in cup.polygons[:-1]:f.use_smooth=True
build(R)
parts=[]

def arm_pos(i,t,ph):
    u=math.tau*(i+.40)/8
    lag=ph-(i%2)*math.pi-i*.30
    push=math.cos(lag)
    # A ponta avança no ar e volta perto do chão.
    radius=.38+(1.66+.18*math.sin(i*2.4)+.21*push)*t
    bend=(.20 if i%2 else -.13)*(t*t)+.25*math.sin(lag-2.7*t)*t+.25*math.sin(lag+i*.71)*t**4
    ang=u+bend
    lift=max(0,math.sin(lag))*.36*t*t
    curl=.18+.13*math.sin(i*1.76+lag*.80)
    z=.11+.56*(1-t)**2 +.22*math.sin(math.pi*t)+lift+curl*t**6
    return Vector((radius*math.cos(ang),radius*math.sin(ang),z))

def ar(i,t):
    return (.234+.018*math.sin(i*1.7))*(1-t)**.94+.031

def pose(ph,_unused=0):
    for ob in parts:
        data=ob.data
        bpy.data.objects.remove(ob,do_unlink=True)
        if isinstance(data,bpy.types.Curve) and data.users==0:bpy.data.curves.remove(data)
    parts.clear()
    body.location.z=.048*(1-math.cos(2*ph))
    body.rotation_euler.y=.047*math.sin(ph)
    for i in range(8):
        tvals=[j/13 for j in range(14)]
        ob=tube(f'braço {i+1}',[arm_pos(i,t,ph) for t in tvals],[ar(i,t) for t in tvals],
                m['skin' if i%2 else 'violet'],res=7)
        ob.parent=root;ob.matrix_parent_inverse=Matrix.Identity(4);parts.append(ob)
        for k in range(6):
            t=.25+k*.103; p=arm_pos(i,t,ph)
            direction=(arm_pos(i,t+.01,ph)-arm_pos(i,t-.01,ph)).normalized()
            side=direction.cross((0,0,1)).normalized()*(1 if i%2 else -1)
            for line in (0,1):
                v=(side*(.84 if line==0 else .53)+Vector((0,0,-.43 if line==0 else -.81))).normalized()
                rr=ar(i,t)*(.39 if line==0 else .32)
                item=bpy.data.objects.new(f'ventosa {i+1}.{k+1}.{line+1}',cup)
                bpy.context.scene.collection.objects.link(item)
                item.parent=root;item.location=p+v*ar(i,t)*.96
                item.rotation_euler=v.to_track_quat('Z','Y').to_euler()
                item.scale=(rr,rr,rr)
                parts.append(item)

if a.mode in ('walk','preview'):
    sc=bpy.context.scene
    sc.cycles.samples=a.samples
    sc.render.resolution_x=sc.render.resolution_y=a.res
    for name,yaw in VIEWS:
        root.rotation_euler.z=yaw
        for i in range(R['render']['reviewFrames'] if a.mode=='walk' else 1):
            pose(i*math.tau/R['render']['reviewFrames'])
            bpy.context.view_layer.update()
            sc.render.filepath=f'{a.out}/{name}_{i:02d}.png'
            bpy.ops.render.render(write_still=True)
    if a.mode=='preview':
        root.rotation_euler.z=0;pose(0);bpy.context.view_layer.update()
        bpy.ops.wm.save_as_mainfile(filepath=str(Path('Polvo-Abissal.blend').resolve()))
elif a.mode == 'test':
    run(a, root, pose)
else:
    sc = bpy.context.scene
    sc.cycles.samples = a.samples
    sc.render.resolution_x = sc.render.resolution_y = a.res
    for name, yaw in VIEWS:
        root.rotation_euler.z = yaw
        for col, phase in enumerate(R['render']['phaseSamples']):
            pose(phase * math.tau / R['render']['reviewFrames'])
            bpy.context.view_layer.update()
            sc.render.filepath = f'{a.out}/{name}_{col}.png'
            bpy.ops.render.render(write_still=True)
        for col in (6, 7):
            shutil.copyfile(f'{a.out}/{name}_0.png', f'{a.out}/{name}_{col}.png')
