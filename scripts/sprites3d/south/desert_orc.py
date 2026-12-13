"""Orc Nômade do Deserto, quatro vistas sob o estúdio Terrania."""
from pathlib import Path
import sys,math
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from kit import *
R=recipe('desert-orc')
a=parse_args(R['render']['resolution'], R['render']['samples'])
M=materials(R)
root=empty('Orc Nômade do Deserto',(0,0,0))
hip=empty('cinto',(0,.09,2.06),root)
chest=empty('tronco',(0,.06,2.69),hip)
head=empty('cabeça',(0,-.23,3.91),chest)
skin = M['skin']
skin_l = M['skin_l']
skin_d = M['skin_d']
leather = M['leather']
leather_d = M['leather_d']
hide = M['hide']
bone = M['bone']
bone_dark = M['bone_dark']
bronze = M['bronze']
cloth = M['cloth']
cloth_shade = M['cloth_shade']
boot = M['boot']
sole = M['sole']
black = M['black']
iris = M['iris']
scar = M['scar']
hair = M['hair']
def S(n,p,sc,m,pa=root,rot=(0,0,0),sub=3):
 return sphere(n,p,sc,m,sub=sub,parent=pa,rot=rot)
def T(n,ps,r,m,pa=root):
 return tube(n,ps,r,m,parent=pa,res=7)
def pin(n,p,m=bronze,pa=chest,r=.050):
 return S(n,p,(r,r*.63,r),m,pa,sub=2)

# Coluna, peitoral e costas: volumes separados, sem contorno preto.
S('quadril',(0,.06,1.96),(.61,.39,.38),leather_d,hip,sub=4)
S('abdômen',(0,.087,2.42),(.67,.41,.61),skin,chest,rot=(.10,0,0),sub=4)
S('caixa torácica',(0,.091,3.04),(.92,.52,.65),skin,chest,rot=(.11,0,0),sub=4)
for s in (-1,1):
 S('peitoral',(s*.378,-.309,3.14),(.49,.25,.34),skin_l,chest,rot=(.14,s*.16,0),sub=4)
 S('omoplata',(s*.402,.425,3.14),(.46,.24,.42),skin,chest,rot=(-.12,s*.21,0))
 for j in range(3):
  S('abdômen '+str(j),(s*(.244-.023*j),-.302,2.8-j*.21),(.26,.14,.165),skin,chest,rot=(0,s*.08,0))
S('pescoço',(0,-.096,3.64),(.37,.33,.43),skin,head,rot=(.28,0,0),sub=4)
# Faixas em X na frente e arnês contínuo nas costas.
for s in (-1,1):
 ps=[(s*.49,.545,2.34),(s*.51,.652,3.03),(s*.58,.457,3.52),(s*.63,-.041,3.67),(s*.60,-.466,3.42),(s*.29,-.574,3.11),(-s*.08,-.46,2.75),(-s*.38,-.382,2.25)]
 T('tira grossa do arnês',ps,[.110,.119,.127,.120,.121,.112,.101,.115],leather,chest)
 T('costura da tira',[(x+s*.048,y-.072,z) for x,y,z in ps[3:]],[.023]*5,hide,chest)
 for x,y,z in ps[4:]: pin('rebite bronze',(x,y-.101,z),pa=chest,r=.047)
S('sela do arnês nas costas',(0,.635,3.12),(.25,.115,.32),leather_d,chest,rot=(0,.75,0))
for s in (-1,1): pin('rebite dorsal',(s*.14,.733,3.18),pa=chest,r=.048)
T('espinha dorsal',[(0,.58,2.65),(0,.637,3.0),(0,.569,3.43)],[.042,.095,.081],skin_l,chest)
T('cicatriz no peitoral',[(-.78,-.355,3.24),(-.67,-.529,3.20),(-.60,-.553,3.09),(-.57,-.567,3.02)],[.024,.029,.018,.004],scar,chest)
# Cinto, fivela, abas com dobras, bolsa lateral e couro enrolado.
S('faixa de cintura',(0,.04,2.18),(.693,.447,.20),leather,hip,sub=4)
S('fivela',(0,-.400,2.17),(.214,.085,.154),bronze,hip,sub=3)
S('fivela centro',(0,-.475,2.18),(.135,.028,.082),leather_d,hip)
pin('botão da fivela',(0,-.509,2.18),pa=hip,r=.054)
for s in (-1,1):
 for j in range(3): pin('tacha do cinto',(s*(.23+.106*j),-.413+.043*j,2.18),pa=hip,r=.042)
