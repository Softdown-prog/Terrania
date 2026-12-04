/**
 * O Lagarto das Areias visto de frente e de costas (ADR 0149). É um réptil de ventre baixo: o tronco largo e rente ao chão, as **quatro pernas abertas para fora** (as patas
 * ficam longe do quadril, como num lagarto de verdade), a escama em losangos e a crista de espinhos. De frente: a cabeça larga de lagarto com o focinho vindo na direção de quem
 * olha, os olhos dourados de pupila em fenda e o **leque de espinhos** em volta do rosto. De costas: a garupa, a fileira de espinhos da coluna e a **cauda grossa** que desce
 * para o chão balançando. O cavaleiro senta baixo (`mountRiderLift`, 29); as patas só levantam, uma de cada lado (kit `axial.ts`).
 */
import type { Palette } from "./geometry.ts";
import { axialLifts, drawAxialLeg, type AxialLegSpec } from "../shared/anatomy/axial.ts";
import { C, PALETTE } from "./sandBasilisk.ts";
import { GAIT_RATE } from "../shared/anatomy/quadruped.ts";
import { mountBob, type MountGaitState } from "../shared/anatomy/gait.ts";
import { ellipse, rgba, shade, TAU } from "../../draw.ts";

const LIFT = 4.2;
const FRONT_LEG = { hipY: -19, top: 8, knee: 5, ankle: 3.8, upper: 9, lower: 10.5, foot: "paw", splay: 5 } as const;
const REAR_LEG = { hipY: -19, top: 10, knee: 5, ankle: 3.8, upper: 9, lower: 10.5, foot: "paw", splay: 6 } as const;
const gaitOf = (time: number, gait?: MountGaitState): { phase: number; moving: number } => ({ phase: gait ? gait.phase : time * GAIT_RATE, moving: gait ? gait.moving : 1 });
const leg = (base: typeof FRONT_LEG | typeof REAR_LEG, x: number, far: boolean): AxialLegSpec => ({ ...base, x, far });

