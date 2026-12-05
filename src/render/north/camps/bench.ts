import type { CampPiece } from "../../../world/north/camps.ts";
import { ellipse, rgba, softShadow } from "../../draw.ts";
import { CampBrush } from "./brush.ts";
import { BONE_DARK, HIDE, OUTLINE, SNOW, WOOD, noise } from "./palette.ts";

/** Tronco-banco do Pouso do Viajante: um tronco deitado com casca rugosa, as duas pontas cortadas mostrando os anéis, dois calços de pedra, uma pele dobrada de assento e neve no dorso. */
export function paintCampBench(c: CanvasRenderingContext2D, piece: CampPiece, v: number, idx: number): void {
  const brush = new CampBrush(c), { volume, line } = brush;
  const hw = piece.w / 2, top = -9;
  c.save(); c.translate(piece.x, piece.y);
  softShadow(c, 2, 3, piece.w * 0.9, 3.4, 0.32);
  brush.drift(0, 4, hw + 3, 2.8);
  // calços de pedra sob o tronco
  for (const s of [-1, 1]) {
    const x = s * (hw - 7), g = c.createLinearGradient(x - 4, -4, x + 4, 3); g.addColorStop(0, "#c9d2d8"); g.addColorStop(1, "#59656e");
    c.beginPath(); c.ellipse(x, 1, 4.6, 3, 0, 0, Math.PI * 2); c.fillStyle = g; c.fill(); brush.outline(0.9);
  }
  // o tronco: corpo com volume e a casca em tiras
  c.beginPath(); c.moveTo(-hw, top + 1); c.quadraticCurveTo(0, top - 2, hw, top + 1); c.lineTo(hw, -1); c.quadraticCurveTo(0, 2, -hw, -1); c.closePath();
  c.fillStyle = volume(-hw, hw, WOOD); c.fill(); brush.outline(1.1);
  for (let i = 0; i < 5; i++) {
    const x = -hw + 4 + i * ((piece.w - 8) / 4), j = noise(i, v + idx, 61) * 2;
    line([[x, top + 1 + j], [x + 2.4, -2 - j * 0.4]], rgba(WOOD.dark, 0.75), 0.9);
  }
  line([[-hw + 3, top + 2.4], [hw - 6, top + 1]], WOOD.light, 0.8);
  // as pontas cortadas, com anéis de crescimento
  for (const s of [-1, 1]) {
    const x = s * hw;
    ellipse(c, x, top / 2 + 0.5, 2.6, 4.4, "#d9b98a"); brush.outline(0.8);
    c.beginPath(); c.ellipse(x, top / 2 + 0.5, 2.6, 4.4, 0, 0, Math.PI * 2); brush.outline(0.9);
    c.beginPath(); c.ellipse(x, top / 2 + 0.5, 1.4, 2.6, 0, 0, Math.PI * 2); c.strokeStyle = rgba(WOOD.base, 0.9); c.lineWidth = 0.7; c.stroke();
    ellipse(c, x, top / 2 + 0.5, 0.6, 1, WOOD.dark);
  }
  // pele dobrada de assento e neve no dorso
  c.beginPath(); c.moveTo(-hw * 0.5, top - 0.4); c.quadraticCurveTo(-hw * 0.2, top - 4.4, hw * 0.2, top - 2); c.quadraticCurveTo(hw * 0.32, top - 0.6, hw * 0.3, top + 0.8); c.lineTo(-hw * 0.46, top + 1.2); c.closePath();
  c.fillStyle = volume(-hw * 0.5, hw * 0.3, HIDE); c.fill(); brush.outline(0.9);
  line([[-hw * 0.3, top - 0.4], [hw * 0.1, top - 1.6]], rgba(BONE_DARK, 0.85), 0.8);
  c.beginPath(); c.ellipse(hw * 0.52, top - 0.2, hw * 0.3, 1.6, -0.06, Math.PI, 0); c.fillStyle = SNOW.light; c.fill();
  line([[-hw, -1], [hw, -1]], rgba(OUTLINE, 0.5), 0.7);
  c.restore();
}
