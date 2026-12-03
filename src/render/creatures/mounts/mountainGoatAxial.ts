/**
 * A Cabra da Montanha vista de frente e de costas (ADR 0147). Corpo compacto e peludo de casco fendido, pescoço curto de pelo em tufos, **chifres em anéis** que abrem para os
 * lados da cabeça, barba, orelhas abertas e olho de pupila horizontal. De costas: a garupa peluda, o rabinho empinado que balança e os chifres por trás do pescoço. O cavaleiro
 * senta baixo (`mountRiderLift`, 32); as patas só levantam, uma de cada lado (kit `axial.ts`).
 */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import { axialBlob as blob, axialLifts, axialMuscle as muscle, drawAxialLeg, type AxialLegSpec } from "../shared/anatomy/axial.ts";
import { GAIT_RATE } from "../shared/anatomy/quadruped.ts";
import { mountBob, type MountGaitState } from "../shared/anatomy/gait.ts";
import { ellipse, rgba, shade } from "../../draw.ts";

const LIFT = 4.2;
const FRONT_LEG = { hipY: -23, top: 6.6, knee: 4, ankle: 2.8, upper: 10, lower: 10.5, foot: "cloven", splay: .35 } as const;
const REAR_LEG = { hipY: -23, top: 8.4, knee: 4.2, ankle: 2.8, upper: 10.5, lower: 10.5, foot: "cloven", splay: .45 } as const;
const gaitOf = (time: number, gait?: MountGaitState): { phase: number; moving: number } => ({ phase: gait ? gait.phase : time * GAIT_RATE, moving: gait ? gait.moving : 1 });
const leg = (base: typeof FRONT_LEG | typeof REAR_LEG, x: number, far: boolean): AxialLegSpec => ({ ...base, x, far });

/** Um chifre de um lado: arco de anéis que sobe abrindo para fora e vira para baixo na ponta. `rise` e `reach` dão a altura e a abertura; `side` é -1 (esquerda) ou 1. */
function horn(ctx: CanvasRenderingContext2D, p: Palette, side: -1 | 1, baseY: number, shadeK: number, reach: number, rise: number): void {
  for (let k = 0; k < 9; k++) {
    const t = k / 8, x = side * (2.6 + reach * t), y = baseY - rise * t + rise * .9 * t * t, w = 3.2 - t * 2.1;
    const dy = -rise + rise * 1.8 * t, ang = Math.atan2(dy, reach * side);
    ctx.fillStyle = shade(p.accent, shadeK + t * .15); ctx.strokeStyle = EDGE; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.ellipse(x, y, w * .9, w, ang + Math.PI / 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}

/** Tufos de pelo que caem de uma linha: claros e escuros alternados, balançando de leve. */
function tufts(ctx: CanvasRenderingContext2D, p: Palette, time: number, x0: number, x1: number, y: number, count: number, len: number): void {
  ctx.lineCap = "round"; ctx.lineWidth = 1.1;
  for (let i = 0; i < count; i++) {
    const x = x0 + (x1 - x0) * i / Math.max(1, count - 1), sway = Math.sin(time * 1.6 + i) * .7, drop = len + (i % 3) * 1.2 - Math.abs(x) * .12;
    ctx.strokeStyle = rgba(i % 2 ? p.light : p.dark, .75); ctx.beginPath(); ctx.moveTo(x, y + Math.abs(x) * .22); ctx.quadraticCurveTo(x * 1.06 + sway, y + drop * .5, x * 1.02 + sway, y + drop); ctx.stroke();
  }
  ctx.lineCap = "butt";
}

/** A cabra de costas: andando para cima da tela. */
export function drawGoatRear(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  horn(ctx, p, -1, -48, -.3, 9.6, 12); horn(ctx, p, 1, -48, 0, 9.6, 12);      // os chifres aparecem por trás do pescoço
  blob(ctx, p, 0, -41, 6.4, 7.6, .02);                                          // o pescoço
  tufts(ctx, p, time, -5, 5, -44, 6, 6);
  ctx.restore();
  drawAxialLeg(ctx, p, leg(REAR_LEG, -6.2, false), lifts[0]);
  drawAxialLeg(ctx, p, leg(REAR_LEG, 6.2, false), lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  blob(ctx, p, 0, -29, 9.6, 9.4, .05);                                          // o tronco
  blob(ctx, p, 0, -29.6, 11, 8.4);                                              // a garupa peluda
  muscle(ctx, p, -5, -28, 4.8, 6.4); muscle(ctx, p, 5, -28, 4.8, 6.4);
  tufts(ctx, p, time, -10, 10, -26, 12, 3.4);
  ctx.strokeStyle = rgba(p.dark, .5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -37); ctx.quadraticCurveTo(.5, -30, 0, -23); ctx.stroke();
  // o rabinho curto e empinado, que balança
  const flick = Math.sin(time * 3) * 1.1;
  ctx.fillStyle = p.light; ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-2.2, -33); ctx.quadraticCurveTo(-2.6 + flick, -37.6, flick * 1.4, -40); ctx.quadraticCurveTo(2.8 + flick, -37, 2.2, -33); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .4); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-7, -35.4); ctx.quadraticCurveTo(0, -38.6, 7, -35.4); ctx.stroke();
  ctx.restore();
}

