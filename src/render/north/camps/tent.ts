import type { CampPiece } from "../../../world/north/camps.ts";
import { ellipse, rgba, softShadow } from "../../draw.ts";
import { CampBrush } from "./brush.ts";
import { BONE, HIDE, OUTLINE, SNOW, SOOT, WOOD, noise } from "./palette.ts";

/** Tenda de pele: cone de couros costurados sobre varas cruzadas, aba de entrada escura, neve no alto e na barra, ossos pendurados. */
export function paintCampTent(c: CanvasRenderingContext2D, piece: CampPiece, v: number, idx: number): void {
  const brush = new CampBrush(c), { volume, line, poly } = brush;
  const hw = piece.w / 2, top = -piece.h * 1.9, lean = (noise(idx, v, 11) - 0.5) * 3;
  c.save(); c.translate(piece.x, piece.y);
  softShadow(c, 4, piece.h * 0.35, piece.w * 0.78, 4.6, 0.34);
  brush.drift(0, piece.h * 0.28, hw + 3, piece.h * 0.34);
  // varas que passam do ápice
  for (const s of [-1, 1]) line([[s * 2 + lean, top + 4], [s * 6 + lean, top - 7]], OUTLINE, 3.2), line([[s * 2 + lean, top + 4], [s * 6 + lean, top - 7]], WOOD.base, 1.8);
  // corpo: cone de lados levemente curvos
  c.beginPath(); c.moveTo(-hw, piece.h * 0.3); c.quadraticCurveTo(-hw * 0.7, top * 0.45, lean, top);
  c.quadraticCurveTo(hw * 0.7, top * 0.45, hw, piece.h * 0.3); c.quadraticCurveTo(0, piece.h * 0.62, -hw, piece.h * 0.3); c.closePath();
  c.fillStyle = volume(-hw, hw, HIDE); c.fill(); brush.outline(1.2);
  // costuras entre os couros e remendos
  for (const f of [-0.62, -0.28, 0.28, 0.62]) line([[lean, top + 2], [f * hw * 1.05, piece.h * 0.3]], rgba(HIDE.dark, 0.6), 0.9);
  for (let i = 0; i < 3; i++) { const y = top * (0.7 - i * 0.22), w = hw * (0.28 + i * 0.22); line([[-w, y], [w, y + 1.6]], rgba(HIDE.dark, 0.55), 0.8); }
  poly([[-hw * 0.46, -piece.h * 0.18], [-hw * 0.2, -piece.h * 0.7], [-hw * 0.05, -piece.h * 0.2]]); c.fillStyle = rgba(HIDE.light, 0.55); c.fill();
  // aba de entrada
  c.beginPath(); c.moveTo(-hw * 0.26, piece.h * 0.32); c.quadraticCurveTo(-hw * 0.2, top * 0.32, lean * 0.4, top * 0.36);
  c.quadraticCurveTo(hw * 0.22, top * 0.32, hw * 0.28, piece.h * 0.32); c.closePath(); c.fillStyle = SOOT; c.fill(); brush.outline(1);
  line([[lean * 0.4, top * 0.36], [-hw * 0.2, piece.h * 0.2]], BONE, 0.9); line([[lean * 0.4, top * 0.36], [hw * 0.2, piece.h * 0.2]], BONE, 0.9);
  // neve no alto e na barra
  c.beginPath(); c.moveTo(-hw * 0.34, top * 0.74); c.quadraticCurveTo(lean, top * 1.04, hw * 0.34, top * 0.74); c.quadraticCurveTo(0, top * 0.6, -hw * 0.34, top * 0.74); c.closePath();
  c.fillStyle = SNOW.base; c.fill(); line([[-hw * 0.28, top * 0.78], [hw * 0.1, top * 0.86]], SNOW.light, 1);
  ellipse(c, -hw * 0.5, piece.h * 0.3, hw * 0.34, 2.4, SNOW.light); ellipse(c, hw * 0.52, piece.h * 0.32, hw * 0.3, 2.2, SNOW.base);
  // ossos de sorte pendurados na lateral
  line([[hw * 0.62, top * 0.18], [hw * 0.66, top * 0.02]], WOOD.dark, 0.8); ellipse(c, hw * 0.66, top * 0.0, 1.6, 2.2, BONE);
  c.restore();
}
