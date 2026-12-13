"""Troll de Barro Seco, prévia no estúdio CH Blender do Terrania."""
import sys,math,random
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from kit import *
a=parse_args(348,48)
R=recipe('clay-troll')
root=empty('Troll de Barro Seco',(0,0,0))
hips=empty('quadril',(0,.12,1.35),root)
torso=empty('tronco curvado',(0,.15,2.16),hips)
head=empty('cabeça',(0,-.65,3.22),torso)
arms={};legs={};hands={};limbs={}
rng=random.Random(311)
def baked(n,dark,light,scale=2.6):
 m=mat(n,dark,rough=.91,spec=.19)
 nodes=m.node_tree.nodes;links=m.node_tree.links;bs=nodes['Principled BSDF']
 tc=nodes.new('ShaderNodeAttribute');tc.attribute_name='clay_rest'
 low=nodes.new('ShaderNodeTexNoise');low.inputs['Scale'].default_value=2.2;low.inputs['Detail'].default_value=3
 links.new(tc.outputs['Vector'],low.inputs['Vector'])
 vor=nodes.new('ShaderNodeTexVoronoi');vor.feature='DISTANCE_TO_EDGE';vor.inputs['Scale'].default_value=scale
 links.new(tc.outputs['Vector'],vor.inputs['Vector'])
 ramp=nodes.new('ShaderNodeValToRGB')
 rr=ramp.color_ramp;rr.elements[0].position=.005;rr.elements[0].color=(*(c*.43 for c in dark),1)
 rr.elements[1].position=.115;rr.elements[1].color=(*light,1)
 rr.elements.new(.034).color=(*dark,1)
 links.new(vor.outputs['Distance'],ramp.inputs[0])
 noise=nodes.new('ShaderNodeValToRGB');noise.color_ramp.elements[0].color=(.44,.34,.27,1);noise.color_ramp.elements[1].color=(1,.94,.84,1)
 links.new(low.outputs['Fac'],noise.inputs[0])
 mix=nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.47
 links.new(ramp.outputs[0],mix.inputs[1]);links.new(noise.outputs[0],mix.inputs[2]);links.new(mix.outputs[0],bs.inputs['Base Color'])
 coarse=nodes.new('ShaderNodeBump');coarse.inputs['Strength'].default_value=.30;coarse.inputs['Distance'].default_value=.045
 links.new(vor.outputs['Distance'],coarse.inputs['Height'])
 fine=nodes.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=43;fine.inputs['Detail'].default_value=4.2;links.new(tc.outputs['Vector'],fine.inputs['Vector'])
 bm=nodes.new('ShaderNodeBump');bm.inputs['Strength'].default_value=.24;bm.inputs['Distance'].default_value=.024
 links.new(fine.outputs['Fac'],bm.inputs['Height']);links.new(coarse.outputs[0],bm.inputs['Normal']);links.new(bm.outputs[0],bs.inputs['Normal'])
 return m
def plain(label, key):
 config=dict(R['materials'][key]);config.pop('kind')
 return mat(label,config.pop('color'),**config)

body=baked('barro seco, ocre avermelhado', R["materials"]["body"]["crackDark"], R["materials"]["body"]["color"], R["materials"]["body"]["crackScale"])
plates=baked('placas de barro cozido', R["materials"]["plates"]["crackDark"], R["materials"]["plates"]["color"], R["materials"]["plates"]["crackScale"])
dark=baked('barro nas juntas', R["materials"]["dark"]["crackDark"], R["materials"]["dark"]["color"], R["materials"]["dark"]["crackScale"])
ridge=baked('barro gasto das arestas', R["materials"]["ridge"]["crackDark"], R["materials"]["ridge"]["color"], R["materials"]["ridge"]["crackScale"])
stone=baked('sílex ocre da clava', R["materials"]["stone"]["crackDark"], R["materials"]["stone"]["color"], R["materials"]["stone"]["crackScale"])
horn=plain('chifre de argila calcificada', "horn")
wood=plain('madeira seca escura', "wood")
rust=plain('couro e tiras queimadas', "rust")
thread=plain('fibra de amarração', "thread")
bronze=plain('bronze manchado', "bronze")
faceClay=plain('argila compacta no rosto', "faceClay")
faceEdge=plain('barro gasto na sobrancelha e maçãs', "faceEdge")
crevice=plain('fissura profunda', "crevice")
cavity=plain('sombra do rosto', "cavity")
amber=plain('íris âmbar', "amber")
pupil=plain('pupila profunda', "pupil")
tooth=plain('marfim empoeirado', "tooth")
def S(n,c,k,m,p=root,rot=(0,0,0),sub=3):
 return sphere(n,c,k,m,parent=p,rot=rot,sub=sub)
