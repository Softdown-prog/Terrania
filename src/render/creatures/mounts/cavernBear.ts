/** Urso-das-Cavernas — ombros maciços, corcova, pelagem de gelo, patas largas com garras e placas de gelo no dorso (ADR 0091). */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import type { QuadrupedSpec } from "../shared/anatomy/quadruped.ts";
import { ellipse, rgba, shade, TAU } from "../../draw.ts";

export const CAVERN_BEAR_BODY: QuadrupedSpec = {
  torso: { front: 27, rear: -29, withers: -43, back: -38, croup: -34, bellyFront: -17, bellyRear: -19, shoulderX: 15, haunchX: -17, muscle: 11.5, shaggy: true },
  frontLeg: { upper: 11, lower: 11.5, widthTop: 13, widthKnee: 9.4, widthAnkle: 7, foot: "paw" },
  rearLeg: { upper: 11, lower: 11.5, widthTop: 14, widthKnee: 9.6, widthAnkle: 7.2, foot: "paw" },
  frontHipX: 16, rearHipX: -19, hipY: -25, stride: 4.6, lift: 4.2,
};

export const drawCavernBearBehind = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  // pescoço grosso fundido na corcova
  const neck = ctx.createLinearGradient(14, -48, 34, -26); neck.addColorStop(0, p.light); neck.addColorStop(1, p.base);
  ctx.fillStyle = neck; ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(10, -43); ctx.bezierCurveTo(20, -49, 32, -45, 36, -34); ctx.bezierCurveTo(37, -26, 28, -24, 18, -28); ctx.closePath(); ctx.fill(); ctx.stroke();
  // cabeça de plantígrado de perfil: orelhas redondas, cúpula da testa, focinho comprido que desce até o nariz, mandíbula pesada
  ctx.save(); ctx.translate(33, -33);
  for (const [x, y, k] of [[-3.4, -11.6, -.14], [1.6, -12.4, 0]] as const) { // a orelha de trás é mais escura
    ctx.fillStyle = shade(p.base, k - .06); ctx.beginPath(); ctx.ellipse(x, y, 3.9, 4, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rgba(p.dark, .7); ctx.beginPath(); ctx.ellipse(x + .2, y + .3, 2, 2.4, 0, 0, TAU); ctx.fill();
  }
  const skull = (): void => { ctx.beginPath(); ctx.moveTo(-8, -6); ctx.bezierCurveTo(-7.4, -12.6, .4, -14.6, 5, -12.2); ctx.bezierCurveTo(8.6, -10.4, 11, -7.6, 14.6, -4.6); ctx.bezierCurveTo(17.6, -3.4, 20.4, -2.4, 20.6, .6);
    ctx.bezierCurveTo(20.6, 3.4, 18.4, 4.8, 16, 5); ctx.bezierCurveTo(14, 9.8, 8, 10.8, 3, 9.4); ctx.bezierCurveTo(-3, 9.6, -8.4, 5, -8, -6); ctx.closePath(); };
  const fur = ctx.createLinearGradient(-6, -13, 16, 9); fur.addColorStop(0, p.light); fur.addColorStop(.55, p.base); fur.addColorStop(1, shade(p.dark, .08));
  skull(); ctx.fillStyle = fur; ctx.fill(); ctx.stroke();
  ctx.save(); skull(); ctx.clip();
  const muzzle = ctx.createRadialGradient(13, 1.4, 1, 13, 1.4, 9); muzzle.addColorStop(0, shade(p.light, .22)); muzzle.addColorStop(1, rgba(p.light, 0)); ctx.fillStyle = muzzle; ctx.fillRect(2, -6, 20, 15);
  const jowl = ctx.createLinearGradient(0, 2, 0, 10); jowl.addColorStop(0, rgba(p.dark, 0)); jowl.addColorStop(1, rgba(p.dark, .4)); ctx.fillStyle = jowl; ctx.fillRect(-9, 2, 30, 9);
  ctx.strokeStyle = rgba(p.dark, .5); ctx.lineWidth = .7; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-5 + i * 2.6, -9.6 + i * .5); ctx.quadraticCurveTo(-3.6 + i * 2.6, -7.4 + i * .4, -4.6 + i * 2.6, -5.4 + i * .3); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = rgba(GLINT, .5); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-3, -11.4); ctx.bezierCurveTo(2, -12.6, 8, -9.4, 15, -4.2); ctx.stroke();
  // nariz grande, boca num rosnado com duas presas, pintas dos bigodes
  ctx.save(); ctx.translate(19.4, -.8); ctx.rotate(.25); ctx.fillStyle = EDGE; ctx.beginPath(); ctx.ellipse(0, 0, 3.1, 2.4, 0, 0, TAU); ctx.fill(); ellipse(ctx, -.9, -.9, 1, .6, rgba(GLINT, .75)); ctx.restore();
  const growl = Math.sin(time * 1.1) * .4;
  ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(18.6, 2.4); ctx.quadraticCurveTo(17.4, 4.8 + growl, 13.6, 5.2 + growl); ctx.quadraticCurveTo(8.6, 5.6 + growl, 5.4, 7.2 + growl); ctx.stroke();
  ctx.fillStyle = "#f4f6f4"; ctx.strokeStyle = EDGE; ctx.lineWidth = .6;
  for (const [x, h] of [[15.6, 4.6], [10.6, 3.2]] as const) { ctx.beginPath(); ctx.moveTo(x - 1.3, 5 + growl); ctx.lineTo(x + .1, 5 + growl + h); ctx.lineTo(x + 1.5, 5.1 + growl); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  for (const [x, y] of [[13.4, -.4], [15.4, 1.1], [11.6, 1.6]] as const) ellipse(ctx, x, y, .5, .5, rgba(p.dark, .65));
  // olho de gelo sob uma sobrancelha pesada
  ctx.strokeStyle = EDGE; ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(2.2, -7.8); ctx.quadraticCurveTo(6.4, -8.6, 10.6, -5.2); ctx.stroke(); ctx.lineCap = "butt";
  ellipse(ctx, 6.4, -4.3, 2.7, 2.1, EDGE); ellipse(ctx, 6.5, -4.3, 2, 1.5, p.accent); ellipse(ctx, 6.9, -4.3, .8, 1.3, EDGE); ellipse(ctx, 5.6, -5, .6, .5, GLINT);
  // pelo gelado sob o queixo e cristais de gelo na testa
  for (let i = 0; i < 5; i++) { const x = -6 + i * 3.2, w = Math.sin(time * 1.6 + i) * .5, len = 3.6 + (i % 2) * 1.6; ctx.fillStyle = i % 2 ? p.light : "#ffffff"; ctx.strokeStyle = rgba(p.dark, .7); ctx.lineWidth = .6;
    ctx.beginPath(); ctx.moveTo(x - 1.9, 8.6); ctx.quadraticCurveTo(x - .6 + w * .4, 8.8 + len * .6, x - 1.2 + w, 9 + len); ctx.quadraticCurveTo(x + 1, 9 + len * .4, x + 1.8, 8.4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  for (const [x, h, t] of [[5.4, 6.4, -.1], [9.6, 4.4, .35]] as const) { const g = ctx.createLinearGradient(x, -12, x, -12 - h); g.addColorStop(0, p.accent); g.addColorStop(1, "#ffffff");
    ctx.save(); ctx.translate(x, x > 8 ? -9.4 : -12); ctx.rotate(t); ctx.beginPath(); ctx.moveTo(-1.8, 0); ctx.lineTo(-.4, -h); ctx.lineTo(1.9, 0); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = shade(p.dark, -.1); ctx.lineWidth = .7; ctx.stroke(); ctx.restore(); }
  ctx.restore();
};

export const drawCavernBear = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  // placas de gelo cravadas no dorso e no flanco
  for (let i = 0; i < 12; i++) {
    const t = i / 11, x = -22 + t * 36, y = -37 - Math.sin(t * Math.PI) * 3.5 - (t > .55 ? 2.4 : 0) + (i % 2) * 1.2, h = 7 + (i % 3) * 2.2, tilt = -.2 + (i % 3) * .12;
    const g = ctx.createLinearGradient(x, y, x + 4, y - h); g.addColorStop(0, p.accent); g.addColorStop(1, "#ffffff");
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.beginPath(); ctx.moveTo(-2.4, 0); ctx.lineTo(-.8, -h); ctx.lineTo(2.8, -h * .62); ctx.lineTo(3.4, 0); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = shade(p.dark, -.1); ctx.lineWidth = .8; ctx.stroke();
    ctx.strokeStyle = rgba("#ffffff", .8); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-.8, -1.2); ctx.lineTo(-.4, -h + 1.4); ctx.stroke(); ctx.restore();
  }
  // cotoco de rabo e bafo gelado
  ellipse(ctx, -29, -31, 3.6, 3.2, p.base); ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(-29, -31, 3.6, 3.2, 0, 0, TAU); ctx.stroke();
  for (let i = 0; i < 4; i++) { const k = (time * .8 + i * .25) % 1; ellipse(ctx, 54 + k * 8, -27 - k * 6, 1.4 + k * 2.6, 1 + k * 1.8, rgba("#e8f6ff", (1 - k) * .55)); }
};
