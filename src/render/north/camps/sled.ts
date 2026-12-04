import type { CampPiece } from "../../../world/north/camps.ts";
import { ellipse, rgba, softShadow } from "../../draw.ts";
import { CampBrush } from "./brush.ts";
import { BONE, HIDE, ICE, OUTLINE, SNOW, WOOD, noise } from "./palette.ts";

/** Trenó de carga: duas lâminas curvas de osso, estrado de tábuas amarradas com tiras e uma carga de peles coberta por lona e neve. */
export function paintCampSled(c: CanvasRenderingContext2D, piece: CampPiece, v: number, idx: number): void {
  const brush = new CampBrush(c), { volume, line, poly } = brush;
  const hw = piece.w / 2;
  c.save(); c.translate(piece.x, piece.y);
  softShadow(c, 2, 3, piece.w * 0.8, 3.6, 0.3);
  brush.drift(0, 4, hw + 2, 3.4);
  // lâminas curvas
  for (const dy of [-3, 4]) {
    c.beginPath(); c.moveTo(-hw, dy - 4); c.quadraticCurveTo(-hw - 5, dy + 1, -hw + 3, dy + 3); c.lineTo(hw - 2, dy + 3); c.lineTo(hw - 2, dy + 1.4); c.lineTo(-hw + 4, dy + 1.4); c.quadraticCurveTo(-hw - 1, dy - 0.4, -hw, dy - 4); c.closePath();
    c.fillStyle = volume(-hw, hw, { light: BONE, base: "#cdbf9c", dark: "#8d7f5c" }); c.fill(); brush.outline(0.9);
  }
  // estrado de tábuas e amarras
  poly([[-hw + 3, -8], [hw - 1, -8], [hw - 1, 2], [-hw + 3, 2]]); c.fillStyle = volume(-hw, hw, WOOD); c.fill(); brush.outline(1);
  for (let i = 1; i < 4; i++) line([[-hw + 3, -8 + i * 2.5], [hw - 1, -8 + i * 2.5]], rgba(WOOD.dark, 0.6), 0.7);
  for (const x of [-hw * 0.5, hw * 0.45]) line([[x, -9], [x, 3]], HIDE.dark, 1.3);
  // carga: pilha de peles sob lona e neve
  c.beginPath(); c.moveTo(-hw * 0.7, -7); c.quadraticCurveTo(-hw * 0.4, -20 - noise(idx, v, 51) * 3, 0, -17); c.quadraticCurveTo(hw * 0.5, -20, hw * 0.72, -7); c.closePath();
  c.fillStyle = volume(-hw * 0.7, hw * 0.72, HIDE); c.fill(); brush.outline(1.1);
  line([[-hw * 0.4, -9], [-hw * 0.1, -16]], rgba(HIDE.dark, 0.6), 0.9); line([[hw * 0.1, -9], [hw * 0.3, -15]], rgba(HIDE.dark, 0.6), 0.9);
  c.beginPath(); c.ellipse(-hw * 0.05, -16.5, hw * 0.45, 2.4, -0.1, Math.PI, 0); c.fillStyle = SNOW.light; c.fill();
  line([[-hw * 0.7, -10], [hw * 0.72, -10]], OUTLINE, 0.8);
  ellipse(c, hw - 4, -4, 2.2, 1.4, ICE);
  c.restore();
}
