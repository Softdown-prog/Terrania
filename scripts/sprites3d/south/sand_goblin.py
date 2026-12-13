"""Prévia do Goblin Saqueador da Areia no estúdio 3D do Terrania."""
import sys,math,random
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from kit import *
a=parse_args(288,48)
R=recipe('sand-goblin')
mats=materials(R)
root=empty('Goblin Saqueador da Areia',(0,0,0))
body=empty('roupa e tronco',(0,.02,1.4),root)
head=empty('cabeça',(0,-.14,2.55),body)
hands={}; steps={}; shoulders={}; scarves=[]
rnd=random.Random(442)
skin=mats['skin']
skin2=mats['skin2']
nose=mats['nose']
inn=mats['inn']
brown=mats['brown']
dark=mats['dark']
brownL=mats['brownL']
linen=mats['linen']
light=mats['light']
linenD=mats['linenD']
cloth=mats['cloth']
brass=mats['brass']
bronzeD=mats['bronzeD']
iron=mats['iron']
steel=mats['steel']
rust=mats['rust']
eyeSocket=mats['eyeSocket']
iris=mats['iris']
black=mats['black']
ivory=mats['ivory']
thread=mats['thread']
def S(n,p,k,m,par=body,rot=(0,0,0),sub=3):
 return sphere(n,p,k,m,parent=par,rot=rot,sub=sub)
def T(n,p,r,m,par=body):
 return tube(n,p,r,m,parent=par,res=8)
def mesh(n,vs,fs,ms,par=body,ix=None,smooth=True,bev=0):
 d=bpy.data.meshes.new(n);d.from_pydata(vs,[],fs);d.update()
 o=bpy.data.objects.new(n,d);bpy.context.collection.objects.link(o)
 for m in ms:d.materials.append(m)
 for i,f in enumerate(d.polygons):
  f.use_smooth=smooth
  if ix is not None:f.material_index=ix[i]
 if bev:
  mod=o.modifiers.new('quinas gastas','BEVEL');mod.width=bev;mod.segments=2
 P(o,par)
 return o
def loft(n,rows,matls,par=body,N=32,waves=0):
 vs=[];fs=[];mi=[]
 for j,(cx,cy,z,rx,ry) in enumerate(rows):
  for k in range(N):
   t=math.tau*k/N
   w=1+waves*(.6*math.cos(8*t+j*.35)+.35*math.sin(5*t-j*.12))
   vz=z+waves*.35*math.sin(11*t)*math.exp(-j/2)
   vs.append((cx+rx*w*math.cos(t),cy+ry*w*math.sin(t),vz))
 for j in range(len(rows)-1):
  for k in range(N):
   l=(k+1)%N;s=j*N
   fs.append((s+k,s+l,s+l+N,s+k+N));mi.append(min(len(matls)-1,int(j==0)))
 fs += [tuple(reversed(range(N))),tuple(range(len(vs)-N,len(vs)))];mi += [0,0]
 return mesh(n,vs,fs,matls,par,mi)
# Boots and hips: compact crouch, one knee slightly forward.
for side in (-1,1):
 x=side*.295;dy=-.13 if side==1 else .09
 leg=empty(f'perna {side}',(x,.06,1.24),root)
 legpts = [Vector(v) for v in [(x,.09,1.34),(x+side*.07,dy-.025,.83),(x+side*.09,dy+.015,.39)]]
 skinleg=T('calça escura',legpts,[.225,.18,.122],dark,leg)
 foot=empty('bota articulada',legpts[2],root)
 steps[side]=(skinleg, legpts, foot)
 S('bota poeirenta',(x+side*.09,dy-.122,.195),(.207,.32,.17),brown,foot,rot=(0,0,side*.14))
 S('sola de couro',(x+side*.09,dy-.135,.084),(.212,.328,.059),dark,foot,rot=(0,0,side*.14))
 loft('perneira',[(x+side*.09,dy,.22,.16,.176),(x+side*.09,dy,.33,.167,.17),(x+side*.09,dy,.51,.152,.144),(x+side*.08,dy,.59,.166,.16)],[brownL,dark],foot,waves=.07)
 for k in range(3):
  z=.30+k*.075;dy2=dy-.171+k*.008
  T('tiras da bota',[(x-.057,dy2,z), (x+side*.09,dy2-.025,z-.029),(x+.18,dy2,z+.021)],[.023,.025,.020],linenD,foot)