for rear in (False,True):
 side=1 if rear else -1
 for j in range(5):
  x=(j-2)*.147
  S('pano da saia',(x,side*(.34-.019*abs(j-2)),1.80),(.177,.126,.391-.032*abs(j-2)),cloth,hip,rot=(side*.15,((j-2)*-.092),0))
  T('dobra costurada',[(x,side*.427,2.04),(x-.021,side*.455,1.86),(x+.028,side*.443,1.58)],[.019,.027,.008],cloth_shade,hip)
S('bolsa lateral',(-.624,.27,1.972),(.194,.236,.251),leather,hip,rot=(.12,-.18,.05))
S('aba da bolsa',(-.716,.215,2.078),(.113,.208,.116),hide,hip)
pin('fecho da bolsa',(-.811,.173,2.036),pa=hip,r=.046)
# Cabeça larga: sobrancelhas pesadas, nariz chato e duas presas vindas da mandíbula.
S('crânio',(0,-.239,4.075),(.565,.419,.532),skin,head,rot=(.09,0,0),sub=4)
S('mandíbula',(0,-.388,3.83),(.49,.391,.295),skin,head,sub=4)
S('lábio inferior',(0,-.707,3.813),(.316,.112,.083),skin_l,head)
T('linha da boca',[(-.30,-.749,3.86),(-.16,-.797,3.857),(0,-.810,3.825),(.16,-.799,3.854),(.31,-.744,3.854)],[.016,.029,.032,.028,.014],skin_d,head)
S('ponte nasal',(0,-.609,4.087),(.155,.146,.228),skin,head)
S('nariz achatado',(0,-.736,3.995),(.215,.146,.126),skin_l,head,rot=(.11,0,0))
for s in (-1,1):
 S('narina',(s*.102,-.849,3.963),(.048,.027,.022),skin_d,head)
 S('maçã do rosto',(s*.311,-.519,3.993),(.207,.183,.158),skin_l,head,rot=(0,-s*.19,0))
 S('órbita',(s*.241,-.577,4.177),(.150,.081,.077),skin_d,head,rot=(0,-s*.25,0))
 S('olho',(s*.233,-.640,4.175),(.101,.046,.045),black,head,rot=(0,-s*.23,0))
 S('íris',(s*.217,-.679,4.175),(.039,.020,.035),iris,head)
 S('pupila',(s*.217,-.698,4.175),(.013,.010,.020),black,head,sub=2)
 T('sobreolho',[(s*.089,-.632,4.233),(s*.260,-.611,4.264),(s*.376,-.535,4.233)],[.054,.092,.045],skin,head)
 T('presa de baixo para cima',[(s*.255,-.736,3.80),(s*.342,-.798,3.875),(s*.353,-.795,3.994),(s*.316,-.754,4.068)],[.091,.070,.038,.005],bone,head)
 T('orelha angular',[(s*.442,-.253,4.118),(s*.601,-.214,4.143),(s*.741,-.100,4.279)],[.138,.123,.007],skin,head)
 T('interior da orelha',[(s*.531,-.312,4.127),(s*.633,-.263,4.179),(s*.709,-.149,4.247)],[.066,.058,.007],skin_d,head)
T('cicatriz da sobrancelha',[(.353,-.501,4.41),(.295,-.554,4.36),(.267,-.611,4.30)],[.018,.026,.014],scar,head)
# Cabeça raspada e uma tira curta de cabelo trançado na nuca.
for j in range(9):
 x=(j-4)*.087
 T('mecha rente',[(x,-.299,4.533-.13*abs(x)),(x*.94,.001,4.572-.14*abs(x)),(x*.71,.133,4.435-.14*abs(x))],[.041,.059,.021],hair,head)
for j in range(5):
 z=4.40-j*.122
 S('trança curta',(.074+math.sin(j*2)*.050,.236+j*.022,z),(.154-j*.013,.119-j*.008,.136),hair,head,rot=(0,(-1)**j*.30,0))
S('amarra da trança',(.09,.324,3.836),(.087,.083,.053),hide,head)

