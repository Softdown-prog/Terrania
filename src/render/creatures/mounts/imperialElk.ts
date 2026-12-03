/** Alce Imperial — pernas longas, pescoço de cervídeo com papo de pelo e galhada dourada em ramos (ADR 0091). */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import { drawNeck, neckTop, type NeckSpec } from "./neck.ts";
import type { QuadrupedSpec } from "../shared/anatomy/quadruped.ts";
import { ellipse, rgba, shade } from "../../draw.ts";

export const IMPERIAL_ELK_BODY: QuadrupedSpec = {
  torso: { front: 24, rear: -26, withers: -50, back: -47, croup: -48, bellyFront: -27, bellyRear: -32, shoulderX: 13, haunchX: -15, muscle: 8.5 },
  frontLeg: { upper: 17, lower: 17.5, widthTop: 6.8, widthKnee: 3.9, widthAnkle: 2.5, foot: "cloven" },
  rearLeg: { upper: 17.5, lower: 17.5, widthTop: 9, widthKnee: 4.1, widthAnkle: 2.6, foot: "cloven" },
  frontHipX: 14, rearHipX: -17, hipY: -33, stride: 6.5, lift: 6,
};
const NECK: NeckSpec = { baseX: 15, baseY: -38, baseWidth: 14, topX: 31, topY: -66, topWidth: 7, arch: 3 };

export const drawImperialElkBehind = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  drawNeck(ctx, p, NECK);
  // papo de pelo sob o pescoço
  for (let i = 0; i < 9; i++) { const t = .15 + i * .08, [x, y] = neckTop(NECK, t); ctx.strokeStyle = i % 2 ? p.light : shade(p.base, -.2); ctx.lineWidth = 1.5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + 2.5, y + 8 + (1 - t) * 6); ctx.quadraticCurveTo(x + 4, y + 11 + (1 - t) * 6, x + 2 + Math.sin(time * 1.6 + i) * .6, y + 15 + (1 - t) * 6); ctx.stroke(); }
  ctx.lineCap = "butt";
  ctx.save(); ctx.translate(30, -68);
  antlers(ctx, p);
  ear(ctx, p, time);
  head(ctx, p, time);
  ctx.restore();
};

/** Galhada: dois lados, cada um com haste curva, quatro pontas (a da testa aponta para a frente) e uma coroa de duas pontas no alto, pontas claras e brilho de veludo na haste. */
const TINES = [[-.4, -3, 6.4, -7.4], [-4, -8.6, 3.4, -13], [-5.6, -15, 1.4, -22.4], [-5.2, -20.4, -11.4, -25.6]] as const;
const antlers = (ctx: CanvasRenderingContext2D, p: Palette): void => {
  for (const [dx, k] of [[-3.4, -.34], [1.2, 0]] as const) {
    const beam = (): void => { ctx.beginPath(); ctx.moveTo(dx, -1); ctx.quadraticCurveTo(dx - 8.4, -14, dx - 4.4, -27.6); ctx.stroke(); };
    const tines = (): void => { for (const [bx, by, tx, ty] of TINES) { ctx.beginPath(); ctx.moveTo(dx + bx, by); ctx.quadraticCurveTo((dx + bx + dx + tx) / 2, (by + ty) / 2 - 3, dx + tx, ty); ctx.stroke(); } };
    ctx.lineCap = "round"; ctx.strokeStyle = EDGE; ctx.lineWidth = 3.5; beam(); ctx.lineWidth = 2.8; tines();
    ctx.strokeStyle = shade(p.accent, k); ctx.lineWidth = 2; beam(); ctx.lineWidth = 1.4; tines();
    ctx.strokeStyle = rgba(GLINT, .42 + k); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(dx + .5, -3); ctx.quadraticCurveTo(dx - 7.4, -14, dx - 3.6, -26); ctx.stroke();
    // coroa: duas pontas curtas no alto da haste
    ctx.strokeStyle = shade(p.accent, k); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(dx - 4.4, -27.6); ctx.lineTo(dx - 1.6, -30.2); ctx.moveTo(dx - 4.4, -27.6); ctx.lineTo(dx - 7.8, -29.6); ctx.stroke();
    for (const [tx, ty] of [...TINES.map(t => [t[2], t[3]] as const), [-1.6, -30.2], [-7.8, -29.6]] as const) ellipse(ctx, dx + tx, ty, 1, 1, rgba(p.light, .9));
  }
  ctx.lineCap = "butt";
};