S('quadril',(0,.07,1.22),(.44,.294,.28),brown)
loft('tabardo em camadas',[(0,.02,.92,.50,.33),(.014,.05,1.05,.54,.35),(0,.07,1.38,.44,.30),(0,.045,1.73,.46,.32),(-.028,.071,2.03,.54,.345),(-.03,.065,2.21,.45,.30),(0,.02,2.37,.255,.222)],[linen,linenD],waves=.105)
# Irregular seams, crossed chest strap and large belt.
for j in range(8):
 x=-.40+j*.113
 T('bainha franjada',[(x,-.274,.975),(x+.033,-.30,.935),(x+.014,-.313,.878+rnd.random()*.08)],[.025,.022,.004],linenD)
for x in (-.25,-.10,.16,.34):
 T('prega do linho',[(x*.82,-.261,1.33),(x,-.316,1.13),(x*1.13,-.333,1.025)],[.008,.017,.003],light)
loft('cinto grosso',[(0,.047,1.295,.47,.328),(0,.049,1.32,.493,.349),(0,.049,1.48,.486,.351),(0,.049,1.52,.462,.324)],[brownL,dark])
T('correia travessada pela frente',[(-.43,-.20,2.22),(-.30,-.294,2.09),(-.105,-.308,1.94),(.17,-.291,1.72),(.405,-.215,1.5)],[.050,.063,.061,.064,.051],brown)
T('retorno da correia nas costas',[(-.43,.29,2.22),(-.22,.404,2.05),(.06,.394,1.84),(.375,.32,1.55)],[.052,.061,.06,.052],brown)
S('fivela fosca',(-.035,-.307,1.401),(.131,.052,.108),brass)
S('sombra na fivela',(-.035,-.347,1.405),(.071,.018,.055),dark)
T('pino da fivela',[(-.098,-.365,1.402),(-.028,-.367,1.411),(.031,-.364,1.404)],[.011,.013,.01],brass)
for x in (-.30,-.21,.17,.25,.35):
 S('rebites do cinto',(x,-.291+abs(x)*.119,1.408),(.030,.021,.029),brass,sub=2)

# Arms, linen bindings and fingers. Each shoulder is a pivot for the later rig.
for s in (-1,1):
 shoulder=shoulders[s]=empty('ombro '+str(s),(s*.44,.02,2.16),body)
 S('manga de linho',(s*.49,.01,2.09),(.225,.245,.249),linenD,shoulder,rot=(-.20,0,s*.16))
 T('braço',[ (s*.48,.013,2.15),(s*.64,.020,1.88),(s*.70,-.119,1.65),(s*(.76 if s==1 else .74),-.271 if s==1 else -.305,1.48 if s==1 else 1.65)],[.174,.16,.123,.105],skin,shoulder)
 hand=hands[s]=empty('punho '+str(s),(s*.75,-.278 if s==1 else -.31,1.48 if s==1 else 1.65),shoulder)
 hx=s*.75;hy=-.278 if s==1 else -.31; hz=1.48 if s==1 else 1.65
 S('mão fechada',(hx,hy,hz),(.145,.134,.173),skin,hand)
 for k in range(3):
  S('nó dos dedos',(hx+(k-1)*.067,hy-.085,hz-.038),(.046,.06,.093),nose,hand,rot=(.35,0,s*.13),sub=2)
 S('polegar',(hx-s*.09,hy-.09,hz+.052),(.067,.07,.08),skin,hand)
 for k in range(3):
  z=1.62+k*.057+(0.10 if s<0 else 0)
  xx=s*(.713-.007*k); yy=-.172+.021*k
  S('atadura de pulso',(xx,yy,z),(.13,.114,.044),linen if k%2 else linenD,shoulder,rot=(-.30,s*.17,.12))
