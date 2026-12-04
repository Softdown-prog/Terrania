import { ellipse, rgba } from "../../draw.ts";
import { OUTLINE, SNOW, type Ramp } from "./palette.ts";

/** Pincéis que as peças dos acampamentos dividem (degradê de volume, polígono, traço, sombra de contato e neve acumulada). */
export class CampBrush {
  private readonly c: CanvasRenderingContext2D;
  constructor(c: CanvasRenderingContext2D) { this.c = c; }
  readonly volume = (x0: number, x1: number, ramp: Ramp): CanvasGradient => {
    const g = this.c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, ramp.light); g.addColorStop(0.45, ramp.base); g.addColorStop(1, ramp.dark);
    return g;
  };
  readonly poly = (pts: ReadonlyArray<readonly [number, number]>): void => {
    const c = this.c; c.beginPath(); c.moveTo(pts[0]![0], pts[0]![1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i]![0], pts[i]![1]);
    c.closePath();
  };
  readonly line = (pts: ReadonlyArray<readonly [number, number]>, color: string, width = 1): void => {
    const c = this.c; c.beginPath(); c.moveTo(pts[0]![0], pts[0]![1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i]![0], pts[i]![1]);
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.lineJoin = "round"; c.stroke(); c.lineCap = "butt";
  };
  /** Contorno escuro e fino em volta do caminho atual. */
  readonly outline = (width = 1): void => { this.c.strokeStyle = OUTLINE; this.c.lineWidth = width; this.c.stroke(); };
  /** Monte de neve com volume: claro no lado da luz, sombra azulada no outro e uma crista fina. */
  readonly drift = (x: number, y: number, rx: number, ry: number): void => {
    const c = this.c;
    ellipse(c, x + 1.2, y + 1.2, rx, ry, rgba(SNOW.dark, 0.42));
    const g = c.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
    g.addColorStop(0, SNOW.light); g.addColorStop(0.55, SNOW.base); g.addColorStop(1, SNOW.dark);
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = g; c.fill();
    c.beginPath(); c.ellipse(x - rx * 0.1, y - ry * 0.35, rx * 0.6, ry * 0.45, 0, Math.PI * 1.08, Math.PI * 1.7);
    c.strokeStyle = rgba("#ffffff", 0.7); c.lineWidth = 0.8; c.stroke();
  };
}