def T(n,pts,r,m,p=root):
 return tube(n,pts,r,m,parent=p,res=6)
def chunk(n,c,k,m,p=root,rot=(0,0,0),sub=2,rough=.13):
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1,location=c)
 o=bpy.context.object;o.name=n
 for q in o.data.vertices:
  t=q.co
  t*=rng.uniform(1-rough,1+rough)
  t.x*=k[0];t.y*=k[1];t.z*=k[2]
 o.rotation_euler=rot
 finish(o,m,smooth=False,bevel=.038 if sub<=2 else .022);P(o,p);return o

# Corpo em barril baixo, peito à frente dos quadris, sem proporções de humano.
S('quadril largo',(0,.14,1.57),(.83,.60,.59),dark,hips,sub=4)
S('barriga',(-.015,-.13,1.99),(.94,.65,.72),body,torso,rot=(-.11,0,.10),sub=4)
S('carapaça do dorso',(0,.14,2.61),(1.02,.76,.89),body,torso,rot=(-.20,.06,-.06),sub=4)
chunk('peitoral esquerdo',(-.46,-.449,2.6),(.51,.30,.42),plates,torso,rot=(-.11,-.17,.20),sub=3,rough=.105)
chunk('peitoral direito',(.45,-.47,2.55),(.5,.31,.39),ridge,torso,rot=(-.15,.19,-.15),sub=3,rough=.09)
for j in range(4):
 z=2.49-j*.23
 chunk('placas do ventre',(-.035+j*.06,-.56+.027*j,z),(.69-j*.037,.242,.147),body if j%2 else plates,torso,rot=(.0,.11-j*.035,0),sub=2,rough=.1)
T('fissura do peito',[(-.34,-.706,2.97),(-.22,-.755,2.80),(-.1,-.737,2.735),(-.13,-.775,2.53)],[.015,.028,.016,.005],crevice,torso)
T('ramo da fissura',[(-.216,-.752,2.80),(-.41,-.759,2.735),(-.52,-.72,2.61)],[.018,.013,.004],crevice,torso)
for j in range(5):
 z=3.24-.285*j; y=.73+.025*j
 chunk('crista achatada do dorso',(-.09+(.13 if j%2 else 0),y,z),(.33+.06*(j%3),.22,.263),plates if j%2 else ridge,torso,rot=(.13,.15*(-1)**j,-.04),rough=.18)
 for side in (-1,1):
  chunk('lascas laterais do dorso',(side*(.55-.028*j),y-.060,z-.115),(.27,.187,.187),plates,torso,rot=(.20,side*.17,side*.16),rough=.18)
# Cinturão de fibras, farrapos e fivela pequena, para ler a cintura.
T('corda do cinto',[(-.72*math.cos(k*math.tau/24),.06-.52*math.sin(k*math.tau/24),1.55+.042*math.sin(k*math.tau/12)) for k in range(25)],[.076]*25,rust,hips)
for s in (-1,1):
 chunk('retalho do cinto',(s*.29,-.414,1.36),(.29,.115,.27),rust,hips,rot=(.15,s*.24,.10),sub=2,rough=.19)
S('fivela antiga',(.09,-.474,1.552),(.145,.062,.115),bronze,hips)
S('miolo da fivela',(.091,-.525,1.555),(.072,.028,.050),rust,hips,sub=2)
for i in range(8):
 S('tachas velhas',((i-3.5)*.141,-.46+abs(i-3.5)*.012,1.58),(.036,.035,.031),bronze,hips,sub=2)
