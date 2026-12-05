import { ICE_RUIN_PIECES, type IceRuinVariant } from "../../../world/north/ruins.ts";
import { blit, sprite } from "../../props/spriteCache.ts";
import type { SceneryPainter } from "../../props/types.ts";
import { paintIceRuinPiece } from "./paint.ts";

/**
 * Cenário `north-ruin`: UMA peça da ruína (índice em `variant` na forma `variante * 100 + peça`), numa posição própria para o herói passar atrás e na frente dela.
 * Tudo é sprite pintado uma vez, exceto o braseiro, cuja chama balança com o relógio.
 */
export const paintIceRuinScenery: SceneryPainter = ({ ctx, prop, time }) => {
  const code = Math.max(0, Math.floor(prop.variant)), v = Math.min(2, Math.floor(code / 100)) as IceRuinVariant, idx = code % 100;
  const piece = ICE_RUIN_PIECES[v][idx];
  if (!piece) return;
  ctx.translate(0, -piece.h / 2);
  if (piece.kind === "brazier") { paintIceRuinPiece(ctx, piece, v, idx, time); return; }
  const s = sprite(`north-ruin-${v}-${idx}`, 150, 120, 75, 92, c => paintIceRuinPiece(c, piece, v, idx));
  if (s) blit(s, ctx); else paintIceRuinPiece(ctx, piece, v, idx);
};
