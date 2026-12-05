import { ICE_RUIN_PIECES, type IceRuinPiece, type IceRuinVariant } from "../../../world/north/ruins.ts";
import { paintIceRuinBrazier } from "./brazier.ts";
import { paintIceRuinGround } from "./ground.ts";
import { paintIceRuinPillar } from "./pillar.ts";
import { paintIceRuinRubble } from "./rubble.ts";
import { paintIceRuinStatue } from "./statue.ts";
import { paintIceRuinWall } from "./wall.ts";

/** Pinta uma peça da ruína na origem (0,0) do contexto, que já está no centro da base dela. `piece.x` e `piece.y` NÃO são aplicados aqui. */
export function paintIceRuinPiece(c: CanvasRenderingContext2D, piece: IceRuinPiece, v: number, idx: number, time = 0): void {
  const at = { ...piece, x: 0, y: 0 };
  if (piece.kind === "wall") paintIceRuinWall(c, at, v, idx);
  else if (piece.kind === "pillar") paintIceRuinPillar(c, at, v, idx);
  else if (piece.kind === "statue") paintIceRuinStatue(c, at, v, idx);
  else if (piece.kind === "brazier") paintIceRuinBrazier(c, at, v, idx, time);
  else paintIceRuinRubble(c, at, v, idx);
}

/**
 * Pinta a ruína inteira no ponto de contato (0,0): o chão de lajes e, de trás para a frente, todas as peças de `ICE_RUIN_PIECES` (as MESMAS que a colisão usa).
 * É a visão de conjunto para o registro de arte e a prévia; no jogo cada peça sai sozinha, para o herói passar atrás e na frente dela na ordem certa.
 */
export function paintIceRuin(c: CanvasRenderingContext2D, variant: number, time = 0): void {
  const v = (Number.isFinite(variant) ? Math.max(0, Math.min(2, Math.floor(variant))) : 0) as IceRuinVariant;
  c.save();
  paintIceRuinGround(c, v);
  ICE_RUIN_PIECES[v].map((piece, idx) => ({ piece, idx })).sort((a, b) => (a.piece.y + a.piece.h / 2) - (b.piece.y + b.piece.h / 2))
    .forEach(({ piece, idx }) => { c.save(); c.translate(piece.x, piece.y); paintIceRuinPiece(c, piece, v, idx, time); c.restore(); });
  c.restore();
}
