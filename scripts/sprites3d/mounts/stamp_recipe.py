"""Carimba o atlas 13×8 de uma montaria, separado das receitas de monstros.

Uso: python scripts/sprites3d/mounts/stamp_recipe.py warhorse 5.3.0
"""
import hashlib
import json
import re
import sys
from pathlib import Path
from PIL import Image

ROOT=Path(__file__).resolve().parents[3]
HERE=Path(__file__).resolve().parent


def stamp(asset,version):
    if not re.fullmatch(r'[a-z]+(?:-[a-z]+)*',asset):raise ValueError('Id inválido')
    if version!='5.3.0':raise ValueError('Blender 5.3.0 obrigatório')
    path=HERE/'recipes'/f'{asset}.recipe.json'
    recipe=json.loads(path.read_text(encoding='utf8'))
    if recipe['contract']!='TERRANIA_MOUNT_RECIPE_V1' or recipe['assetId']!=asset:
        raise ValueError('Receita de montaria incompatível')
    sheet=ROOT/'public/mounts'/f'{asset}.png'
    with Image.open(sheet) as image:
        cell=recipe['registry']['cell']
        if image.mode!='RGBA' or image.size!=(13*cell,8*cell):raise ValueError('Atlas deve ser RGBA 13×8')
        size=image.size
    data=sheet.read_bytes()
    recipe['outputs']={'sheet':sheet.relative_to(ROOT).as_posix(),'bytes':len(data),
        'sha256':hashlib.sha256(data).hexdigest(),'width':size[0],'height':size[1],
        'decodedRGBABytes':size[0]*size[1]*4,'bpy':version}
    path.write_text(json.dumps(recipe,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print(f'{asset}: {len(data)} bytes, {size[0]}×{size[1]}, RGBA {size[0]*size[1]*4} bytes, {recipe["outputs"]["sha256"]}')


if __name__=='__main__':stamp(sys.argv[1],sys.argv[2])
