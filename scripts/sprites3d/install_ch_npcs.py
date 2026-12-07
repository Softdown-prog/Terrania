"""Instala no jogo as 33 folhas de moradores renderizadas pelo CH Blender (GitHub, ADR 0256).

Uso:  python3 scripts/sprites3d/install_ch_npcs.py <pasta results/ do branch terrania-bake-output do Ch_blender> <commit do kit>
Para cada morador: confere que o pedido, o kit e o SHA-256 da folha do CH batem com o relatório (e com o manifesto), reduz a folha a 80 cores com
transparência (a mesma redução do build_atlas.py `palette=80`, aplicada à folha que o CH entrega, que não tem paleta) e grava public/creatures/npcs/<id>.png.
Depois rode: python3 scripts/sprites3d/stamp_npcs.py 5.3.0. Precisa só de Pillow (não de bpy).
"""
import hashlib, json, os, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
NP = os.path.join(ROOT, 'scripts', 'sprites3d', 'npcs')
SUFFIX = 'npc-v2.001'
results, kit = sys.argv[1], sys.argv[2]
roster = [x['id'] for x in json.load(open(os.path.join(NP, 'roster.json'), encoding='utf-8'))]
recipe_path = os.path.join(NP, 'npc.recipe.json')
R = json.load(open(recipe_path, encoding='utf-8'))
palette = R['render']['palette']
bake = {}
for i in roster:
    d = os.path.join(results, f'{i}.{SUFFIX}')
    rep = json.load(open(os.path.join(d, 'report.json'), encoding='utf-8'))
    man = json.load(open(os.path.join(d, 'artifact-manifest.json'), encoding='utf-8'))
    raw = open(os.path.join(d, f'{i}.png'), 'rb').read()
    sha = hashlib.sha256(raw).hexdigest()
    assert rep['assetId'] == i and rep['status'] == 'pass' and rep['promotion'] == 'candidate-not-approved', i
    assert rep['sheet']['sha256'] == sha and rep['sheet']['bytes'] == len(raw), f'{i}: folha do CH não bate com o relatório'
    assert man['assetId'] == i and man['kitCommit'] == kit and man['jobId'] == f'{i}.{SUFFIX}', f'{i}: manifesto'
    assert any(f['path'] == f'{i}.png' and f['sha256'] == sha for f in man['files']), f'{i}: folha fora do manifesto'
    assert open(os.path.join(d, 'kit-commit.txt')).read().strip() == kit, f'{i}: kit'
    assert rep['blender'].startswith('5.3.0') and rep['samples'] == 64, f'{i}: blender/amostras'
    sheet = Image.open(os.path.join(d, f'{i}.png')).convert('RGBA')
    assert sheet.size == (768, 384), i
    sheet.quantize(colors=palette, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).convert('RGBA').save(os.path.join(ROOT, 'public', 'creatures', 'npcs', f'{i}.png'), optimize=True)
    bake[i] = {'chSheetSha256': sha, 'chSheetBytes': len(raw)}
R['chBake'] = {'repo': 'Softdown-prog/Ch_blender', 'requestSuffix': SUFFIX, 'kitCommit': kit, 'blender': '5.3.0', 'samples': 64, 'sheets': bake,
               'note': 'folhas do CH sem paleta; o jogo reduz a 80 cores (install_ch_npcs.py); outputs.sheets tem o hash da folha instalada'}
json.dump(R, open(recipe_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=2); open(recipe_path, 'a').write('\n')
print(f'{len(roster)} folhas instaladas do CH Blender (kit {kit[:8]})')
