from pathlib import Path
import sys, math
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from kit import *
R=recipe('oasis-elf')
a=parse_args(R['render']['resolution'],R['render']['samples'])
M=materials(R)
r=empty('Elfo Patrulheiro do Oásis',(0,0,0))
linen=M['linen']
ivory=M['ivory']
fold=M['fold']
gold=M['gold']
indigo=M['indigo']
skin=M['skin']
ear=M['ear']
dark=M['dark']
leather=M['leather']
wood=M['wood']
iron=M['iron']
edge=M['edge']
eye=M['eye']
def S(n,p,sc,m,rot=(0,0,0),sub=3):
 return sphere(n,p,sc,m,sub=sub,parent=r,rot=rot)
def T(n,ps,rad,m):
 return tube(n,ps,rad,m,parent=r,res=7)
def cloth(n,rows,m):
 N=48; V=[]; F=[]
 for ax,ay,z,amp in rows:
  for j in range(N):
   t=math.tau*j/N
   f=1+amp*(.6*math.cos(t*9+.38)+.4*math.sin(t*5+.2))
   V.append((ax*math.cos(t)*f,ay*math.sin(t)*f,z+amp*.18*math.cos(t*5)))
 for i in range(len(rows)-1):
  for j in range(N): F.append((i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j))
 F.extend([tuple(range(N-1,-1,-1)),tuple(range((len(rows)-1)*N,len(rows)*N))])
 me=bpy.data.meshes.new(n);me.from_pydata(V,[],F);me.update()
 ob=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(ob);ob.parent=r;ob.data.materials.append(m)
 for p in me.polygons:p.use_smooth=len(p.vertices)==4
 return ob
for side in (-1,1):
 x=side*.248;y=.06 if side>0 else -.10
 T('calça',[(x,y,1.62),(x+side*.03,y,.75),(x+side*.06,y,.21)],[.163,.137,.108],fold)
 T('bota',[(x+side*.06,y,.23),(x+side*.05,y,.49),(x+side*.04,y,.67)],[.132,.152,.14],leather)
 S('sola',(x+side*.062,y-.093,.08),(.166,.251,.075),dark,rot=(0,0,side*.12))
 S('biqueira',(x+side*.062,y-.109,.142),(.161,.242,.098),leather,rot=(0,0,side*.12))
cloth('saia de linho com pregas',[(.58,.397,.69,.18),(.61,.385,.72,.18),(.54,.353,1.14,.18),(.478,.355,1.55,.14),(.405,.291,2.00,.062),(.38,.29,2.07,.04)],linen)
cloth('barra tecida',[(.586,.404,.704,.18),(.598,.398,.747,.18),(.596,.396,.782,.175)],ivory)
cloth('gibão de linho',[(.388,.29,1.95,.05),(.393,.293,2.04,.06),(.423,.296,2.38,.06),(.544,.328,2.74,.042),(.508,.28,2.96,.042),(.208,.17,3.07,0)],linen)
cloth('cinto de couro',[(.418,.316,1.988,.02),(.428,.329,2.024,.02),(.418,.315,2.144,.02)],leather)
S('fivela',(0,-.334,2.06),(.104,.034,.08),gold)
S('estojo lateral',(.47,.091,1.86),(.145,.123,.209),leather,rot=(0,-.15,.05))
S('tampa do estojo',(.49,.077,1.99),(.147,.13,.075),fold)
for s in (-1,1):
 T('debrum da frente',[(s*.23,-.26,2.94),(s*.26,-.304,2.70),(s*.18,-.308,2.30),(s*.14,-.317,2.17)],[.028,.033,.029,.023],ivory)
 T('costura da saia',[(s*.118,-.332,2.01),(s*.18,-.354,1.58),(s*.216,-.377,1.10),(s*.267,-.402,.779)],[.016,.024,.023,.016],fold)
