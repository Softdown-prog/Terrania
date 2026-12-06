"""Create a grounded A/B panel from actual Canvas sprite and Blender's real PNG."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

args=sys.argv[1:]
if len(args)!=3:raise SystemExit("Usage: python tree_comparison.py <native> <blender-tree.png> <output-directory>")
source=Path(args[0]); render=Path(args[1]); output=Path(args[2])
output.mkdir(parents=True,exist_ok=True)
original=Image.open(source/"original-broadleaf.png").convert("RGBA")
modeled=Image.open(render).convert("RGBA")
ref=json.loads((source/"broadleaf-reference.json").read_text())
assert ref["contract"]=="TERRANIA_BROADLEAF_REFERENCE_V1"
def crop_alpha(image):
    bbox=image.getchannel("A").point(lambda x:255 if x>15 else 0).getbbox()
    if not bbox:raise ValueError("Tree RGBA is entirely transparent")
    return image.crop(bbox)
original=crop_alpha(original)
modeled=crop_alpha(modeled)
assert min(modeled.size)>35,"Modelled tree rendered too small or clipped"
assert min(original.size)>20,"Game source tree is incomplete"
dark=(19,42,36,255);panel=(31,59,49,255)
white=(236,240,222);muted=(180,203,175)
canvas=Image.new("RGBA",(1140,730),dark)
d=ImageDraw.Draw(canvas)
for x in (24,580):d.rounded_rectangle((x,42,x+536,700),radius=18,fill=panel)
try:
    font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",25)
    small=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",16)
except OSError:
    font=ImageFont.load_default();small=font
d.text((48,60),"TERRANIA ATUAL - CANVAS",font=font,fill=white)
d.text((604,60),"PROTOTIPO - BLENDER 3D",font=font,fill=white)
d.text((48,99),"Sprite real extraido do renderizador",font=small,fill=muted)
d.text((604,99),"Geometria 3D independente + folhas modeladas",font=small,fill=muted)
def put_center(image,box,original_art=False):
    x0,y0,x1,y1=box
    scale=min((x1-x0)/image.width,(y1-y0)/image.height)
    size=(max(1,round(image.width*scale)),max(1,round(image.height*scale)))
    scaled=image.resize(size,Image.Resampling.NEAREST if original_art else Image.Resampling.LANCZOS)
    x=x0+(x1-x0-scaled.width)//2
    y=y0+(y1-y0-scaled.height)//2
    canvas.alpha_composite(scaled,(x,y))
put_center(original,(65,144,515,535),True)
put_center(modeled,(620,144,1070,535))
d=ImageDraw.Draw(canvas)
d.line((565,40,565,695),fill=(91,124,103),width=2)
d.text((48,552),"Visual ampliado para inspecao",font=small,fill=muted)
d.text((604,552),"Visual ampliado para inspecao",font=small,fill=muted)
d.text((48,599),"Tamanho nativo: "+str(original.width)+" x "+str(original.height)+" px",font=small,fill=white)
d.text((604,599),"Render original: 768 x 768 px",font=small,fill=white)
# Show both rendered at normal in-game pixel height for honest fidelity inspection.
game_height=original.height
game_width=original.width
mini=modeled.resize((max(1,round(modeled.width*game_height/modeled.height)),game_height),Image.Resampling.LANCZOS)
canvas.alpha_composite(original,(65,615))
canvas.alpha_composite(mini,(624,615))
d.text((175,642),"Escala do jogo (1:1)",font=small,fill=muted)
d.text((734,642),"Comparacao na mesma altura",font=small,fill=muted)
panel_path=output/"terrania-broadleaf-comparacao.png"
canvas.convert("RGB").save(panel_path,optimize=True)
source_out=output/"arvore-original-canvas.png"
model_out=output/"arvore-modelada-blender.png"
original.save(source_out,optimize=True)
modeled.save(model_out,optimize=True)
print("BROADLEAF_COMPARISON",json.dumps({
 "reference":str(source_out),"render":str(model_out),"panel":str(panel_path),
 "original_dimensions":original.size,"blender_trimmed_dimensions":modeled.size,
 "source_id":ref["id"],"variant":ref["variant"]
}))
