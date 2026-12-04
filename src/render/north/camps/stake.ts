import type { CampPiece } from "../../../world/north/camps.ts";
import { ellipse, rgba, softShadow } from "../../draw.ts";
import { CampBrush } from "./brush.ts";
import { BONE, BONE_DARK, ICE, OUTLINE, PAINT, SNOW, WOOD, noise } from "./palette.ts";

/** Estaca da paliçada: tronco afiado de ponta chamuscada, tira de couro, crânio de lobo ou pena no alto, capa de neve e pedras na base. */
export function paintCampStake(c: CanvasRenderingContext2D, piece: CampPiece, v: number, idx: number): void {
  const brush = new CampBrush(c), { volume, line, poly } = brush;
  const hw = piece.w / 2, top = -30 - noise(idx, v, 61) * 6;
  c.save(); c.translate(piece.x, piece.y);
  softShadow(c, 2, 2, piece.w * 1.3, 3.2, 0.32);
  brush.drift(0, 2.4, hw + 4, 2.6);
  poly([[-hw, 2], [-hw + 0.4, top + 8], [0, top], [hw - 0.4, top + 8], [hw, 2]]); c.fillStyle = volume(-hw, hw, WOOD); c.fill(); brush.outline(1.2);
  poly([[-hw * 0.5, top + 7], [0, top], [hw * 0.5, top + 7]]); c.fillStyle = "#2c2118"; c.fill();
  for (const y of [top + 11, top + 16, top + 21]) line([[-hw + 0.3, y], [hw - 0.3, y + 0.6]], rgba(WOOD.dark, 0.6), 0.7);
  line([[-hw, top + 13], [hw, top + 14.4]], PAINT, 1.4);
  if (noise(idx, v, 63) > 0.5) { c.beginPath(); c.ellipse(0, top - 3.2, 3.6, 3, 0, 0, Math.PI * 2); c.fillStyle = BONE; c.fill(); brush.outline(0.8); ellipse(c, -1.2, top - 3.6, 0.9, 1, OUTLINE); ellipse(c, 1.2, top - 3.6, 0.9, 1, OUTLINE); line([[-1, top - 0.6], [1, top - 0.6]], BONE_DARK, 0.7); }
  else { line([[0, top], [2.6, top - 8]], OUTLINE, 2); line([[0, top], [2.6, top - 8]], ICE, 1); }
  ellipse(c, 0.4, top + 1.4, 1.6, 0.9, SNOW.light);
  for (const s of [-1, 1]) { ellipse(c, s * (hw + 1.4), 1.4, 2.4, 1.6, "#7a8892"); ellipse(c, s * (hw + 1.4) - 0.4, 0.6, 1.4, 0.6, SNOW.light); }
  c.restore();
}
