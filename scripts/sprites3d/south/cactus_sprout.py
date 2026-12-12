"""Brotinho do Sul para Terrania, quatro vistas CH Blender. Render via kit compartilhado."""
import sys, pathlib, math, random
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
from kit import *
R=recipe('cactus-sprout')
a=parse_args(default_res=R['render']['resolution'],default_samples=R['render']['samples'])
root=empty('brotinho-do-sul',(0,0,0));rng=random.Random(604)
M=materials(R)
jade, rib, furrow, pad, root_mat, areole, spine, dark, honey, spark, pink, rose, petal_light, gold = (M[k] for k in ('jade', 'rib', 'furrow', 'pad', 'root_mat', 'areole', 'spine', 'dark', 'honey', 'spark', 'pink', 'rose', 'petal_light', 'gold'))

def S(name,xyz,scale,matl,rot=(0,0,0),sub=3):
 return sphere(name,xyz,scale,matl,sub=sub,parent=root,rot=rot)
def T(name,pts,radii,matl):
 return tube(name,pts,radii,matl,parent=root,res=8)

# Trunk and upper crown, with shallow continuous ribs following the 3D contours.
def body_radius(z):
 return math.sqrt(max(0,1-((z-1.72)/1.52)**2))
S('tronco abaulado',(0,0,1.72),(.91,.71,1.52),jade,sub=4)
S('coroa suave',(0,-.025,2.97),(.67,.53,.56),jade,sub=4)
for i in range(10):
 angle=math.tau*i/10
 pts=[]
 for j in range(15):
  z=.42+(2.96-.42)*j/14;rr=body_radius(z)
  pts.append((.893*rr*math.cos(angle),.708*rr*math.sin(angle),z))
 T(f'nervura_{i}',pts,[.024+.047*math.sin(math.pi*j/14)**.72 for j in range(15)],rib if i%3 else pad)
 for j,z in enumerate((.80,1.29,1.80,2.29,2.69)):
  if math.sin(angle)<-.7 and z>2.22:continue
  rr=body_radius(z); x=.92*rr*math.cos(angle); y=.74*rr*math.sin(angle)
  S(f'areola_{i}_{j}',(x,y,z),(.041,.039,.041),areole,sub=2)
  if (i+j)%2==0:
   for k,sz in enumerate((.03,.115)):
    dz=(.05 if j%2 else -.05)+k*.07; dx=.11*math.cos(angle);dy=.11*math.sin(angle)
    T(f'espinho_{i}_{j}_{k}',[(x,y,z),(x+dx*sz/.115,y+dy*sz/.115,z+dz*.53),(x+dx*(.8+sz/.115),y+dy*(.8+sz/.115),z+dz)],[.017,.012,.002],spine)
# Grounded root feet and raised cactus pads; one taller than the other, never mirrored.
for s,yy in [(-1,.06),(1,-.02)]:
 T(f'raiz_{s}',[(s*.34,yy,.53),(s*.58,yy-.06,.23),(s*.84,yy-.11,.095)],[.27,.22,.104],root_mat)
 S(f'apoio_{s}',(s*.65,yy-.13,.15),(.34,.265,.155),jade)
 h=.12 if s<0 else -.02
 T(f'braco_{s}',[(s*.62,.06,1.36),(s*1.08,.045,1.57+h),(s*1.38,.05,2.06+h)],[.27,.32,.28],jade)
 S(f'penca_{s}',(s*1.43,.045,2.29+h),(.39,.287,.58),pad,rot=(0,s*.18,.025),sub=4)
 T(f'rib_broto_{s}',[(s*1.27,-.17,1.97+h),(s*1.44,-.251,2.28+h),(s*1.49,-.17,2.66+h)],[.027,.039,.015],rib)
 for j,(xx,zz) in enumerate(((1.18,2.31),(1.48,2.78),(1.62,2.55),(1.72,2.24),(1.54,1.94))):
  sign=(-1 if j==0 else 1)
  pt=(s*xx,-.070 if j!=1 else -.02,zz+h)
  S(f'areola_broto_{s}_{j}',pt,(.041,.041,.041),areole,sub=2)
  T(f'espinho_broto_{s}_{j}',[pt,(s*(xx+.10*sign),pt[1]-.045,pt[2]+.086),(s*(xx+.22*sign),pt[1]-.083,pt[2]+.17)],[.025,.014,.002],spine)
