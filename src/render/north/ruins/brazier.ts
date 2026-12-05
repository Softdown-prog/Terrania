import type { IceRuinPiece } from "../../../world/north/ruins.ts";
import { ellipse, rgba, softShadow } from "../../draw.ts";
import { GLOW, GLOW_CORE, ICE, IRON, OUTLINE, RUST, SNOW, SOOT, STONE, drift, line, outline, poly, volume } from "./palette.ts";

/** Braseiro de ferro velho sobre três pés, cheio de brasas e de uma chama azul que balança com o relógio (o fogo dos que guardam as ruínas). */
export function paintIceRuinBrazier(c: CanvasRenderingContext2D, piece: IceRuinPiece, v: number, idx: number, time = 0): void {
  const hw = piece.w / 2, sway = Math.sin(time * 5 + idx * 1.7 + v) * 1.6, flick = 0.85 + 0.15 * Math.sin(time * 9 + idx);
  c.save(); c.translate(piece.x, piece.y);
  softShadow(c, 2, 3, piece.w * 1.1, 3, 0.36);
  drift(c, 0, 3.4, hw + 4, 2.8);
  // pés
  for (const s of [-1, 0, 1]) { line(c, [[s * hw * 0.55, -9], [s * hw * 0.85, 3]], OUTLINE, 2.6); line(c, [[s * hw * 0.55, -9], [s * hw * 0.85, 3]], IRON, 1.3); }
  // tigela
  c.beginPath(); c.moveTo(-hw, -14); c.quadraticCurveTo(-hw * 0.9, -4, 0, -3); c.quadraticCurveTo(hw * 0.9, -4, hw, -14); c.closePath();
  c.fillStyle = volume(c, -hw, hw, { light: STONE.light, base: IRON, dark: SOOT }); c.fill(); outline(c, 1.1);
  line(c, [[-hw + 0.5, -12], [hw - 0.5, -12]], rgba(RUST, 0.85), 1.2);
  ellipse(c, 0, -14, hw, 2.4, SOOT);
  ellipse(c, 0, -14.4, hw * 0.8, 1.6, rgba(GLOW, 0.65));
  // chama azul em três línguas
  for (const [dx, hgt, w] of [[-3, 11, 3], [0, 15, 3.8], [3.2, 9, 2.6]] as const) {
    poly(c, [[dx - w + sway * 0.3, -14], [dx + sway * 0.6, -14 - hgt * flick], [dx + w + sway * 0.3, -14]]);
    c.fillStyle = rgba(GLOW, 0.8); c.fill();
  }
  poly(c, [[-1.6 + sway * 0.2, -14], [sway * 0.5, -14 - 9 * flick], [1.6 + sway * 0.2, -14]]); c.fillStyle = GLOW_CORE; c.fill();
  ellipse(c, 0, -14, hw * 1.7, 4.6, rgba(GLOW, 0.1 * flick));
  // geada na borda
  ellipse(c, -hw * 0.6, -14.6, hw * 0.4, 1, SNOW.light); line(c, [[hw * 0.3, -13], [hw * 0.8, -12.6]], rgba(ICE, 0.9), 0.9);
  c.restore();
}
