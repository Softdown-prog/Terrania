"""Escorpião das Dunas: study using the canonical Terrania CH Blender studio."""
from pathlib import Path
import sys, math
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from kit import *
R=recipe('dune-scorpion')
a=parse_args(R['render']['resolution'],R['render']['samples'])
root=empty('Escorpião das Dunas',(0,0,0))
M=materials(R)
shell,edge,dark,belly,stripe,eye,tip=(M[key] for key in ('shell','edge','dark','belly','stripe','eye','tip'))
def S(name,xyz,sz,m=shell,p=root,rot=(0,0,0),sub=3):
 return sphere(name,xyz,sz,m,parent=p,rot=rot,sub=sub)
def T(name,pts,r,m=shell,p=root):
 return tube(name,pts,r,m,parent=p,res=9)
S('base do tronco',(0,.05,.91),(1.33,1.78,.66),belly,sub=4)
S('escudo cefálico',(0,-.77,1.05),(1.27,1.10,.68),shell,sub=4)
for i,(y,x,z,h) in enumerate(((-.03,1.26,1.16,.67),(.44,1.23,1.15,.65),(.88,1.10,1.13,.61),(1.25,.92,1.11,.54),(1.60,.68,1.08,.46),(1.86,.49,1.05,.38))):
 S(f'tergito {i}',(0,y,z),(x,.44 if i<4 else .37,h),shell,sub=4)
 for s in [-1,1]:
  T(f'friso {i} {s}',[(0,y+.23,z+h*.85),(s*x*.53,y+.26,z+h*.73),(s*x*.84,y+.18,z+h*.48),(s*x*.95,y+.05,z+h*.18)],[.025,.052,.04,.014],edge)
  S(f'pinta {i} {s}',(s*x*.58,y-.17,z+h*.76),(.075,.123,.029),stripe)
legs={}; pincers={}; fingers={}; tail=[]
for s in [-1,1]:
 T(f'sobrancelha {s}',[(s*.09,-1.69,1.31),(s*.33,-1.67,1.43),(s*.59,-1.60,1.38)],[.09,.115,.055],edge)
 for j in range(2):
  S(f'olho {s} {j}',(s*(.23+.15*j),-1.731+.031*j,1.203-.046*j),(.112-.023*j,.059,.076-.014*j),eye)
 T(f'mandíbula {s}',[(s*.25,-1.55,.96),(s*.37,-1.92,.85),(s*.30,-2.02,.72),(s*.12,-1.90,.71)],[.17,.142,.091,.012],dark)
 for i,(y,ky,fy) in enumerate(((-1.07,-1.07,-1.59),(-.47,-.29,-.36),(.19,.63,1.02),(.83,1.58,2.23))):
  ax=s*(1.02 if i<3 else .9)
  k=(s*(2.27+.12*i),ky,1.04+.034*i)
  f=(s*(3.30+(0.09 if i in (1,2) else 0)),fy,.075)
  pivot=empty(f'pata {s} {i}',(ax,y,.64),root)
  legs[s,i]=(pivot,abs(f[0]-ax))
  S(f'anca {s} {i}',(ax,y,.68),(.25,.23,.22),dark,pivot)
  T(f'fêmur {s} {i}',[(ax,y,.66),(s*1.61,(y+ky)*.5,.81),k],[.19,.209,.149],shell,pivot)
  S(f'joelho {s} {i}',k,(.157,.159,.143),edge,pivot)
  T(f'tíbia {s} {i}',[k,(s*2.83,(ky+fy)*.51,.62),(f[0]*.96,fy,.21),f],[.136,.108,.072,.038],dark,pivot)
  T(f'garra da pata {s} {i}',[(f[0]*.96,fy,.19),f,(f[0]+s*.147,fy-.049,.041)],[.071,.049,.01],dark,pivot)
 tall=.10 if s==1 else 0
 arm=empty(f'pinça {s}',(s*.9,-1.26,.90),root)
 pincers[s]=arm
 pts=[(s*.92,-1.24,.90),(s*1.83,-1.80,1.01),(s*2.52,-2.21,1.09+tall)]
 T(f'braço {s}',pts,[.30,.32,.28],shell,arm)
 S(f'cotovelo {s}',pts[1],(.31,.30,.29),edge,arm)
 S(f'palma {s}',(s*2.76,-2.62,1.10+tall),(.62,.75,.39),shell,arm,rot=(0,-s*.10,-s*.37),sub=4)
 T(f'crista da pinça {s}',[(s*2.42,-2.25,1.37+tall),(s*2.69,-2.55,1.474+tall),(s*2.96,-2.78,1.44+tall)],[.07,.094,.023],edge,arm)
 for name,pp,rr in (
  ('externa',[(3.10,-2.77,1.19),(3.41,-3.24,1.21),(3.41,-3.69,1.17),(3.16,-3.95,1.10),(2.96,-4.00,1.04)],[.34,.285,.218,.12,.007]),
  ('interna',[(2.55,-2.98,.98),(2.38,-3.37,.97),(2.41,-3.71,.99),(2.69,-3.86,1.03)],[.25,.207,.138,.008])):
  digit=arm
  if name=='interna':
   x,y,z=pp[0]
   digit=empty(f'articulação interna da pinça {s}',(x*s,y,z+tall),arm)
   fingers[s]=digit
  T(f'dedo {s} {name}',[(x*s,y,z+tall) for x,y,z in pp],rr,shell if name=='externa' else dark,digit)
 for j in range(3):
  T(f'dente {s} {j}',[(s*(3.23-.03*j),-3.21-.22*j,1.12+tall),(s*(3.02+.035*j),-3.33-.21*j,1.09+tall)],[.076,.006],edge,arm)
