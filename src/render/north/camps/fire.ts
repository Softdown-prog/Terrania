import type { CampPiece } from "../../../world/north/camps.ts";
import { ellipse, rgba, softShadow } from "../../draw.ts";
import { CampBrush } from "./brush.ts";
import { BONE_DARK, EMBER, OUTLINE, SNOW, SOOT, WOOD, noise } from "./palette.ts";

/** Fogueira do acampamento: anel de pedras cobertas de neve, achas cruzadas, brasas e uma língua de fogo com brilho (a chama balança com `time`). */
export function paintCampFire(c: CanvasRenderingContext2D, piece: CampPiece, v: number, idx: number, time = 0): void {
  const brush = new CampBrush(c), { line } = brush;
  const r = piece.w / 2;
  c.save(); c.translate(piece.x, piece.y);
  softShadow(c, 2, 3, piece.w * 0.9, 4.2, 0.32);
  // neve derretida em volta, escura e molhada
  ellipse(c, 0, 1, r + 6, r * 0.62 + 3, rgba(SOOT, 0.35)); ellipse(c, 0, 1, r + 3, r * 0.5 + 2, rgba(WOOD.dark, 0.5));
  // pedras do anel
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + noise(idx, v, 21) * 0.4, x = Math.cos(a) * (r + 1), y = Math.sin(a) * (r * 0.5 + 0.5), s = 2.4 + noise(i, v, 27) * 1.4;
    const g = c.createLinearGradient(x - s, y - s, x + s, y + s); g.addColorStop(0, "#c9d2d8"); g.addColorStop(1, "#59656e");
    c.beginPath(); c.ellipse(x, y, s, s * 0.74, 0, 0, Math.PI * 2); c.fillStyle = g; c.fill(); brush.outline(0.9);
    ellipse(c, x - s * 0.2, y - s * 0.55, s * 0.7, s * 0.28, SNOW.light);
  }
  // achas cruzadas e brasas
  line([[-r * 0.8, 2], [r * 0.7, -2.2]], OUTLINE, 3.2); line([[-r * 0.8, 2], [r * 0.7, -2.2]], WOOD.base, 2);
  line([[r * 0.7, 2], [-r * 0.7, -2.6]], OUTLINE, 3.2); line([[r * 0.7, 2], [-r * 0.7, -2.6]], WOOD.light, 2);
  ellipse(c, 0, -0.5, r * 0.55, 2.4, EMBER.deep); ellipse(c, 0, -0.7, r * 0.34, 1.4, EMBER.core);
  // chama: três línguas que balançam
  const sway = Math.sin(time * 5 + idx) * 1.6;
  for (const [h, w, color] of [[15, 5.6, EMBER.deep], [11.4, 4, EMBER.flame], [7, 2.4, EMBER.core]] as const) {
    c.beginPath(); c.moveTo(-w, -1); c.quadraticCurveTo(-w * 0.8 + sway * 0.4, -h * 0.55, sway, -h);
    c.quadraticCurveTo(w * 0.8 + sway * 0.4, -h * 0.55, w, -1); c.closePath(); c.fillStyle = color; c.fill();
  }
  ellipse(c, 0, -5, 11, 7, rgba(EMBER.flame, 0.16));
  // fumaça fina
  line([[sway * 0.5, -17], [sway + 2, -23], [sway - 1, -29]], rgba(BONE_DARK, 0.5), 1.4);
  c.restore();
}
