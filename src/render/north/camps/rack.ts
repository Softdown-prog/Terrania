import type { CampPiece } from "../../../world/north/camps.ts";
import { ellipse, rgba, softShadow } from "../../draw.ts";
import { CampBrush } from "./brush.ts";
import { BONE, HIDE, OUTLINE, SNOW, WOOD, noise } from "./palette.ts";

/** Varal de secar: dois cavaletes em X unidos por uma trave comprida, com peixes abertos, tiras de carne e uma pele esticada, neve no topo. */
export function paintCampRack(c: CanvasRenderingContext2D, piece: CampPiece, v: number, idx: number): void {
  const brush = new CampBrush(c), { volume, line, poly } = brush;
  const hw = piece.w / 2, bar = -24;
  c.save(); c.translate(piece.x, piece.y);
  softShadow(c, 3, 2, piece.w * 0.9, 3.6, 0.32);
  brush.drift(0, 3, hw + 2, 3);
  // cavaletes em X
  for (const s of [-1, 1]) {
    const x = s * (hw - 5);
    line([[x - 5, 2], [x + 5, bar + 2]], OUTLINE, 3.4); line([[x - 5, 2], [x + 5, bar + 2]], WOOD.base, 2);
    line([[x + 5, 2], [x - 5, bar + 2]], OUTLINE, 3.4); line([[x + 5, 2], [x - 5, bar + 2]], WOOD.light, 2);
  }
  // trave
  poly([[-hw - 3, bar - 1.6], [hw + 3, bar - 1.6], [hw + 3, bar + 1.8], [-hw - 3, bar + 1.8]]); c.fillStyle = volume(-hw, hw, WOOD); c.fill(); brush.outline(1);
  c.beginPath(); c.ellipse(0, bar - 2.4, hw * 0.94, 1.6, 0, Math.PI, 0); c.fillStyle = SNOW.base; c.fill(); line([[-hw * 0.8, bar - 3], [hw * 0.3, bar - 3.6]], SNOW.light, 0.9);
  // peixes abertos pendurados
  for (let i = 0; i < 5; i++) {
    const x = -hw + 8 + i * ((piece.w - 16) / 4), len = 11 + noise(i, v + idx, 41) * 5;
    line([[x, bar + 1.8], [x, bar + 4]], WOOD.dark, 0.8);
    c.beginPath(); c.moveTo(x, bar + 3); c.quadraticCurveTo(x - 3.4, bar + 3 + len * 0.5, x, bar + 3 + len); c.quadraticCurveTo(x + 3.4, bar + 3 + len * 0.5, x, bar + 3); c.closePath();
    const g = c.createLinearGradient(x - 3, 0, x + 3, 0); g.addColorStop(0, "#f2ddc8"); g.addColorStop(1, "#c98b6a"); c.fillStyle = g; c.fill(); brush.outline(0.8);
    line([[x, bar + 5], [x, bar + 3 + len - 1]], rgba(BONE, 0.9), 0.8);
  }
  // pele esticada e tiras de carne
  c.beginPath(); c.moveTo(hw - 12, bar + 2); c.lineTo(hw - 3, bar + 2); c.lineTo(hw - 2, bar + 16); c.quadraticCurveTo(hw - 7, bar + 19, hw - 13, bar + 15); c.closePath(); c.fillStyle = volume(hw - 13, hw - 2, HIDE); c.fill(); brush.outline(0.9);
  ellipse(c, -hw + 3, bar + 8, 1.2, 4, "#a8454a"); ellipse(c, -hw + 6, bar + 7, 1, 3.2, "#8a3338");
  c.restore();
}