arms={};legs={};hand_nodes={}
for s in (-1,1):
 is_club=s==1
 shoulder=Vector((s*.87,-.025,3.247))
 elbow=Vector((s*1.17,-.155 if is_club else .012,2.69))
 hand=Vector((s*1.30,-.51 if is_club else -.26,2.47 if is_club else 2.087))
 arm=arms[s]=empty('ombro '+str(s),shoulder,chest)
 fore=empty('cotovelo '+str(s),elbow,arm)
 fist=hand_nodes[s]=empty('mão '+str(s),hand,fore)
 S('deltoide',shoulder,(.394,.362,.391),skin,arm,rot=(0,-s*.22,0),sub=4)
 T('braço', [shoulder,shoulder.lerp(elbow,.49),elbow],[.292,.303,.204],skin,arm)
 S('bíceps',shoulder.lerp(elbow,.60)+Vector((0,-.128,0)),(.259,.243,.349),skin_l,arm,rot=(0,-s*.34,0))
 T('antebraço',[elbow,elbow.lerp(hand,.50),hand],[.214,.253,.162],skin,fore)
 for j in range(4):
  u=.46+j*.116; x,y,z=elbow.lerp(hand,u)
  S('amarra de punho',(x,y,z),(.225-j*.018,.221-j*.014,.102),leather if j%2 else hide,fore,rot=((.64 if is_club else .29),s*.17,0))
 S('punho',hand,(.204,.193,.210),skin,fist,sub=4)
 for i in range(4):
  S('falange',(hand.x+(i-1.5)*.081,hand.y-.10,hand.z-(i%2)*.039),(.055,.094,.113),skin_l,fist,rot=(.41,0,.12))
 S('polegar',(hand.x-s*.132,hand.y-.015,hand.z+.079),(.096,.109,.168),skin,fist,rot=(.27,s*.38,0))
 if not is_club:
  S('ombreira de osso',(-.935,-.044,3.539),(.485,.343,.188),bone,arm,rot=(.029,-.24,.10),sub=4)
  S('base de couro da ombreira',(-.917,-.035,3.449),(.46,.353,.109),leather_d,arm)
  for j in range(5):
   x=-.642-j*.147
   T('crista óssea de ombro',[(x,-.058,3.535),(x-.058,-.046,3.730+.043*j),(x-.144,-.031,3.808+.040*j)],[.093,.062,.002],bone,arm)
   pin('pino da ombreira',(x,-.338,3.525+.006*j),pa=arm,r=.045)
 # Pernas curtas, botas de couro batido e joelheira de osso do lado do porrete.
 hx=Vector((s*.36,.064,1.94)); knee=Vector((s*.46,-.051,.993)); ank=Vector((s*.50,.034,.25))
 thigh=empty('coxa '+str(s),hx,hip)
 shin=empty('joelho '+str(s),knee,thigh)
 foot=empty('pé '+str(s),ank,shin)
 legs[s]=(thigh,shin,foot)
 T('coxa robusta',[hx,hx.lerp(knee,.45),knee],[.333,.357,.248],leather_d,thigh)
 S('calça de camurça',hx.lerp(knee,.42),(.341,.321,.545),leather,thigh,rot=(-.15,-s*.09,0))
 S('joelheira',(knee.x,knee.y-.224,knee.z+.016),(.233,.163,.258),bone if is_club else hide,shin,rot=(0,s*.12,0))
 T('cobertura da canela',[knee,ank.lerp(knee,.52),ank],[.238,.235,.202],boot,shin)
 for j in range(3):
  x,y,z=ank.lerp(knee,.35+j*.165)
  S('volta de couro na bota',(x,y,z),(.238,.237,.084),hide if j==0 else leather,shin,rot=(-.13,0,0))
 S('sola',(ank.x,-.131,.104),(.251,.455,.105),sole,foot,rot=(0,0,s*.15))
 S('biqueira',(ank.x,-.218,.191),(.246,.365,.153),boot,foot,rot=(0,0,s*.15))
# Porrete de osso talhado: silhueta clara e pedaços de couro no cabo.
pa=hand_nodes[1]
A=Vector((1.25,-.455,1.98)); B=Vector((1.60,-.406,4.05)); axis=(B-A).normalized()
T('cabo escuro',[A,A.lerp(B,.50),B],[.080,.098,.122],leather,pa)
for j in range(10):
 v=A.lerp(B,.09+j*.059)
 S('couro enrolado no porrete',v,(.133,.128,.049),hide if j%3==0 else leather_d,pa,rot=(.023,.17,.11))
