"""Mede o modelo 3D nos quadros de lado: fração da célula que ele ocupa (largura e altura) e o `pxPerUnit` que iguala o tamanho do desenho antigo.

    python3 scripts/sprites3d/measure_frames.py <pasta dos quadros> <largura do desenho antigo em unidades> [célula]
Mede a união dos 6 quadros de caminhada de lado (side_0..5.png). ppu = célula x fração / largura antiga (norma de escala em docs/CRIATURAS_3D.md);
com `célula` dada, diz também a nitidez (px por unidade; o mínimo é 1,5). Sem `side_N.png` (só test.png), mede o que houver.
"""
import sys, glob
from PIL import Image

src, old_w = sys.argv[1], float(sys.argv[2])
cell = int(sys.argv[3]) if len(sys.argv) > 3 else None
files = sorted(glob.glob(f'{src}/side_[0-5].png')) or sorted(glob.glob(f'{src}/t_90_*.png')) or [f'{src}/test.png']
x0 = y0 = 10**9; x1 = y1 = -1
for f in files:
    im = Image.open(f).convert('RGBA'); bb = im.getchannel('A').point(lambda v: 255 if v > 150 else 0).getbbox()
    if not bb: continue
    W, H = im.size
    x0, y0, x1, y1 = min(x0, bb[0] / W), min(y0, bb[1] / H), max(x1, bb[2] / W), max(y1, bb[3] / H)
w, h = x1 - x0, y1 - y0
print(f'fração: largura {w:.3f}, altura {h:.3f} (da célula), margem esquerda {x0:.3f} direita {1 - x1:.3f}, topo {y0:.3f}')
for c in ([cell] if cell else (128, 160, 192, 224, 256)):
    ppu = c * w / old_w
    print(f'célula {c}: pxPerUnit {ppu:.2f} -> {"ok" if ppu >= 1.5 else "POUCO NÍTIDO (<1,5)"}; o modelo mede {c * h / ppu:.0f} unidades de altura')
