import { CAMP_PIECES, type CampVariant } from "../../../world/north/camps.ts";
import { blit, sprite } from "../../props/spriteCache.ts";
import type { SceneryPainter } from "../../props/types.ts";
import { paintCampPiece } from "./paint.ts";

/**
 * Cenário `north-camp`: UMA peça do acampamento (índice em `variant` na forma `variante * 100 + peça`), numa posição própria para o
 * herói passar atrás e na frente dela. Tudo é sprite pintado uma vez, exceto a fogueira, que balança com o relógio.
 */
export const paintCampScenery: SceneryPainter = ({ ctx, prop, time }) => {
  const code = Math.max(0, Math.floor(prop.variant)), v = Math.min(3, Math.floor(code / 100)) as CampVariant, idx = code % 100;
  const piece = CAMP_PIECES[v][idx];
  if (!piece) return;
  // A peça nasce no meio da frente da base (para ordenar com o herói); o desenho parte do centro da base.
  ctx.translate(0, -piece.h / 2);
  if (piece.kind === "fire") { paintCampPiece(ctx, piece, v, idx, time); return; }
  const s = sprite(`north-camp-${v}-${idx}`, 130, 100, 65, 78, c => paintCampPiece(c, piece, v, idx));
  if (s) blit(s, ctx); else paintCampPiece(ctx, piece, v, idx);
};