/** A cabra de frente: andando para baixo da tela, vindo na direção de quem olha. */
export function drawGoatFront(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT);
  drawAxialLeg(ctx, p, leg(REAR_LEG, -7, true), lifts[1]);
  drawAxialLeg(ctx, p, leg(REAR_LEG, 7, true), lifts[0]);
  drawAxialLeg(ctx, p, leg(FRONT_LEG, -4.2, false), lifts[0]);
  drawAxialLeg(ctx, p, leg(FRONT_LEG, 4.2, false), lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  blob(ctx, p, 0, -29, 10.6, 9.6, .08);                                         // o tronco, mais largo que o peito
  horn(ctx, p, -1, -49, -.3, 10.4, 15); horn(ctx, p, 1, -49, 0, 10.4, 15);     // os chifres nascem do alto da cabeça e abrem para os lados
  blob(ctx, p, 0, -39, 6.8, 8.4, .04);                                          // o pescoço, atrás da cabeça
  blob(ctx, p, 0, -27, 8.8, 9);                                                 // o peito
  tufts(ctx, p, time, -7.4, 7.4, -35, 12, 5.4);                                    // o pelo do peito
  ctx.strokeStyle = rgba(p.dark, .45); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -32); ctx.quadraticCurveTo(.5, -26, 0, -19); ctx.stroke();
  drawGoatHeadFront(ctx, p, time);
  ctx.restore();
}

/** A cabeça de frente: comprida e estreita como cunha, orelhas abertas para os lados, olhos de pupila horizontal, focinho claro e barba. */
function drawGoatHeadFront(ctx: CanvasRenderingContext2D, p: Palette, time: number): void {
  for (const side of [-1, 1]) {
    const flick = Math.sin(time * 2.1 + side * 1.4) * .07;
    ctx.save(); ctx.translate(side * 4.6, -45.8); ctx.rotate(side * (1.25 + flick));
    ctx.beginPath(); ctx.moveTo(-1.8, 0); ctx.quadraticCurveTo(-3.2, -6, 0, -9.4); ctx.quadraticCurveTo(3.2, -6, 1.8, 0); ctx.closePath();
    ctx.fillStyle = shade(p.base, side < 0 ? -.24 : -.1); ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = rgba(p.light, .5); ctx.beginPath(); ctx.moveTo(-.8, -1.2); ctx.quadraticCurveTo(-1.6, -5, 0, -7.4); ctx.quadraticCurveTo(1.6, -5, .8, -1.2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const head = ctx.createLinearGradient(-5, -50, 5, -33); head.addColorStop(0, p.light); head.addColorStop(.5, p.base); head.addColorStop(1, shade(p.dark, .12));
  ctx.beginPath(); ctx.moveTo(-5.2, -48.6); ctx.bezierCurveTo(-5.4, -43, -4.4, -38.6, -3.6, -36); ctx.bezierCurveTo(-3.4, -33.8, -2, -32.8, 0, -32.8);
  ctx.bezierCurveTo(2, -32.8, 3.4, -33.8, 3.6, -36); ctx.bezierCurveTo(4.4, -38.6, 5.4, -43, 5.2, -48.6); ctx.bezierCurveTo(2.6, -50.4, -2.6, -50.4, -5.2, -48.6); ctx.closePath();
  ctx.fillStyle = head; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; ctx.lineJoin = "round"; ctx.stroke();
  ctx.fillStyle = rgba(GLINT, .35); ctx.beginPath(); ctx.ellipse(0, -43.6, 1.2, 5.4, 0, 0, Math.PI * 2); ctx.fill();
  ellipse(ctx, 0, -35, 3.2, 2.4, shade(p.light, .08)); ellipse(ctx, -1.3, -35.4, .7, 1, EDGE); ellipse(ctx, 1.3, -35.4, .7, 1, EDGE);
  ctx.strokeStyle = EDGE; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-2.2, -33.4); ctx.quadraticCurveTo(0, -32.2, 2.2, -33.4); ctx.stroke();
  // a barba: fios que caem do queixo balançando
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = i % 2 ? p.light : p.dark; ctx.lineWidth = 1.3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-1.8 + i * .72, -32.6); ctx.quadraticCurveTo(-1.8 + i * .7 + Math.sin(time * 2 + i) * .5, -29.8, -1.4 + i * .56 + Math.sin(time * 2 + i) * .6, -26.6 - (i % 3)); ctx.stroke();
  }
  ctx.lineCap = "butt";
  const blink = Math.sin(time * .75) > .985;
  for (const side of [-1, 1]) {
    const ex = side * 4, ey = -44.4;
    if (blink) { ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(ex - 1.6, ey); ctx.lineTo(ex + 1.6, ey); ctx.stroke(); continue; }
    ellipse(ctx, ex, ey, 2, 1.7, EDGE); ellipse(ctx, ex, ey, 1.5, 1.2, "#d8c46a"); ctx.fillStyle = EDGE; ctx.beginPath(); ctx.ellipse(ex, ey, 1.25, .42, 0, 0, Math.PI * 2); ctx.fill(); ellipse(ctx, ex - .5, ey - .5, .4, .35, GLINT);
  }
}