# Face on -Y, left as an uncluttered area below the flower.
for s in (-1,1):
 S(f'olho_{s}',(s*.245,-.507,2.97),(.145,.078,.165),dark)
 S(f'iris_{s}',(s*.245,-.581,2.995),(.088,.022,.107),honey)
 S(f'pupila_{s}',(s*.253,-.599,3.001),(.041,.009,.068),dark)
 S(f'ponto_luz_{s}',(s*.243-.022,-.609,3.046),(.020,.008,.021),spark,sub=2)
T('boca pequena',[(-.15,-.513,2.735),(0,-.558,2.701),(.15,-.514,2.735)],[.021,.022,.021],furrow)
# Raised radially arranged petals; pollen sits inside the open corolla.
S('cálice',(0,-.054,3.46),(.265,.264,.18),rib)
for ring,n in [(0,9),(1,7)]:
 for i in range(n):
  th=math.tau*(i+.34*ring)/n;c=math.cos(th);s=math.sin(th)
  z=3.49+ring*.14
  T(f'petala_{ring}_{i}',[(.09*c,-.065+.09*s,z),((.29-ring*.065)*c,-.065+(.29-ring*.065)*s,z+.10),((.48-ring*.12)*c,-.065+(.48-ring*.12)*s,z+.23+(.045 if i%2 else 0))],[.045,.108-ring*.019,.014],(pink if i%2 else rose) if not ring else petal_light)
S('miolo dourado',(0,-.065,3.70),(.161,.152,.120),gold)
for i in range(12):
 th=math.tau*i/12;r=.126 if i%3 else .078
 S(f'polen{i}',(r*math.cos(th),-.065+r*math.sin(th),3.78+rng.uniform(-.01,.018)),(.022,.023,.037),gold if i%2 else areole,sub=2)
# Small, readable offsets: compress, take off, hang briefly, then absorb contact.
arm={}
for side in (-1,1):
 direction=str(side)
 p=empty(f'articulacao_{direction}',(side*.69,.06,1.39),root)
 arm[side]=p
 prefixes=tuple(f'{prefix}_{direction}' for prefix in ('braco','penca','rib_broto'))
 for ob in tuple(bpy.context.scene.objects):
  if ob.name in prefixes or ob.name.startswith((f'areola_broto_{direction}_',f'espinho_broto_{direction}_')):
   P(ob,p)
bloom=empty('articulacao_flor',(0,-.054,3.46),root)
for ob in tuple(bpy.context.scene.objects):
 if ob.name in ('miolo dourado','cálice') or ob.name.startswith(('petala_','polen')):
  P(ob,bloom)
# No jogo, monsterPose fornece a altura do pulo. No atlas ficam só
# compressão, recuperação, balanço dos brotos e atraso da flor.
POSES=((1,0,0,0), (1.045,.23,-.09,-.027), (.986,.13,.09,.014),
       (.92,-.11,-.065,.031), (.96,-.045,-.032,.014), (.99,.025,.025,0))
def pose(ph, wind):
 j=round(ph*6/math.tau)%6
 stretch,swing,lag,tilt=POSES[j]
 if wind:
  stretch,swing,lag,tilt=1.0+.06*wind,.38*wind,-.13*wind,-.07*wind
 root.scale=(1+(1-stretch)*.42,1+(1-stretch)*.31,stretch)
 root.rotation_euler.x=tilt
 for side in (-1,1):
  arm[side].rotation_euler=(swing*.32,-side*swing*(1.12 if side<0 else .90),.14*swing*side)
 bloom.rotation_euler=(lag,lag*.42,0)

build(R)
run(a,root,pose)
