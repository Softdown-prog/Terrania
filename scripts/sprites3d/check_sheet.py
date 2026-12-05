"""Confere folhas de criatura 8x4 (frente, costas, lado e oeste; ADR 0237) contra o contrato do jogo: nenhuma das 32 células vazia ou com o modelo encostando na borda (corte no jogo).
Mesma regra do validador do CH Blender (Ch_blender/tools/terrania/runtime_contract.py), que também confere escala, pés e peso; rode os dois em folha nova.

    python3 scripts/sprites3d/check_sheet.py                      # todas as folhas de public/creatures
    python3 scripts/sprites3d/check_sheet.py yeti.png 160        # uma folha e a célula
"""
import sys, glob, json, os
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))


def check(path, cell):
    bad = []
    with Image.open(path) as im:
        if im.mode != 'RGBA' or im.size != (8 * cell, 4 * cell):
            return [f'formato {im.mode} {im.size}, esperado RGBA {(8 * cell, 4 * cell)}']
        for r in range(4):
            for c in range(8):
                b = im.crop((c * cell, r * cell, (c + 1) * cell, (r + 1) * cell)).getchannel('A').getbbox()
                if not b or b[0] == 0 or b[1] == 0 or b[2] == cell or b[3] == cell:
                    bad.append(f'célula linha {r} coluna {c}: {b} (vazia ou encostando na borda)')
    return bad


if len(sys.argv) > 2:
    jobs = [(sys.argv[1], int(sys.argv[2]))]
else:
    jobs = []
    for p in sorted(glob.glob(f'{ROOT}/scripts/sprites3d/recipes/*.recipe.json')):
        r = json.load(open(p))
        jobs.append((f"{ROOT}/public/creatures/{r['assetId']}.png", r['registry']['cell']))
fail = 0
for path, cell in jobs:
    problems = check(path, cell)
    print(('ok    ' if not problems else 'FALHA ') + os.path.basename(path), *problems, sep='\n   ' if problems else ' ')
    fail += bool(problems)
sys.exit(1 if fail else 0)
