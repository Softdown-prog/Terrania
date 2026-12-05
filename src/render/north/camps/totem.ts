import type { CampPiece } from "../../../world/north/camps.ts";
import { ellipse, rgba, softShadow } from "../../draw.ts";
import { CampBrush } from "./brush.ts";
import { BONE, BONE_DARK, ICE, OUTLINE, PAINT, SNOW, WOOD, noise } from "./palette.ts";

/** Totem do povo do gelo: tronco entalhado em três rostos (urso, lobo e corvo) com tinta azul, crânio com chifres no alto e penas ao vento. */
export function paintCampTotem(c: CanvasRenderingContext2D, piece: CampPiece, v: number, idx: number): void {
  const brush = new CampBrush(c), { volume, line, poly } = brush;
  const hw = piece.w / 2 - 1, top = -58;
  c.save(); c.translate(piece.x, piece.y);
  softShadow(c, 3, 3, piece.w * 1.1, 4.4, 0.36);
  brush.drift(0, 3, hw + 8, 4);
  // pedras de apoio
  for (const s of [-1, 1]) { ellipse(c, s * (hw + 3), 1, 4.4, 3, "#7a8892"); ellipse(c, s * (hw + 3) - 1, -0.6, 2.8, 1.4, SNOW.light); }
  // tronco
  poly([[-hw, 2], [-hw + 0.8, top], [hw - 0.8, top], [hw, 2]]); c.fillStyle = volume(-hw, hw, WOOD); c.fill(); brush.outline(1.3);
  for (const f of [-0.4, 0.15, 0.55]) line([[f * hw, top + 4], [f * hw * 1.05, 0]], rgba(WOOD.dark, 0.45), 0.8);
  // três rostos entalhados
  for (let i = 0; i < 3; i++) {
    const y = -12 - i * 15, k = noise(idx, v, 31 + i);
    poly([[-hw + 1, y - 6], [hw - 1, y - 6], [hw - 1.6, y + 6], [-hw + 1.6, y + 6]]); c.fillStyle = rgba(WOOD.light, 0.42); c.fill();
    line([[-hw + 1.4, y - 5.2], [-1.2, y - 3.4]], OUTLINE, 1.7); line([[hw - 1.4, y - 5.2], [1.2, y - 3.4]], OUTLINE, 1.7);
    ellipse(c, -hw * 0.45, y - 1.4, 1.6, 1.1, BONE); ellipse(c, hw * 0.45, y - 1.4, 1.6, 1.1, BONE);
    ellipse(c, -hw * 0.45, y - 1.4, 0.7, 0.7, OUTLINE); ellipse(c, hw * 0.45, y - 1.4, 0.7, 0.7, OUTLINE);
    c.beginPath(); c.ellipse(0, y + 3, hw * 0.55, 2 + k, 0, 0, Math.PI); c.fillStyle = OUTLINE; c.fill();
    for (let t = -1; t <= 1; t++) line([[t * 2, y + 3], [t * 2, y + 4.4]], BONE, 0.8);
    line([[-hw + 1, y - 2], [hw - 1, y - 2.4]], rgba(PAINT, 0.95), 1.1);
  }
  // crânio com chifres e penas
  c.beginPath(); c.ellipse(0, top - 3, 5.6, 4.6, 0, 0, Math.PI * 2); c.fillStyle = BONE; c.fill(); brush.outline(1);
  ellipse(c, -2, top - 4, 1.4, 1.5, OUTLINE); ellipse(c, 2, top - 4, 1.4, 1.5, OUTLINE); line([[-1.2, top - 0.6], [1.2, top - 0.6]], BONE_DARK, 0.8);
  for (const s of [-1, 1]) { line([[s * 4, top - 5], [s * 9, top - 8], [s * 10, top - 14]], OUTLINE, 2.6); line([[s * 4, top - 5], [s * 9, top - 8], [s * 10, top - 14]], BONE, 1.4); }
  for (const s of [-1, 1]) { line([[s * hw, top + 8], [s * (hw + 5), top + 14], [s * (hw + 4), top + 24]], WOOD.dark, 0.9); poly([[s * (hw + 4), top + 24], [s * (hw + 6.4), top + 18], [s * (hw + 2.6), top + 19]]); c.fillStyle = s < 0 ? ICE : SNOW.light; c.fill(); }
  c.restore();
}
