"""Check visible bark on the isolated Blender broadleaf (regression for hidden trunk).

The geometry can have a trunk and still hide every pixel behind a front skirt.
Inspect the actual transparent render, not object names or build success.
"""
import sys
from pathlib import Path
from PIL import Image

if len(sys.argv) != 2:
    raise SystemExit("Usage: python validate_tree_render.py <blender.png>")
path = Path(sys.argv[1])
with Image.open(path) as source:
    image = source.convert("RGBA")
alpha = image.getchannel("A").point(lambda value: 255 if value >= 64 else 0)
bounds = alpha.getbbox()
assert bounds, "Blender rendered no opaque tree"
trimmed = image.crop(bounds)
assert trimmed.width >= 300 and trimmed.height >= 300, "Unexpectedly tiny tree"
# The trunk has to appear under the crown, not be hidden by the front foliage.
# Warm-brown bark is distinct from the green canopy under stable scene lighting.
visible_bark = sum(
    1
    for y in range(int(trimmed.height * .60), trimmed.height)
    for x in range(trimmed.width)
    for red, green, blue, opacity in [trimmed.getpixel((x, y))]
    if opacity >= 80 and red >= 28 and red > green * 1.10 and red > blue * 1.10
)
assert visible_bark >= 150, (
    f"Tronco oculto pela copa: apenas {visible_bark} pixels marrons na metade inferior"
)
print("TREE_BARK_VISIBLE", visible_bark, "pixels", "bounds", bounds)
