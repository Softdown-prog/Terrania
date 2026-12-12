"""Abutre Carniceiro do Sul no estúdio canônico do Terrania."""
import sys, math, random
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from kit import *
from mathutils import Matrix
R=recipe('carrion-vulture')
a=parse_args(R['render']['resolution'],R['render']['samples'])
root=empty('abutre-carniceiro',(0,0,0))
body=empty('peito e dorso',(0,.20,2.03),root)
head=empty('pescoço exposto e cabeça',(0,-.51,3.32),body)
tail=empty('cauda',(0,.92,1.67),body)
branch=empty('galho de repouso',(0,0,.14),root)
rng=random.Random(760)
M=materials(R)
back=M['back']
mid=M['mid']
cover=M['cover']
light=M['light']
ruff=M['ruff']
skin=M['skin']
skinShade=M['skinShade']
skinLight=M['skinLight']
beak=M['beak']
beakBase=M['beakBase']
iris=M['iris']
pupil=M['pupil']
glint=M['glint']
feet=M['feet']
claw=M['claw']
bark=M['bark']
wood=M['wood']
mark=M['mark']
def S(n,c,k,m,p=root,rot=(0,0,0),sub=3):
 return sphere(n,c,k,m,parent=p,rot=rot,sub=sub)
def T(n,pts,r,m,p=root):
 return tube(n,pts,r,m,parent=p,res=9)

def plume(name,start,end,width,depth,matl,p,out=(1,0,0)):
 # Curved flattened feather with a wide vane and tapered soft tip.
 A,B=Vector(start),Vector(end); d=(B-A).normalized()
 normal=Vector(out); normal=(normal-d*normal.dot(d)).normalized()
 side=d.cross(normal).normalized()
 verts=[]; polys=[]; edges=(.24,.76,1,.89,.64,.06)
 for j,(t,profile) in enumerate(zip((0.,.15,.34,.57,.78,1.),edges)):
  ctr=A.lerp(B,t)+normal*(depth*.70*math.sin(t*math.pi))
  for k in range(8):
   angle=k*math.tau/8
   verts.append(ctr+side*(width*profile*math.cos(angle))+normal*(depth*profile*math.sin(angle)))
 for j in range(5):
  for k in range(8):
   ii=(k+1)%8;polys.append((8*j+k,8*j+ii,8*(j+1)+ii,8*(j+1)+k))
 polys.extend([tuple(range(7,-1,-1)),tuple(range(40,48))])
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],polys);mesh.update()
 ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob);finish(ob,matl);P(ob,p)
 return ob

# Low, irregular branch belongs to the reference's resting pose, not to the bird.
T('galho bifurcado',[(-2.28,.13,.15),(-1.44,-.11,.25),(-.61,-.09,.25),(.28,.05,.28),(1.20,.22,.19),(2.31,.14,.11)],[.045,.144,.183,.182,.128,.025],bark,branch)
for i,pts in enumerate([[(.70,.10,.22),(1.19,-.40,.14),(1.68,-.53,.10)], [(-.49,-.10,.23),(-1.0,-.41,.17),(-1.29,-.72,.066)], [(-1.37,-.10,.25),(-1.50,.17,.33),(-1.66,.39,.55)]]):
 T('forquilha '+str(i),pts,[.102,.071,.022],bark,branch)
for i,(x,y,z) in enumerate([(-1.98,.02,.18),(2.19,.15,.118),(1.64,-.51,.10),(-1.24,-.68,.075),(-1.65,.378,.528)]):
 S(f'lenho{i}',(x,y,z),(.071,.061,.059),wood,branch,sub=2)
for i in range(12):
 x=rng.uniform(-1.51,1.22); y=-.19+.092*x+rng.uniform(-.034,.015); z=rng.uniform(.215,.325)
 T(f'grão do galho {i}',[(x-.18,y,z),(x,y-.022,z+.019),(x+.21,y+.015,z-.01)],[.009,.025,.006],mark if i%2==0 else wood,branch)
