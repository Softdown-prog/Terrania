/** Cabra-da-Montanha — corpo compacto e peludo, casco fendido, chifres em anéis, barba e olho de pupila horizontal (ADR 0091). */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import { drawNeck, type NeckSpec } from "./neck.ts";
import type { QuadrupedSpec } from "../shared/anatomy/quadruped.ts";
import { ellipse, rgba, shade } from "../../draw.ts";

export const MOUNTAIN_GOAT_BODY: QuadrupedSpec = {
  torso: { front: 20, rear: -20, withers: -35, back: -34, croup: -35, bellyFront: -18, bellyRear: -22, shoulderX: 10, haunchX: -11, muscle: 8, shaggy: true },
  frontLeg: { upper: 10, lower: 10.5, widthTop: 7, widthKnee: 4.2, widthAnkle: 2.9, foot: "cloven" },
  rearLeg: { upper: 10.5, lower: 10.5, widthTop: 9, widthKnee: 4.4, widthAnkle: 2.9, foot: "cloven" },
  frontHipX: 11, rearHipX: -12, hipY: -23, stride: 4.6, lift: 4.2,
};
const NECK: NeckSpec = { baseX: 13, baseY: -27, baseWidth: 15, topX: 23, topY: -44, topWidth: 10, arch: 1 };

export const drawMountainGoatBehind = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  drawNeck(ctx, p, NECK);
  // pelo do pescoço: tufos escuros e claros que caem para trás
  for (let i = 0; i < 12; i++) { const t = i / 11, x = 14 + t * 9, y = -29 - t * 14 - 4 + Math.sin(i) * .6, sway = Math.sin(time * 1.6 + i) * .8;
    ctx.strokeStyle = i % 2 ? p.dark : p.light; ctx.lineWidth = 1.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3.6 + sway, y + 4.4); ctx.stroke(); }
  ctx.lineCap = "butt";
  ctx.save(); ctx.translate(23, -45);
  horns(ctx, p);
  ear(ctx, p, time);
  face(ctx, p, time);
  ctx.restore();
};

/** Chifres: dois cornos grossos que saem da testa, voltam para trás e a ponta cai; afinam até a ponta e têm sete anéis de crescimento atravessados. */
const horns = (ctx: CanvasRenderingContext2D, p: Palette): void => {
  const at = (dx: number, t: number): [number, number] => [dx - t * t * 11 - t * 1.2, -2 - t * 13 + t * t * 4.4];
  for (const [dx, k] of [[-3, -.32], [2, 0]] as const) {
    const left: Array<[number, number]> = [], right: Array<[number, number]> = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, [x, y] = at(dx, t), [nx, ny] = at(dx, Math.min(1, t + .04)), [px, py] = at(dx, Math.max(0, t - .04)), a = Math.atan2(ny - py, nx - px) + Math.PI / 2, w = 3.6 * (1 - t) ** 1.2 + .35;
      left.push([x + Math.cos(a) * w, y + Math.sin(a) * w]); right.push([x - Math.cos(a) * w, y - Math.sin(a) * w]);
    }
    const horn = ctx.createLinearGradient(dx - 10, -12, dx, 0); horn.addColorStop(0, shade(p.accent, k + .05)); horn.addColorStop(1, shade(p.accent, k - .3));
    ctx.beginPath(); left.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i]![0], right[i]![1]); ctx.closePath();
    ctx.fillStyle = horn; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = rgba(EDGE, .8); ctx.lineWidth = 1; ctx.lineCap = "round";
    for (let i = 1; i <= 7; i++) { const [lx, ly] = left[i]!, [rx, ry] = right[i]!; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(rx, ry); ctx.stroke(); }
    ctx.strokeStyle = rgba(GLINT, .4); ctx.lineWidth = .6; ctx.beginPath(); right.slice(0, 9).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineCap = "butt";
  }
};

