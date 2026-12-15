"""Tritão de fantasia em quatro direções, com cauda, placas de escama e adereço de coral."""
import os
import shutil
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kit import *
from mathutils import Matrix
from pathlib import Path

R = recipe('tide-hunter-triton')
A = parse_args(R['render']['resolution'], R['render']['samples'])
M = materials(R)
root = empty('Tritão',(0,0,0))
body = empty('Tronco',(0,0,0),root)
grip = empty('Tridente e mão',(0,0,0),body)

def sp(n,p,s,k,rot=(0,0,0),par=body,sub=3):
    return local(sphere(n,p,s,M[k],sub=sub,rot=rot),par)

def local(ob, parent):
    ob.parent=parent
    ob.matrix_parent_inverse=Matrix.Identity(4)
    return ob

def pipe(n,pts,r,k,p=body):
    return local(tube(n,pts,r,M[k],res=8),p)

def fan(n,pts,faces,k,p=body):
    mesh=bpy.data.meshes.new(n)
    mesh.from_pydata(pts,[],faces);mesh.update();mesh.materials.append(M[k])
    ob=bpy.data.objects.new(n,mesh);bpy.context.scene.collection.objects.link(ob);local(ob,p)
    md=ob.modifiers.new('Membrana','SOLIDIFY');md.thickness=.027
    md=ob.modifiers.new('Borda suave','BEVEL');md.width=.015;md.segments=2
    for f in mesh.polygons:f.use_smooth=True
    return ob

def crest(n,p,v,w,k,par=body):
    v=Vector(v);b=Vector(p);u=v.normalized()
    x=u.cross((0,1,0)).normalized()*w;y=u.cross(x.normalized())*w*.63
    pts=[b,b+v]+[b+v*.24+p for p in (x,y,-x,-y)]
    faces=[(0,2+(i+1)%4,2+i) for i in range(4)]+[(1,2+i,2+(i+1)%4) for i in range(4)]
    return fan(n,pts,faces,k,par)

# Tronco forte e ventre estreito; a cauda inicia sem uma emenda aparente.
sp('quadril',(0,.07,1.06),(.51,.40,.52),'skin')
sp('torso',(0,.01,1.74),(.69,.42,.85),'dark')
sp('peito',(0,-.09,2.11),(.76,.43,.45),'skin',sub=4)
sp('garganta',(0,-.04,2.39),(.295,.27,.34),'sage')
sp('cinto de coral',(0,.0,1.19),(.56,.438,.128),'lapis')
for i in range(9):
    th=i*math.tau/9
    sp('placa do cinto',(.53*math.sin(th),-.42*math.cos(th),1.20),(.10,.060,.105),'shell',rot=(0,0,th),sub=2)
for row in range(4):
    z=2.15-row*.225
    for j in range(5):
        x=(j-2)*(.24-row*.013)+(.05 if row%2 else -.025)
        y=-.425+abs(x)*.235+row*.014
        sp('escama do peito',(x,y,z),(.143,.072,.158),'scale' if (j+row)%3 else 'fin',
           rot=(-.23,-.22*x,-.36*x),sub=2)
for j in range(4):
    sp('escama do dorso',(0,.407-j*.018,2.12-j*.19),(.26,.10,.143),'scale',sub=2)
sp('crânio',(0,-.058,2.83),(.48,.40,.55),'skin',rot=(-.10,0,0),sub=4)
sp('mandíbula',(0,-.22,2.56),(.36,.30,.27),'skin')
sp('nariz',(0,-.464,2.816),(.129,.121,.149),'sage',rot=(.22,0,0))
sp('boca',(0,-.472,2.602),(.176,.035,.036),'dark')
for side in [-1,1]:
    sp('órbita',(side*.235,-.387,2.898),(.173,.094,.114),'dark',rot=(0,side*.15,side*.24))
    sp('olho',(side*.238,-.471,2.891),(.113,.037,.055),'eye',rot=(0,side*.14,side*.19))
    sp('pupila',(side*.226,-.50,2.89),(.032,.015,.047),'dark',sub=2)
    sp('sobrancelha',(side*.23,-.423,2.983),(.170,.073,.061),'skin',rot=(0,-side*.25,side*.23))
    cheek=Vector((side*.40,-.10,2.78))
    for j in range(3):
        crest('friso de guelra',cheek+Vector((0,.037*j,-j*.08)),(side*(.21-.03*j),.14,.11-j*.045),.061,'finrib')
    hub=(side*.40,.015,2.85)
    tips=[(side*.61,.205,3.17),(side*.81,.23,3.04),(side*.745,.24,2.83),(side*.575,.25,2.65)]
    fan('barbatana da cabeça',[hub]+tips,[(0,i,i+1) for i in range(1,4)],'fin')
    for tip in tips: pipe('raio de guelra',[hub,tip],[.027,.012],'finrib')
    sp('ombreira',(side*.625,.0,2.145),(.26,.291,.217),'scale',rot=(0,side*.31,0))
    crest('crista da ombreira',(side*.68,.025,2.22),(side*.21,.045,.31),.14,'fin')
    crest('borda de coral',(side*.77,.04,2.22),(side*.13,.055,.20),.079,'shell')
for i in range(-3,4):
    crest('crista marinha',(i*.109,.067,3.223-abs(i)*.035),(i*.052,.16,.39-abs(i)*.037),.096,
          'crystal' if i%2 else 'finrib')

