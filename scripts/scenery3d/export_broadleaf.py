"""Export an approved TRUE Blender tree render as a compact 2x game-sized PNG.

The alpha crop includes Blender's trunk and canopy. 82x87 game units are
stored at 164x174 for crisp Canvas 2D downsampling; the draw origin remains
anchored at the existing tree's feet. This is not a replacement for the
procedural fallback, and it never changes world physics or gameplay.
"""
import sys
from pathlib import Path
from PIL import Image

if len(sys.argv) != 3:
    raise SystemExit("Usage: export_game_tree.py <raw-render.png> <game-asset.png>")

source = Path(sys.argv[1])
dest = Path(sys.argv[2])
with Image.open(source) as image:
    rgba = image.convert("RGBA")
    visible = rgba.getchannel("A").point(lambda x: 255 if x > 15 else 0).getbbox()
    assert visible, "Blender output has no visible pixels"
    tree = rgba.crop(visible).resize((164, 174), Image.Resampling.LANCZOS)
assert tree.getchannel("A").getbbox(), "Exported sprite is blank"
dest.parent.mkdir(parents=True, exist_ok=True)
tree.save(dest, optimize=True)
assert 12000 <= dest.stat().st_size <= 80000, "Tree PNG exceeds target budget"
print("TERRANIA_BROADLEAF_GAME_ASSET", dest, "2x", tree.size, "bytes", dest.stat().st_size)