# Satchel opposite the blade, with flap, seams and catch.
bag=empty('bolsa de saque',( .52,.12,1.42),body)
S('bolsa lateral cheia',(.58,.18,1.33),(.261,.292,.344),brown,bag,rot=(.19,-.17,.08),sub=4)
S('aba da bolsa',(.636,.014,1.49),(.237,.158,.154),brownL,bag,rot=(.32,-.17,.14))
T('pesponto ao redor da aba',[(.444,-.082,1.52),(.562,-.141,1.405),(.714,-.116,1.413),(.811,-.026,1.48)],[.016,.017,.016,.013],thread,bag)
T('tira de fecho',[(.628,-.076,1.580),(.642,-.148,1.46),(.663,-.154,1.29)],[.046,.044,.032],dark,bag)
S('botão de bronze',(.653,-.179,1.385),(.049,.024,.048),brass,bag)
for j in range(5):S('ponto no couro',(.47+j*.058,-.103-.027*math.sin(j*math.pi/4),1.34),(.011,.016,.013),thread,bag,sub=2)

blade=empty('adaga enferrujada',(-.75,-.31,1.65),hands[-1])
T('empunhadura', [(-.74,-.34,1.49),(-.79,-.355,1.64),(-.854,-.365,1.82)],[.057,.054,.049],dark,blade)
S('pomo',(-.735,-.34,1.486),(.066,.06,.07),bronzeD,blade)
T('guarda curva',[(-.971,-.375,1.796),(-.850,-.381,1.805),(-.715,-.387,1.86)],[.039,.052,.035],brass,blade)
vs=[(-.939,-.385,1.824),(-.804,-.388,1.852),(-.90,-.393,2.355),(-1.031,-.368,2.557),(-1.087,-.374,2.232),(-.982,-.423,2.127),
    (-.982,-.341,2.127)]
mesh('lâmina lascada',vs,[(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5),(1,0,6),(2,1,6),(3,2,6),(4,3,6),(0,4,6)],[iron,steel],blade,[0,0,1,1,0,0,1,1,0,0],False,.008)
for p,k in [((-.953,-.413,1.975),(.035,.011,.066)),((-.997,-.410,2.085),(.029,.012,.049)),((-.983,-.400,2.209),(.030,.009,.034))]:
 S('mancha de oxidação',p,k,rust,blade,rot=(0,-.22,0),sub=2)

# Face, oversized ears, and wrapped head cloth.
S('colo',(0,.011,2.38),(.247,.232,.290),skin2,body)
S('crânio',(0,-.12,2.795),(.43,.40,.462),skin,head,rot=(-.06,0,0),sub=4)
S('maxilar',(0,-.233,2.61),(.361,.316,.249),skin,head,sub=4)
S('queixo',(0,-.397,2.531),(.229,.149,.124),skin2,head)
for s in (-1,1):
 # Real volume in the pointed ear, plus a separate concave-looking inner inset.
 edge=[(s*.345,-.17,2.80),(s*.56,-.091,2.913),(s*.79,-.010,3.02),(s*1.045,-.044,3.124),(s*.877,-.19,2.864),(s*.649,-.25,2.704),(s*.365,-.257,2.695)]
 ctr=Vector((s*.667,-.267,2.832));pts=[Vector(v) for v in edge]
 vs=pts+[ctr,Vector((s*.669,.003,2.837))]
 fs=[(k,(k+1)%len(pts),7) for k in range(len(pts))]+[((k+1)%len(pts),k,8) for k in range(len(pts))]
 mesh('orelha pontuda',vs,fs,[skin],head,bev=.022)
 pts2=[ctr+(q-ctr)*.69+Vector((0,-.020,0)) for q in pts]
 mesh('cartilagem interior',pts2+[ctr+Vector((0,-.023,0))],[(k,(k+1)%len(pts2),7) for k in range(len(pts2))],[inn],head)
 S('maçã da face',(s*.251,-.386,2.737),(.154,.141,.139),nose,head,rot=(0,s*.11,0))
 S('cavidade ocular',(s*.180,-.461,2.875),(.124,.060,.088),eyeSocket,head,rot=(0,s*.27,s*.24))
 S('íris meio cerrada',(s*.173,-.51,2.858),(.071,.025,.052),iris,head,sub=3)
 S('pupila',(s*.166,-.528,2.857),(.028,.011,.036),black,head,sub=2)
 S('reflexo',(s*.179,-.536,2.878),(.013,.007,.011),ivory,head,sub=2)
 T('sobrancelha zangada',[(s*.073,-.502,2.891),(s*.175,-.496,2.948),(s*.285,-.435,2.966)],[.039,.052,.018],skin2,head)
