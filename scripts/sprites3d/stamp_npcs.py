"""Carimba em npcs/npc.recipe.json o resultado das 33 folhas de NPC (bytes e sha256 de cada uma) e a versão do Blender.

Uso (depois de copiar as folhas para public/creatures/npcs/):  python3 scripts/sprites3d/stamp_npcs.py 5.3.0
O teste tests/creatures/npc-sprites.test.ts compara o carimbo com os arquivos de verdade. Não precisa de bpy (só o python do sistema).
"""
import hashlib, json, os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
RP = os.path.join(ROOT, 'scripts', 'sprites3d', 'npcs', 'npc.recipe.json')
R = json.load(open(RP, encoding='utf-8'))
ids = [x['id'] for x in json.load(open(os.path.join(ROOT, 'scripts', 'sprites3d', 'npcs', 'roster.json'), encoding='utf-8'))]
sheets = {}
for i in ids:
    data = open(os.path.join(ROOT, 'public', 'creatures', 'npcs', f'{i}.png'), 'rb').read()
    sheets[i] = {'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
R['outputs'] = {'dir': 'public/creatures/npcs', 'width': 768, 'height': 384, 'bpy': sys.argv[1] if len(sys.argv) > 1 else '5.3.0', 'sheets': sheets}
json.dump(R, open(RP, 'w', encoding='utf-8'), ensure_ascii=False, indent=2); open(RP, 'a').write('\n')
print(f'{len(sheets)} folhas, {sum(v["bytes"] for v in sheets.values()) // 1024} KB no total')
