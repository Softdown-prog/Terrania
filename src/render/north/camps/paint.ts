import { CAMP_PIECES, type CampPiece, type CampVariant } from "../../../world/north/camps.ts";
import { paintCampBench } from "./bench.ts";
import { paintCampFire } from "./fire.ts";
import { paintCampGround } from "./ground.ts";
import { paintCampRack } from "./rack.ts";
import { paintCampSled } from "./sled.ts";
import { paintCampStake } from "./stake.ts";
import { paintCampTent } from "./tent.ts";
import { paintCampTotem } from "./totem.ts";

/** Pinta uma peça do acampamento na origem (0,0) do contexto, que já está no centro da base dela. `piece.x` e `piece.y` NÃO são aplicados aqui. */
export function paintCampPiece(c: CanvasRenderingContext2D, piece: CampPiece, v: number, idx: number, time = 0): void {
  const at = { ...piece, x: 0, y: 0 };
  if (piece.kind === "tent") paintCampTent(c, at, v, idx);
  else if (piece.kind === "fire") paintCampFire(c, at, v, idx, time);
  else if (piece.kind === "bench") paintCampBench(c, at, v, idx);
  else if (piece.kind === "totem") paintCampTotem(c, at, v, idx);
  else if (piece.kind === "rack") paintCampRack(c, at, v, idx);
  else if (piece.kind === "sled") paintCampSled(c, at, v, idx);
  else paintCampStake(c, at, v, idx);
}

/**
 * Pinta o acampamento inteiro no ponto de contato (0,0): o chão pisado e, de trás para a frente, todas as peças de `CAMP_PIECES`
 * (as MESMAS que a colisão usa). É a visão de conjunto para o registro de arte e a prévia; no jogo cada peça sai sozinha, para
 * o herói passar atrás e na frente dela na ordem certa.
 */
export function paintNorthCamp(c: CanvasRenderingContext2D, variant: number, time = 0): void {
  const v = (Number.isFinite(variant) ? Math.max(0, Math.min(3, Math.floor(variant))) : 0) as CampVariant;
  c.save();
  paintCampGround(c, v);
  CAMP_PIECES[v].map((piece, idx) => ({ piece, idx })).sort((a, b) => (a.piece.y + a.piece.h / 2) - (b.piece.y + b.piece.h / 2))
    .forEach(({ piece, idx }) => { c.save(); c.translate(piece.x, piece.y); paintCampPiece(c, piece, v, idx, time); c.restore(); });
  c.restore();
}
