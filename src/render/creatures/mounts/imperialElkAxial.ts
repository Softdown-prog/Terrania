/**
 * O Alce Imperial visto de frente e de costas (ADR 0146). Corpo alto e estreito de cervídeo: pernas longas de casco fendido, peito com o papo de pelo, cabeça comprida com as
 * orelhas largas e a **galhada dourada em ramos** que sobe aos dois lados do cavaleiro (é o que mais aparece). De costas: a garupa com a mancha clara, o rabo curto e a
 * galhada por trás dos ombros. O cavaleiro senta alto (`mountRiderLift`, 45); as patas só levantam, uma de cada lado (kit `axial.ts`).
 */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import { axialBlob as blob, axialLifts, axialMuscle as muscle, drawAxialLeg, type AxialLegSpec } from "../shared/anatomy/axial.ts";
import { GAIT_RATE } from "../shared/anatomy/quadruped.ts";
import { mountBob, type MountGaitState } from "../shared/anatomy/gait.ts";
import { ellipse, rgba, shade } from "../../draw.ts";

const LIFT = 6;
const FRONT_LEG = { hipY: -33, top: 6.8, knee: 3.9, ankle: 2.5, upper: 17, lower: 17.5, foot: "cloven", splay: .4 } as const;
const REAR_LEG = { hipY: -33, top: 9, knee: 4.1, ankle: 2.6, upper: 17.5, lower: 17.5, foot: "cloven", splay: .5 } as const;
const gaitOf = (time: number, gait?: MountGaitState): { phase: number; moving: number } => ({ phase: gait ? gait.phase : time * GAIT_RATE, moving: gait ? gait.moving : 1 });
const leg = (base: typeof FRONT_LEG | typeof REAR_LEG, x: number, far: boolean): AxialLegSpec => ({ ...base, x, far });

/** Uma galhada de um lado: a haste que sobe abrindo para fora e as pontas (ramos) que saem dela. `side` é -1 (esquerda da tela) ou 1. */
function antler(ctx: CanvasRenderingContext2D, p: Palette, side: -1 | 1, baseY: number, shadeK: number): void {
  const x = (n: number): number => side * n;
  const beam = (): void => { ctx.beginPath(); ctx.moveTo(x(3), baseY); ctx.quadraticCurveTo(x(11), baseY - 7, x(15), baseY - 25); ctx.stroke(); };
  const tines: ReadonlyArray<readonly [number, number, number, number]> = [[8.2, baseY - 6, 13.6, baseY - 10], [11.4, baseY - 12, 17.4, baseY - 18], [13.4, baseY - 19, 12, baseY - 29], [14.6, baseY - 23, 19.6, baseY - 28]];
  const strokeAll = (): void => { beam(); for (const [bx, by, tx, ty] of tines) { ctx.beginPath(); ctx.moveTo(x(bx), by); ctx.quadraticCurveTo(x((bx + tx) / 2 + 1), (by + ty) / 2 - 2, x(tx), ty); ctx.stroke(); } };
  ctx.lineCap = "round";
  ctx.strokeStyle = EDGE; ctx.lineWidth = 3.4; strokeAll();
  ctx.strokeStyle = shade(p.accent, shadeK); ctx.lineWidth = 1.8; strokeAll();
  ctx.strokeStyle = rgba(GLINT, .5); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(x(3.6), baseY - 1); ctx.quadraticCurveTo(x(11.4), baseY - 8, x(15.4), baseY - 24); ctx.stroke();
  ctx.lineCap = "butt";
}

/** O alce de costas: andando para cima da tela. */
export function drawElkRear(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  antler(ctx, p, -1, -64, -.15); antler(ctx, p, 1, -64, 0);       // a galhada aparece por trás dos ombros
  blob(ctx, p, 0, -56, 6.4, 8.4, .02);                          // o pescoço, que sobe atrás do tronco
  ctx.restore();
  drawAxialLeg(ctx, p, leg(REAR_LEG, -6.2, false), lifts[0]);
  drawAxialLeg(ctx, p, leg(REAR_LEG, 6.2, false), lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  blob(ctx, p, 0, -41, 9.8, 11.4, .05);                         // o tronco
  blob(ctx, p, 0, -42, 11.6, 9.4);                              // a garupa
  muscle(ctx, p, -5.4, -40.6, 5.2, 7.4); muscle(ctx, p, 5.4, -40.6, 5.2, 7.4);
  ctx.strokeStyle = rgba(p.dark, .5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -50); ctx.quadraticCurveTo(.5, -43, 0, -34); ctx.stroke();
  // a mancha clara da garupa e o rabo curto que balança
  const patch = ctx.createRadialGradient(0, -39, 1, 0, -38, 6.6); patch.addColorStop(0, "#fffaf0"); patch.addColorStop(1, rgba(p.light, .55));
  ctx.fillStyle = patch; ctx.beginPath(); ctx.ellipse(0, -38.4, 5, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = rgba(EDGE, .45); ctx.lineWidth = .8; ctx.stroke();
  const flick = Math.sin(time * 2) * 1.1;
  ctx.fillStyle = p.light; ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-2.2, -45.4); ctx.quadraticCurveTo(flick, -41.4, 2.2, -45.4); ctx.quadraticCurveTo(0, -48.4, -2.2, -45.4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .4); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-8, -48.6); ctx.quadraticCurveTo(0, -52, 8, -48.6); ctx.stroke();
  ctx.restore();
}