T('nariz arqueado',[(0,-.438,2.92),(0,-.548,2.854),(.013,-.643,2.761),(.025,-.619,2.731)],[.092,.110,.117,.066],nose,head)
for s in (-1,1):S('narina',(s*.069,-.59,2.736),(.035,.04,.023),skin2,head,sub=2)
T('meio sorriso',[(-.197,-.467,2.638),(-.084,-.554,2.600),(.080,-.549,2.608),(.200,-.443,2.657)],[.018,.033,.029,.012],black,head)
for s in (-1,1):
 T('canino irregular',[(s*.134,-.503,2.595),(s*.146,-.530,2.628),(s*.156,-.510,2.675 if s==1 else 2.659)],[.036,.027,.003],ivory,head)
# Turban is layered cloth, not a smooth hat.
S('miolo do turbante',(-.029,-.039,3.184),(.481,.438,.384),linenD,head,rot=(.05,-.12,.10),sub=4)
for k in range(7):
 z=2.981+k*.079
 rx=[.443,.489,.503,.486,.451,.409,.334][k]
 ry=rx*.891
 pts=[]
 for j in range(25):
  az=math.tau*j/24
  xyz=(-.045+rx*math.cos(az),-.053+ry*math.sin(az),z+(.061-.006*k)*math.sin(az+.47*k)+.026*math.cos(az*2+.66*k))
  pts.append(xyz)
 T('dobra circular de linho',pts,[.063 if k<5 else .058]*len(pts),[linen,light,linen,linenD,light,linen,light][k],head)
S('fecho de bronze no turbante',(.178,-.469,3.123),(.091,.035,.104),brass,head,rot=(0,-.24,0))
S('miolo do fecho',(.179,-.498,3.125),(.036,.015,.049),bronzeD,head)
S('nó do pano',(.289,.306,3.072),(.167,.16,.158),linen,head)
T('ponta curta do nó',[(.30,.389,3.081),(.464,.452,2.94),(.47,.43,2.787)],[.103,.088,.026],light,head)
# Layered scarf and two broad hanging ribbon surfaces, visible from behind.
loft('lenço vermelho',[(0,-.014,2.29,.30,.245),(0,-.021,2.32,.339,.272),(0,-.009,2.435,.302,.254),(0,-.002,2.49,.267,.233)],[cloth,linenD],waves=.11)
for ix,j in enumerate((-1,1)):
 vs=[];fs=[]
 for n,(x,y,z,w) in enumerate([(.24,.207,2.41,.12),(.36+j*.09,.337,2.20,.127),(.43+j*.093,.414,1.97,.109),(.39+j*.083,.456,1.70-.085*ix,.077),(.38+j*.082,.440,1.65-.090*ix,.046)]):
  vs.extend([(x-w,y-.012,z+.044),(x,y+.040,z),(x+w,y-.038,z-.037)])
  if n:fs.extend([(3*n-3,3*n-2,3*n+1,3*n),(3*n-2,3*n-1,3*n+2,3*n+1)])
 scarf=empty('pivô lenço '+str(ix),(.24,.207,2.41),body)
 scarves.append(scarf)
 c=mesh('ponta do lenço',vs,fs,[cloth],scarf)
 mod=c.modifiers.new('espessura do tecido','SOLIDIFY');mod.thickness=.026
 mod=c.modifiers.new('bordas do tecido','SUBSURF');mod.levels=1

