/**
 * O Leão do Fogo visto de frente e de costas (ADR 0144). De frente: o rosto largo no meio da juba em chamas, o peito e as duas patas dianteiras; de costas: a garupa
 * musculosa, a cauda que cai e termina no tufo de fogo e as chamas da juba por trás dos ombros. As patas só levantam, uma de cada lado (kit `axial.ts`).
 */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import { axialBlob as blob, axialLifts, axialMuscle as muscle, drawAxialLeg, type AxialLegSpec } from "../shared/anatomy/axial.ts";
import { GAIT_RATE } from "../shared/anatomy/quadruped.ts";
import { mountBob, type MountGaitState } from "../shared/anatomy/gait.ts";
import { ellipse, rgba, shade, TAU } from "../../draw.ts";

const LIFT = 4.6;
const FRONT_LEG = { hipY: -24, top: 9.4, knee: 6.4, ankle: 4.8, upper: 11, lower: 11.5, foot: "paw", splay: .5 } as const;
const REAR_LEG = { hipY: -24, top: 11.5, knee: 6.6, ankle: 4.8, upper: 11.5, lower: 11.5, foot: "paw", splay: .7 } as const;
const gaitOf = (time: number, gait?: MountGaitState): { phase: number; moving: number } => ({ phase: gait ? gait.phase : time * GAIT_RATE, moving: gait ? gait.moving : 1 });
const leg = (base: typeof FRONT_LEG | typeof REAR_LEG, x: number, far: boolean): AxialLegSpec => ({ ...base, x, far });

/** Uma coroa de chamas ao redor de (cx, cy): duas camadas, a de dentro mais clara. `arc` limita a volta (de costas só o alto aparece). */
function flames(ctx: CanvasRenderingContext2D, p: Palette, time: number, cx: number, cy: number, radius: number, ring: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const a = i * TAU / count + ring * .12, s = radius - ring * 4.5, rx = cx + Math.cos(a) * s, ry = cy + Math.sin(a) * s * .92;
    const sway = Math.sin(time * 4 + i * 1.1 + ring) * 1.6, len = 8 + ring * 3 + sway;
    const g = ctx.createLinearGradient(rx, ry, rx + Math.cos(a) * len, ry + Math.sin(a) * len); g.addColorStop(0, ring ? p.accent : p.dark); g.addColorStop(1, ring ? p.light : p.accent);
    ctx.save(); ctx.translate(rx, ry); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, -3.4 + ring); ctx.quadraticCurveTo(len * .6, -2.4, len, 0); ctx.quadraticCurveTo(len * .6, 2.4, 0, 3.4 - ring); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = ring ? rgba(EDGE, .5) : EDGE; ctx.lineWidth = .9; ctx.stroke(); ctx.restore();
  }
}

/** O leão de costas: andando para cima da tela. */
export function drawLionRear(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT), flicker = Math.sin(time * 4.7) * .8;
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  flames(ctx, p, time, 0, -36, 17, 0, 22); flames(ctx, p, time, 0, -36, 17, 1, 22);   // a juba aparece por trás dos ombros
  blob(ctx, p, 0, -36, 11.4, 8.6, .02);                       // o dorso e os ombros, que enchem o meio da juba
  ctx.restore();
  drawAxialLeg(ctx, p, leg(REAR_LEG, -8.4, false), lifts[0]);
  drawAxialLeg(ctx, p, leg(REAR_LEG, 8.4, false), lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  blob(ctx, p, 0, -29, 11.6, 10.4, .05);                      // o tronco
  blob(ctx, p, 0, -30, 13.4, 9.6);                            // a garupa
  muscle(ctx, p, -6.2, -28, 6, 7.4); muscle(ctx, p, 6.2, -28, 6, 7.4);
  ctx.strokeStyle = rgba(p.dark, .55); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -38); ctx.quadraticCurveTo(.6, -31, 0, -23); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .4); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-9, -36.4); ctx.quadraticCurveTo(0, -40.4, 9, -36.4); ctx.stroke();
  // a cauda: corda de pelo que desce do meio da garupa balançando, com o tufo de fogo na ponta
  const sway = Math.sin(time * 2.4) * 2.2;
  ctx.lineCap = "round";
  ctx.strokeStyle = EDGE; ctx.lineWidth = 5.4; ctx.beginPath(); ctx.moveTo(0, -27); ctx.bezierCurveTo(sway * .4, -20, sway, -14, sway * 1.3, -8); ctx.stroke();
  ctx.strokeStyle = p.base; ctx.lineWidth = 3.4; ctx.stroke(); ctx.lineCap = "butt";
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12, r = 3.4 + (i % 3) * 1.3, x = sway * 1.3 + Math.cos(a) * r, y = -6 + Math.sin(a) * r * 1.2 + flicker;
    const g = ctx.createLinearGradient(x, y - 5, x, y + 5); g.addColorStop(0, p.light); g.addColorStop(1, p.accent);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 2.6, 4.8, 0, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(EDGE, .6); ctx.lineWidth = .7; ctx.stroke(); ctx.restore();
  }
  for (let i = 0; i < 5; i++) ellipse(ctx, sway * 1.3 - 8 + i * 4, -12 - Math.sin(time * 2 + i) * 4, 1.1, .7, rgba(p.accent, .5));
  ctx.restore();
}