# A segmented tail sweeps behind the abdomen and hooks back over its body.
knots=[(0,1.83,1.09),(.02,2.39,1.35),(.10,2.72,2.02),(.18,2.63,2.80),(.29,2.19,3.49),(.32,1.54,3.99),(.29,.78,4.16),(.23,.17,4.04)]
knots=[(x+dx,y,z+h) for (x,y,z),dx,h in zip(knots,(0,.05,.35,.62,.86,.99,.84,.54),(0,.08,.22,.40,.62,.78,.87,.89))]
radii=[.44,.393,.365,.344,.319,.290,.247]
prev=root
for i,(p,q,r) in enumerate(zip(knots,knots[1:],radii)):
 parent=empty(f'vertebra {i}',p,prev)
 tail.append(parent)
 v=Vector(q)-Vector(p)
 mid=Vector(p)+v*.51
 rot=v.to_track_quat('Z','Y').to_euler()
 S(f'articulação da cauda {i}',p,(r*.79,r*.79,r*.80),dark,parent)
 S(f'placa da cauda {i}',mid,(r,r*.90,v.length*.60),shell,parent,rot,sub=4)
 cap=mid+v.normalized()*.15
 S(f'friso da cauda {i}',cap,(r*.94,r*.89,r*.42),edge,parent,rot)
 prev=parent
T('ferrão recurvado',[knots[-1],(.63,-.16,4.84),(.45,-.43,4.63),(.26,-.59,4.36),(.18,-.80,4.17)],[.246,.232,.171,.079,.008],tip,prev)
build(R)
def walk(turn):
 phase=math.tau*turn
 for (s,i),(p,reach) in legs.items():
  # Alternating sets of four points of support. Smooth lift only on recovery.
  t=(turn+.5*((i+(s>0))%2))%1
  duty=.57
  if t<duty:
   advance=.48-.96*t/duty
   rise=0
  else:
   u=(t-duty)/(1-duty)
   advance=-.48+.96*(u*u*(3-2*u))
   rise=.40*math.sin(math.pi*u)**1.65
  p.rotation_euler=(0,-s*math.asin(rise/reach),-s*math.asin(advance/reach))
 for s,p in pincers.items():
  lag=phase-.65+(math.pi if s<0 else 0)
  p.rotation_euler=(.050*math.sin(lag),.020*math.cos(lag),s*.083*math.sin(lag))
 for i,p in enumerate(tail):
  lag=phase-i*.34
  p.rotation_euler=(.012*math.sin(2*lag),.028*math.cos(lag),.022*math.sin(lag))


def pose(phase,wind):
 if not wind and phase:
  walk(phase/math.tau)
  for p in fingers.values():p.rotation_euler=(0,0,0)
  return
 for p,_ in legs.values():p.rotation_euler=(0,0,0)
 for s,p in pincers.items():
  p.rotation_euler=(.17*wind,0,-s*.17*wind)
  fingers[s].rotation_euler=(0,0,s*.33*wind)
 for i,p in enumerate(tail):
  # Raise the arch then bring the stinger down and forward over the body.
  p.rotation_euler=((-.09 if i<2 else .11)*wind, -.016*wind, -.025*wind)
run(a,root,pose)
