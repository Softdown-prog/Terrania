"""Diabrete de Miragem: fogo dourado, sem asas, render em quatro azimutes."""
import sys,math,random
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from kit import *
a=parse_args(306,48)
R=recipe('mirage-imp')
root=empty('Diabrete de Miragem',(0,0,0))
heart=empty('corpo flutuante',(0,0,1.8),root)
head=empty('rostinho de brasa',(0,-.06,2.54),heart)
tail=empty('cauda de chama',(0,.04,1.32),heart)
embers=empty('faíscas suspensas',(0,0,1.6),heart)
arms={};flames=[]
rng=random.Random(935)
def fire(name,colors,emit=.54,fade=True):
 m=mat(name,colors[0],rough=.44,coat=.12,spec=.29)
 nd=m.node_tree.nodes;lk=m.node_tree.links
 b=nd['Principled BSDF'];attr=nd.new('ShaderNodeAttribute');attr.attribute_name='flame_height'
 remap=nd.new('ShaderNodeValToRGB')
 rr=remap.color_ramp
 rr.elements[0].position=.0;rr.elements[0].color=(*colors[0],1)
 rr.elements[1].position=.92;rr.elements[1].color=(*colors[2],1)
 rr.elements.new(.32).color=(*colors[1],1)
 rr.interpolation='EASE';lk.new(attr.outputs['Fac'],remap.inputs[0])
 lk.new(remap.outputs[0],b.inputs['Base Color']);lk.new(remap.outputs[0],b.inputs['Emission Color'])
 b.inputs['Emission Strength'].default_value=emit
 if fade:
  fadeNode=nd.new('ShaderNodeValToRGB')
  fadeNode.color_ramp.elements[0].position=.78
  fadeNode.color_ramp.elements[1].position=1
  fadeNode.color_ramp.elements[0].color=(1,1,1,1)
  fadeNode.color_ramp.elements[1].color=(.025,.025,.025,1)
  lk.new(attr.outputs['Fac'],fadeNode.inputs[0]);lk.new(fadeNode.outputs[0],b.inputs['Alpha'])
 return m
def plain(label, key):
 config=dict(R['materials'][key]);config.pop('kind')
 return mat(label,config.pop('color'),**config)

def flame_material(label, key):
 spec=R['materials'][key]
 return fire(label,spec['temperatureRamp'],spec['flameStrength'])

orange=flame_material('chama âmbar', "orange")
burnt=flame_material('chama ocre e cobre', "burnt")
gold=flame_material('chama dourada clara', "gold")
cream=flame_material('língua de chama quente', "cream")
wisp=flame_material('cauda, brasa na ponta', "wisp")
body=plain('corpo em mel', "body")
hot=plain('mel claro em relevo', "hot")
edge=plain('contorno tostado', "edge")
socket=plain('cobre escuro nos olhos', "socket")
iris=plain('branco de fogo', "iris")
pupil=plain('pupila de carvão', "pupil")
coal=plain('sorriso em cobre', "coal")
spark=plain('faísca dourada', "spark")
sparkWarm=plain('faísca laranja', "sparkWarm")
def S(n,c,k,m,p=root,rot=(0,0,0),sub=3):
 return sphere(n,c,k,m,parent=p,rot=rot,sub=sub)
def T(n,pts,r,m,p=root):
 return tube(n,pts,r,m,parent=p,res=7)
