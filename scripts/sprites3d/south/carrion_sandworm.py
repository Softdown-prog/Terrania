import sys, math
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from kit import *
a=parse_args(444,48)
R=recipe('carrion-sandworm')
root=empty('Verme da Areia Carniceiro',(0,0,0))
mats=materials(R)
shell,ridge,valley,accent,fang,gum,inside,lip=(mats[k] for k in ('shell','ridge','valley','accent','fang','gum','inside','lip'))
rng=random.Random(51)
points=[(.18,2.35,.23),(.38,1.94,.26),(.46,1.44,.32),(.33,.85,.49),(.10,.38,.79),(-.09,.16,1.34),(-.13,.12,1.97),(-.17,-.04,2.57),(-.21,-.46,3.19),(-.18,-.96,3.58),(-.11,-1.43,3.72)]
rad=[.10,.24,.35,.45,.60,.67,.65,.67,.78,.91,.96]
PTH=list(map(Vector,points))
def spline(seq,t):
 i=min(len(seq)-2,int(t)); u=t-i
 p,q,r,s=[seq[min(len(seq)-1,max(0,j))] for j in (i-1,i,i+1,i+2)]
 return .5*((2*q)+(-p+r)*u+(2*p-5*q+4*r-s)*u*u+(-p+3*q-3*r+s)*u*u*u)
def frame(t):
 c=spline(PTH,t); axis=(spline(PTH,min(10,t+.015))-spline(PTH,max(0,t-.015))).normalized()
 u=Vector((1,0,0));u=(u-axis*u.dot(axis)).normalized()
 return c,axis,u,axis.cross(u)
def rings(name, rows, mats, N=64, endcap=True, startcap=True):
 vs=[]; fs=[]; midx=[]
 for center,U,V,r,ratio,d,mi in rows:
  for k in range(N):
   ang=math.tau*k/N
   distort=1+d*(.62*math.cos(9*ang)+.38*math.sin(5*ang+.9))
   vs.append(center+(U*math.cos(ang)+V*(math.sin(ang)*ratio))*r*distort)
 for j in range(len(rows)-1):
  for k in range(N):
   jp=j*N; n=(k+1)%N
   fs.append((jp+k,jp+n,jp+n+N,jp+k+N));midx.append(rows[j][6])
 if startcap:fs.append(tuple(reversed(range(N))));midx.append(0)
 if endcap:fs.append(tuple(range(len(vs)-N,len(vs))));midx.append(0)
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(vs,[],fs);mesh.update()
 ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob);P(ob,root)
 for m in mats:ob.data.materials.append(m)
 for p,idx in zip(mesh.polygons,midx):p.use_smooth=True;p.material_index=idx
 return ob
# Overlapping plates ride on the darker, continuous underlying body.
rows=[]
for j in range(181):
 t=j/18;c,axis,u,v=frame(t);r=spline(rad,t);phase=(t*1.20)%1
 k=math.sin(math.pi*phase)**.9
 rr=r*(.82+.20*k+.042*math.exp(-((phase-.67)/.095)**2))
 mi=2 if phase<.12 or phase>.92 else 1 if .64<=phase<=.75 else 0
 rows.append((c,u,v,rr, .86 if t<8 else .86+.05*(t-8),.032,mi))
body = rings('corpo segmentado',rows,[shell,ridge,valley],endcap=False)
scutes=[]
# Dents/scutes spaced organically along the armored sides, not rings painted on a flat image.
for j in range(3,12):
 t=j/1.2+.35
 if t>9.6:break
 c,axis,u,v=frame(t); r=spline(rad,t)
 for s in (-1,1):
  ang=math.pi*(s*.20+.5) + rng.uniform(-.11,.11)
  loc=c+ (u*math.cos(ang)+v*.9*math.sin(ang))*r*.95
  ob = sphere('escama lateral',loc,(.058+.065*r,.091+.095*r,.040+.05*r),accent,parent=root,sub=2)
  scutes.append((ob,t,ob.matrix_world.copy()))
head=empty("Coroa e dentes",(0,0,0),root)
c,axis,u,v=frame(10)
rows=[]
for off,r,mi in [(-.19,.89,0),(-.10,.95,0),(.008,1.017,0),(.090,.987,0),(.105,.867,1),(.065,.765,1),(-.015,.722,1),(-.105,.685,2),(-.23,.633,2),(-.49,.49,2),(-.62,.27,2),(-.68,.01,2)]:
 rows.append((c+off*axis,u,v,r,.97,.055,mi))
P(rings('aro e garganta côncava',rows,[lip,gum,inside],90,startcap=False),head)
for row,n in [(0,9),(1,12)]:
 for k in range(n):
  th=math.tau*(k+row*.4)/n
  d=u*math.cos(th)+v*.97*math.sin(th)
  q=c+(1.0 if row==0 else .70)*d+axis*(.065 if row==0 else .005)
  l=(.27 if row==0 else .22)*rng.uniform(.82,1.20)
  length=(.37 if row==0 else .27)*rng.uniform(.88,1.11)
  end=q-d*l+axis*length
  tube('presa externa' if row==0 else 'dente interno',[q,q.lerp(end,.42)+d*.04,end],[.108 if row==0 else .071,.072 if row==0 else .041,.006],fang,parent=head,res=6)

from mathutils import Matrix
rest=PTH[:]
def matat(t):
 c,axis,u,v=frame(t)
 # Local radial axes and tangent; used for rigid scutes and mouth.
 return Matrix(((u.x,v.x,axis.x,c.x),(u.y,v.y,axis.y,c.y),(u.z,v.z,axis.z,c.z),(0,0,0,1)))
rest_frames=[matat(j/18).inverted() for j in range(181)]
localverts=[rest_frames[i//64] @ v.co.copy() for i,v in enumerate(body.data.vertices)]
scute_offsets=[(o,t,matat(t).inverted() @ m) for o,t,m in scutes]
head_base=matat(10).inverted()
scn=bpy.context.scene
def pose(phase, windup):
 global PTH
 PTH=[]
 for i,p in enumerate(rest):
  t=i/10
  base=min(1.,t*4)
  wave=math.sin(phase-7.8*t)
  lift=math.sin(phase-7.8*t-.92)
  reach=math.sin(phase-5.8*t+.6)
  # Cauda permanece rente à areia; a passada se propaga pelas placas.
  travel=1-windup
  PTH.append(p+Vector(((.15+.105*t)*base*wave*travel,
                       (.26*base*(1-.30*t))*reach*travel-.24*windup*t**4,
                       (.085*base+.13*t*t)*lift*travel-.64*windup*t**3)))
 T=[matat(j/18) for j in range(181)]
 coords=[v for i,p in enumerate(localverts) for v in (T[i//64] @ p)]
 body.data.vertices.foreach_set('co',coords)
 body.data.update()
 for o,t,M in scute_offsets:
  o.matrix_basis=matat(t) @ M
 head.matrix_basis=matat(10) @ head_base
 bpy.context.view_layer.update()

build(R)
run(a,root,pose)