/** O leão de frente: andando para baixo da tela, vindo na direção de quem olha. */
export function drawLionFront(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT);
  drawAxialLeg(ctx, p, leg(REAR_LEG, -9.6, true), lifts[1]);
  drawAxialLeg(ctx, p, leg(REAR_LEG, 9.6, true), lifts[0]);
  drawAxialLeg(ctx, p, leg(FRONT_LEG, -5.6, false), lifts[0]);
  drawAxialLeg(ctx, p, leg(FRONT_LEG, 5.6, false), lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  blob(ctx, p, 0, -27, 12.6, 10.6, .08);                      // o tronco, mais largo que o peito
  blob(ctx, p, 0, -25, 10.4, 9.8);                            // o peito
  ctx.strokeStyle = rgba(p.dark, .5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -31); ctx.quadraticCurveTo(.5, -25, 0, -18); ctx.stroke();
  flames(ctx, p, time, 0, -34, 15, 0, 22); flames(ctx, p, time, 0, -34, 15, 1, 22);   // a juba em volta do rosto
  // o rosto de frente: bochechas largas, orelhas de brasa, olhos de fogo, focinho claro com o nariz escuro e a boca
  const face = ctx.createRadialGradient(-2, -38, 2, 0, -33, 13); face.addColorStop(0, p.light); face.addColorStop(.62, p.base); face.addColorStop(1, shade(p.dark, .1));
  ctx.fillStyle = face; ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, -33, 10.4, 9.6, 0, 0, TAU); ctx.fill(); ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.fillStyle = shade(p.base, -.1); ctx.beginPath(); ctx.ellipse(s * 7.6, -41, 3.4, 3.7, s * .25, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rgba(p.accent, .8); ctx.beginPath(); ctx.ellipse(s * 7.6, -40.9, 1.5, 2, s * .25, 0, TAU); ctx.fill();
  }
  const muzzle = ctx.createLinearGradient(0, -34, 0, -25); muzzle.addColorStop(0, shade(p.light, .15)); muzzle.addColorStop(1, p.light);
  ctx.fillStyle = muzzle; ctx.beginPath(); ctx.ellipse(0, -29, 6.2, 4.8, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = EDGE; ctx.beginPath(); ctx.moveTo(-2.8, -32.4); ctx.lineTo(2.8, -32.4); ctx.lineTo(0, -28.8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -28.8); ctx.lineTo(0, -26.6); ctx.moveTo(-3.6, -26); ctx.quadraticCurveTo(0, -24, 3.6, -26); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .65); ctx.lineWidth = .55;
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(s * 3.2, -28.6); ctx.quadraticCurveTo(s * 8, -29.4 + k * 1.6, s * 12, -30.6 + k * 2.8); ctx.stroke(); }
  const blink = Math.sin(time * .7) > .985;
  for (const s of [-1, 1]) {
    const ex = s * 4.8, ey = -36.6;
    if (blink) { ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(ex - 2, ey); ctx.lineTo(ex + 2, ey); ctx.stroke(); continue; }
    ellipse(ctx, ex, ey, 3, 2.1, EDGE); ellipse(ctx, ex, ey, 2.2, 1.4, "#ffd24a"); ellipse(ctx, ex, ey, .7, 1.2, EDGE); ellipse(ctx, ex - .6, ey - .6, .5, .4, GLINT);
  }
  ctx.restore();
}