# Pernas curtas com pé de apoio. A mão do porrete usa seu próprio pivô.
for s in (-1,1):
 x=s*.56; dy=-.12 if s>0 else .15
 leg=legs[s]=empty('coxa '+str(s),(x,.11,1.55),root)
 H,K,A=[Vector(v) for v in [(x,.13,1.58),(x+s*.13,dy-.09,.84),(x+s*.21,dy+.04,.34)]]
 tubeleg=T('perna curta',(H,K,A),[.39,.35,.294],body,leg)
 kneepivot=empty('joelho '+str(s),K,root)
 footpivot=empty('pé '+str(s),A,root)
 limbs[s]=(H,K,A,tubeleg.name,kneepivot,footpivot)
 chunk('joelho de barro',(x+s*.15,dy-.24,.863),(.355,.24,.265),plates,kneepivot,rot=(.12,s*.18,.23),rough=.12)
 S('pé assentado',(x+s*.20,dy-.19,.208),(.42,.53,.192),dark,footpivot,rot=(0,0,-s*.14),sub=4)
 for j in range(3):
  xx=x+s*.20+(j-1)*.235
  chunk('dedo do pé espesso',(xx,dy-.51+abs(j-1)*.06,.197),(.146,.215,.136),ridge if j==1 else body,footpivot,rot=(.11,0,.13*s),rough=.12)
 arm=arms[s]=empty('ombro '+str(s),(s*.91,.055,2.80),torso)
 S('músculo do ombro',(s*.98,.035,2.65),(.57,.51,.60),body,arm,sub=4)
 chunk('placa grossa do ombro',(s*1.14,.075,2.965),(.58,.61,.36),plates if s==1 else ridge,arm,rot=(.105,s*.24,s*.12),rough=.19)
 for j in range(3):
  xx=s*(1.16+.173*j)
  chunk('lascas de ombro',(xx,.20+.038*j,3.15-.10*j),(.173,.35,.175),plates,arm,rot=(.16,s*.18,0),rough=.22)
 dy=-.31 if s==1 else -.49
 wZ=1.48 if s==1 else 1.71
 T('braço longo',[(s*1.07,-.005,2.60),(s*1.36,.025,2.13),(s*1.52,-.11,1.815),(s*1.58,dy,wZ)],[.43,.364,.386,.278],body,arm)
 chunk('textura grande no antebraço',(s*1.54,-.265,1.96),(.327,.265,.369),plates,arm,rot=(-.21,s*.14,s*.1),rough=.14)
 hand=hands[s]=empty('punho '+str(s),(s*1.59,dy,wZ),arm)
 S('punho de barro',(s*1.59,dy,wZ),(.358,.315,.329),dark,hand,sub=4)
 for j in range(4):
  x=s*1.59+(j-1.5)*.145
  chunk('nó dos dedos',(x,dy-.235,wZ-.09+j*.032),(.103,.147,.195),body if j%2 else ridge,hand,rot=(.26,0,s*.07),rough=.13)
 T('polegar grosso',[(s*1.36,dy-.16,wZ+.12),(s*1.33,dy-.28,wZ+.02),(s*1.42,dy-.31,wZ-.03)],[.144,.125,.069],body,hand)
# Clava de pedra lascada, amarrada como no desenho do jogo.
weapon=empty('clava',(-1.59,-.49,1.71),hands[-1])
A=Vector((-1.524,-.431,1.15)); B=Vector((-1.845,-.56,3.22))
T('cabo de madeira',[A,A.lerp(B,.35),A.lerp(B,.72),B],[.100,.121,.110,.126],wood,weapon)
for j in range(10):
 C=A.lerp(B,.218+j*.022)
 S('volta do couro',C,(.137,.135,.040),rust if j%2 else thread,weapon,rot=(.06,-.14,0),sub=2)