/** Orelha de cervo: folha longa e pontuda com forro claro e tufo de pelo; a de trás é mais escura e a de frente tem um tremor ocasional. */
const ear = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  const flick = Math.max(0, Math.sin(time * .9 + 1)) ** 6 * .16;
  ctx.save(); ctx.translate(-3, 1); ctx.rotate(flick);
  ctx.fillStyle = shade(p.dark, .12); ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(1.4, -1); ctx.quadraticCurveTo(-5, -6.6, -12.4, -6); ctx.quadraticCurveTo(-8.4, -1.4, -2.2, 2.4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.translate(-2, 1.6); ctx.rotate(flick * 1.4);
  ctx.fillStyle = shade(p.base, -.08); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(.6, -1.2); ctx.quadraticCurveTo(-7, -5, -15.6, -1.6); ctx.quadraticCurveTo(-9.6, 2.4, -2.4, 3.4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = rgba(p.accent, .5); ctx.beginPath(); ctx.moveTo(-.6, -.4); ctx.quadraticCurveTo(-7, -2.8, -12.4, -1.4); ctx.quadraticCurveTo(-8, 1.2, -2, 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba(p.light, .8); ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(-2.4, 1.2); ctx.lineTo(-9.4, .1); ctx.moveTo(-2, 2.2); ctx.lineTo(-8, 1.5); ctx.stroke();
  ctx.restore();
};

/** Cabeça de alce: testa abaulada, focinho comprido e claro com focinheira escura, boca fina, sobrancelha, olho com pálpebra, glândula sob o olho e tufos nas bochechas. */
const head = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  const skull = (): void => { ctx.beginPath(); ctx.moveTo(-5.4, 0); ctx.bezierCurveTo(-1, -4.6, 6, -4.2, 11, -.6); ctx.bezierCurveTo(14, 1.6, 17, 3.2, 19.6, 5.4); ctx.bezierCurveTo(21.8, 7.4, 21.4, 11.2, 18.4, 11.8); ctx.bezierCurveTo(14, 12.4, 9, 12.2, 5, 11.6); ctx.bezierCurveTo(2, 13.8, -3.4, 12.2, -6.2, 6.4); ctx.bezierCurveTo(-7.4, 3.6, -7, 1.4, -5.4, 0); ctx.closePath(); };
  const fur = ctx.createLinearGradient(-5, -4, 20, 12); fur.addColorStop(0, p.light); fur.addColorStop(.45, p.base); fur.addColorStop(1, shade(p.dark, .08));
  skull(); ctx.fillStyle = fur; ctx.fill();
  // focinho mais claro, escurecendo na ponta
  ctx.save(); skull(); ctx.clip();
  const muzzle = ctx.createLinearGradient(9, 2, 21, 9); muzzle.addColorStop(0, rgba(p.light, 0)); muzzle.addColorStop(.55, rgba(p.light, .5)); muzzle.addColorStop(1, rgba(shade(p.dark, -.2), .5));
  ctx.fillStyle = muzzle; ctx.fillRect(8, -2, 16, 16);
  ctx.fillStyle = rgba(shade(p.dark, -.25), .4); ctx.beginPath(); ctx.moveTo(-8, 8.4); ctx.quadraticCurveTo(4, 10.8, 22, 10.2); ctx.lineTo(22, 14); ctx.lineTo(-8, 14); ctx.closePath(); ctx.fill();
  ctx.restore();
  skull(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.3; ctx.stroke();
  // focinheira, narina e boca
  ctx.save(); ctx.translate(19.2, 7.2); ctx.rotate(.5); ellipse(ctx, 0, 0, 3.1, 2.7, shade(p.dark, -.5)); ellipse(ctx, -.8, -1, 1, .7, rgba(GLINT, .55)); ctx.restore();
  ctx.strokeStyle = EDGE; ctx.lineWidth = .9; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(20.4, 9.6); ctx.quadraticCurveTo(14, 11.2, 7.6, 10.2); ctx.stroke();
  // sobrancelha e olho
  ctx.strokeStyle = EDGE; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(1.2, .2); ctx.quadraticCurveTo(4.8, -1.6, 8, .8); ctx.stroke();
  ellipse(ctx, 4.8, 3.3, 2.7, 2.2, EDGE); ellipse(ctx, 4.7, 3.2, 1.9, 1.6, p.accent); ellipse(ctx, 4.7, 3.2, .8, 1.15, EDGE); ellipse(ctx, 4.1, 2.5, .5, .45, GLINT);
  ctx.strokeStyle = rgba(EDGE, .85); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(2.2, 2.2); ctx.quadraticCurveTo(4.8, .9, 7.4, 2.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(3.8, 5.6); ctx.quadraticCurveTo(3.4, 7.2, 4, 8.4); ctx.stroke();
  // brilho na ponte do focinho
  ctx.strokeStyle = rgba(GLINT, .45); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(1, -2.2); ctx.bezierCurveTo(6, -3, 11, -.6, 16.4, 3.8); ctx.stroke();
  // tufos nas bochechas, balançando de leve
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = i % 2 ? p.light : shade(p.base, -.2); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-4.6 + i * 2.1, 9.4 + i * .5); ctx.quadraticCurveTo(-5.4 + i * 2.1, 12.4 + i * .5, -4.4 + i * 2.1 + Math.sin(time * 1.8 + i) * .7, 15.2 + i * .3); ctx.stroke();
  }
  ctx.lineCap = "butt";
};

export const drawImperialElk = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  ctx.fillStyle = p.light; ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-26, -46); ctx.quadraticCurveTo(-31 + Math.sin(time * 2) * .6, -49, -30, -41); ctx.quadraticCurveTo(-28, -40, -25, -42); ctx.closePath(); ctx.fill(); ctx.stroke();
};
