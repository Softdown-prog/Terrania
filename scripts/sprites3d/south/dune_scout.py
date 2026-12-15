from pathlib import Path
import sys, math
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from kit import *
R=recipe('dune-scout')
a=parse_args(R['render']['resolution'],R['render']['samples'])
M=materials(R)
r=empty('Pequenino Batedor das Dunas',(0,0,0))
hood=M['hood']
seam=M['seam']
lining=M['lining']
cape=M['cape']
shirt=M['shirt']
leather=M['leather']
soft=M['soft']
sole=M['sole']
brass=M['brass']
teal=M['teal']
skin=M['skin']
light=M['light']
dark=M['dark']
offwhite=M['offwhite']
black=M['black']
stone=M['stone']
def S(n,p,sc,m,rot=(0,0,0),sub=3):
 return sphere(n,p,sc,m,sub=sub,parent=r,rot=rot)
def T(n,ps,rad,m):
 return tube(n,ps,rad,m,parent=r,res=8)
def surf(n,V,F,m):
 me=bpy.data.meshes.new(n);me.from_pydata(V,[],F);me.update()
 o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);o.parent=r;o.data.materials.append(m)
 for p in me.polygons:p.use_smooth=True
 return o
# Túnica, calça e botas baixas.
S('quadril',(0,.045,1.00),(.370,.258,.30),shirt)
S('túnica',(0,.033,1.47),(.446,.296,.587),shirt,sub=4)
for s in (-1,1):
 x=s*.211; y=-.060 if s<0 else .046
 T('perna',[(x,y,1.04),(x+s*.02,y,.54),(x+s*.06,y,.21)],[.153,.132,.115],leather)
 S('bota',(x+s*.067,y-.092,.137),(.167,.256,.124),soft,rot=(0,0,s*.22))
 S('sola',(x+s*.067,y-.087,.061),(.168,.258,.060),sole,rot=(0,0,s*.22))
 S('cano da bota',(x+s*.045,y,.264),(.149,.155,.167),leather)
 S('viés da bota',(x+s*.039,y,.342),(.154,.157,.046),soft)
# Capa curta, aberta na frente, com dobras contínuas atrás.
V=[]; F=[]; N=47
for row,(z,xx,yy,amp) in enumerate([(2.032,.321,.265,.035),(1.926,.505,.362,.058),(1.62,.585,.400,.076),(1.176,.613,.436,.123),(.746,.643,.457,.161),(.705,.648,.457,.158)]):
 for j in range(N):
  t=-math.pi/2+.45+j/(N-1)*(math.tau-.90)
  f=1+amp*(.72*math.cos(9*t+.7)+.28*math.sin(5*t))
  V.append((xx*f*math.cos(t),.16+yy*f*math.sin(t),z+amp*.28*math.cos(5*t)+.025*math.sin(t)))
  if row and j:
   q=row*N+j;F.append((q-1,q,q-N,q-N-1))
c=surf('capa curta com pregas',V,F,cape);c.modifiers.new('espessura do tecido','SOLIDIFY').thickness=.028
for idx in (0,N-1):
 T('viés da abertura',[V[k*N+idx] for k in range(6)],[.022,.038,.035,.031,.029,.020],hood)
