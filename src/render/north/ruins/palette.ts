import { hash2 } from "../../../world/random.ts";
import { ellipse, rgba } from "../../draw.ts";

/** Cores, pincel e sorteio das ruínas geladas (ADR 0220). A luz vem da esquerda e de cima. */
export type Ramp = { readonly light: string; readonly base: string; readonly dark: string };
export const STONE: Ramp = { light: "#d6e0e8", base: "#93a1ae", dark: "#4a5663" };
export const MOSSY: Ramp = { light: "#9bb8a8", base: "#5f7f72", dark: "#2f453d" };
export const SNOW: Ramp = { light: "#ffffff", base: "#e4eef4", dark: "#9db4c6" };
export const ICE = "#bfe8f7";
export const GLOW = "#7fd4ff";
export const GLOW_CORE = "#e6fbff";
export const OUTLINE = "#101820";
export const CRACK = "#1c2630";
export const IRON = "#56606a";
export const RUST = "#8a5a3a";
export const SOOT = "#2a2f36";
/** Sorteio estável por peça (índice), variante e sal. */
export const noise = (i: number, v: number, salt: number): number => hash2(i + 41, v * 31 + 7, salt);

export const volume = (c: CanvasRenderingContext2D, x0: number, x1: number, ramp: Ramp): CanvasGradient => {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, ramp.light); g.addColorStop(0.45, ramp.base); g.addColorStop(1, ramp.dark);
  return g;
};
export const poly = (c: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>): void => {
  c.beginPath(); c.moveTo(pts[0]![0], pts[0]![1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i]![0], pts[i]![1]);
  c.closePath();
};
export const line = (c: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, color: string, width = 1): void => {
  c.beginPath(); c.moveTo(pts[0]![0], pts[0]![1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i]![0], pts[i]![1]);
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.lineJoin = "round"; c.stroke(); c.lineCap = "butt";
};
export const outline = (c: CanvasRenderingContext2D, width = 1): void => { c.strokeStyle = OUTLINE; c.lineWidth = width; c.stroke(); };
/** Monte de neve com volume: claro no lado da luz, sombra azulada no outro e uma crista fina. */
export const drift = (c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number): void => {
  ellipse(c, x + 1.2, y + 1.2, rx, ry, rgba(SNOW.dark, 0.42));
  const g = c.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
  g.addColorStop(0, SNOW.light); g.addColorStop(0.55, SNOW.base); g.addColorStop(1, SNOW.dark);
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = g; c.fill();
  c.beginPath(); c.ellipse(x - rx * 0.1, y - ry * 0.35, rx * 0.6, ry * 0.45, 0, Math.PI * 1.08, Math.PI * 1.7);
  c.strokeStyle = rgba("#ffffff", 0.7); c.lineWidth = 0.8; c.stroke();
};
/** Rachadura irregular (3 a 4 segmentos) que desce de (x, y). */
export const crack = (c: CanvasRenderingContext2D, x: number, y: number, len: number, seed: number): void => {
  const pts: Array<[number, number]> = [[x, y]];
  for (let i = 1; i <= 3; i++) pts.push([x + (noise(i, seed, 3) - 0.5) * len * 0.6, y + (len / 3) * i]);
  line(c, pts, CRACK, 0.9); line(c, pts.map(([px, py]) => [px + 0.7, py] as const), rgba(STONE.light, 0.55), 0.5);
};