/** O alce de frente: andando para baixo da tela, vindo na direção de quem olha. */
export function drawElkFront(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT);
  drawAxialLeg(ctx, p, leg(REAR_LEG, -8.4, true), lifts[1]);
  drawAxialLeg(ctx, p, leg(REAR_LEG, 8.4, true), lifts[0]);
  drawAxialLeg(ctx, p, leg(FRONT_LEG, -4.8, false), lifts[0]);
  drawAxialLeg(ctx, p, leg(FRONT_LEG, 4.8, false), lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  blob(ctx, p, 0, -40, 10.4, 11.8, .08);                        // o tronco
  antler(ctx, p, -1, -60, -.15); antler(ctx, p, 1, -60, 0);       // a galhada nasce da testa e abre para os lados
  // o pescoço, atrás da cabeça, e o papo de pelo que escorre pelo peito
  const neck = ctx.createLinearGradient(-8, 0, 8, 0); neck.addColorStop(0, shade(p.base, -.12)); neck.addColorStop(.45, p.light); neck.addColorStop(1, shade(p.dark, .15));
  ctx.beginPath(); ctx.moveTo(-8.6, -44); ctx.bezierCurveTo(-8.4, -50, -6.6, -56, -5.6, -62); ctx.lineTo(5.6, -62); ctx.bezierCurveTo(6.6, -56, 8.4, -50, 8.6, -44); ctx.closePath();
  ctx.fillStyle = neck; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; ctx.lineJoin = "round"; ctx.stroke();
  blob(ctx, p, 0, -36, 8.8, 10.2);                              // o peito
  for (let i = 0; i < 11; i++) { const x = -7 + i * 1.4, sway = Math.sin(time * 1.6 + i) * .5;
    ctx.strokeStyle = i % 2 ? p.light : shade(p.base, -.2); ctx.lineWidth = 1.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, -42 + Math.abs(x) * .3); ctx.quadraticCurveTo(x * 1.1 + sway, -37, x * .9 + sway, -31 + Math.abs(x) * .5); ctx.stroke(); }
  ctx.lineCap = "butt";
  drawElkHeadFront(ctx, p, time);
  ctx.restore();
}

/** A cabeça de frente: comprida e estreita, orelhas largas abertas para os lados, olhos nos lados, focinho escuro com o queixo claro. */
function drawElkHeadFront(ctx: CanvasRenderingContext2D, p: Palette, time: number): void {
  for (const side of [-1, 1]) {
    const flick = Math.sin(time * 2.3 + side * 1.7) * .08;
    ctx.save(); ctx.translate(side * 4.4, -55.4); ctx.rotate(side * (1.05 + flick));
    ctx.beginPath(); ctx.moveTo(-1.6, 0); ctx.quadraticCurveTo(-3.4, -7, 0, -11); ctx.quadraticCurveTo(3.4, -7, 1.6, 0); ctx.closePath();
    ctx.fillStyle = shade(p.base, side < 0 ? -.22 : -.08); ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = rgba(p.accent, .6); ctx.beginPath(); ctx.moveTo(-.8, -1.2); ctx.quadraticCurveTo(-1.8, -6, 0, -8.6); ctx.quadraticCurveTo(1.8, -6, .8, -1.2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const head = ctx.createLinearGradient(-5, -58, 5, -36); head.addColorStop(0, p.light); head.addColorStop(.5, p.base); head.addColorStop(1, shade(p.dark, .12));
  ctx.beginPath(); ctx.moveTo(-4.8, -57.6); ctx.bezierCurveTo(-5.2, -52, -4.2, -46, -3.6, -42); ctx.bezierCurveTo(-3.6, -38.6, -2.4, -36.6, 0, -36.4);
  ctx.bezierCurveTo(2.4, -36.6, 3.6, -38.6, 3.6, -42); ctx.bezierCurveTo(4.2, -46, 5.2, -52, 4.8, -57.6); ctx.bezierCurveTo(2.4, -59, -2.4, -59, -4.8, -57.6); ctx.closePath();
  ctx.fillStyle = head; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; ctx.stroke();
  const blaze = ctx.createLinearGradient(0, -57, 0, -42); blaze.addColorStop(0, rgba(GLINT, .45)); blaze.addColorStop(1, rgba(GLINT, 0));
  ctx.fillStyle = blaze; ctx.beginPath(); ctx.ellipse(0, -50, 1.3, 7, 0, 0, Math.PI * 2); ctx.fill();
  // focinho escuro com as narinas e o queixo claro
  ellipse(ctx, 0, -39.4, 3.3, 3, shade(p.dark, -.35)); ellipse(ctx, -1.4, -40, .8, 1.1, EDGE); ellipse(ctx, 1.4, -40, .8, 1.1, EDGE);
  ellipse(ctx, 0, -36.9, 2.2, 1.1, shade(p.light, .1));
  const blink = Math.sin(time * .8) > .985;
  for (const side of [-1, 1]) {
    const ex = side * 4.3, ey = -52.6;
    if (blink) { ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(ex - 1.5, ey); ctx.lineTo(ex + 1.5, ey); ctx.stroke(); continue; }
    ellipse(ctx, ex, ey, 1.9, 1.6, EDGE); ellipse(ctx, ex, ey, 1.35, 1.1, p.accent); ellipse(ctx, ex, ey, .6, .85, EDGE); ellipse(ctx, ex - .4, ey - .5, .4, .35, GLINT);
  }
}
