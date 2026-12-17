"""Urso-das-Cavernas: corcova pesada, gelo no dorso e sela de ferro boreal."""
import math
import random
import kit as k
from equine_ik import knee, translated_origin


def build(R):
    m=k.materials(R)
    root=k.empty('cavern-bear-root',(0,0,0))
    body=k.empty('bear-body',(0,0,0),root)
    head=k.empty('bear-head',(0,-1.45,2.7),body)
    def ell(n,p,s,mat,parent=body,sub=3):return k.sphere(n,p,s,m[mat],sub=sub,parent=parent)
    def tube(n,p,w,mat,parent=body):return k.tube(n,p,w,m[mat],parent=parent,res=5)
    k.merge('heavy-shoulders-and-hump',[
      k.sphere('ribcage',(0,-.24,2.15),(.90,1.45,.83),m['fur'],sub=4),
      k.sphere('shoulders',(0,-.91,2.46),(1.02,.77,1.02),m['fur'],sub=4),
      k.sphere('haunch',(0,.98,1.98),(.91,.85,.80),m['fur'],sub=4),
      k.sphere('sloping-neck',(0,-1.47,2.53),(.71,.77,.66),m['fur'],sub=4)],m['fur'],parent=body,voxel=.041)
    ell('tail-stub',(0,1.86,2.0),(.25,.24,.22),'blue')
    ell('deep-throat',(0,-1.36,1.94),(.53,.54,.48),'blue')
    ell('broad-bear-head',(0,-1.92,2.56),(.74,.64,.61),'fur',head,4)
    ell('blunt-bear-muzzle',(0,-2.30,2.42),(.49,.34,.32),'blue',head,4)
    ell('wide-jaw',(0,-2.16,2.21),(.49,.37,.24),'blue',head)
    ell('rounded-black-nose',(0,-2.57,2.51),(.33,.14,.15),'nose',head)
    ell('nose-shine',(-.07,-2.681,2.57),(.075,.012,.015),'blue',head)
    rng=random.Random(241)
    seat_z=R['rider']['seatModel'][2]
    for s in (-1,1):
        ell(f'round-ear-{s}',(s*.53,-1.62,3.10),(.255,.17,.255),'fur',head)
        ell(f'ear-cavity-{s}',(s*.56,-1.77,3.12),(.145,.061,.149),'blue',head)
        ell(f'eye-socket-{s}',(s*.48,-2.19,2.72),(.153,.11,.115),'nose',head)
        ell(f'ice-eye-{s}',(s*.544,-2.24,2.74),(.076,.051,.069),'eye',head)
        ell(f'pupil-{s}',(s*.582,-2.27,2.74),(.025,.024,.052),'nose',head)
        ell(f'eye-glint-{s}',(s*.591,-2.28,2.768),(.015,.013,.015),'cream',head,2)
        tube(f'heavy-brow-{s}',[(s*.29,-2.28,2.82),(s*.47,-2.25,2.87),(s*.61,-2.13,2.85)],[.063,.089,.028],'blue',head)
        tube(f'jaw-line-{s}',[(0,-2.56,2.33),(s*.24,-2.50,2.27),(s*.46,-2.33,2.27)],[.021,.024,.012],'nose',head)
        for i in range(14):
            y=-1.32+rng.random()*2.55; z=(2.46 if y<.14 else 2.18)+rng.uniform(-.42,.21)
            x=.819+rng.uniform(-.05,.04)
            tube(f'matte-coat-lock-{s}-{i}',[(s*x,y,z),(s*(x+.062),y+.13,z-.12),(s*(x-.018),y+.25,z-.28)],
                 [.07,.053,.004], 'frost' if i%3==0 else 'fur')
        for i in range(4):
            y=-.98+i*.61;x=s*(.70+.06*(i%2));z=2.78 if i<2 else 2.51
            end=(x+s*.19,y+.18,z+.34+(i%3)*.105)
            tube(f'dorsal-ice-{s}-{i}',[(x,y,z),((x+end[0])*.5,y+.05,z+.15),end],[.147,.112,.004],'ice')
            tube(f'dorsal-ice-highlight-{s}-{i}',[(x+s*.05,y-.019,z+.09),(end[0],end[1]-.019,end[2]-.04)],
                 [.044,.004],'iceTip')
        ell(f'blue-wool-saddle-pad-{s}',(s*.68,.115,seat_z-.37),(.26,.66,.30),'cloth')
        tube(f'boreal-iron-trim-{s}',[(s*.70,-.51,seat_z-.22),(s*.90,-.48,seat_z-.56),
            (s*.90,.64,seat_z-.57),(s*.70,.70,seat_z-.27)],[.036]*4,'iron')
        tube(f'girth-{s}',[(s*.59,.04,seat_z-.38),(s*.89,.04,seat_z-.70),(s*.61,.04,1.54)],[.052]*3,'leather')
        tube(f'iron-rein-{s}',[(s*.40,-2.37,2.37),(s*.65,-1.31,2.66),(s*.47,-.43,seat_z+.10)],[.024,.024,.019],'leather')
        tube(f'stirrup-hanger-{s}',[(s*.46,-.15,seat_z-.10),(s*.83,-.15,seat_z-.77)],[.035,.032],'leather')
        strip=[(s*.87,-.15+.118*math.cos(math.tau*i/14),seat_z-.80+.13*math.sin(math.tau*i/14)) for i in range(15)]
        tube(f'stirrup-{s}',strip,[.021]*15,'iron')
    ell('saddle-seat',(0,0,seat_z-.15),(.56,.69,.18),'leather',sub=4)
    tube('saddle-iron-cantle',[(-.45,.55,seat_z-.14),(0,.63,seat_z+.102),(.45,.55,seat_z-.14)],
        [.073,.083,.073],'iron')
    seat=k.empty('rider-seat-socket',tuple(R['rider']['seatModel']),body)
    g=R['gait']
    legs=[]
    for front in (True,False):
        for s in (-1,1):
            x=s*g['hipX']; y=g['frontY'] if front else g['rearY']; z=g['hipZ']; n=f'{front}-{s}'
            upper=tube('stocky-upper-'+n,[(x,y,z),(x,y,1.27),(x,y,.83)],[.385,.332,.252],'fur',root)
            lower=tube('stocky-lower-'+n,[(x,y,.83),(x,y,.49),(x,y,.185)],[.250,.236,.219],'blue',root)
            joint=ell('joint-'+n,(x,y,.83),(.279,.282,.265),'fur',root)
            paw=k.empty('plantigrade-paw-'+n,(x,y,.12),root)
            ell('heavy-pad-'+n,(x,y-.04,.137),(.342,.326,.151),'fur',paw)
            for j in range(5):
                X=x+(j-2)*.109; Y=y-.238+abs(j-2)*.015
                ell(f'toe-{n}-{j}',(X,Y,.109),(.074,.095,.075),'fur',paw)
                tube(f'claw-{n}-{j}',[(X,Y-.058,.108),(X,Y-.094,.071),(X,Y-.112,.046)],[.021,.015,.003],'nose',paw)
            legs.append((front,s,x,y,upper,lower,joint,paw,tuple(joint.location)))
    units=R['registry']['cell']/R['registry']['pxPerUnit']/R['stage']['box']
    def points(obj,pts):
        for bp,value in zip(obj.data.splines[0].bezier_points,pts):bp.co=value
    def mid(a,b):return tuple((x+y)*.5 for x,y in zip(a,b))
    def pose(phase,moving):
        bob=abs(math.sin(phase))*g['bobWorldUnits']*moving/(units*math.cos(math.radians(k.ELEVATION)))
        body.location.z=bob
        head.rotation_euler.x=.018*math.cos(phase)*moving
        for front,s,x,y,up,lo,joint,paw,j0 in legs:
            ph=phase+(math.pi if (s<0)==front else 0)
            dx=s*(.13+.021*math.sin(ph)*moving);dy=math.cos(ph)*g['stride']*moving
            z=.12+max(0,math.sin(ph))*g['lift']*moving; run=math.hypot(dx,dy)
            along,high=knee((0,g['hipZ']+bob),(run,z+.065),g['upper'],g['lower'],front)
            hip=(x,y,g['hipZ']+bob); bend=(x+along*dx/run,y+along*dy/run,high); foot=(x+dx,y+dy,z+.065)
            points(up,[hip,mid(hip,bend),bend]);points(lo,[bend,mid(bend,foot),foot])
            joint.location=translated_origin(j0,(x,y,.83),bend)
            paw.location=(x+dx,y+dy,z)
    pose(0,0)
    return {'root':root,'pose':pose,'seat':seat,'bones':[(b[4],b[5],b[6]) for b in legs]}
