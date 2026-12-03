/**
 * O Grifo Sombrio visto de frente e de costas (ADR 0148). Corpo de leão com as patas de ave de rapina; as **asas** sobem abertas para os dois lados do cavaleiro (é o que mais
 * aparece). De frente: o pescoço de penas, a cabeça de águia com o bico em gancho vindo na direção de quem olha, a crista e os olhos dourados nos lados. De costas: a nuca de penas
 * entre as asas, a garupa e a cauda felina que balança e termina num leque de penas. O cavaleiro senta no lombo (`mountRiderLift`, 35); as patas só levantam, uma de cada lado.
 */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import { axialBlob as blob, axialLifts, axialMuscle as muscle, drawAxialLeg, type AxialLegSpec } from "../shared/anatomy/axial.ts";
import { GAIT_RATE } from "../shared/anatomy/quadruped.ts";
import { mountBob, type MountGaitState } from "../shared/anatomy/gait.ts";
import { ellipse, rgba, shade, TAU } from "../../draw.ts";

const LIFT = 4.8;
const FRONT_LEG = { hipY: -26, top: 8.4, knee: 5.2, ankle: 3.8, upper: 12, lower: 12, foot: "paw", splay: .5 } as const;
const REAR_LEG = { hipY: -26, top: 11, knee: 6, ankle: 4.4, upper: 12, lower: 11.5, foot: "paw", splay: .7 } as const;
const gaitOf = (time: number, gait?: MountGaitState): { phase: number; moving: number } => ({ phase: gait ? gait.phase : time * GAIT_RATE, moving: gait ? gait.moving : 1 });
const leg = (base: typeof FRONT_LEG | typeof REAR_LEG, x: number, far: boolean): AxialLegSpec => ({ ...base, x, far });

/** Uma asa de um lado vista de frente ou de costas: o braço sobe do dorso ao pulso e as penas primárias abrem em leque para cima e para fora, com as coberteiras por cima. `side` é -1 ou 1. */
function wing(ctx: CanvasRenderingContext2D, p: Palette, side: -1 | 1, flap: number, shadeK: number): void {
  const root = [side * 5, -42] as const, wrist = [side * 13, -62 + flap * .5] as const;
  const aim = (a: number): number => side > 0 ? a : Math.PI - a;
  for (let i = 0; i < 9; i++) {
    const t = i / 8, bx = wrist[0] - side * t * 4, by = wrist[1] + t * 6, len = 27 - t * 9, ang = aim(-1.25 + t * 1.75 + flap * .01);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, len, 0); g.addColorStop(0, shade(p.accent, shadeK)); g.addColorStop(.5, shade(p.base, shadeK)); g.addColorStop(1, shade(p.dark, shadeK));
    ctx.beginPath(); ctx.moveTo(0, -2.6); ctx.quadraticCurveTo(len * .6, -3.6, len, 0); ctx.quadraticCurveTo(len * .6, 3.6, 0, 2.6); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = .9; ctx.stroke();
    ctx.strokeStyle = rgba(GLINT, .4); ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(2, -.4); ctx.lineTo(len - 2, -.2); ctx.stroke(); ctx.restore();
  }
  for (let i = 0; i < 7; i++) {
    const t = i / 6, bx = wrist[0] - side * t * 4, by = wrist[1] + t * 6 + 1, len = 13 - t * 3, ang = aim(-1.1 + t * 1.5);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(ang); ctx.beginPath(); ctx.ellipse(len / 2, 0, len / 2, 3.2, 0, 0, TAU); ctx.fillStyle = shade(p.light, shadeK - .05 * (i % 2)); ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = .8; ctx.stroke(); ctx.restore();
  }
  ctx.lineCap = "round"; ctx.strokeStyle = EDGE; ctx.lineWidth = 5.4; ctx.beginPath(); ctx.moveTo(root[0], root[1]); ctx.quadraticCurveTo(side * 12, -46, wrist[0], wrist[1]); ctx.stroke();
  ctx.strokeStyle = shade(p.base, shadeK); ctx.lineWidth = 3.4; ctx.stroke(); ctx.lineCap = "butt";
  ellipse(ctx, wrist[0], wrist[1], 3, 3, shade(p.light, shadeK)); ctx.strokeStyle = EDGE; ctx.lineWidth = .9; ctx.beginPath(); ctx.arc(wrist[0], wrist[1], 3, 0, TAU); ctx.stroke();
}

/** Fileiras de penas pequenas que cobrem o pescoço e o peito, de `y0` a `y1`, abrindo para os lados. */
function featherRows(ctx: CanvasRenderingContext2D, p: Palette, y0: number, y1: number, half: number): void {
  for (let r = 0; r < 5; r++) {
    const y = y0 + (y1 - y0) * r / 4, n = 4 + (r % 2);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * (half * 2 / n), tilt = x * .06;
      ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.beginPath(); ctx.ellipse(0, 0, 3.7, 3.3, 0, 0, TAU); ctx.fillStyle = (r + i) % 2 ? p.light : shade(p.light, -.12); ctx.fill(); ctx.strokeStyle = rgba(EDGE, .55); ctx.lineWidth = .7; ctx.stroke(); ctx.restore();
    }
  }
}