T('vivo da barra',[V[5*N+j] for j in range(N)],[.021]*N,lining)
# Faixa, bolsa e fecho.
S('cinto',(0,-.006,1.126),(.402,.295,.095),leather)
S('fecho do cinto',(0,-.294,1.133),(.087,.035,.058),brass)
T('tiracolo dianteiro',[(-.36,-.229,1.91),(-.24,-.292,1.75),(.02,-.326,1.52),(.29,-.255,1.31),(.44,-.163,1.19)],[.046,.055,.055,.055,.052],leather)
T('tiracolo nas costas',[(-.343,.318,1.94),(-.26,.49,1.78),(-.13,.568,1.63),(.031,.601,1.49),(.228,.573,1.35),(.41,.49,1.22),(.535,.254,1.13),(.505,-.095,1.12)],[.043,.043,.044,.045,.045,.044,.043,.04],leather)
S('bolsa',(.48,-.119,1.08),(.186,.172,.213),leather,rot=(.06,-.18,0))
S('aba da bolsa',(.48,-.219,1.187),(.184,.093,.099),soft,rot=(.13,-.18,0))
S('botão da bolsa',(.467,-.304,1.144),(.034,.023,.035),brass)
# Cabeça pequena dentro de capuz redondo, com contorno espesso e visível de perfil.
S('sombra da abertura',(0,-.264,2.521),(.421,.260,.451),lining,sub=4)
S('rosto',(0,-.352,2.516),(.306,.236,.334),skin,sub=4)
S('bochecha',(0,-.442,2.405),(.234,.133,.173),skin)
V=[];F=[];N=56; rings=[(.357,.404,-.461,2.536),(.429,.470,-.453,2.57),(.483,.518,-.328,2.61),(.490,.510,-.10,2.62),(.436,.467,.128,2.586),(.285,.349,.294,2.536),(.077,.145,.409,2.496)]
for i,(x,z,y,h) in enumerate(rings):
 for j in range(N):
  t=j/N*math.tau
  V.append((x*math.cos(t)*(1+.025*math.sin(t*5)),y+.028*math.sin(t*2),h+z*math.sin(t)))
  if i:
   u=i*N+j;k=i*N+(j+1)%N;F.append((u,k,k-N,u-N))
F.append(tuple(range((len(rings)-1)*N,len(rings)*N)))
co=surf('capuz redondo',V,F,hood);co.modifiers.new('forro espesso','SOLIDIFY').thickness=.032
T('galão do capuz',[V[j] for j in range(N)]+[V[0]],[.023]*(N+1),seam)
T('costura do topo',[(0,-.249,3.121),(.03,-.06,3.138),(.045,.137,3.047),(.02,.30,2.89),(0,.412,2.507)],[.013,.018,.018,.014,.009],seam)
S('lenço no pescoço',(0,-.083,2.109),(.372,.291,.130),teal)
T('ponta curta do lenço',[(-.24,.199,2.09),(-.30,.388,1.916),(-.372,.423,1.707),(-.33,.502,1.59)],[.056,.09,.071,.020],teal)
S('nariz',(0,-.574,2.511),(.065,.084,.069),light)
for s in (-1,1):
 S('sombra dos olhos',(s*.126,-.543,2.567),(.084,.033,.049),dark,rot=(0,s*.18,0))
 S('olho',(s*.124,-.567,2.564),(.061,.021,.035),offwhite,rot=(0,s*.18,0))
 S('pupila',(s*.112,-.588,2.564),(.028,.010,.028),black)
 S('luz do olho',(s*.112-.008,-.598,2.576),(.010,.006,.010),seam)
 T('sobrancelha',[(s*.061,-.543,2.626),(s*.124,-.550,2.64),(s*.185,-.515,2.634)],[.013,.023,.010],dark)
T('boca',[(-.075,-.561,2.419),(0,-.585,2.405),(.075,-.554,2.421)],[.008,.015,.008],dark)
# Mão direita sustenta a funda de corda e bolsa com pedra; nada fica flutuando.
for s in (-1,1):
 P=(s*.397,-.007,1.827); E=(s*.563,-.097,1.51); H=(s*.612,-.304,1.309 if s<0 else 1.405)
 T('manga',[P,E,H],[.145,.130,.103],shirt)
 S('punho',H,(.101,.101,.118),skin)
 if s>0:
  for j in range(3): S('dedos',(H[0]+.035,H[1]-.073,H[2]+(j-1)*.055),(.081,.046,.031),skin)
 T('punho de tecido',[(E[0],E[1],E[2]),(H[0],H[1]+.050,H[2]+.047)],[.134,.113],hood)
T('laço da funda',[(.638,-.373,1.421),(.785,-.389,1.732),(.970,-.361,1.834),(1.079,-.375,1.601),(1.056,-.395,1.281),(.989,-.419,1.169)],[.042,.036,.033,.034,.036,.044],soft)
T('segunda ponta da funda',[(.662,-.355,1.411),(.779,-.407,1.234),(.914,-.436,1.147),(1.040,-.415,1.164)],[.041,.037,.038,.044],leather)
S('berço de couro',(1.019,-.416,1.179),(.164,.107,.086),leather,rot=(0,-.14,-.12))
S('seixo preso na funda',(1.034,-.440,1.244),(.104,.079,.077),stone,rot=(.35,.18,.32),sub=2)
for j in range(2):
 S('rebite da funda',(.928+.165*j,-.497,1.179),(.021,.016,.021),brass,sub=2)