# Adereço fantástico com três pontas de água cristalizada. A mão e o adereço usam o mesmo pivô.
pipe('haste',[(-.30,.19,-1.17),(0,0,0),(.31,-.19,1.45)],[.052,.062,.062],'shaft',grip)
for z in (-1.11,-.20,.19,1.28):
    sp('anel da haste',(z*.214,-z*.132,z),(.092,.092,.104),'shell',par=grip)
c=Vector((.322,-.19,1.45)); across=Vector((.69,.724,0))
for j in [-1,0,1]:
    tiproot=c+across*(j*.29)+Vector((0,0,.17 if j else .38))
    if j:
        pipe('travessa de coral',[c,c+across*(j*.26)+Vector((0,0,.03)),tiproot],[.083,.058,.046],'metal',grip)
    else:
        pipe('dente central',[c,tiproot],[.075,.052],'metal',grip)
    crest('ponta prismática',tiproot,(j*.025,-.02,.34 if j else .43),.096,'crystal',grip)
sp('mão fechada',(0,0,0),(.17,.17,.155),'skin',par=grip)
for j in range(3):
    sp('dedo na haste',(.033+.028*j,-.10,.073-.061*j),(.100,.088,.043),'sage',par=grip,sub=2)
build(R)
parts=[]

def pose(ph,_=0):
    for o in parts:
        data=o.data
        bpy.data.objects.remove(o,do_unlink=True)
        if data.users==0:
            (bpy.data.curves if isinstance(data,bpy.types.Curve) else bpy.data.meshes).remove(data)
    parts.clear()
    s=math.sin(ph);q=math.cos(ph)
    body.location.z=.065*(1-q)
    body.rotation_euler.y=.047*s
    grip.location=(-1.05-.10*q,-.48-.12*s,1.80+.10*s)
    grip.rotation_euler=(.018*q,.042*s,.066*s)
    for i in (-1,1):
        elbow=Vector((i*(.82+.08*s*i),.01+i*.14*s,1.76+.068*q*i))
        palm=Vector(grip.location) if i==-1 else Vector((1.04+.069*q,-.23+.2*s,1.34-.14*s))
        parts.append(pipe('braço',[Vector((i*.56,.05,2.09)),elbow,palm],[.224,.170,.120],'skin'))
        parts.append(sp('braçadeira',elbow.lerp(palm,.64),(.168,.169,.16),'scale'))
        if i==1:
            parts.append(sp('mão livre',palm,(.158,.140,.163),'skin'))
            for finger in range(3):
                p=palm+Vector((-.07+finger*.062,-.015,-.113))
                parts.append(sp('dedos livres',p,(.043,.078,.101),'sage',rot=(.35,0,0),sub=2))
    pts=[(0,.04,1.12),(.016,.27,.71),(.24+.21*s,.70,.36),(.69+.42*s,1.26,.29),(1.03+.50*s,1.72,.46+.12*q)]
    rad=[.454,.378,.271,.18,.073]
    parts.append(pipe('cauda',pts,rad,'skin'))
    parts.append(pipe('ventre da cauda',[(x,y,z-r*.55) for (x,y,z),r in zip(pts,rad)],[r*.72 for r in rad],'sage'))
    tail=Vector(pts[-1])
    for side in [-1,1]:
        base=tail+Vector((side*.072,.024,0))
        tips=[tail+Vector(v) for v in ((side*.66,.54,.32),(side*.52,.82,.52),(side*.18,.53,.19),(side*.11,.34,.06))]
        parts.append(fan('lobo da barbatana',[base]+tips,[(0,i,i+1) for i in range(1,4)],'fin'))
        for tip in tips: parts.append(pipe('raio da cauda',[base,(base+tip)*.53,tip],[.033,.019,.009],'finrib'))

if A.mode in ('preview','walk'):
    sc=bpy.context.scene
    sc.cycles.samples=A.samples
    sc.render.resolution_x=sc.render.resolution_y=A.res
    for name,yaw in VIEWS:
        root.rotation_euler.z=yaw
        for i in range(R['render']['reviewFrames'] if A.mode=='walk' else 1):
            pose(i*math.tau/R['render']['reviewFrames'])
            bpy.context.view_layer.update()
            sc.render.filepath=f'{A.out}/{name}_{i:02d}.png'
            bpy.ops.render.render(write_still=True)
    if A.mode=='preview':
        root.rotation_euler.z=0;pose(0);bpy.context.view_layer.update()
        bpy.ops.wm.save_as_mainfile(filepath=str(Path('Tritao-Cacador-das-Mares.blend').resolve()))
elif A.mode == 'test':
    run(A, root, pose)
else:
    sc = bpy.context.scene
    sc.cycles.samples = A.samples
    sc.render.resolution_x = sc.render.resolution_y = A.res
    for name, yaw in VIEWS:
        root.rotation_euler.z = yaw
        for col, phase in enumerate(R['render']['phaseSamples']):
            pose(phase * math.tau / R['render']['reviewFrames'])
            bpy.context.view_layer.update()
            sc.render.filepath = f'{A.out}/{name}_{col}.png'
            bpy.ops.render.render(write_still=True)
        for col in (6, 7):
            shutil.copyfile(f'{A.out}/{name}_0.png', f'{A.out}/{name}_{col}.png')