def flame(n,pts,rs,depth,m,parent=heart,twist=.18):
 # Sweep oval ribbons into a closed 3D surface. A stored height controls its heat and alpha.
 PTS=list(map(Vector,pts))
 nsec=(len(PTS)-1)*8+1; sides=18
 def cubic(seq,t):
  i=min(len(seq)-2,int(t));u=t-i
  a,b,c,d=[seq[min(len(seq)-1,max(0,j))] for j in (i-1,i,i+1,i+2)]
  return .5*(2*b+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u)
 vs=[];fs=[];h=[]
 for j in range(nsec):
  u=j/(nsec-1);t=u*(len(PTS)-1);ctr=cubic(PTS,t)
  tangent=(cubic(PTS,min(len(PTS)-1,t+.01))-cubic(PTS,max(0,t-.01))).normalized()
  ax=Vector((1,0,0));ax=(ax-tangent*ax.dot(tangent)).normalized()
  ay=tangent.cross(ax);ang=twist*math.sin(u*math.pi)
  ax,ay=ax*math.cos(ang)+ay*math.sin(ang),ay*math.cos(ang)-ax*math.sin(ang)
  r=max(.004,cubic(rs,t))
  for k in range(sides):
   theta=k*math.tau/sides;w=1+.075*math.sin(theta*3+u*7)
   vs.append(ctr+w*r*(ax*math.cos(theta)+ay*depth*math.sin(theta)))
   h.append(u)
 for j in range(nsec-1):
  for k in range(sides):
   ll=(k+1)%sides;o=sides*j
   fs.append((o+k,o+ll,o+ll+sides,o+k+sides))
 fs.extend((tuple(reversed(range(sides))),tuple(range(len(vs)-sides,len(vs)))))
 mesh=bpy.data.meshes.new(n);mesh.from_pydata(vs,[],fs);mesh.update()
 ob=bpy.data.objects.new(n,mesh);bpy.context.collection.objects.link(ob);finish(ob,m);P(ob,parent)
 att=mesh.attributes.new(name='flame_height',type='FLOAT',domain='POINT');att.data.foreach_set('value',h)
 return ob

# A long S-shaped tongue of fire replaces legs without making the creature look grounded.
flame('cauda sinuosa',[(.01,.06,1.71),(.17,.085,1.18),(.275,.158,.84),(.015,.197,.57),(-.23,.29,.43),(-.24,.41,.69)],[.398,.327,.226,.146,.098,.008],.73,wisp,tail)
flame('faixa interna da cauda',[(.127,-.178,1.49),(.224,-.105,1.12),(.202,.009,.82),(-.008,.071,.63),(-.165,.140,.66)],[.107,.139,.095,.047,.007],.55,gold,tail)
S('peito de brasa',(0,.012,1.775),(.487,.402,.566),body,heart,rot=(-.13,0,.07),sub=4)
flame('núcleo dourado do peito',[(.015,-.353,1.27),(-.092,-.413,1.589),(.026,-.415,1.839),(.173,-.332,2.064)],[.041,.223,.184,.012],.31,gold,heart)
flame('espinha acesa',[(.13,.356,1.294),(.03,.441,1.663),(-.17,.458,1.92),(-.073,.365,2.185)],[.056,.276,.184,.007],.43,burnt,heart)
flame('reflexo dorsal',[(.04,.401,1.40),(-.026,.559,1.737),(-.117,.537,2.015),(.021,.443,2.258)],[.032,.123,.109,.01],.39,gold,heart)

# Arms and tiny knuckles retain an impish silhouette at game scale.
for s in (-1,1):
 ar=arms[s]=empty('braço flutuante '+str(s),(s*.36,.0,2.025),heart)
 T('braço curvo',[(s*.35,.012,2.034),(s*.543,-.057,1.872),(s*.735,-.19,1.667),(s*.98,-.405,1.70+s*.076)],[.148,.134,.107,.092],body,ar)
 S('mão âmbar',(s*.982,-.425,1.71+s*.076),(.154,.149,.134),hot,ar,rot=(-.19,.18*s,0))
 for j in range(3):
  z=1.681+s*.076+j*.048
  T('dedos curtos',[(s*1.00,-.418,z),(s*(1.08+j*.028),-.513,z+.015),(s*(1.146+j*.024),-.525,z+.037)],[.050,.039,.011],hot,ar)
 T('polegar',[(s*.908,-.447,1.735+s*.076),(s*.907,-.516,1.801+s*.076),(s*1.0,-.556,1.813+s*.076)],[.057,.042,.010],body,ar)
 pts=[(s*.40,.08,1.93),(s*.70,.16,2.27),(s*.86,.21,2.62), (s*(.75 if s<0 else .93),.31,2.94+(s+1)*.095),(s*(.81 if s<0 else .80),.36,3.19+(s+1)*.06)]
 pivot=empty('língua no ombro '+str(s),pts[0],heart);flames.append(pivot)
 flame('chama exterior do ombro',pts,[.226,.310,.221,.126,.009],.65,burnt if s<0 else orange,pivot)
 flame('contorno claro do ombro',[(x-s*.05,y-.18,z*.98) for x,y,z in pts[:-1]]+[(pts[-1][0]-s*.07,pts[-1][1]-.11,pts[-1][2]-.25)],[.106,.161,.125,.071,.003],.47,gold,pivot)
