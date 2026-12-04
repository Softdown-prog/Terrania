/**
 * O Urso das Cavernas visto de frente e de costas (ADR 0147). Corpo maciço e largo, com a corcova nos ombros, patas grossas de garras e as **placas de gelo cravadas no dorso**.
 * De frente: o crânio largo e baixo entre os ombros, orelhas redondas, focinho claro com o nariz escuro e o bafo gelado que vem na direção de quem olha. De costas: a garupa
 * enorme, o coto de rabo e as placas de gelo em leque. O cavaleiro senta no meio das placas (`mountRiderLift`, 36); as patas só levantam, uma de cada lado (kit `axial.ts`).
 */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import { axialBlob as blob, axialLifts, axialMuscle as muscle, drawAxialLeg, type AxialLegSpec } from "../shared/anatomy/axial.ts";
import { GAIT_RATE } from "../shared/anatomy/quadruped.ts";
import { mountBob, type MountGaitState } from "../shared/anatomy/gait.ts";
import { ellipse, rgba, shade, TAU } from "../../draw.ts";

const LIFT = 4.2;
const FRONT_LEG = { hipY: -25, top: 13, knee: 9.4, ankle: 7, upper: 11, lower: 11.5, foot: "paw", splay: .6 } as const;
const REAR_LEG = { hipY: -25, top: 14, knee: 9.6, ankle: 7.2, upper: 11, lower: 11.5, foot: "paw", splay: .8 } as const;
const gaitOf = (time: number, gait?: MountGaitState): { phase: number; moving: number } => ({ phase: gait ? gait.phase : time * GAIT_RATE, moving: gait ? gait.moving : 1 });
const leg = (base: typeof FRONT_LEG | typeof REAR_LEG, x: number, far: boolean): AxialLegSpec => ({ ...base, x, far });

/** As placas de gelo em leque ao longo do alto da corcova: `baseY` é a altura no meio, as de fora ficam mais baixas e deitam para o lado. */
function icePlates(ctx: CanvasRenderingContext2D, p: Palette, baseY: number, halfWidth: number): void {
  const count = 9;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1) * 2 - 1, x = t * halfWidth, y = baseY + t * t * 5.6, h = 8 + (i % 3) * 2.2 - Math.abs(t) * 2, tilt = t * .55 + (i % 2 ? .08 : -.06);
    const g = ctx.createLinearGradient(x, y, x + 4, y - h); g.addColorStop(0, p.accent); g.addColorStop(1, "#ffffff");
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
    ctx.beginPath(); ctx.moveTo(-2.6, 0); ctx.lineTo(-.8, -h); ctx.lineTo(3, -h * .62); ctx.lineTo(3.6, 0); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = shade(p.dark, -.1); ctx.lineWidth = .8; ctx.stroke();
    ctx.strokeStyle = rgba("#ffffff", .8); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-.8, -1.2); ctx.lineTo(-.4, -h + 1.4); ctx.stroke(); ctx.restore();
  }
}

/** Mechas de pelo comprido que caem de uma linha: claras e escuras alternadas, de leve balançando. */
function shaggy(ctx: CanvasRenderingContext2D, p: Palette, time: number, x0: number, x1: number, y: number, count: number, len: number): void {
  ctx.lineCap = "round"; ctx.lineWidth = 1.2;
  for (let i = 0; i < count; i++) {
    const x = x0 + (x1 - x0) * i / Math.max(1, count - 1), sway = Math.sin(time * 1.4 + i * 1.3) * .6, drop = len + (i % 3) * 1.1;
    ctx.strokeStyle = rgba(i % 2 ? p.light : p.dark, .7); ctx.beginPath(); ctx.moveTo(x, y - Math.abs(x) * .12); ctx.quadraticCurveTo(x * 1.05 + sway, y + drop * .5, x * 1.02 + sway, y + drop); ctx.stroke();
  }
  ctx.lineCap = "butt";
}

/** O urso de costas: andando para cima da tela. */
export function drawBearRear(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT);
  drawAxialLeg(ctx, p, leg(REAR_LEG, -10.4, false), lifts[0]);
  drawAxialLeg(ctx, p, leg(REAR_LEG, 10.4, false), lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  blob(ctx, p, 0, -33, 15.2, 11.6, .05);                                        // o tronco e a corcova
  blob(ctx, p, 0, -29, 16.4, 10.6);                                             // a garupa enorme
  muscle(ctx, p, -8.2, -28, 7.4, 8.2); muscle(ctx, p, 8.2, -28, 7.4, 8.2);
  ctx.strokeStyle = rgba(p.dark, .5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -42); ctx.quadraticCurveTo(.6, -33, 0, -22); ctx.stroke();
  icePlates(ctx, p, -41.4, 11.6);                                               // o gelo cravado no dorso
  shaggy(ctx, p, time, -14.4, 14.4, -26, 14, 5.4);                                  // o pelo comprido das ancas
  ellipse(ctx, 0, -25.6, 3.8, 3.4, p.base); ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, -25.6, 3.8, 3.4, 0, 0, TAU); ctx.stroke();   // o coto de rabo
  ctx.strokeStyle = rgba(GLINT, .4); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-11, -38); ctx.quadraticCurveTo(0, -43.4, 11, -38); ctx.stroke();
  ctx.restore();
}

