import type { IceRuinPiece } from "../../../world/north/ruins.ts";
import { ellipse, rgba, softShadow } from "../../draw.ts";
import { ICE, MOSSY, SNOW, STONE, drift, line, noise, outline, poly, volume } from "./palette.ts";

/** Entulho: blocos caídos de tamanhos e ângulos diferentes, lascas, uma coluna de gelo que nasceu entre as pedras e neve por cima. Passa-se por cima (não bloqueia). */
export function paintIceRuinRubble(c: CanvasRenderingContext2D, piece: IceRuinPiece, v: number, idx: number): void {
  const hw = piece.w / 2, count = Math.max(3, Math.round(piece.w / 12));
  c.save(); c.translate(piece.x, piece.y);
  softShadow(c, 2, 2, piece.w * 0.9, piece.h * 0.5, 0.3);
  drift(c, 0, 1.6, hw + 2, piece.h * 0.45);
  for (let i = 0; i < count; i++) {
    const x = -hw * 0.8 + (hw * 1.6 * i) / Math.max(1, count - 1), s = 3.2 + noise(i, idx + v, 41) * 4.6, tilt = (noise(i, v, 43) - 0.5) * 4;
    poly(c, [[x - s, 1.6], [x - s * 0.8, -s * 0.7 + tilt], [x + s * 0.2, -s - tilt], [x + s, -s * 0.4], [x + s * 0.9, 1.6]]);
    c.fillStyle = volume(c, x - s, x + s, STONE); c.fill(); outline(c, 0.9);
    line(c, [[x - s * 0.6, -s * 0.5], [x + s * 0.4, -s * 0.8]], rgba(STONE.light, 0.8), 0.8);
    ellipse(c, x - s * 0.1, -s * 0.9, s * 0.7, 1.3, SNOW.light);
  }
  // lascas soltas e musgo
  for (let i = 0; i < 4; i++) ellipse(c, -hw + noise(i, idx, 47) * hw * 2, 2 + noise(i, v, 49) * 2, 1.4 + noise(i, idx, 51), 0.9, rgba(STONE.base, 0.9));
  ellipse(c, hw * 0.2, -1.4, 4, 1.6, rgba(MOSSY.base, 0.5));
  // cristal de gelo entre as pedras
  poly(c, [[hw * 0.45, 1], [hw * 0.45 + 1.4, -9], [hw * 0.45 + 3.2, 1]]); c.fillStyle = rgba(ICE, 0.9); c.fill(); outline(c, 0.7);
  line(c, [[hw * 0.45 + 1.2, 0], [hw * 0.45 + 1.4, -7]], "#ffffff", 0.7);
  c.restore();
}