T('tiracolo dianteiro',[(-.46,-.208,2.934),(-.32,-.322,2.75),(.04,-.348,2.52),(.29,-.256,2.34),(.44,-.169,2.08)],[.057,.059,.058,.059,.052],leather)
T('tiracolo nas costas',[(-.46,.18,2.934),(-.23,.31,2.71),(.07,.321,2.50),(.30,.267,2.26),(.44,.169,2.08)],[.057,.059,.058,.059,.052],leather)
for s in (-1,1):
 P=(s*.46,0,2.82);E=(s*.708,-.02 if s>0 else -.14,2.33);H=(s*.69,-.20 if s>0 else -.43,1.98 if s>0 else 2.19)
 T('manga',[P,E,H],[.168,.143,.100],linen)
 S('ombreira discreta',(s*.50,.01,2.84),(.215,.245,.121),leather,rot=(0,s*.22,0))
 S('ponta em linho da manga',((E[0]+H[0])/2,(E[1]+H[1])/2,(E[2]+H[2])/2),(.131,.144,.106),ivory,rot=(-.44,s*.16,0))
 S('mão',H,(.106,.107,.134),skin)
 if s<0:
  for j in range(3):
   S('dedos da pegada',(H[0]-.055,H[1]-.068,H[2]+(j-1)*.054),(.077,.046,.031),skin)
S('pescoço',(0,-.02,3.03),(.166,.144,.209),skin)
S('face',(0,-.051,3.42),(.307,.246,.375),skin)
S('mandíbula',(0,-.122,3.262),(.241,.186,.188),skin)
S('nariz',(0,-.290,3.435),(.057,.091,.092),skin,rot=(.18,0,0))
T('boca',[(-.082,-.284,3.316),(0,-.300,3.302),(.083,-.275,3.313)],[.008,.014,.008],ear)
for s in (-1,1):
 T('orelha pontuda',[(s*.257,-.033,3.395),(s*.347,-.028,3.441),(s*.466,.008,3.564)],[.077,.067,.006],skin)
 T('dobra da orelha',[(s*.294,-.096,3.411),(s*.364,-.076,3.478),(s*.438,-.015,3.548)],[.022,.024,.004],ear)
 S('olho',(s*.139,-.278,3.489),(.057,.020,.028),dark,rot=(0,s*.08,0))
 S('íris',(s*.132,-.297,3.489),(.024,.009,.020),eye)
 T('sobrancelha',[(s*.077,-.292,3.538),(s*.142,-.278,3.550),(s*.193,-.255,3.546)],[.014,.020,.008],dark)
S('turbante',(0,.001,3.714),(.36,.289,.189),ivory,rot=(.10,.04,0))
for k in range(4):
 S('volta do turbante',(0,-.010+k*.017,3.652+k*.045),(.359-k*.012,.288-k*.010,.081),linen if k in (0,2) else ivory,rot=(.07,(-1)**k*(.11+k*.013),0))
S('fecho do turbante',(-.162,-.257,3.712),(.058,.03,.065),gold)
T('gola enrolada',[(-.229,-.07,3.145),(-.15,-.206,3.131),(0,-.241,3.106),(.167,-.18,3.125),(.239,-.042,3.148),(.169,.151,3.13),(0,.206,3.12),(-.171,.147,3.13),(-.229,-.07,3.145)],[.080]*9,ivory)
# Pano da nuca visível só no perfil e nas costas.
for i in range(3):
 x=(i-1)*.138
 T('linho caído atrás',[(x,.208,3.674),(x*.99,.282,3.482),(x*.93,.224,3.17),(x*.93,.302,2.987-abs(x)*.65)],[.117,.116,.101,.062],linen if i==1 else ivory)
T('faixa do pescoço lateral',[(.165,.229,3.16),(.176,.319,2.98),(.289,.396,2.74),(.345,.414,2.61)],[.062,.107,.106,.024],indigo)
A=Vector((-.83,-.408,.29));B=Vector((-.757,-.461,4.02));D=(B-A).normalized()
T('haste da lança',[A,A.lerp(B,.50),B],[.043,.047,.042],wood)
for j in (0,.035,.44,.47,.50,.53,.91,.95,.98):
 p=A.lerp(B,j);T('amarra da lança',[p-D*.012,p+D*.014],[.053,.053],gold if j>.90 or j<.04 else leather)