/** O urso de frente: andando para baixo da tela, vindo na direção de quem olha. */
export function drawBearFront(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT);
  drawAxialLeg(ctx, p, leg(REAR_LEG, -11.4, true), lifts[1]);
  drawAxialLeg(ctx, p, leg(REAR_LEG, 11.4, true), lifts[0]);
  drawAxialLeg(ctx, p, leg(FRONT_LEG, -7.6, false), lifts[0]);
  drawAxialLeg(ctx, p, leg(FRONT_LEG, 7.6, false), lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  blob(ctx, p, 0, -32, 15.6, 12, .08);                                          // o tronco, mais largo que o peito
  icePlates(ctx, p, -41.6, 11.4);                                               // o gelo da corcova, por trás da cabeça
  blob(ctx, p, 0, -26, 12.6, 11);                                               // o peito
  ctx.strokeStyle = rgba(p.dark, .45); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -32); ctx.quadraticCurveTo(.5, -25, 0, -16); ctx.stroke();
  drawBearHeadFront(ctx, p, time);
  ctx.restore();
}

/** A cabeça de frente: crânio largo e baixo, orelhas redondas, focinho claro com o nariz escuro, boca e dentes, olhos de gelo e o bafo que vem para a frente. */
function drawBearHeadFront(ctx: CanvasRenderingContext2D, p: Palette, time: number): void {
  for (const s of [-1, 1]) {
    ctx.fillStyle = shade(p.base, -.05); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(s * 8.2, -39.4, 4.2, 4.2, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rgba(p.dark, .75); ctx.beginPath(); ctx.ellipse(s * 8.2, -39.2, 2.1, 2.5, 0, 0, TAU); ctx.fill();
  }
  const skull = ctx.createRadialGradient(-2, -35, 2, 0, -31, 13); skull.addColorStop(0, p.light); skull.addColorStop(.6, p.base); skull.addColorStop(1, shade(p.dark, .1));
  ctx.fillStyle = skull; ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, -31, 10.6, 9.4, 0, 0, TAU); ctx.fill(); ctx.stroke();
  const snout = ctx.createLinearGradient(0, -30, 0, -21); snout.addColorStop(0, shade(p.light, .15)); snout.addColorStop(1, p.light);
  ctx.fillStyle = snout; ctx.beginPath(); ctx.ellipse(0, -26.2, 6.6, 5.2, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ellipse(ctx, 0, -28.8, 3.4, 2.4, EDGE); ellipse(ctx, -.8, -29.5, 1.2, .7, rgba(GLINT, .8));
  ctx.strokeStyle = EDGE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -26.4); ctx.lineTo(0, -24); ctx.moveTo(-4.4, -23.4); ctx.quadraticCurveTo(0, -21.2 + Math.sin(time * 1.1) * .4, 4.4, -23.4); ctx.stroke();
  ctx.fillStyle = "#f4f6f4"; ctx.lineWidth = .6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 1.4, -22.4); ctx.lineTo(s * 2.2, -19.4); ctx.lineTo(s * 3, -22.4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = rgba(p.dark, .5); ctx.lineWidth = 1.2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 2.4, -35.6); ctx.quadraticCurveTo(s * 5, -37.4, s * 7.6, -35.2); ctx.stroke(); }
  const blink = Math.sin(time * .7) > .985;
  for (const s of [-1, 1]) {
    const ex = s * 5, ey = -33;
    if (blink) { ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(ex - 1.8, ey); ctx.lineTo(ex + 1.8, ey); ctx.stroke(); continue; }
    ellipse(ctx, ex, ey, 2.5, 2.1, EDGE); ellipse(ctx, ex, ey, 1.8, 1.4, p.accent); ellipse(ctx, ex, ey, .8, 1, EDGE); ellipse(ctx, ex - .6, ey - .6, .5, .4, GLINT);
  }
  // o bafo gelado: sai do focinho e desce, crescendo e sumindo
  for (let i = 0; i < 4; i++) { const k = (time * .8 + i * .25) % 1; ellipse(ctx, Math.sin(i * 2.1 + time) * 2.6, -19 + k * 9, 1.4 + k * 2.6, 1 + k * 1.8, rgba("#e8f6ff", (1 - k) * .55)); }
}