/** O grifo de costas: andando para cima da tela. */
export function drawGriffinRear(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT), flap = Math.sin(time * 2.8) * 3;
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  wing(ctx, p, -1, flap, -.3); wing(ctx, p, 1, flap, 0);              // as asas abertas dos dois lados do cavaleiro
  blob(ctx, p, 0, -46, 7, 7.4, .02);                                   // a nuca de penas, entre as asas
  blob(ctx, p, 0, -48.4, 6.2, 6.2, -.04);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? p.dark : p.accent; ctx.beginPath(); ctx.moveTo(-6 + i * 3, -51); ctx.lineTo(-6.6 + i * 3.1, -57 - (i % 2) * 2); ctx.lineTo(-3.6 + i * 3, -51.4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  drawAxialLeg(ctx, p, leg(REAR_LEG, -7.6, false), lifts[0]);
  drawAxialLeg(ctx, p, leg(REAR_LEG, 7.6, false), lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  blob(ctx, p, 0, -34, 10.4, 9.4, .05);                                // o tronco
  blob(ctx, p, 0, -31, 12.2, 8.8);                                     // a garupa
  muscle(ctx, p, -6.2, -30, 5.4, 7); muscle(ctx, p, 6.2, -30, 5.4, 7);
  ctx.strokeStyle = rgba(p.dark, .5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -41); ctx.quadraticCurveTo(.5, -32, 0, -24); ctx.stroke();
  // a cauda felina que balança, com o leque de penas na ponta
  const sway = Math.sin(time * 2.2) * 2.4;
  ctx.lineCap = "round"; ctx.strokeStyle = EDGE; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(0, -28); ctx.bezierCurveTo(sway * .5, -24, sway, -20, sway * 1.2, -16); ctx.stroke();
  ctx.strokeStyle = p.base; ctx.lineWidth = 2.8; ctx.stroke(); ctx.lineCap = "butt";
  for (let i = 0; i < 7; i++) { const a = -1.15 + i * .38 + Math.sin(time * 1.6) * .06; ctx.save(); ctx.translate(sway * 1.2, -16); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 5.2, 2.3, 5.2, 0, 0, TAU); ctx.fillStyle = i % 2 ? p.dark : p.accent; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = .8; ctx.stroke(); ctx.restore(); }
  ctx.strokeStyle = rgba(GLINT, .4); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-9, -39.6); ctx.quadraticCurveTo(0, -43, 9, -39.6); ctx.stroke();
  ctx.restore();
}

/** O grifo de frente: andando para baixo da tela, vindo na direção de quem olha. */
export function drawGriffinFront(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT), flap = Math.sin(time * 2.8) * 3;
  drawAxialLeg(ctx, p, leg(REAR_LEG, -9.6, true), lifts[1]);
  drawAxialLeg(ctx, p, leg(REAR_LEG, 9.6, true), lifts[0]);
  drawAxialLeg(ctx, p, leg(FRONT_LEG, -5.4, false), lifts[0]);
  drawAxialLeg(ctx, p, leg(FRONT_LEG, 5.4, false), lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  wing(ctx, p, -1, flap, -.3); wing(ctx, p, 1, flap, 0);              // as asas abertas por trás dos ombros
  blob(ctx, p, 0, -31, 12.4, 10.2, .08);                               // o tronco
  blob(ctx, p, 0, -29, 10.4, 10);                                      // o peito
  ctx.save(); ctx.translate(0, 0); featherRows(ctx, p, -42, -24, 7.4); ctx.restore();   // o pescoço e o peito de penas
  drawGriffinHeadFront(ctx, p, time);
  ctx.restore();
}

/** A cabeça de águia de frente: redonda e clara, crista de penas, olhos dourados nos lados e o bico em gancho que desce na direção de quem olha. */
function drawGriffinHeadFront(ctx: CanvasRenderingContext2D, p: Palette, time: number): void {
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? p.dark : p.accent; ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-6 + i * 3, -51); ctx.lineTo(-6.8 + i * 3.2, -58 - (i % 2) * 2); ctx.lineTo(-3.4 + i * 3, -51.6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  const head = ctx.createRadialGradient(-2, -48, 2, 0, -45, 11); head.addColorStop(0, "#ffffff"); head.addColorStop(.5, shade(p.light, .1)); head.addColorStop(1, p.base);
  ctx.fillStyle = head; ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, -45, 9, 9.6, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // o bico: gancho que sai do meio do rosto e desce, com o filete no meio e as narinas no alto
  const beak = ctx.createLinearGradient(0, -47, 0, -33); beak.addColorStop(0, "#ffe9a8"); beak.addColorStop(1, p.accent);
  ctx.fillStyle = beak; ctx.beginPath(); ctx.moveTo(-4.4, -47.6); ctx.quadraticCurveTo(-5.2, -39, 0, -33.4); ctx.quadraticCurveTo(5.2, -39, 4.4, -47.6); ctx.quadraticCurveTo(0, -49.6, -4.4, -47.6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = shade(p.dark, -.2); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(0, -46.6); ctx.quadraticCurveTo(.5, -40, 0, -35); ctx.stroke();
  ellipse(ctx, -1.7, -45.4, .9, 1.2, EDGE); ellipse(ctx, 1.7, -45.4, .9, 1.2, EDGE);
  const blink = Math.sin(time * .75) > .985;
  for (const s of [-1, 1]) {
    const ex = s * 6.6, ey = -48;
    ctx.strokeStyle = EDGE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ex - s * 3.4, ey - 3.2); ctx.quadraticCurveTo(ex, ey - 4.6, ex + s * 2.6, ey - 2.4); ctx.stroke();
    if (blink) { ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(ex - 1.8, ey); ctx.lineTo(ex + 1.8, ey); ctx.stroke(); continue; }
    ellipse(ctx, ex, ey, 3, 2.7, EDGE); ellipse(ctx, ex, ey, 2.3, 2, "#ffcf3a"); ellipse(ctx, ex, ey, .9, 1.6, EDGE); ellipse(ctx, ex - .6, ey - .7, .6, .5, GLINT);
  }
}