# Hunched chest and back, bald head leaning forward, and a broad layered tail.
S('dorso arqueado',(0,.15,2.18),(.79,1.09,1.08),back,body,rot=(-.18,0,0),sub=4)
S('peito',(0,-.35,2.14),(.75,.72,.95),mid,body,rot=(.18,0,0),sub=4)
for i in range(9):
 f=i-4
 plume(f'timoneira {i}',(f*.07,.63,1.77),(f*.128,2.07-abs(f)*.063,1.04-abs(f)*.026),.13,.049,back if i%3 else mid,tail,(0,0,1))
for row in range(3):
 for j in range(7):
  x=(j-3)*.18; y=-.99+abs(j-3)*.036+row*.064; z=2.56-row*.27+abs(j-3)*.034
  plume(f'pluma peitoral {row} {j}',(x,y+.06,z+.21),(x*1.04,y-.032,z-.23),.14,.054,mid if (j+row)%3 else cover,body,(0,-1,0))
wings={}
for s in [-1,1]:
 p=wings[s]=empty(f'asa {s}',(s*.60,-.18,2.61),body)
 S(f'base da asa {s}',(s*.67,.35,2.05),(.39,.93,.71),mid,p,rot=(-.37,s*.20,0),sub=4)
 for i in range(9):
  x=s*(.79+.030*i); y=-.36+i*.12; z=2.14-i*.026
  plume(f'primária {s} {i}',(x,y,z),(s*(.64+.014*i),1.17+i*.077,1.11+i*.043),.129,.047,back if i<6 else mid,p,(s,.04,.24))
 for row in range(3):
  for i in range(7):
   x=s*(.79+.10*math.sin(i*math.pi/7)+.025*row)
   y=-.53+i*.154+row*.11
   z=2.67-row*.23-.023*i
   plume(f'cobertura {s} {row} {i}',(x,y,z),(x+s*.13,y+.44,z-.37),.133,.061,cover if (i+row)%3 else mid,p,(s,0,.29))
 if s<0: p.rotation_euler.z=.042
# Cream collar, fleshy forward S-neck, bare crown, and hooked dark bill.
ruffC=(0,-.47,2.94)
S('volume da gola',ruffC,(.61,.59,.37),ruff,body,sub=4)
for i in range(17):
 t=math.tau*i/17
 dx,dy=math.cos(t),math.sin(t)
 plume('ponta da gola '+str(i),(.34*dx,-.47+.33*dy,3.08),(.66*dx,-.47+.63*dy,2.69+rng.uniform(-.055,.095)),.142,.067,light if i%3 else ruff,body,(dx,dy,.31))
T('curva do pescoço',[(0,-.51,3.03),(0,-.47,3.27),(0,-.58,3.58),(0,-.92,3.77)],[.317,.278,.228,.232],skin,head)
S('crânio nu',(0,-.91,3.82),(.40,.46,.395),skin,head,rot=(.11,0,0),sub=4)
S('coroa rosada',(0,-.91,4.055),(.24,.31,.128),skinLight,head,sub=3)
S('cera',(0,-1.269,3.80),(.263,.24,.192),beakBase,head,sub=4)
T('gancho do bico',[(0,-1.333,3.806),(0,-1.56,3.765),(0,-1.68,3.621),(0,-1.624,3.535)],[.194,.170,.098,.009],beak,head)
T('mandíbula curta',[(0,-1.235,3.686),(0,-1.44,3.628),(0,-1.566,3.605)],[.151,.113,.013],beak,head)
legs={}
for s in [-1,1]:
 S(f'contorno do olho {s}',(s*.29,-1.16,3.898),(.137,.137,.124),skinShade,head)
 S(f'íris {s}',(s*.356,-1.221,3.901),(.071,.056,.074),iris,head)
 S(f'pupila {s}',(s*.396,-1.249,3.904),(.030,.022,.048),pupil,head)
 S(f'reflexo {s}',(s*.418,-1.253,3.928),(.015,.015,.014),glint,head,sub=2)
 S(f'narina {s}',(s*.202,-1.412,3.801),(.029,.048,.028),beak,head,sub=2)
 T(f'dobra frontal {s}',[(s*.19,-1.18,4.008),(s*.295,-1.15,4.025),(s*.369,-1.08,4.004)],[.022,.052,.015],skinLight,head)
 for i in range(3):
  T(f'dobra do pescoço {s} {i}',[(s*.18,-.76,3.26+i*.075),(s*.225,-.65,3.24+i*.075),(s*.24,-.52,3.21+i*.076)],[.017,.022,.011],skinShade,head)
 p=legs[s]=empty(f'perna {s}',(s*.31,-.064,1.035),root)
 T(f'tarso {s}',[(s*.33,-.035,1.28),(s*.38,.14,.82),(s*.40,-.03,.43)],[.145,.112,.088],feet,p)
 for j in [-1,0,1]:
  x=s*.405+j*.088
  T(f'dedo {s} {j}',[(s*.41,-.012,.435),(x,-.24,.389),(x+j*.071,-.36,.287)],[.073,.049,.027],feet,p)
  T(f'unha {s} {j}',[(x+j*.071,-.347,.302),(x+j*.077,-.386,.266),(x+j*.074,-.348,.224)],[.035,.021,.002],claw,p)
 T(f'dedo traseiro {s}',[(s*.43,.0,.435),(s*.45,.185,.402),(s*.52,.27,.315)],[.072,.055,.018],feet,p)

