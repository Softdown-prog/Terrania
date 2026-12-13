"""Escaravelho Solar: castanho e ouro, com a costura de dois élitros claramente visível."""
import sys,math
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from kit import *
R=recipe('solar-scarab')
a=parse_args(R['render']['resolution'], R['render']['samples'])
M=materials(R)
root=empty('Escaravelho Solar',(0,0,0))
body=empty('tórax e abdômen',(0,.2,.85),root)
head=empty('cabeça e antenas',(0,-1.24,.87),body)
shells={}
shade = M['shade']
legmat = M['legmat']
legD = M['legD']
brim = M['brim']
band = M['band']
gold = M['gold']
light = M['light']
patina = M['patina']
amber = M['amber']
obs = M['obs']
pool = M['pool']
ray = M['ray']
def elytronMat(n,base,gleam,seed):
 m=mat(n,base,rough=.39,metal=.69,coat=.14,bump=(67,.13),spec=.47)
 nd=m.node_tree.nodes;lk=m.node_tree.links
 noise=nd.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=4.7+seed;noise.inputs['Detail'].default_value=2.8
 cr=nd.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.24;cr.color_ramp.elements[1].position=.78
 cr.color_ramp.elements[0].color=(*base,1);cr.color_ramp.elements[1].color=(*gleam,1)
 lk.new(noise.outputs['Fac'],cr.inputs[0]);lk.new(cr.outputs[0],nd['Principled BSDF'].inputs['Base Color'])
 return m
shellMat=[elytronMat('élitro '+side, **R['elytra'][side]) for side in ('left','right')]
def S(n,c,k,m,p=root,rot=(0,0,0),sub=3):
 return sphere(n,c,k,m,parent=p,rot=rot,sub=sub)
def T(n,pts,r,m,p=root):
 return tube(n,pts,r,m,parent=p,res=7)
def mesh(n,vs,fs,m,p=root):
 me=bpy.data.meshes.new(n);me.from_pydata(vs,[],fs);me.update()
 o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);finish(o,m);P(o,p);return o
# Dark ventral body and stacked abdominal plates sit below the two armoured wing covers.
S('abdômen inferior',(0,.649,.694),(1.168,1.538,.473),shade,body,sub=4)
for i in range(6):
 y=-.63+i*.421
 S('segmento ventral '+str(i),(0,y,.601+.039*abs(2-i)),(1.05-.07*abs(2-i),.256,.288),legD if i%2 else legmat,body)
def surface(s,u,t,offset=0.):
 # u runs from the shoulder to the back; t runs from seam to rim (0..pi/2).
 w=(.16+1.12*math.sin(math.pi*(.10+.88*u))**.68)
 x=s*(.032+w*math.sin(t))
 y=-.68+2.84*u
 zmin=.768-.166*u
 height=(.28+.78*math.sin(math.pi*(.18+.81*u))**.61)
 z=zmin+height*math.cos(t)
 return (x+s*offset*math.sin(t),y,z+offset*math.cos(t))
for i,s in enumerate((-1,1)):
 p=shells[s]=empty('élitro '+str(s),(s*.10,-.64,1.29),body)
 us=[j/38 for j in range(39)];tt=[math.pi/2*j/20 for j in range(21)]
 vs=[surface(s,u,t) for u in us for t in tt];faces=[]
 for j in range(len(us)-1):
  for k in range(len(tt)-1):
   a0=j*len(tt)+k;q=(a0,a0+1,a0+len(tt)+1,a0+len(tt))
   faces.append(q if s>0 else tuple(reversed(q)))
 rim=[j*len(tt)+len(tt)-1 for j in range(len(us))]+[j for j in range(len(tt)-2,-1,-1)]
 mesh('casca convexa separada',vs,faces,shellMat[i],p)
 for t,n,m,r in [(0.,'linha do élitro',brim,.022),(math.pi/2,'borda baixa do élitro',band,.037)]:
  ps=[surface(s,j/23,t,.011) for j in range(24)]
  T(n,ps,[r]*(len(ps)),m,p)
 # Broad incisions that show as arcs even once the sprite is reduced.
 for j in range(4):
  r=j/3
  ps=[surface(s,u, .21+r*.287+.098*math.sin(u*math.pi),.017) for u in [ .13+j*.024+k*(.71-j*.033)/15 for k in range(16)]]
  T('vinco gravado',ps,[.012]+[.033 if j==1 else .028]*14+[.009],patina,p)
  detail=[surface(s,u,.249+r*.287+.098*math.sin(u*math.pi),.022) for u in [ .165+j*.023+k*(.64-j*.033)/11 for k in range(12)]]
  T('rebordo do vinco',detail,[.006]+[.020]*10+[.004],band,p)
 for k in range(3):
  theta=.54+.22*k
  for u in (.22,.46,.69):
   x,y,z=surface(s,u,theta,.014)
   S('ponto do esmalte',(x,y,z),(.038,.040,.025),light,p,sub=2)
