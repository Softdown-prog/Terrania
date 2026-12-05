import type { IceRuinPiece } from "../../../world/north/ruins.ts";
import { ellipse, rgba, softShadow } from "../../draw.ts";
import { ICE, MOSSY, SNOW, STONE, crack, drift, line, noise, outline, poly, volume } from "./palette.ts";

/** Coluna quebrada: base larga, fuste canelado que termina num topo irregular, um tambor caído ao lado, rachaduras, musgo e neve no que sobrou do capitel. */
export function paintIceRuinPillar(c: CanvasRenderingContext2D, piece: IceRuinPiece, v: number, idx: number): void {
  const hw = piece.w / 2, top = -26 - noise(idx, v, 21) * 14;
  c.save(); c.translate(piece.x, piece.y);
  softShadow(c, 3, 3, piece.w * 1.1, 3.4, 0.34);
  drift(c, 0, 3, hw + 5, 3);
  // tambor caído, de lado
  c.beginPath(); c.ellipse(hw + 5, 3, 5.5, 3.4, 0, 0, Math.PI * 2); c.fillStyle = volume(c, hw, hw + 10, STONE); c.fill(); outline(c, 1);
  ellipse(c, hw + 2.6, 3, 1.6, 2.6, rgba(STONE.dark, 0.7));
  // base com degrau
  poly(c, [[-hw - 3, 4], [-hw - 2, -2], [hw + 2, -2], [hw + 3, 4]]); c.fillStyle = volume(c, -hw - 3, hw + 3, STONE); c.fill(); outline(c, 1.1);
  // fuste com topo quebrado em diagonal
  poly(c, [[-hw, -2], [-hw + 0.5, top + 5], [-hw * 0.2, top + 1.5], [hw * 0.3, top + 6], [hw, top + 2], [hw - 0.4, -2]]);
  c.fillStyle = volume(c, -hw, hw, STONE); c.fill(); outline(c, 1.2);
  for (const f of [-0.5, 0, 0.5]) line(c, [[f * hw, -3], [f * hw + 0.3, top + 8]], rgba(STONE.dark, 0.55), 0.8);
  line(c, [[-hw + 1.2, -3], [-hw + 1.4, top + 6]], rgba(STONE.light, 0.85), 1);
  // anel de pedra no meio do fuste
  line(c, [[-hw - 0.6, top * 0.45], [hw + 0.6, top * 0.45 + 0.8]], rgba(STONE.dark, 0.8), 1.8);
  crack(c, 0.5, top + 6, Math.abs(top) * 0.5, idx + v);
  ellipse(c, -hw * 0.4, -4, hw * 0.55, 2.6, rgba(MOSSY.base, 0.55));
  line(c, [[-hw * 0.3, top * 0.7], [hw * 0.2, top * 0.7 + 1]], rgba(ICE, 0.9), 0.9);
  // neve no topo quebrado
  ellipse(c, 0, top + 3.6, hw * 0.8, 1.9, SNOW.light); ellipse(c, hw * 0.3, top + 5, hw * 0.5, 1.4, SNOW.base);
  c.restore();
}
