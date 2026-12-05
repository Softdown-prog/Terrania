"""Esqueleto de pessoa para os humanoides do Norte (ADR 0233): um corpo rechonchudo de cabeça grande (como o desenho antigo) que cada espécie
veste e arma no seu próprio script. Fica em pé sobre o chão (z = 0), de frente para -Y, como o resto do kit.

Uso (dentro de um script de espécie, depois de `from kit import *`):

    B = biped(M, skin='skin', cloth='parka', trim='fur', boot='boot', w=1.0)   # chaves de material da receita
    B.torso / B.headp / B.SHD[±1] / B.ELB[±1] / B.HIP[±1] / B.KNE[±1]          # ossos para prender roupas e armas
    ...
    def pose(ph, wind=0.0):
        B.walk(ph)                    # pernas, tronco e braços em oposição
        # ... braços da arma por cima, preparo do golpe etc.

O que vem pronto: pernas (coxa, canela, bota), tronco com cintura e saia da roupa, braços com manga e mão, cabeça com olhos, nariz e sobrancelha.
A espécie acrescenta capuz, barba, elmo, armas, adornos.
"""
import math
from kit import *


class Biped:
    pass


def biped(M, skin='skin', cloth='cloth', trim='trim', boot='boot', eye='eye', glint='glint', sleeve=None, legs=None, w=1.0, h=1.0, head=1.0, skirt=True, face=True, hand=None):
    """Cria o corpo. `w` engorda (largura), `h` estica (altura), `head` aumenta a cabeça. Devolve um Biped com os ossos e `walk`."""
    SK, CL, TR, BT, EY, GL = (M[k] for k in (skin, cloth, trim, boot, eye, glint))
    SL = M[sleeve] if sleeve else CL     # manga (braço nu: passe o material da pele)
    LG = M[legs] if legs else CL         # calça
    HD = M[hand] if hand else SK         # mão (luva?)
    B = Biped()
    B.h = h
    B.root = empty('root', (0, 0, 0))
    B.pelvis = empty('pelvis', (0, 0, 1.0 * h), B.root)
    B.torso = empty('torso', (0, 0, 1.0 * h), B.pelvis)
    B.headp = empty('head', (0, 0, 1.95 * h), B.torso)
    B.SHD = {s: empty(f'shd{s}', (s * .46 * w, 0, 1.8 * h), B.torso) for s in (-1, 1)}
    B.ELB = {s: empty(f'elb{s}', (s * .52 * w, 0, 1.38 * h), B.SHD[s]) for s in (-1, 1)}
    B.GRIP = {}
    B.HAND = {s: empty(f'hand{s}', (s * .55 * w, 0, .95 * h), B.ELB[s]) for s in (-1, 1)}
    B.HIP = {s: empty(f'hip{s}', (s * .2 * w, 0, 1.0 * h), B.root) for s in (-1, 1)}
    B.KNE = {s: empty(f'kne{s}', (s * .2 * w, 0, .52 * h), B.HIP[s]) for s in (-1, 1)}
    bpy.context.view_layer.update()

    # pernas: coxa, canela e bota (a bota é o pé inteiro, um pouco maior que a canela)
    for s in (-1, 1):
        tube(f'thigh{s}', [(s * .2 * w, 0, 1.02 * h), (s * .2 * w, 0, .78 * h), (s * .2 * w, 0, .52 * h)], [.17 * w, .15 * w, .13 * w], LG, parent=B.HIP[s])
        tube(f'shin{s}', [(s * .2 * w, 0, .52 * h), (s * .2 * w, 0, .3 * h), (s * .2 * w, 0, .13 * h)], [.13 * w, .12 * w, .13 * w], BT, parent=B.KNE[s])
        sphere(f'boot{s}', (s * .2 * w, -.1, .1 * h), (.17 * w, .3, .11 * h), BT, sub=3, parent=B.KNE[s])
        sphere(f'cuff{s}', (s * .2 * w, 0, .3 * h), (.17 * w, .17 * w, .07 * h), TR, sub=2, parent=B.KNE[s])

    # tronco: peito, barriga e cintura num volume só; a roupa desce em saia até o joelho
    parts = [sphere('chest', (0, 0, 1.55 * h), (.46 * w, .34 * w, .4 * h), CL, sub=4),
             sphere('belly', (0, -.02, 1.2 * h), (.42 * w, .34 * w, .3 * h), CL, sub=4),
             sphere('pelv', (0, 0, 1.0 * h), (.38 * w, .3 * w, .2 * h), CL, sub=4)]
    merge('torso', parts, CL, parent=B.torso, voxel=.045, disp=(.03, .5))
    if skirt:
        cone('skirt', (0, 0, .78 * h), .46 * w, .38 * w, .5 * h, CL, parent=B.torso, verts=18, flat=False)
        cyl('hem', (0, 0, .56 * h), .48 * w, .07 * h, TR, parent=B.torso, verts=20)
    cyl('belt', (0, 0, 1.06 * h), .42 * w, .07 * h, BT, parent=B.torso, verts=20)

    # braços: ombro, manga, punho de pele e mão
    for s in (-1, 1):
        sphere(f'sh{s}', (s * .46 * w, 0, 1.8 * h), (.2 * w, .2 * w, .19 * h), SL, sub=3, parent=B.SHD[s])
        tube(f'uarm{s}', [(s * .46 * w, 0, 1.8 * h), (s * .5 * w, 0, 1.6 * h), (s * .52 * w, 0, 1.38 * h)], [.17 * w, .15 * w, .13 * w], SL, parent=B.SHD[s])
        tube(f'farm{s}', [(s * .52 * w, 0, 1.38 * h), (s * .54 * w, 0, 1.15 * h), (s * .55 * w, 0, .98 * h)], [.13 * w, .12 * w, .12 * w], SL, parent=B.ELB[s])
        sphere(f'cuffa{s}', (s * .55 * w, 0, 1.0 * h), (.15 * w, .15 * w, .07 * h), TR, sub=2, parent=B.ELB[s])
        sphere(f'hnd{s}', (s * .55 * w, 0, .9 * h), (.13 * w, .13 * w, .13 * h), HD, sub=3, parent=B.ELB[s])
        B.GRIP[s] = empty(f'grip{s}', (s * .55 * w, 0, .92 * h), B.ELB[s])

    # cabeça grande e redonda com rosto: olhos, sobrancelhas carrancudas, nariz
    hr = .4 * head
    sphere('skull', (0, 0, 2.15 * h), (hr, hr * .95, hr * 1.02), SK, sub=4, parent=B.headp)
    if face:
        for s in (-1, 1):
            sphere(f'eye{s}', (s * .15 * head, -.35 * head, 2.2 * h), (.055 * head, .03, .055 * head), EY, sub=3, parent=B.headp)
            sphere(f'gl{s}', (s * .16 * head, -.38 * head, 2.22 * h), (.016, .012, .016), GL, sub=2, parent=B.headp)
            sphere(f'brow{s}', (s * .15 * head, -.35 * head, 2.29 * h), (.09 * head, .04, .025 * head), CL, sub=2, parent=B.headp, rot=(0, s * -.35, 0))
        sphere('nose', (0, -.41 * head, 2.1 * h), (.06 * head, .06, .06 * head), SK, sub=2, parent=B.headp)

    def aim(s, pitch):
        """Gira a arma presa à mão `s` para que ela tenha a inclinação `pitch` (rad, 0 = vertical, + = ponta para a frente), qualquer que seja o braço."""
        B.GRIP[s].rotation_euler.x = pitch - (B.SHD[s].rotation_euler.x + B.ELB[s].rotation_euler.x)
    B.aim = aim

    def walk(ph, arms=True, stride=.5, bob=.045, swing=.45):
        """Passo em oposição (perna esquerda com braço direito). Devolve sin(ph) para a espécie sincronizar o resto."""
        s_ = math.sin(ph)
        B.pelvis.location.z = 1.0 * h - abs(s_) * bob
        B.torso.rotation_euler.z = s_ * .05
        B.headp.rotation_euler.z = -s_ * .04
        for s in (-1, 1):
            sw = s * s_
            B.HIP[s].rotation_euler.x = sw * stride
            B.KNE[s].rotation_euler.x = max(0.0, -sw) * .8
            if arms:
                B.SHD[s].rotation_euler.x = -sw * swing
                B.ELB[s].rotation_euler.x = -.2 + max(0.0, sw) * -.25
        return s_
    B.walk = walk
    return B