C=B+D*.30; U=Vector((1,0,0)); W=Vector((0,1,0))
v=[tuple(B),tuple(C+U*.152),tuple(B+D*.627),tuple(C-U*.152),tuple(C-W*.055),tuple(C+W*.055)]
f=[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(1,0,5),(2,1,5),(3,2,5),(0,3,5)]
me=bpy.data.meshes.new('ferro');me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new('ponta facetada',me);bpy.context.collection.objects.link(o);o.parent=r;o.data.materials.append(iron);o.data.materials.append(edge)
for i,p in enumerate(o.data.polygons):p.material_index=i%2
build(R)
scene=bpy.context.scene;scene.cycles.samples=a.samples
scene.render.resolution_x=scene.render.resolution_y=a.res
scene.render.threads_mode='FIXED';scene.render.threads=8

from mathutils import Matrix
bpy.context.view_layer.update()
def center(o):
    return sum((o.matrix_world@Vector(v) for v in o.bound_box),Vector())/8
parts=[]
for o in r.children:
    p=center(o)
    name=o.name.split('.')[0]
    left=p.x<0
    leg=name in ('calça','bota','sola','biqueira')
    clothpart=name in ('saia de linho com pregas','barra tecida','costura da saia')
    animated=False
    if leg or clothpart:
        if o.type=='MESH':
            pts=[(v,v.co.copy()) for v in o.data.vertices]
        else:
            pts=[(v,v.co.copy()) for sp in o.data.splines for v in sp.bezier_points]
        animated=(o.matrix_world.copy(),[(v,o.matrix_world@co) for v,co in pts])
    arm=name in ('manga','ponta em linho da manga','mão','dedos da pegada')
    spear=name in ('haste da lança','amarra da lança','ponta facetada')
    parts.append((o,o.matrix_basis.copy(),left,leg,clothpart,arm,spear,animated))
def smooth(x):
    x=max(0.,min(1.,x));return x*x*(3-2*x)
def pose(q=None, wind=0.):
    ph=math.tau*(q or 0.)
    for o,orig,left,leg,clothpart,arm,spear,anim in parts:
        dz=-.026+.031*math.cos(2*ph-.22)
        if q is None and (leg or clothpart):
            continue
        if leg or clothpart:
            m,pts=anim
            inv=m.inverted()
            t=(q+(.5 if left else 0))%1
            if t<.61:
                reach=-.42+.84*t/.61
                lift=0
            else:
                z=(t-.61)/.39
                reach=.42-.84*smooth(z)
                lift=.275*math.sin(math.pi*z)**1.25
            for v,p in pts:
                if leg:
                    w=1-smooth((p.z-.35)/1.30)
                    mov=Vector((0,reach*w,lift*w+dz*(1-w)))
                else:
                    w=1-smooth((p.z-.66)/1.42)
                    mov=Vector((.038*w*math.sin(ph),w*.092*math.sin(ph+p.x*2.5),dz+.036*w*math.cos(2*ph+p.x)))
                v.co=inv@(p+mov)
            continue
        M=Matrix.Translation(Vector((.032*math.sin(ph),0,dz if q is not None else 0.)))
        if arm or spear:
            side=-1 if left or spear else 1
            shoulder=Vector((side*.46,0,2.82))
            swing=(.133 if side<0 else -.271)*math.cos(ph) if q is not None else (-.38 if side<0 else .10)*wind
            M=M@Matrix.Translation(shoulder)@Matrix.Rotation(swing,4,'X')@Matrix.Translation(-shoulder)
        o.matrix_basis=M@orig
    bpy.context.view_layer.update()
out=Path(a.out).resolve()
# Repouso, cinco fases da caminhada aprovada e dois preparos do ataque.
for f in range(8):
    if f == 0 or f >= 6:
        for _,_,_,_,_,_,_,anim in parts:
            if anim:
                m,pts=anim
                inv=m.inverted()
                for v,point in pts: v.co=inv@point
    pose((f-1)/5 if 1 <= f <= 5 else None, max(0,f-5)/2)
    for name,yaw in VIEWS:
        r.rotation_euler.z=yaw
        bpy.context.view_layer.update()
        scene.render.filepath=str(out/f'{name}_{f}.png')
        bpy.ops.render.render(write_still=True)