build(R)
sc=bpy.context.scene;sc.cycles.samples=a.samples
sc.render.resolution_x=sc.render.resolution_y=a.res
sc.render.threads_mode='FIXED';sc.render.threads=8

from mathutils import Matrix
scene=sc
bpy.context.view_layer.update()
def center(o):
    return sum((o.matrix_world@Vector(v) for v in o.bound_box),Vector())/8
parts=[]
for o in r.children:
    p=center(o)
    name=o.name.split('.')[0]
    left=p.x<0
    leg=name in ('perna','bota','sola','cano da bota','viés da bota')
    clothpart=name in ('capa curta com pregas','viés da abertura','vivo da barra','tiracolo nas costas')
    animated=False
    if leg or clothpart:
        if o.type=='MESH':
            pts=[(v,v.co.copy()) for v in o.data.vertices]
        else:
            pts=[(v,v.co.copy()) for sp in o.data.splines for v in sp.bezier_points]
        animated=(o.matrix_world.copy(),[(v,o.matrix_world@co) for v,co in pts])
    arm=name in ('manga','punho de tecido','punho','dedos')
    spear=name in ('laço da funda','segunda ponta da funda','berço de couro','seixo preso na funda','rebite da funda')
    parts.append((o,o.matrix_basis.copy(),left,leg,clothpart,arm,spear,animated))
def smooth(x):
    x=max(0.,min(1.,x));return x*x*(3-2*x)
def pose(q=None, wind=0.):
    ph=math.tau*(q or 0.)
    for o,orig,left,leg,clothpart,arm,spear,anim in parts:
        dz=-.020+.027*math.cos(2*ph-.22)
        if q is None and (leg or clothpart):
            continue
        if leg or clothpart:
            m,pts=anim
            inv=m.inverted()
            t=(q+(.5 if left else 0))%1
            if t<.61:
                reach=-.33+.66*t/.61
                lift=0
            else:
                z=(t-.61)/.39
                reach=.33-.66*smooth(z)
                lift=.22*math.sin(math.pi*z)**1.25
            for v,p in pts:
                if leg:
                    w=1-smooth((p.z-.25)/.81)
                    mov=Vector((0,reach*w,lift*w+dz*(1-w)))
                else:
                    w=1-smooth((p.z-.71)/1.24)
                    mov=Vector((.038*w*math.sin(ph),w*.092*math.sin(ph+p.x*2.5),dz+.036*w*math.cos(2*ph+p.x)))
                v.co=inv@(p+mov)
            continue
        M=Matrix.Translation(Vector((.032*math.sin(ph),0,dz if q is not None else 0.)))
        if arm or spear:
            side=-1 if left and not spear else 1
            shoulder=Vector((side*.397,-.007,1.827))
            swing=(.265 if side<0 else -.139)*math.cos(ph) if q is not None else (.08 if side<0 else -.48)*wind
            M=M@Matrix.Translation(shoulder)@Matrix.Rotation(swing,4,'X')@Matrix.Translation(-shoulder)
        o.matrix_basis=M@orig
    bpy.context.view_layer.update()
out=Path(a.out).resolve()
# Repouso independente, cinco fases da passada aprovada; 6/7 repetem o repouso.
for f in range(6):
    if f == 0:
        for _,_,_,_,_,_,_,anim in parts:
            if anim:
                m,pts=anim
                inv=m.inverted()
                for v,point in pts: v.co=inv@point
    pose((f-1)/5 if 1 <= f <= 5 else None)
    for name,yaw in VIEWS:
        r.rotation_euler.z=yaw
        bpy.context.view_layer.update()
        scene.render.filepath=str(out/f'{name}_{f}.png')
        bpy.ops.render.render(write_still=True)
from shutil import copyfile
for name,_ in VIEWS:
    for col in (6,7):
        copyfile(out/f'{name}_0.png',out/f'{name}_{col}.png')
