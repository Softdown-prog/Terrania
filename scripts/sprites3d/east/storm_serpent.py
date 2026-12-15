"""Serpente do Leste; as placas e cristais acompanham um único eixo flexível."""
import os
import shutil
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kit import *
from mathutils import Matrix
R = recipe('storm-serpent')
A = parse_args(R['render']['resolution'],R['render']['samples'])
m = materials(R)
root = empty('raiz', (0,0,0))
head = empty('cabeça',(0,0,0),root)

def sp(name, xyz, scl, material, p=head, rot=(0,0,0)):
    return sphere(name,xyz,scl,m[material],sub=3,rot=rot,parent=p)

def shard(name, base, vec, width, material, parent):
    v=Vector(vec); u=v.normalized()
    sx=Vector((1,0,0)).cross(u).normalized()
    sy=u.cross(sx)
    b=Vector(base)
    pts=[b,b+v]+[b+v*.28+width*d for d in (sx,sy,-sx,-sy)]
    faces=[(0,2+(i+1)%4,2+i) for i in range(4)] + [(1,2+i,2+(i+1)%4) for i in range(4)]
    me=bpy.data.meshes.new(name); me.from_pydata(pts,[],faces); me.materials.append(m[material])
    ob=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(ob); ob.parent=parent
    return ob

sp('crânio',(0,-.12,.04),(.45,.47,.28),'skin')
sp('focinho',(0,-.49,.005),(.28,.31,.145),'sapphire')
sp('maxilar',(0,-.35,-.13),(.29,.34,.105),'belly',rot=(.08,0,0))
sp('linha da boca',(0,-.48,-.068),(.30,.25,.027),'dark')
for s in [-1,1]:
    sp('órbita',(s*.30,-.27,.145),(.124,.15,.09),'dark')
    sp('olho',(s*.365,-.31,.152),(.070,.082,.052),'eye')
    sp('pupila',(s*.401,-.345,.151),(.023,.032,.045),'dark')
    sp('sobrancelha',(s*.31,-.25,.218),(.145,.172,.077),'sapphire',rot=(0,-s*.22,-s*.15))
    sp('narina',(s*.16,-.697,.067),(.047,.036,.022),'dark')
    shard('presa',(s*.19,-.59,-.065),(s*.015,-.026,-.147),.041,'fang',head)
    shard('barbatana craniana',(s*.30,.02,.119),(s*.33,.35,.24),.13,'purple',head)
shard('cristal frontal',(0,-.161,.235),(.015,.18,.39),.135,'purple',head)
shard('cristal dorsal da cabeça',(0,.143,.228),(.012,.28,.30),.10,'ice',head)
build(R)
parts=[]

def smooth(a,b,t):
    x=max(0,min(1,(t-a)/(b-a)))
    return x*x*(3-2*x)

def rad(t):
    return .025+.28*smooth(0,.32,t)-.105*smooth(.68,1,t)

def pos(t,ph):
    return Vector(((.87-.38*t)*math.sin(t*9.5-1.15-ph)+.30*(1-t),
                   1.91-3.38*t+.20*math.sin(t*5)+.59*smooth(.67,1,t),
                   rad(t)*.87+1.78*smooth(.50,1,t)+.06*smooth(.28,.66,t)*math.sin(t*10-ph)))

def pose(ph,_=0):
    for ob in parts: bpy.data.objects.remove(ob,do_unlink=True)
    parts.clear()
    n=35; pts=[pos(i/(n-1),ph) for i in range(n)]; rs=[rad(i/(n-1)) for i in range(n)]
    for name,coords,rr,mat in [
        ('coluna',pts,rs,'skin'),
        ('ventre',[p-Vector((0,0,r*.45)) for p,r in zip(pts,rs)],[r*.76 for r in rs],'belly')]:
        ob=tube(name,coords,rr,m[mat],res=7); ob.parent=root; ob.matrix_parent_inverse=Matrix.Identity(4);parts.append(ob)
    for i in range(5,33,2):
        p=pts[i]; r=rs[i]; tangent=(pts[i+1]-pts[i-1]).normalized()
        across=Vector((-tangent.y,tangent.x,0)).normalized()
        if i in (7,11,15,19,23,27,31):
            s=1 if i%8==3 else -1
            p=p+across*s*r*.26+Vector((0,0,r*.72))
            v=Vector((s*.065,.13,.27+(i/32)*.22))
            parts.append(shard('cristal ao longo da espinha',p,v,r*.47,'ice' if s>0 else 'purple',root))
    p=pts[-1]; d=pts[-1]-pts[-3]
    head.location=p
    head.rotation_euler=(.12+math.atan2(d.z,math.hypot(d.x,d.y))*.25,0,math.atan2(d.x,-d.y))

def atlas():
    """Amostra o GIF aprovado sem espelhar; as duas colunas de preparo não animam o corpo."""
    sc = bpy.context.scene
    sc.cycles.samples = A.samples
    sc.render.resolution_x = sc.render.resolution_y = A.res
    phases = R['render']['phaseSamples']
    for name, yaw in VIEWS:
        root.rotation_euler.z = yaw
        for col, phase in enumerate(phases):
            pose(phase * math.tau / R['render']['reviewFrames'])
            bpy.context.view_layer.update()
            sc.render.filepath = f'{A.out}/{name}_{col}.png'
            bpy.ops.render.render(write_still=True)
        for col in (6, 7):
            shutil.copyfile(f'{A.out}/{name}_0.png', f'{A.out}/{name}_{col}.png')


if A.mode == 'test':
    run(A, root, pose)
else:
    atlas()
