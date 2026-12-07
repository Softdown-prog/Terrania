/** Pintura do ipê-amarelo pré-renderizado do CH Blender. O fallback preserva o Canvas. */
import { ellipse, softShadow } from "../../draw.ts";
import { paintTrunk } from "../../sceneryTrunk.ts";
import { blit, sprite } from "../../props/spriteCache.ts";
import { IPE_AMARELO_3D_ASSET, loadSpriteSheet } from "../../sprites/spriteSheet.ts";
import type { SceneryPainter } from "../../props/types.ts";

function paintIpeFallback(c: CanvasRenderingContext2D): void {
  paintTrunk(c, false);
  c.lineWidth = 3.2;
  c.strokeStyle = "#62431b";
  c.lineCap = "round";
  c.beginPath();
  for (const [x, y] of [[-27,-64],[-10,-83],[15,-78],[29,-65]] as const) {
    c.moveTo(0, -28); c.quadraticCurveTo(x * 0.5, -50, x, y);
  }
  c.stroke();
  c.lineCap = "butt";
  const clusters = [[-27,-67,17],[-10,-83,19],[15,-79,19],[30,-66,17]] as const;
  for (const [cx,cy,r] of clusters) {
    ellipse(c, cx + 1, cy + 2, r, r * 0.79, "#936007");
    ellipse(c, cx, cy, r * 0.87, r * 0.74, "#e4a400");
    for (let i = 0; i < 15; i++) {
      const a = i * 2.39996, radial = Math.sqrt((i + .5) / 15);
      ellipse(c, cx + Math.cos(a) * r * radial,
        cy + Math.sin(a) * r * radial * .7,
        2.3 + (i % 3) * .5, 1.8 + (i % 2) * .7,
        i % 3 === 0 ? "#ffe96a" : i % 3 === 1 ? "#ffd21a" : "#f2b705");
    }
  }
}

/** Pés do PNG medidos no Blender: (81.04,165.48) / 164×174; destino 82×87. */
export const paintIpeAmarelo: SceneryPainter = ({ ctx, prop, time, flip }): void => {
  const scale = 0.86 + prop.variant * 0.24;
  const wind = Math.sin(time * 1.15 + prop.x * .013) * .6 +
    Math.sin(time * 2.7 + prop.y * .021) * .4;
  const model = loadSpriteSheet(IPE_AMARELO_3D_ASSET);
  ctx.save();
  ctx.scale(scale * flip, scale);
  if (model && model.width === 164 && model.height === 174) {
    const shadow = sprite("ipe-amarelo-contact", 48, 22, 24, 14,
      c => softShadow(c, 0, 2, 19, 5, .25));
    if (shadow) blit(shadow, ctx); else softShadow(ctx, 0, 2, 19, 5, .25);
    ctx.save();
    ctx.translate(0, -22);
    ctx.transform(1, 0, wind * .018, 1, 0, 0);
    ctx.translate(0, 22);
    ctx.drawImage(model as CanvasImageSource, -40.52, -79.74, 82, 87);
    ctx.restore();
  } else {
    const fallback = sprite("ipe-amarelo-canvas", 112, 126, 56, 113, paintIpeFallback);
    if (fallback) blit(fallback, ctx); else paintIpeFallback(ctx);
  }
  ctx.restore();
};