# Thorax is a broad rimmed plate; the abdomen is not a single oval.
S('tórax em sombra',(0,-.68,.85),(.95,.78,.49),shade,body,sub=4)
S('placa convexa do tórax',(0,-.735,1.075),(.878,.696,.447),gold,body,rot=(-.11,0,0),sub=4)
T('limite do tórax',[(-.72,-.81,1.176),(-.541,-1.156,1.295),(0,-1.27,1.388),(.496,-1.17,1.311),(.735,-.826,1.18)],[.028,.046,.047,.047,.029],brim,body)
S('base redonda do disco',(0,-.855,1.475),(.31,.326,.069),patina,body,sub=4)
S('disco solar âmbar',(0,-.864,1.519),(.246,.253,.057),pool,body,sub=4)
S('miolo do disco solar',(0,-.867,1.561),(.107,.108,.026),light,body,sub=3)
for j in range(10):
 th=math.tau*j/10
 c=math.cos(th);s=math.sin(th)
 T('raio entalhado '+str(j),[(.248*c,-.855+.252*s,1.523),(.329*c,-.856+.336*s,1.473),(.403*c,-.855+.408*s,1.431)],[.025,.028,.010],ray,body)
# Head, fan-shaped mouth, and curved amber antennae rendered as solid forms.
S('cabeça baixa',(0,-1.382,.888),(.616,.545,.355),shade,head,rot=(-.20,0,0),sub=4)
S('escudo da testa',(0,-1.491,1.038),(.555,.417,.275),gold,head,rot=(-.18,0,0),sub=4)
T('borda dentada do clípeo',[(-.52,-1.62,.937),(-.38,-1.861,.895),(-.195,-1.949,.886),(0,-1.965,.918),(.211,-1.949,.877),(.388,-1.845,.886),(.522,-1.63,.937)],[.074,.087,.071,.099,.073,.084,.062],band,head)
for s in (-1,1):
 S('cavidade ocular',(s*.496,-1.560,.994),(.156,.112,.116),obs,head,sub=3)
 S('olho âmbar',(s*.554,-1.604,1.003),(.102,.078,.073),amber,head,sub=3)
 S('reflexo no olho',(s*.602,-1.647,1.036),(.036,.023,.024),light,head,sub=2)
 T('antena articulada',[(s*.41,-1.574,.908),(s*.587,-1.763,.828),(s*.818,-1.927,.902),(s*.951,-2.060,.965)],[.064,.068,.044,.027],legmat,head)
 for k in range(3):
  T('ponta lamelada da antena',[(s*.930,-2.05,.969),(s*(1.058+.05*k),-2.066+.044*k,1.011+.034*k),(s*(1.09+.04*k),-2.123+.060*k,.989+.035*k)],[.038,.034,.007],brim,head)
 # Two faceted plates sweep upward behind the head, preserving the paired fins of the old sprite.
 PTS=[(s*.69,-1.086,1.114),(s*.823,-.907,1.242),(s*1.003,-.735,2.031),(s*.836,-.946,1.791),(s*.714,-1.029,1.524)]
 v=PTS+[(x-s*.048,y+.082,z-.023) for x,y,z in PTS]
 poly=[(0,1,2,3,4),(9,8,7,6,5)]+[(j,(j+1)%5,(j+1)%5+5,j+5) for j in range(5)]
 o=mesh('aleta de quitina',v,poly,brim,body)
 for p in o.data.polygons:p.use_smooth=False
 be=o.modifiers.new('aresta curva','BEVEL');be.width=.032;be.segments=2
 T('aresta da aleta',[PTS[4],PTS[3],PTS[2]],[.021,.045,.004],light,body)

# Analytical two-segment leg rig, with alternate tripod supports.
def write_points(ob, points):
 for bp,v in zip(ob.data.splines[0].bezier_points,points): bp.co=v

