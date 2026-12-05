"""Carimba na receita o que saiu do render: bytes, sha256 e tamanho da folha, e a versão do Blender.

Uso (depois de montar a folha com build_atlas.py e copiá-la para public/creatures/):
    python3 scripts/sprites3d/stamp_recipe.py <espécie> [versão do bpy, ex.: 5.3.0]

Grava `outputs` em scripts/sprites3d/recipes/<espécie>.recipe.json. O teste tests/creatures/creature-recipes.test.ts compara esse carimbo com a folha de verdade:
folha trocada sem receita carimbada (ou receita editada sem re-render) reprova. Não precisa de bpy: roda com o python do sistema (Pillow).
"""
import hashlib, json, os, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))


def main(kind, bpy_version=None):
    rp = os.path.join(ROOT, 'scripts', 'sprites3d', 'recipes', f'{kind}.recipe.json')
    with open(rp, encoding='utf-8') as f: R = json.load(f)
    sheet = os.path.join(ROOT, 'public', 'creatures', f'{kind}.png')
    data = open(sheet, 'rb').read()
    w, h = Image.open(sheet).size
    out = R.get('outputs', {})
    out.update({'sheet': f'public/creatures/{kind}.png', 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(), 'width': w, 'height': h})
    if bpy_version: out['bpy'] = bpy_version
    R['outputs'] = out
    with open(rp, 'w', encoding='utf-8') as f:
        json.dump(R, f, ensure_ascii=False, indent=2); f.write('\n')
    print(f'{kind}: {len(data)} bytes, {w}x{h}, sha256 {out["sha256"][:12]}…')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
