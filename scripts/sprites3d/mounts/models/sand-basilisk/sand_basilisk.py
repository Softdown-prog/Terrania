"""Prévia de autoria: Lagarto das Areias, montaria reptiliana de oito vistas."""
import math
import bpy
import kit as k
from equine_ik import knee, translated_origin


def build(R):
    M = k.materials(R)
    root = k.empty('sand-basilisk-root', (0, 0, 0))
    body = k.empty('sand-basilisk-body', (0, 0, 0), root)
    head = k.empty('reptile-head', (0, 0, 0), body)
    olive, pale, dark, gold, leather = [M[key] for key in ('olive', 'pale', 'dark', 'gold', 'leather')]

    def ell(name, xyz, size, mat, parent=body, sub=3, rot=(0, 0, 0)):
        return k.sphere(name, xyz, size, mat, sub=sub, parent=parent, rot=rot)

    def line(name, points, radii, mat, parent=body, res=5):
        return k.tube(name, points, radii, mat, parent=parent, res=res)

    k.merge('low-reptilian-trunk', [
        k.sphere('belly-core', (0, .06, 1.63), (.82, 1.67, .58), olive, sub=4),
        k.sphere('broad-shoulders', (0, -1.02, 1.74), (.83, .68, .63), olive, sub=4),
        k.sphere('reptile-haunch', (0, 1.10, 1.60), (.75, .66, .52), olive, sub=4),
        k.sphere('angled-neck', (0, -1.62, 2.05), (.47, .76, .45), olive, sub=4),
    ], olive, parent=body, voxel=.037)
    ell('sand-pale-belly', (0, .05, 1.30), (.63, 1.30, .30), pale)
    for side in (-1, 1):
        for i in range(13):
            y = -1.38 + i*.21
            w = .72 - max(0,abs(y)-.82)*.24
            for row, (depth, z) in enumerate(((.82, 1.96), (.96, 1.76), (1.0, 1.55))):
                ell(f'flank-scale-{side}-{i}-{row}', (side*depth*w, y+.08*(row%2), z),
                    (.085,.153,.105), pale if (i+row*2)%7==0 else M['scale'], sub=2,
                    rot=(.25, side*.34, 0))
        ell(f'shoulder-{side}', (side*.65,-1.03,1.61), (.33,.47,.34), olive)
        ell(f'hip-{side}', (side*.64,1.04,1.48), (.32,.45,.32), olive)
    for i in range(11):
        y = -1.62 + i*.32
        # Intervalo limpa a área sob o assento.
        if -.63 < y < .56:
            continue
        z = 2.17 - max(0,y)*.12
        line(f'dorsal-fin-{i}', [(0,y,z),(0,y+.10,z+.29),(0,y+.24,z+.36)],
             [.13,.073,.003], gold if i%3==0 else pale)

    k.merge('elongated-skull', [
        k.sphere('braincase', (0,-2.24,2.55), (.53,.61,.39), olive, sub=4),
        k.sphere('long-snout', (0,-2.83,2.43), (.43,.55,.23), olive, sub=4),
        k.sphere('rounded-nose', (0,-3.15,2.39), (.36,.25,.17), olive, sub=4),
    ], olive, parent=head, voxel=.030)
    ell('lower-jaw', (0,-2.77,2.225), (.39,.60,.114), pale, head)
    ell('amber-dewlap', (0,-2.10,2.10), (.36,.37,.25), M['copper'], head)
    for side in (-1, 1):
        line(f'mouth-seam-{side}',[(side*.34,-3.27,2.30),(side*.43,-2.83,2.31),(side*.46,-2.45,2.29)],
             [.012,.024,.008], dark, head)
        ell(f'nostril-{side}',(side*.27,-3.25,2.46),(.047,.047,.026),dark,head)
        ell(f'eye-socket-{side}',(side*.485,-2.48,2.62),(.13,.13,.13),dark,head)
        ell(f'gold-eye-{side}',(side*.559,-2.53,2.62),(.070,.085,.078),gold,head)
        ell(f'slit-pupil-{side}',(side*.613,-2.56,2.62),(.022,.026,.052),dark,head)
        line(f'brow-{side}',[(side*.35,-2.72,2.69),(side*.50,-2.53,2.78),(side*.47,-2.29,2.76)],
             [.044,.065,.027],pale,head)
        pivot=(side*.29,-2.07,2.46)
        tips=[(side*x,y,z) for x,y,z in [(.46,-2.03,3.08),(.69,-1.90,3.12),(.88,-1.68,3.02),(.99,-1.55,2.80),(.94,-1.46,2.58),(.75,-1.48,2.35)]]
        verts=[pivot]
        for i,tip in enumerate(tips):
            if i:
                prev=tips[i-1]
                verts.append(tuple((prev[j]+tip[j])*.40+pivot[j]*.20 for j in range(3)))
            verts.append(tip)
        mesh=bpy.data.meshes.new(f'frill-web-{side}')
        faces=[(0,i,i+1) if side>0 else (0,i+1,i) for i in range(1,len(verts)-1)]
        mesh.from_pydata(verts,[],faces)
        mesh.materials.append(M['copper']); mesh.materials.append(gold)
        for p in mesh.polygons: p.material_index=(p.index//2)%2
        web=bpy.data.objects.new(f'bronze-neck-fan-{side}',mesh)
        bpy.context.collection.objects.link(web); web.parent=head
        web.modifiers.new('thick-frill','SOLIDIFY').thickness=.026
        for i,t in enumerate(tips):
            line(f'frill-rib-{side}-{i}',[pivot,tuple((pivot[j]+t[j])*.5 for j in range(3)),t],
                 [.043,.037,.005],pale if i%2==0 else M['copper'],head)

    tail_base=[(0,1.40,1.66),(.03,1.80,1.63),(.12,2.33,1.53),(.24,2.95,1.32),(.18,3.63,1.08),
               (-.04,4.13,1.02),(-.23,4.55,1.15),(-.25,4.88,1.26)]
    tail=line('long-tapered-reptile-tail',tail_base,[.36,.30,.235,.181,.126,.075,.038,.004],olive,res=8)
    spikes=[]
    for i,p in enumerate(tail_base[2:7]):
        origin=(p[0],p[1],p[2]+(.22-i*.035))
        spike=ell(f'tail-keel-{i}',origin,(.073,.15,.13-i*.014),gold if i%2 else pale,sub=2)
        spikes.append((spike,tuple(spike.location),origin))
    seat_z=R['rider']['seatModel'][2]
    ell('layered-saddle-pad',(0,.03,seat_z-.33),(.55,.67,.31),M['rug'])
    ell('saddle-leather-seat',(0,0,seat_z-.112),(.50,.59,.14),leather)
    for side in (-1,1):
        ell(f'saddle-woven-rug-{side}',(side*.60,.02,seat_z-.39),(.20,.70,.30),M['rug'])
        line(f'saddle-bronze-border-{side}',[(side*.71,-.60,seat_z-.23),(side*.78,-.56,seat_z-.62),
             (side*.79,.54,seat_z-.64),(side*.67,.62,seat_z-.25)],[.023]*4,gold)
        line(f'belly-girth-{side}',[(side*.39,.03,seat_z-.16),(side*.79,.03,seat_z-.50),
             (side*.67,.03,1.46),(0,.03,1.29)],[.046]*4,leather)
        line(f'stirrup-hanger-{side}',[(side*.48,-.17,seat_z-.16),(side*.72,-.18,seat_z-.52),
             (side*.79,-.18,seat_z-.72)],[.032]*3,leather)
        ring=[(side*.80,-.18+.095*math.cos(math.tau*i/14),seat_z-.73+.102*math.sin(math.tau*i/14)) for i in range(15)]
        line(f'stirrup-{side}',ring,[.017]*15,gold,res=3)
        line(f'reins-{side}',[(side*.39,-2.65,2.31),(side*.68,-1.24,2.44),(side*.47,-.42,seat_z+.12)],
             [.017,.017,.014],leather)
    line('saddle-cantle',[(-.44,.46,seat_z-.10),(0,.59,seat_z+.12),(.44,.46,seat_z-.10)],[.078]*3,leather)
    line('saddle-pommel',[(-.41,-.47,seat_z-.10),(0,-.54,seat_z+.09),(.41,-.47,seat_z-.10)],[.074]*3,leather)
    seat=k.empty('rider-seat-socket',tuple(R['rider']['seatModel']),body)

    G=R['gait']
    legs=[]
    for front in (True,False):
        for side in (-1,1):
            hx=side*G['hipX'];hy=G['frontY'] if front else G['rearY']; hz=G['hipZ']
            name=f'{int(front)}-{side}'
            upper=line('splayed-upper-'+name,[(hx,hy,hz),(hx,hy,.94),(hx,hy,.68)],[.22,.16,.12],olive,root)
            lower=line('splayed-lower-'+name,[(hx,hy,.68),(hx,hy,.39),(hx,hy,.18)],[.128,.106,.095],dark,root)
            joint=ell('joint-'+name,(hx,hy,.68),(.145,.17,.134),olive,root)
            paw=k.empty('lizard-clawed-foot-'+name,(hx,hy,.11),root)
            ell('fat-pad-'+name,(hx,hy,.115),(.19,.20,.112),olive,paw)
            for toe in range(4):
                x=hx+(toe-1.5)*.085;f=.29+(.045 if toe in (1,2) else 0)
                line(f'toe-{name}-{toe}',[(x,hy-.08,.115),(x+(toe-1.5)*.033,hy-f*.67,.084),
                     (x+(toe-1.5)*.049,hy-f,.052)],[.049,.040,.023],olive,paw)
                line(f'ivory-claw-{name}-{toe}',[(x+(toe-1.5)*.049,hy-f,.062),
                     (x+(toe-1.5)*.055,hy-f-.083,.023)],[.027,.002],pale,paw)
            legs.append((front,side,hx,hy,upper,lower,joint,paw,tuple(joint.location)))
    world_per_model=R['registry']['cell']/R['registry']['pxPerUnit']/R['stage']['box']

    def points(o,p):
        for bp,v in zip(o.data.splines[0].bezier_points,p):
            bp.co=v

    def pose(phase,moving):
        body.location.z=abs(math.sin(phase))*G['bobWorldUnits']*moving/(world_per_model*math.cos(math.radians(k.ELEVATION)))
        head.rotation_euler.x=.009*math.sin(phase*2)*moving
        wave=[(x+(.43*(i/7)**1.7)*math.sin(phase-i*.54)*moving,y,z+.075*(i/7)*math.sin(phase-i*.64)*moving)
              for i,(x,y,z) in enumerate(tail_base)]
        points(tail,wave)
        for i,(o,rest,origin) in enumerate(spikes):
            a,b=tail_base[i+2],wave[i+2]
            o.location=translated_origin(rest,a,b)
        for front,side,hx,hy,upper,lower,joint,paw,rest in legs:
            ph=phase+(math.pi if (side<0)==front else 0)
            fx=hx+side*(.34+.042*math.sin(ph)*moving)
            fy=hy+math.cos(ph)*G['stride']*moving
            fz=.11+max(0,math.sin(ph))*G['lift']*moving
            outward=fx-hx
            run=math.hypot(outward,fy-hy)
            ku,kz=knee((0,G['hipZ']),(run,fz+.075),G['upper'],G['lower'],front)
            # IK no plano do quadril/pata: comprimentos fixos mesmo com o passo lateral.
            hip=(hx,hy,G['hipZ'])
            kn=(hx+ku*outward/run,hy+ku*(fy-hy)/run,kz)
            ft=(fx,fy,fz+.075)
            points(upper,[hip,tuple((a+b)*.5 for a,b in zip(hip,kn)),kn])
            points(lower,[kn,tuple((a+b)*.5 for a,b in zip(kn,ft)),ft])
            joint.location=translated_origin(rest,(hx,hy,.68),kn)
            paw.location=(fx,fy,fz)
    pose(0,0)
    return {'root':root,'pose':pose,'seat':seat,'bones':[(q[4],q[5],q[6]) for q in legs]}