# Fold the outer wing rearward in repose, then swing out from the shoulder.
rest_z=body.location.z
rest_leg={s:p.location.z for s,p in legs.items()}
def flight(spread,elev,lift,flex,bank):
 body.location.z=rest_z+lift
 body.rotation_euler=(.075*flex,bank*.25,0)
 tail.rotation_euler.x=-.10*spread+.12*flex
 head.rotation_euler.x=-.075*flex
 for s,p in wings.items():
  fold=(.042 if s<0 else 0)*(1-spread)
  up=elev+bank*s
  turn=-s*1.50*spread+fold
  p.rotation_euler=(Matrix.Rotation(-s*up,3,'Y') @ Matrix.Rotation(turn,3,'Z')).to_euler('XYZ')
 for s,p in legs.items():
  p.location.z=rest_leg[s]+lift
  p.rotation_euler.x=1.03*flex+s*.035*spread

# Long flight primaries fan out underneath the existing folded coverts.
fans={}
for s,p in wings.items():
 base=(s*.91,.61,2.23)
 fan=fans[s]=empty(f'leque de voo {s}',base,p)
 for i in range(8):
  x=s*(.74+i*.067)
  y=.80+i*.027
  z=2.29-i*.057
  reach=2.95-i*.13
  plume(f'pena longa de voo {s} {i}',(x,y,z),(s*(.73+i*.19),reach,2.12-i*.077),.134,.035,back if i%3 else mid,fan,(s,.04,.40))
orig_flight=flight
def flight(spread,elev,lift,flex,bank):
 orig_flight(spread,elev,lift,flex,bank)
 for fan in fans.values():
  fan.scale=(.45+.55*spread,.03+.97*spread,.38+.62*spread)
  for f in fan.children:
   f.hide_render=spread<=0

# Coluna 0 é só repouso; 1–5 são um ciclo de voo sem carregar o galho.
# A altura do pulo e o movimento no mundo continuam vindo do jogo.
flight_cycle=((.96,.58,0,.55,.017),(.96,.10,0,.64,.038),(.83,-.61,0,.72,.01),
              (.86,-.33,0,.68,-.031),(.97,.27,0,.58,-.022))

def pose(phase,wind):
    perched = not wind and not phase
    for piece in branch.children:
        piece.hide_render=not perched
    if wind:
        # Inclina o corpo e projeta as garras para sinalizar o rasante.
        flight(.56+.42*wind,.67-.78*wind,-.08,-.11-.25*wind,.026*wind)
        body.rotation_euler.x=-.06-.21*wind
        head.rotation_euler.x=.08*wind
    elif perched:
        flight(0,0,0,0,0)
    else:
        flight(*flight_cycle[(round(phase*6/math.tau)-1)%5])

build(R)
run(a,root,pose)