ps=[B+axis*.12,B+axis*.43,B+axis*.87,B+axis*1.045]
T('cabeça do porrete de osso',ps,[.154,.317,.325,.197],bone,pa)
for k in range(8):
 th=math.tau*k/8
 normal=Vector((math.cos(th),math.sin(th),-.16*math.cos(th)))
 v=B+axis*(.67+.13*math.sin(th*2))
 T('ponta óssea',[v+normal*.25,v+normal*.37+axis*.078,v+normal*.435+axis*.159],[.092,.063,.004],bone if k%2==0 else bronze,pa)
for s in (-1,1):
 x0=B.x+s*.055
 T('fissura do osso',[(x0+.12,-.663,4.95),(x0+.095,-.700,4.81),(x0-.074,-.731,4.67),(x0-.040,-.654,4.56)],[.012,.026,.021,.006],bone_dark,pa)
root.scale.x=R['model']['widthScale']
build(R)
scene=bpy.context.scene;scene.cycles.samples=a.samples
scene.render.resolution_x=scene.render.resolution_y=a.res
scene.render.threads_mode='FIXED';scene.render.threads=8

# Keep the planted boot level while bending both segments to reach the ankle.
from mathutils import Quaternion
rest={s:tuple(o.location.copy() for o in legs[s]) for s in legs}
hip_rest=hip.location.copy()
def pose_walk(q):
    tau=math.tau
    phase=tau*q
    # A compressão sustenta o alcance das pernas; o sprite não duplica o balanço vertical do jogo.
    dz=-.122
    hip.location=hip_rest+Vector((0,0,dz))
    chest.rotation_euler.y=.031*math.sin(phase)
    chest.rotation_euler.z=.079*math.cos(phase)
    chest.rotation_euler.x=.036+.025*math.cos(2*phase)
    head.rotation_euler.z=-.045*math.cos(phase)
    head.rotation_euler.x=-.040
    for s,(thigh,shin,foot) in legs.items():
        t=(q+(0 if s==1 else .5))%1
        if t<.60:
            slide=-.47+.94*t/.60
            lift=0.
        else:
            u=(t-.60)/.40
            slide=.47-.94*(u*u*(3-2*u))
            lift=.255*math.sin(math.pi*u)**1.36
        h0,k0,a0=rest[s]
        h=h0+Vector((0,0,dz))
        ankle=a0+Vector((0,slide,lift))
        line=ankle-h; span=line.length; axis=line/span
        femur=k0-h0; tibia=a0-k0
        up=femur.length; low=tibia.length
        x=(up*up-low*low+span*span)/(2*span)
        assert 0<x<up,(q,s,x,up)
        poles=femur-axis*femur.dot(axis)
        knee=h+axis*x+poles.normalized()*math.sqrt(up*up-x*x)
        r1=femur.rotation_difference(knee-h)
        r2=tibia.rotation_difference(ankle-knee)
        for o,rot in ((thigh,r1),(shin,r1.inverted()@r2),(foot,r2.inverted()@Quaternion((1,0,0),.26*lift))):
            o.rotation_mode='QUATERNION'
            o.rotation_quaternion=rot
        arms[s].rotation_euler.x=-s*(.108 if s==1 else .213)*math.cos(phase)+.025*math.sin(phase)
        arms[s].rotation_euler.y=.024*s*math.sin(phase)
    bpy.context.view_layer.update()


def reset_pose():
    hip.location=hip_rest
    chest.rotation_euler=(0,0,0)
    head.rotation_euler=(0,0,0)
    for side in (-1,1):
        arms[side].rotation_euler=(0,0,0)
        for joint in legs[side]:
            joint.rotation_mode='QUATERNION'
            joint.rotation_quaternion=Quaternion((1,0,0,0))

out=Path(a.out).resolve()
for f in range(8):
    if 1<=f<=5:
        pose_walk((f-1)/5)
    else:
        reset_pose()
        if f>=6:
            wind=(f-5)*.5
            chest.rotation_euler.z=-.155*wind
            chest.rotation_euler.x=-.088*wind
            arms[1].rotation_euler.x=-.30*wind
            arms[1].rotation_euler.y=.14*wind
            arms[-1].rotation_euler.x=.10*wind
    for name,yaw in VIEWS:
        root.rotation_euler.z=yaw
        bpy.context.view_layer.update()
        scene.render.filepath=str(out/f'{name}_{f}.png')
        bpy.ops.render.render(write_still=True)
