import type { IceRuinPiece } from "../../../world/north/ruins.ts";
import { ellipse, rgba, softShadow } from "../../draw.ts";
import { MOSSY, SNOW, STONE, crack, drift, line, noise, outline, poly, volume, ICE } from "./palette.ts";

/** Lanço de muro: blocos de pedra em fiadas, topo quebrado em dentes, rachaduras, manchas de musgo frio, geada nas juntas e neve acumulada no alto e na base. */
export function paintIceRuinWall(c: CanvasRenderingContext2D, piece: IceRuinPiece, v: number, idx: number): void {
  const hw = piece.w / 2, hh = Math.min(30, 16 + piece.h * 0.9), rows = Math.max(2, Math.round(hh / 8));
  c.save(); c.translate(piece.x, piece.y);
  softShadow(c, 4, piece.h * 0.4, piece.w * 0.62, 4.6, 0.36);
  drift(c, 0, piece.h * 0.34, hw + 4, piece.h * 0.32);
  // silhueta: base reta e topo em dentes de alturas diferentes
  const teeth: Array<[number, number]> = [];
  const n = Math.max(3, Math.round(piece.w / 14));
  for (let i = 0; i <= n; i++) teeth.push([-hw + (piece.w * i) / n, -hh + noise(i, v * 7 + idx, 5) * 9 - (i % 2) * 3]);
  poly(c, [[-hw, piece.h * 0.35], ...teeth, [hw, piece.h * 0.35]]); c.fillStyle = volume(c, -hw, hw, STONE); c.fill(); outline(c, 1.2);
  // fiadas de blocos com juntas defasadas
  for (let r = 1; r < rows; r++) {
    const y = piece.h * 0.35 - (r * (hh + piece.h * 0.35)) / rows;
    line(c, [[-hw + 1, y], [hw - 1, y + (noise(r, idx, 9) - 0.5)]], rgba(STONE.dark, 0.7), 0.9);
    for (let x = -hw + 6 + ((r * 7) % 9); x < hw - 3; x += 12) line(c, [[x, y], [x + 0.4, y + (hh + piece.h * 0.35) / rows]], rgba(STONE.dark, 0.55), 0.8);
  }
  // luz na quina da esquerda e sombra na da direita
  line(c, [[-hw + 1.2, piece.h * 0.3], [-hw + 1.2, -hh + 6]], rgba(STONE.light, 0.8), 1.1);
  line(c, [[hw - 1.2, piece.h * 0.3], [hw - 1.2, -hh + 8]], rgba(STONE.dark, 0.8), 1.1);
  crack(c, -hw * 0.3, -hh + 5, hh * 0.8, idx + v);
  crack(c, hw * 0.35, -hh + 9, hh * 0.6, idx + v + 9);
  // musgo frio e geada nas juntas
  for (let i = 0; i < 3; i++) ellipse(c, -hw * 0.6 + i * hw * 0.55, piece.h * 0.2 - noise(i, idx, 13) * hh * 0.4, 5 + noise(i, v, 15) * 3, 2.2, rgba(MOSSY.base, 0.5));
  for (let i = 0; i < 4; i++) line(c, [[-hw * 0.7 + i * hw * 0.45, -hh * 0.5], [-hw * 0.7 + i * hw * 0.45 + 4, -hh * 0.5 + 1]], rgba(ICE, 0.85), 0.9);
  // neve nos dentes do topo
  for (let i = 1; i < n; i += 2) ellipse(c, teeth[i]![0], teeth[i]![1] + 0.6, 5, 1.8, SNOW.light);
  ellipse(c, -hw * 0.5, piece.h * 0.34, hw * 0.34, 2.4, SNOW.light); ellipse(c, hw * 0.52, piece.h * 0.36, hw * 0.3, 2.2, SNOW.base);
  c.restore();
}