# Preserve the old goblin's broad silhouette, with the two props clearly offset.
head.scale.x=1.11
body.scale.x=1.07
body.rotation_euler.x=.065
bag.location.x+=.10
blade.scale=(1.14,1.14,1.19)
blade.rotation_euler=(.35,-.19,.04)

def knee_at(H,K,A,h,ankle):
    # Solve against original limb lengths and keep the bend in its original plane.
    a,b=(K-H).length,(A-K).length
    axis=(ankle-h).normalized()
    d=min(a+b-.0001,(ankle-h).length)
    along=(a*a+d*d-b*b)/(2*d)
    bend=K-H
    bend=(bend-axis*axis.dot(bend)).normalized()
    return h+axis*along+bend*math.sqrt(max(0.,a*a-along*along))

body_base=body.location.copy()
body_rot=body.rotation_euler.copy()
bag_rot=bag.rotation_euler.copy()
bpy.context.view_layer.update()
body_rest_inv=body.matrix_world.inverted()
def pose(cyc, wind=0., idle=False):
    walk=0. if idle else 1.-wind
    theta=math.tau*cyc
    body.location=body_base+Vector((.027*math.cos(theta)*walk,-.065*wind,(-.075+.033*math.cos(2*theta-.8))*walk-.065*wind))
    body.rotation_euler=(body_rot.x+.015*math.sin(2*theta)*walk+.12*wind,.030*math.cos(theta)*walk,.068*math.sin(theta)*walk-.08*wind)
    head.rotation_euler=(-.038*math.sin(2*theta+.3),-.021*math.cos(theta),-.038*math.sin(theta))
    bag.rotation_euler=(.14*math.sin(theta-.9),-.085*math.cos(theta-.8),.052*math.sin(theta-.8))
    for i,s in enumerate(scarves):
        s.rotation_euler=(.12+.16*math.sin(theta-.70-.45*i),.08*math.sin(theta-1.10-.55*i),.12*math.cos(theta-.95-.45*i))
    for side,shoulder in shoulders.items():
        shoulder.rotation_euler=(side*.35*math.cos(theta-.31)*walk+(-.82 if side>0 else .18)*wind,(-.047*side+.051*math.sin(theta))*walk,side*.039*math.sin(theta-.18)*walk)
    bpy.context.view_layer.update()
    M=body.matrix_world @ body_rest_inv
    grounded=0
    for side,(leg,(H,K,A),foot) in steps.items():
        frac=(cyc+(0 if side>0 else .5))%1
        if frac<.60:
            # The rearward motion cancels world travel during contact.
            travel=-.365+.73*(frac/.60)
            z=0.
            grounded+=1
            pitch=0.
        else:
            u=(frac-.6)/.4
            smooth=u*u*(3-2*u)
            travel=.365-.73*smooth
            z=.26*math.sin(math.pi*u)**1.3
            pitch=.24*math.sin(math.tau*u)*math.sin(math.pi*u)
        ankle=A+Vector((0,travel*walk,z*walk))
        foot.location=ankle
        foot.rotation_euler.x=pitch*walk
        h=M @ H;k=knee_at(H,K,A,h,ankle)
        points=leg.data.splines[0].bezier_points
        for node,at in zip(points,(h,k,ankle)):node.co=at
        leg.data.update_tag()
    assert grounded>=1
    bpy.context.view_layer.update()

build(R)
scn=bpy.context.scene
scn.cycles.samples=a.samples
scn.render.resolution_x=scn.render.resolution_y=a.res
# Keep the rig relative to the root; apply camera-facing yaw after solving feet.
for f in range(8):
    root.rotation_euler.z=0
    bpy.context.view_layer.update()
    pose(f/6 if f < 6 else 0, 0 if f < 6 else (.5 if f == 6 else 1.), idle=(f==0))
    for name,yaw in VIEWS:
        root.rotation_euler.z=yaw
        bpy.context.view_layer.update()
        scn.render.filepath=str(Path(a.out).resolve()/f'{name}_{f}.png')
        bpy.ops.render.render(write_still=True)