chunk('cabeça de pedra da clava',(-1.859,-.562,3.103),(.405,.297,.437),stone,weapon,rot=(.24,-.22,.16),sub=2,rough=.22)
rockx=-1.865
for off in [-.111,.070]:
 T('amarração da pedra',[(rockx+.34*math.cos(t*math.tau/24),-.561+.275*math.sin(t*math.tau/24),3.01+off+.097*math.cos(t*math.tau/24)) for t in range(25)],[.041]*25,thread,weapon)
# Cabeça baixa e angulosa; olhos e dois dentes sobrevivem à redução.
S('pescoço curto',(0,-.47,2.985),(.62,.51,.52),dark,torso,rot=(.29,0,0))
S('cabeça maciça',(0,-.68,3.305),(.674,.582,.584),faceClay,head,rot=(.09,-.04,.07),sub=4)
chunk('coroa angulosa',(.041,-.651,3.624),(.63,.51,.31),plates,head,rot=(.09,.15,.08),sub=3,rough=.13)
S('mandíbula',(.047,-.868,3.042),(.556,.410,.315),dark,head,rot=(-.10,0,0),sub=4)
chunk('queixo anguloso',(.042,-1.00,2.964),(.438,.260,.218),faceClay,head,rot=(.12,-.08,-.1),sub=3,rough=.1)
T('fenda da boca',[(-.36,-1.127,3.103),(-.14,-1.231,3.05),(.15,-1.255,3.079),(.385,-1.131,3.121)],[.042,.059,.058,.033],cavity,head)
for s in (-1,1):
 T('dente lateral',[(s*.288,-1.159,3.076),(s*.326,-1.202,3.133),(s*.327,-1.171,3.245)],[.082,.066,.007],tooth,head)
 S('sombra da órbita',(s*.268,-1.165,3.4),(.209,.095,.143),cavity,head,rot=(0,s*.17,s*.10))
 S('íris terrena',(s*.255,-1.250,3.385),(.093,.037,.078),amber,head,sub=3)
 S('pupila',(s*.247,-1.282,3.386),(.038,.018,.050),pupil,head,sub=2)
 T('sobrancelha rochosa',[(s*.095,-1.238,3.44),(s*.262,-1.201,3.53),(s*.445,-1.101,3.57)],[.089,.136,.081],ridge,head)
 chunk('maçã rachada da face',(s*.433,-1.001,3.30),(.237,.204,.157),faceEdge,head,rot=(.11,s*.21,s*.15),rough=.13)
 T('chifre mineral da têmpora',[(s*.52,-.788,3.477),(s*.671,-.734,3.619),(s*.766,-.64,3.838+(0.10 if s>0 else .0))],[.192,.133,.01],horn,head)
S('nariz chato',(.031,-1.218,3.283),(.226,.180,.155),faceClay,head,sub=3)
for s in (-1,1):S('narina',(s*.085,-1.354,3.231),(.043,.026,.026),cavity,head,sub=2)
T('rachadura na testa',[(-.21,-1.038,3.80),(-.10,-1.132,3.715),(-.125,-1.142,3.649),(-.028,-1.189,3.578)],[.011,.024,.017,.006],crevice,head)
weapon.rotation_euler.y=-.17

# Store the clay's coordinates on the mesh before posing so cracks move with the material.
bpy.ops.object.select_all(action='DESELECT')
for obj in tuple(bpy.context.scene.objects):
 if obj.type=='CURVE':obj.select_set(True)
bpy.context.view_layer.objects.active=next(obj for obj in bpy.context.scene.objects if obj.type=='CURVE')
bpy.ops.object.convert(target='MESH')
bpy.context.view_layer.update()
for obj in bpy.context.scene.objects:
 if obj.type!='MESH':continue
 att=obj.data.attributes.new(name='clay_rest',type='FLOAT_VECTOR',domain='POINT')
 att.data.foreach_set('vector',[n for q in obj.data.vertices for n in (obj.matrix_world @ q.co)])
legverts={}
for side,(H,K,A,name,kp,fp) in limbs.items():
 obj=bpy.data.objects[name];att=obj.data.attributes['clay_rest']
 legverts[side]=(obj,[q.co.copy() for q in obj.data.vertices],[att.data[i].vector.z for i in range(len(att.data))])