/** Um volume largo de escamas: degradê, contorno e a malha de losangos recortada na forma. */
function scaled(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, k = 0): void {
  const g = ctx.createLinearGradient(0, cy - ry, 0, cy + ry); g.addColorStop(0, C.lit); g.addColorStop(.4, C.base); g.addColorStop(1, shade(C.deep, .1 + k));
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  for (let row = 0; row < 5; row++) for (let col = 0; col < 9; col++) {
    const x = cx - rx + 1 + col * (rx * 2 / 8) + row % 2 * 2, y = cy - ry + 2 + row * (ry * 2 / 4.4);
    ctx.fillStyle = (row + col) % 4 === 0 ? C.lit : (row + col) % 3 === 0 ? C.gold : C.base;
    ctx.strokeStyle = rgba(C.deep, .6); ctx.lineWidth = .6;
    ctx.beginPath(); ctx.moveTo(x - 2, y - 2); ctx.lineTo(x + 1, y - 4); ctx.lineTo(x + 3.4, y - 1); ctx.lineTo(x, y + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = C.black; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();
}

/** Um espinho da crista com a ponta para cima em (x, y): `h` é a altura e `lean` o quanto vira para o lado. */
function spike(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, lean: number, gold: boolean): void {
  ctx.fillStyle = gold ? C.gold : C.lit; ctx.strokeStyle = C.deep; ctx.lineWidth = .7;
  ctx.beginPath(); ctx.moveTo(x - 2.8, y + 1); ctx.lineTo(x + lean, y - h); ctx.lineTo(x + 3.2, y + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgba(C.glint, .6); ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(x - .4 + lean * .2, y - h * .6); ctx.lineTo(x + 1.4, y); ctx.stroke();
}

/** O leque de espinhos em volta da cabeça, aberto para cima e para os lados: lima e dourado alternados, de leve tremendo. */
function frill(ctx: CanvasRenderingContext2D, time: number, cy: number): void {
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + side * (.42 + i * .27), flutter = Math.sin(time * 2.2 + side * .7 + i * .5) * .05, r = 8.4, len = 13.4 - i * 1.2;
    ctx.save(); ctx.translate(Math.cos(a) * r, cy + Math.sin(a) * r * 1.05); ctx.rotate(a + flutter);
    ctx.fillStyle = i % 2 ? C.lime : C.gold; ctx.strokeStyle = C.deep; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.moveTo(0, -3.4); ctx.lineTo(len, 0); ctx.lineTo(0, 3.4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
}

/** O lagarto de costas: andando para cima da tela. */
export function drawBasiliskRear(ctx: CanvasRenderingContext2D, _p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT), sway = Math.sin(time * 1.6) * 3;
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  frill(ctx, time, -40);                                                       // o leque aparece por trás dos ombros
  scaled(ctx, 0, -40, 7.2, 7.4, -.02);                                          // a nuca
  ctx.restore();
  drawAxialLeg(ctx, PALETTE, leg(REAR_LEG, -9.6, false), lifts[0]);
  drawAxialLeg(ctx, PALETTE, leg(REAR_LEG, 9.6, false), lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  scaled(ctx, 0, -26, 14.2, 8.8, .04);                                          // o tronco largo e baixo
  scaled(ctx, 0, -24.4, 15, 7.4);                                               // a garupa
  ctx.strokeStyle = rgba(C.deep, .55); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -32); ctx.quadraticCurveTo(.5, -26, 0, -18); ctx.stroke();
  // a cauda grossa que desce para o chão, afinando, com espinhos pelo meio
  const g = ctx.createLinearGradient(0, -26, 0, -3); g.addColorStop(0, C.base); g.addColorStop(1, C.deep);
  ctx.fillStyle = g; ctx.strokeStyle = C.black; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-6.4, -24); ctx.bezierCurveTo(-6 + sway * .3, -16, -3 + sway * .8, -10, sway, -3); ctx.bezierCurveTo(3 + sway * .8, -10, 6 + sway * .3, -16, 6.4, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
  // os anéis de pele da cauda e as dobras de pele das ancas, que dão volume ao corpo baixo
  ctx.strokeStyle = rgba(C.deep, .55); ctx.lineWidth = .9;
  for (let i = 0; i < 7; i++) { const y = -21.4 + i * 2.7, w = 6 - i * .7, cx = sway * (i + 1) / 8; ctx.beginPath(); ctx.moveTo(cx - w, y); ctx.quadraticCurveTo(cx, y + 1.6, cx + w, y); ctx.stroke(); }
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const y = -29 + i * 3.4; ctx.beginPath(); ctx.moveTo(side * (9 + i), y); ctx.quadraticCurveTo(side * (12.4 + i * .8), y + 1.8, side * (13.2 + i * .8), y + 4.6); ctx.stroke(); }
  for (let i = 0; i < 5; i++) { const y = -22 + i * 3.8; spike(ctx, sway * i / 6, y, 3.8 - i * .45, 0, i % 2 === 0); }
  // a fileira de espinhos da coluna, de cima do pescoço até a garupa, diminuindo
  for (let i = 0; i < 5; i++) spike(ctx, 0, -33 - i * 1.6 + (i === 0 ? 0 : 0), 4.4 - i * .3, 0, i % 3 === 0);
  ctx.strokeStyle = rgba(C.glint, .4); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-10, -30.4); ctx.quadraticCurveTo(0, -34.4, 10, -30.4); ctx.stroke();
  ctx.restore();
}

/** O lagarto de frente: andando para baixo da tela, vindo na direção de quem olha. */
export function drawBasiliskFront(ctx: CanvasRenderingContext2D, _p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT);
  drawAxialLeg(ctx, PALETTE, leg(REAR_LEG, -10.8, true), lifts[1]);
  drawAxialLeg(ctx, PALETTE, leg(REAR_LEG, 10.8, true), lifts[0]);
  drawAxialLeg(ctx, PALETTE, leg(FRONT_LEG, -8.6, false), lifts[0]);
  drawAxialLeg(ctx, PALETTE, leg(FRONT_LEG, 8.6, false), lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  scaled(ctx, 0, -26, 14.6, 8.8, .06);                                          // o tronco largo e baixo
  for (let i = 0; i < 7; i++) spike(ctx, -12 + i * 4, -31.6 + Math.abs(i - 3) * .9, 5.6 - Math.abs(i - 3) * .5, (i - 3) * .5, i % 2 === 0);   // os espinhos do dorso
  scaled(ctx, 0, -23.6, 10.4, 7.2);                                             // o peito, mais claro
  ctx.fillStyle = rgba(C.gold, .35); ctx.beginPath(); ctx.ellipse(0, -21.4, 6.4, 3.4, 0, 0, TAU); ctx.fill();
  frill(ctx, time, -38);                                                        // o leque em volta do rosto
  drawBasiliskHeadFront(ctx, time);
  ctx.restore();
}

/** A cabeça de frente: larga no alto e afilando até o focinho, olhos dourados de pupila em fenda, narinas e a boca com os dentes. */
function drawBasiliskHeadFront(ctx: CanvasRenderingContext2D, time: number): void {
  const g = ctx.createLinearGradient(0, -48, 0, -28); g.addColorStop(0, C.lit); g.addColorStop(.55, C.base); g.addColorStop(1, C.deep);
  ctx.fillStyle = g; ctx.strokeStyle = C.black; ctx.lineWidth = 1.5; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(-9.4, -41); ctx.quadraticCurveTo(-9.8, -48, 0, -48.6); ctx.quadraticCurveTo(9.8, -48, 9.4, -41); ctx.bezierCurveTo(8.6, -36, 6.6, -32, 4.6, -29.4); ctx.quadraticCurveTo(0, -27.4, -4.6, -29.4); ctx.bezierCurveTo(-6.6, -32, -8.6, -36, -9.4, -41); ctx.closePath(); ctx.fill(); ctx.stroke();
  // a boca: linha escura com os dentes de baixo, que abre e fecha de leve
  const jaw = Math.sin(time * 1.2) * .4;
  ctx.fillStyle = C.deep; ctx.beginPath(); ctx.moveTo(-5.4, -31.6); ctx.quadraticCurveTo(0, -29.4 + jaw, 5.4, -31.6); ctx.lineTo(4.2, -29.6); ctx.quadraticCurveTo(0, -27.8 + jaw, -4.2, -29.6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.bone; ctx.lineWidth = .6; for (let i = 0; i < 4; i++) { const x = -3.6 + i * 2.4; ctx.beginPath(); ctx.moveTo(x - .9, -31); ctx.lineTo(x, -28.4 + jaw * .5); ctx.lineTo(x + .9, -31); ctx.closePath(); ctx.fill(); }
  ellipse(ctx, -1.9, -34.6, .9, .6, C.black); ellipse(ctx, 1.9, -34.6, .9, .6, C.black);   // as narinas
  ctx.strokeStyle = rgba(C.glint, .45); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(0, -47); ctx.lineTo(0, -37); ctx.stroke();
  const blink = Math.sin(time * .8) > .985;
  for (const s of [-1, 1]) {
    const ex = s * 6.2, ey = -42;
    ctx.strokeStyle = C.deep; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ex - s * 3.6, ey - 3.4); ctx.quadraticCurveTo(ex, ey - 4.8, ex + s * 2.4, ey - 2.6); ctx.stroke();
    if (blink) { ctx.strokeStyle = C.black; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(ex - 1.8, ey); ctx.lineTo(ex + 1.8, ey); ctx.stroke(); continue; }
    ellipse(ctx, ex, ey, 3.2, 2.6, C.black); ellipse(ctx, ex, ey, 2.4, 1.9, C.gold); ellipse(ctx, ex, ey, .55, 1.7, C.black); ellipse(ctx, ex - .7, ey - .7, .65, .55, C.glint);
  }
}