# Clear glowing eyes and a crooked grin, not human features or horns.
S('crânio de carvão aceso',(0,-.067,2.514),(.512,.414,.488),body,head,rot=(.05,.10,-.09),sub=4)
S('queixo compacto',(.013,-.257,2.276),(.342,.284,.212),hot,head,sub=4)
for s in (-1,1):
 x=s*.199+.007;y=-.405
 S('sombra da órbita',(x,y,2.561),(.170,.099,.104),socket,head,rot=(0,s*.21,-s*.25))
 S('olho luminoso',(x+.013,y-.070,2.558),(.111,.055,.061),iris,head,rot=(0,s*.23,-s*.28))
 S('pupila',(x+.042,y-.116,2.552),(.032,.019,.036),pupil,head,sub=2)
 T('borda da sobrancelha',[(s*.072,-.475,2.618),(s*.169,-.462,2.678),(s*.341,-.332,2.693)],[.034,.048,.016],edge,head)
 S('bochecha quente',(s*.262,-.386,2.421),(.137,.112,.101),hot,head,rot=(0,s*.24,s*.20))
S('nariz de brasa',(.040,-.467,2.467),(.109,.114,.084),hot,head)
T('sorriso torto',[(-.155,-.482,2.343),(-.056,-.543,2.311),(.082,-.539,2.310),(.194,-.480,2.367)],[.021,.035,.033,.012],coal,head)
S('dente de faísca',(.075,-.559,2.330),(.044,.019,.027),iris,head,sub=2)

# A true, layered flame crown instead of hair: asymmetrical, swept away from the face.
crown=[
 ([(-.256,.019,2.711),(-.50,.123,2.955),(-.67,.151,3.207),(-.615,.19,3.426),(-.71,.135,3.559)],[.257,.291,.226,.111,.007],orange),
 ([(-.12,.116,2.799),(-.21,.197,3.11),(-.48,.28,3.463),(-.382,.32,3.74),(-.49,.423,3.981)],[.309,.318,.256,.119,.006],gold),
 ([(.13,.127,2.81),(.30,.14,3.219),(.27,.19,3.495),(.016,.28,3.80),(.135,.36,4.085)],[.320,.34,.229,.135,.005],orange),
 ([(.338,.127,2.795),(.554,.162,3.085),(.648,.252,3.356),(.557,.361,3.614),(.737,.388,3.799)],[.255,.27,.216,.089,.006],burnt),
 ([(.059,.390,2.623),(.108,.543,2.953),(.158,.625,3.295),(.471,.62,3.569),(.366,.566,3.819)],[.328,.362,.257,.113,.005],burnt)
]
for j,(ps,rs,m) in enumerate(crown):
 pivot=empty('chama da coroa '+str(j),ps[0],head)
 flames.append(pivot)
 flame('arco de fogo '+str(j),ps,rs,.71,m,pivot,twist=(-1)**j*.29)
 if j!=4:
  qs=[(x*.97,y-.143-.024*j,z-.025) for x,y,z in ps]
  qs[-1]=(qs[-1][0]*.90,qs[-1][1]-.010,qs[-1][2]-.23)
  flame('centro luminoso '+str(j),qs,[x*.54 for x in rs],.56,cream if j in (1,3) else gold,pivot,twist=-.20)
 else:
  flame('veio dorsal de calor',[(x,y+.206,z) for x,y,z in ps],[x*.54 for x in rs],.42,gold,pivot)