/** Orelhas de cabra: duas lâminas curtas que saem para o lado e para trás, a de trás mais escura; a da frente dá um tranco de vez em quando. */
const ear = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  const flick = Math.max(0, Math.sin(time * 1.1 + 2)) ** 8 * .22;
  ctx.save(); ctx.translate(-2, .6); ctx.rotate(-flick * .6);
  ctx.fillStyle = shade(p.dark, .1); ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(1, -.4); ctx.quadraticCurveTo(-5, -4.4, -11.6, -3); ctx.quadraticCurveTo(-7, .6, -1.6, 2.4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(-2.4, 1.4); ctx.rotate(-flick);
  ctx.fillStyle = shade(p.base, -.16); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(.8, -1); ctx.quadraticCurveTo(-6, -3.6, -13.4, -.8); ctx.quadraticCurveTo(-8, 3.2, -1.8, 3.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = rgba(p.light, .55); ctx.beginPath(); ctx.moveTo(-.8, -.2); ctx.quadraticCurveTo(-6, -2, -10.4, -.6); ctx.quadraticCurveTo(-6.6, 1.6, -1.6, 2); ctx.closePath(); ctx.fill(); ctx.restore();
};

/** Rosto de cabra: testa larga, perfil levemente arqueado, focinho quadrado e claro com narina, lábio, sobrancelha, olho de pupila horizontal, topete, pelos na bochecha e barbicha pontuda. */
const face = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  const skull = (): void => { ctx.beginPath(); ctx.moveTo(-5.4, 0); ctx.bezierCurveTo(-1, -4.4, 5, -4, 8.4, -.4); ctx.bezierCurveTo(10.2, 1.4, 12, 3.4, 13.4, 5.8); ctx.bezierCurveTo(15, 7.8, 14.4, 10.8, 11.4, 11.4); ctx.bezierCurveTo(7.4, 12, 3.6, 11, .8, 9.4); ctx.bezierCurveTo(-3.6, 9.6, -7.2, 5.2, -5.4, 0); ctx.closePath(); };
  const fur = ctx.createLinearGradient(-4, -3, 12, 12); fur.addColorStop(0, p.light); fur.addColorStop(.5, p.base); fur.addColorStop(1, shade(p.dark, .1));
  skull(); ctx.fillStyle = fur; ctx.fill();
  ctx.save(); skull(); ctx.clip();
  const muzzle = ctx.createLinearGradient(7, 2, 15, 10); muzzle.addColorStop(0, rgba(p.light, 0)); muzzle.addColorStop(.6, rgba(p.light, .55)); muzzle.addColorStop(1, rgba(shade(p.dark, -.2), .45));
  ctx.fillStyle = muzzle; ctx.fillRect(6, -2, 12, 15); ctx.restore();
  skull(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.3; ctx.stroke();
  // focinho: narina, ponta escura e boca
  ctx.save(); ctx.translate(13.2, 6.8); ctx.rotate(.55); ellipse(ctx, 0, 0, 1.9, 1.6, shade(p.dark, -.5)); ellipse(ctx, -.5, -.6, .55, .4, rgba(GLINT, .55)); ctx.restore();
  ctx.strokeStyle = EDGE; ctx.lineWidth = .8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(14.2, 9.4); ctx.quadraticCurveTo(10.6, 10.6, 6.8, 9.8); ctx.stroke();
  // sobrancelha, olho de pupila horizontal e pálpebra
  ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(.8, .2); ctx.quadraticCurveTo(4, -1.6, 6.8, .6); ctx.stroke();
  ellipse(ctx, 3.8, 2.7, 2.3, 1.9, EDGE); ellipse(ctx, 3.7, 2.6, 1.7, 1.4, "#d8c46a"); ellipse(ctx, 3.7, 2.6, 1.3, .45, EDGE); ellipse(ctx, 3.1, 2.1, .45, .4, GLINT);
  ctx.strokeStyle = rgba(EDGE, .8); ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(1.6, 1.8); ctx.quadraticCurveTo(3.8, .5, 6, 1.9); ctx.stroke();
  // topete entre os chifres e pelos na bochecha
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = i % 2 ? p.light : shade(p.base, -.25); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-1.6 + i * 1.8, -2.6 - i * .2); ctx.quadraticCurveTo(-1.8 + i * 1.8, -4.8, .6 + i * 1.8 + Math.sin(time * 2 + i) * .4, -5.6); ctx.stroke(); }
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = i % 2 ? p.dark : p.light; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-3.6 + i * 1.8, 8.2 + i * .3); ctx.quadraticCurveTo(-4.2 + i * 1.8, 10.6, -3.4 + i * 1.8 + Math.sin(time * 1.8 + i) * .5, 12.6 + i * .2); ctx.stroke(); }
  // barbicha: mecha pontuda que balança
  const sway = Math.sin(time * 2) * .7;
  ctx.fillStyle = shade(p.light, -.05); ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8.2, 10.8); ctx.quadraticCurveTo(6.4, 15, 6.6 + sway, 20); ctx.quadraticCurveTo(9.4 + sway * .5, 15.4, 10.6, 11.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgba(p.dark, .6); ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(8.4, 12); ctx.quadraticCurveTo(7.6, 15.6, 7 + sway, 18.4); ctx.moveTo(9.4, 12); ctx.quadraticCurveTo(8.6, 15, 7.8 + sway, 17.6); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .45); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(-.8, -2); ctx.bezierCurveTo(3, -2.8, 7, -1, 11.6, 3.6); ctx.stroke(); ctx.lineCap = "butt";
};

export const drawMountainGoat = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  // rabinho curto e empinado
  const flick = Math.sin(time * 3) * .8;
  ctx.fillStyle = p.light; ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-20, -33); ctx.quadraticCurveTo(-25, -37 + flick, -26, -32); ctx.quadraticCurveTo(-23, -31, -20, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
};
