/** Árvore verde Blender 3D aprovada (ADR 0243), compatível com o Canvas do jogo.
 * Inclui tronco e copa, usa cache para a sombra e devolve false para fallback.
 * A URL do PNG permanece no loader compartilhado, a única área autorizada.
 */
import { softShadow } from "../draw.ts";
import { blit, sprite } from "./spriteCache.ts";
import { BROADLEAF_3D_ASSET, loadSpriteSheet } from "../sprites/spriteSheet.ts";

/** Blit do modelo 3D. Não altera colisão, posição ou árvore procedural de reserva. */
export const drawBlenderBroadleaf = (ctx: CanvasRenderingContext2D, windSkew: number): boolean => {
  const model = loadSpriteSheet(BROADLEAF_3D_ASSET);
  if (!model || model.width !== 164 || model.height !== 174) return false;
  // Sombra estática em cache (RES=2): sem criar gradientes por árvore/quadro.
  const contact = sprite("broadleaf-3d-contact", 48, 22, 24, 14,
    c => softShadow(c, 0, 2, 19, 5, 0.25));
  if (contact) blit(contact, ctx); else softShadow(ctx, 0, 2, 19, 5, 0.25);
  ctx.save();
  ctx.translate(0, -22);
  ctx.transform(1, 0, windSkew * 0.6, 1, 0, 0);
  ctx.translate(0, 22);
  // PNG supersampled 2×: 82×87 unidades e pés no ponto (0,3) do mundo.
  ctx.drawImage(model as CanvasImageSource, -41, -84, 82, 87);
  ctx.restore();
  return true;
};