# Scattered embers; each is genuinely in the scene, so depth/occlusion differ by direction.
sparks=[]
for j in range(13):
 th=math.tau*j/13+.22
 x=math.cos(th)*rng.uniform(.79,1.23);y=math.sin(th)*rng.uniform(.31,.65)
 z=.61+j*.244+rng.uniform(-.16,.16)
 r=rng.uniform(.027,.062)
 sparks.append(S('brasa solta '+str(j),(x,y,z),(r*.81,r*.59,r*1.52),spark if j%3 else sparkWarm,embers,rot=(.23,.21*math.cos(th),.15),sub=2))


# Per-vertex flame deformation leaves the bases attached to their pivot.
phase_for={o.name:k for k,o in enumerate(flames)}
def tracks():
 for o in tuple(bpy.context.scene.objects):
  if o.type!='MESH' or (att:=o.data.attributes.get('flame_height')) is None:continue
  yield o,[v.co.copy() for v in o.data.vertices],[q.value for q in att.data],phase_for.get(o.parent.name, -1)
flame_tracks=list(tracks())
ember_state=[(o,o.location.copy(),o.scale.copy(),rng.random()) for o in sparks]
origin=heart.location.copy()
def pose(frac, windup=0.):
 t=math.tau*frac
 heart.location=origin+Vector((.033*math.sin(t),.021*math.cos(t+.30)-.07*windup,0))
 heart.rotation_euler=(.054*math.sin(t+.3)+.11*windup,.083*math.sin(t-.55),.058*math.sin(t+.6))
 head.rotation_euler=(.038*math.sin(t-1.10),-.076*math.sin(t-.26),.029*math.sin(t+.6))
 tail.rotation_euler=(.090*math.sin(t-1.28),.18*math.sin(t-1.22),.046*math.cos(t))
 for side,o in arms.items():
  o.rotation_euler=(.178*math.sin(t-.74+side*.27)-.37*windup,.17*side*math.sin(t-1.08)+.23*side*windup,.06*math.cos(t+side*.6))
 for j,p in enumerate(flames):
  p.rotation_euler=(.074*math.sin(2*t+j*.79),.081*math.cos(t+j*.46),.037*math.sin(t+j*.49))
 for ob,vs,us,k in flame_tracks:
  coords=[]
  for v,u in zip(vs,us):
   amp=u*u*(.21 if k>=0 else .106)*(1+.22*windup)
   dx=amp*(math.sin(2*t+k*.77-u*3.1)+.28*math.sin(t+k*.34))
   dy=amp*.38*math.sin(t+k*.37-u*2.1)
   dz=amp*.49*math.sin(2*t+k*.68-u*2.7)
   coords.extend((v.x+dx,v.y+dy,v.z+dz))
  ob.data.vertices.foreach_set('co',coords)
  ob.data.update()
 for k,(o,rest,base,seed) in enumerate(ember_state):
  age=(frac+seed)%1
  amp=(math.sin(math.pi*age)**.74)*(.88+.12*math.sin(t*2+k)+.28*windup)
  q=k*2.39+t
  dx=math.sin(q)*.145;dy=math.cos(q)*.11
  o.location=rest+Vector((dx,dy,(age-.5)*.43))
  o.scale=base*amp
 bpy.context.view_layer.update()
build(R)
scn=bpy.context.scene
scn.cycles.samples=a.samples
scn.render.resolution_x=scn.render.resolution_y=a.res
for f in range(8):
 pose(f/6 if f<6 else 0., 0. if f<6 else (.5 if f==6 else 1.))
 for name,yaw in VIEWS:
  root.rotation_euler.z=yaw
  bpy.context.view_layer.update()
  scn.render.filepath=str(Path(a.out).resolve()/f'{name}_{f}.png')
  bpy.ops.render.render(write_still=True)