hip_base=hips.location.copy()
hip_inv=hips.matrix_world.inverted()
torso_rot=torso.rotation_euler.copy()
def knee_solve(H,K,A,h,a):
 l1,l2=(K-H).length,(A-K).length
 v=a-h;d=min(v.length,l1+l2-.0001);d=max(abs(l1-l2)+.0001,d)
 axis=v.normalized()
 step=(l1*l1+d*d-l2*l2)/(2*d)
 bias=K-H;forward=(bias-axis*axis.dot(bias)).normalized()
 return h+axis*step+forward*math.sqrt(max(0.,l1*l1-step*step))
def pose(cycle, wind=0., idle=False):
 walk=0. if idle else 1.-wind
 t=math.tau*cycle
 # Weight falls twice per cycle, with a low shoulder roll rather than a bouncy hop.
 weight=.045*math.cos(t)
 hips.location=hip_base+Vector((weight*walk,-.035*wind,(-.073+.047*math.cos(2*t-.76))*walk-.11*wind))
 hips.rotation_euler=(0,-.011*math.sin(t)*walk,.029*math.sin(t)*walk)
 torso.rotation_euler=(torso_rot.x+.035*math.cos(2*t-.98)*walk+.12*wind,.063*math.cos(t-.45)*walk-.08*wind,-.072*math.sin(t-.18)*walk+.11*wind)
 head.rotation_euler=(-.029*math.cos(2*t-.43),-.025*math.cos(t-.70),.040*math.sin(t-.68))
 for side,arm in arms.items():
  arm.rotation_euler=(side*(.16 if side<0 else .315)*math.cos(t-.48)*walk+(.08 if side<0 else -.82)*wind,side*(.026+.022*math.sin(t))*walk,side*.028*math.sin(t-.62)*walk)
 hands[-1].rotation_euler=(.055*math.sin(t-.92),.016*math.cos(t-1),0)
 bpy.context.view_layer.update()
 hip_delta=hips.matrix_world @ hip_inv
 supported=0
 for side,(H,K,A,name,kn,ft) in limbs.items():
  u=(cycle+(0 if side>0 else .5))%1
  if u<.65:
   dy=-.305+.61*u/.65
   dz=0.
   pitch=0.
   supported+=1
  else:
   s=(u-.65)/.35
   dy=.305-.61*s*s*(3-2*s)
   dz=.21*math.sin(math.pi*s)**1.3
   pitch=.13*math.sin(math.tau*s)*math.sin(math.pi*s)
  ankle=A+Vector((0,dy*walk,dz*walk));hip=hip_delta@H;knee=knee_solve(H,K,A,hip,ankle)
  ft.location=ankle;ft.rotation_euler.x=pitch*walk;kn.location=knee
  obj,rest,zs=legverts[side]
  dh,dk,da=hip-H,knee-K,ankle-A
  n=[]
  for q,z in zip(rest,zs):
   if z>=K.z:
    delta=dk.lerp(dh,max(0.,min(1.,(z-K.z)/(H.z-K.z))))
   else:
    delta=da.lerp(dk,max(0.,min(1.,(z-A.z)/(K.z-A.z))))
   n.extend(q+delta)
  obj.data.vertices.foreach_set('co',n)
  obj.data.update()
 assert supported>=1
 bpy.context.view_layer.update()
build(R)
scn=bpy.context.scene
scn.cycles.samples=a.samples
scn.render.resolution_x=scn.render.resolution_y=a.res
for f in range(8):
 root.rotation_euler.z=0
 bpy.context.view_layer.update()
 pose(f/6 if f<6 else 0,0 if f<6 else (.5 if f==6 else 1.),idle=f==0)
 for name,yaw in VIEWS:
  root.rotation_euler.z=yaw
  bpy.context.view_layer.update()
  scn.render.filepath=str(Path(a.out).resolve()/f'{name}_{f}.png')
  bpy.ops.render.render(write_still=True)
