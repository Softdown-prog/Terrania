/**
 * Pernas de quatro patas vistas de frente ou de costas (ADR 0144). De lado a perna balança para a frente e para trás; de frente ou de costas ela só **sobe e desce** (o
 * pé levanta e a canela encolhe na perspectiva), uma de cada lado, uma de cada vez. Este é o kit comum: a espécie dá as medidas e o tronco, a cabeça e a cauda ficam no arquivo dela.
 */
import type { KitPalette } from "./palette.ts";
import { EDGE, GLINT } from "./palette.ts";
import { ellipse, rgba, shade } from "../../../draw.ts";
import type { FootKind } from "./limbs.ts";

export interface AxialLegSpec {
  /** x do quadril (negativo: lado esquerdo da tela) e y do quadril (negativo). */
  readonly x: number; readonly hipY: number;
  /** Largura no alto da coxa, no joelho e no tornozelo, e o comprimento dos dois ossos. */
  readonly top: number; readonly knee: number; readonly ankle: number;
  readonly upper: number; readonly lower: number;
  readonly foot: FootKind;
  /** Lado que fica atrás do tronco: mais escuro. */
  readonly far: boolean;
  /** O quanto o pé fica para fora do quadril (perspectiva: a pata abre um pouco). */
  readonly splay: number;
}

/** Quanto cada lado levanta a pata na fase dada: lados opostos em oposição, e nada quando parada. Índice 0 = esquerda da tela, 1 = direita. */
export function axialLifts(phase: number, moving: number, lift: number): readonly [number, number] {
  const m = Math.min(1, Math.max(0, Number.isFinite(moving) ? moving : 0)), p = Number.isFinite(phase) ? phase : 0;
  return [Math.max(0, Math.cos(p)) * lift * m, Math.max(0, -Math.cos(p)) * lift * m];
}

/** Um osso afilado vertical, com degradê de um lado ao outro e contorno nas laterais. */
function taper(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, w1: number, w2: number, light: string, mid: string, dark: string): void {
  const g = ctx.createLinearGradient(Math.min(x1, x2) - Math.max(w1, w2) / 2, 0, Math.max(x1, x2) + Math.max(w1, w2) / 2, 0);
  g.addColorStop(0, light); g.addColorStop(.45, mid); g.addColorStop(1, dark);
  ctx.beginPath(); ctx.moveTo(x1 - w1 / 2, y1); ctx.lineTo(x2 - w2 / 2, y2); ctx.lineTo(x2 + w2 / 2, y2); ctx.lineTo(x1 + w1 / 2, y1); ctx.closePath();
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(x1 - w1 / 2, y1); ctx.lineTo(x2 - w2 / 2, y2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1 + w1 / 2, y1); ctx.lineTo(x2 + w2 / 2, y2); ctx.stroke();
}

/** A perna vista de frente ou de costas, com o pé erguido em `lift` (0 apoiado, positivo levantado). */
export function drawAxialLeg(ctx: CanvasRenderingContext2D, p: KitPalette, s: AxialLegSpec, lift: number): void {
  const dir = s.x < 0 ? -1 : 1, up = Math.max(0, Number.isFinite(lift) ? lift : 0);
  const light = s.far ? shade(p.base, -.2) : p.light, mid = s.far ? shade(p.dark, .12) : p.base, dark = s.far ? shade(p.dark, -.18) : shade(p.dark, .05);
  // erguida, a canela encolhe (o pé vem na direção de quem olha) e o joelho sobe e abre
  const kneeY = s.hipY + s.upper - up * .55, kneeX = s.x + dir * (s.splay * .4 + up * .12);
  const footY = -up, footX = s.x + dir * s.splay;
  taper(ctx, s.x, s.hipY, kneeX, kneeY, s.top, s.knee, light, mid, dark);
  // a junta do joelho (jarrete) com volume
  ellipse(ctx, kneeX, kneeY, s.knee * .62, s.knee * .5, mid);
  ctx.strokeStyle = EDGE; ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(kneeX, kneeY, s.knee * .62, s.knee * .5, 0, 0, Math.PI * 2); ctx.stroke();
  taper(ctx, kneeX, kneeY, footX, footY - 2.4, s.knee * .85, s.ankle, light, mid, dark);
  ctx.strokeStyle = rgba(GLINT, s.far ? .1 : .22); ctx.lineWidth = .8;
  ctx.beginPath(); ctx.moveTo(s.x - s.top * .18, s.hipY + 2); ctx.lineTo(kneeX - s.knee * .16, kneeY - 1); ctx.stroke();
  // o pé: casco de frente (trapézio escuro com a luz no alto), pata (almofada redonda) ou garra
  const dk = s.far ? shade(p.dark, -.3) : shade(p.dark, -.12);
  if (s.foot === "hoof" || s.foot === "cloven") {
    const w = s.ankle * 1.35;
    ctx.beginPath(); ctx.moveTo(footX - s.ankle * .62, footY - 3.2); ctx.lineTo(footX + s.ankle * .62, footY - 3.2); ctx.lineTo(footX + w, footY + .4); ctx.lineTo(footX - w, footY + .4); ctx.closePath();
    ctx.fillStyle = dk; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = rgba(p.light, .35); ctx.fillRect(footX - s.ankle * .4, footY - 2.8, s.ankle * .8, .9);
    if (s.foot === "cloven") { ctx.strokeStyle = EDGE; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(footX, footY - 2.6); ctx.lineTo(footX, footY + .3); ctx.stroke(); }
  } else {
    ellipse(ctx, footX, footY - 1.4, s.ankle * 1.45, 2.6, dk);
    ctx.strokeStyle = EDGE; ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(footX, footY - 1.4, s.ankle * 1.45, 2.6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = rgba(p.light, .85); ctx.lineWidth = .7;
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(footX + k * s.ankle * .6, footY - .6); ctx.lineTo(footX + k * s.ankle * .7, footY + 1.1); ctx.stroke(); }
  }
}

/** Um volume redondo com degradê vertical (claro no alto, escuro embaixo) e contorno. */
export function axialBlob(ctx: CanvasRenderingContext2D, p: KitPalette, cx: number, cy: number, rx: number, ry: number, k = 0): void {
  const g = ctx.createLinearGradient(0, cy - ry, 0, cy + ry);
  g.addColorStop(0, p.light); g.addColorStop(.4, p.base); g.addColorStop(1, shade(p.dark, .1 + k));
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; ctx.stroke();
}
/** O músculo de um lado: uma elipse mais clara com sombra no contorno de baixo. */
export function axialMuscle(ctx: CanvasRenderingContext2D, p: KitPalette, x: number, y: number, rx: number, ry: number): void {
  const m = ctx.createRadialGradient(x - rx * .25, y - ry * .35, 1, x, y, Math.max(rx, ry));
  m.addColorStop(0, rgba(p.light, .7)); m.addColorStop(.7, rgba(p.base, .22)); m.addColorStop(1, rgba(p.dark, .34));
  ctx.fillStyle = m; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = rgba(p.dark, .5); ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI * .1, Math.PI * .9); ctx.stroke();
}