def curve(parent,name,pts,r,m):
 return T(name,pts,r,m,parent)

rig={}
for side in (-1,1):
 for i in range(3):
  y=(-.93,-.139,.813)[i]; endY=(-1.656,-.255,1.755)[i]
  h=Vector((side*(.71+.11*i),y,.73+.026*i))
  k=Vector((side*(1.53+.16*(i==1)+.079*i),y+(-.33,-.05,.415)[i],.99+.075*(i==1)))
  a0=Vector((side*(2.03+.14*(i==1)-.025*i),endY,.120))
  fm=Vector((side*(1.14+.073*i),y+(-.06,-.09,.163)[i],.926))
  tm=Vector((side*(1.78+.14*(i==1)),(y+endY)/2,.463))
  femur=curve(root,'fêmur dourado',[h,fm,k],[.122,.144,.093],brim)
  joint=S('junta de queratina',k,(.124,.131,.104),legD,root,sub=3)
  tibia=curve(root,'tíbia recurva',[k,tm,a0],[.083,.100,.039],legmat)
  toes=(Vector((-side*.052,.08,.025)),Vector((0,0,0)),Vector((side*.10,-.18,-.072)))
  claw=curve(root,'garra escura',[a0+v for v in toes],[.063,.042,.004],legD)
  spines=[]
  for j in range(2):
   v=k.lerp(a0,.39+.20*j)
   spines.append(curve(root,'espinho lateral',[v,v+Vector((side*.119,.034,.052)),v+Vector((side*.18,.064,.014))],[.039,.026,.003],brim))
  rig[side,i]=(h,k,a0,fm,tm,femur,joint,tibia,claw,toes,spines)

build(R)
scn=bpy.context.scene;scn.cycles.samples=a.samples
scn.render.resolution_x=scn.render.resolution_y=a.res
scn.render.threads_mode='FIXED';scn.render.threads=8
out=Path(a.out).resolve();out.mkdir(parents=True,exist_ok=True)
# O motor já aplica a inclinação e a oscilação de marcha. Não duplique no corpo.
emission=pool.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
for f in range(8):
 q=f/6
 wind={6:.5,7:1}.get(f,0.)
 stationary=f in (0,6,7)
 dz=0.
 head.rotation_euler.z=0. if stationary else .024*math.sin(math.tau*q)
 head.rotation_euler.x=-.084*wind
 emission.default_value=R['materials']['pool']['emit_s']*(1+3*wind)
 support=set()
 for (side,i),(h,k,a0,fm,tm,femur,joint,tibia,claw,toes,spines) in rig.items():
  t=(q+(.5 if (i+(side>0))%2 else 0))%1
  if t<.5:
   stride=-.29+1.16*t; lift=0.
   support.add((side,i))
  else:
   u=2*t-1
   stride=.29-.58*(u*u*(3-2*u))
   lift=(.175,.195,.164)[i]*math.sin(math.pi*u)**1.35
  if stationary: stride=lift=0.
  hip=h+Vector((0,0,dz))
  ankle=a0+Vector((side*.25*lift,stride,lift))
  diff=ankle-hip; span=diff.length; axis=diff/span
  l1=(k-h).length;l2=(a0-k).length
  mid=(l1*l1-l2*l2+span*span)/(2*span)
  height2=l1*l1-mid*mid
  assert height2>0,(f,side,i,height2)
  outward=(k-h)-axis*(k-h).dot(axis)
  knee=hip+axis*mid+outward.normalized()*math.sqrt(height2)
  assert abs((knee-hip).length-l1)<1e-5 and abs((ankle-knee).length-l2)<1e-5
  dh=hip-h;dk=knee-k;da=ankle-a0
  write_points(femur,[hip,fm+dh.lerp(dk,.55),knee])
  joint.location=knee-k
  write_points(tibia,[knee,tm+dk.lerp(da,.61),ankle])
  write_points(claw,[ankle+v for v in toes])
  for j,o in enumerate(spines):
   v=knee.lerp(ankle,.39+.20*j)
   write_points(o,[v,v+Vector((side*.119,.034,.052)),v+Vector((side*.18,.064,.014))])
 assert len(support)==3
 for name,yaw in VIEWS:
  path=out/f'{name}_{f}.png'
  root.rotation_euler.z=yaw
  bpy.context.view_layer.update()
  scn.render.filepath=str(path)
  bpy.ops.render.render(write_still=True)
