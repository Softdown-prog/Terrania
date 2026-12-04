/**
 * Lagarto das Areias — montaria reptiliana, NÃO um cavalo re-colorido (ADR 0091). Corpo baixo e longo sobre quatro pernas dobradas (articuladas como as das outras
 * montarias, com garras), carapaça de escamas com direção, crista de espinhos, golas, cabeça de lagarto de mandíbula móvel e a sela comum.
 */
import type { Palette } from "./geometry.ts";
import { drawLeg, legPose, type LegSpec } from "../shared/anatomy/limbs.ts";
import type { MountGaitState } from "../shared/anatomy/gait.ts";
import { drawSaddle } from "./saddle.ts";
import { drawTorso, torsoPath, type TorsoSpec } from "../shared/anatomy/torso.ts";
import { ellipse, rgba, shade } from "../../draw.ts";

export const SAND_BASILISK_TORSO: TorsoSpec = { front: 25, rear: -29, withers: -33, back: -31, croup: -28, bellyFront: -15, bellyRear: -16, shoulderX: 14, haunchX: -17, muscle: 8 };
export const C = {
  deep: "#2c4238", base: "#83995f", lit: "#c3d7a1", gold: "#d6aa6d", copper: "#b87942", leather: "#774c36", bone: "#efe0b5", black: "#202c2b", lime: "#b6d15b", mud: "#776b50", glint: "#fff3d6",
} as const;
export const PALETTE: Palette = { base: C.base, dark: C.deep, light: C.lit, accent: C.gold, tack: C.leather };

/** Quatro pernas dobradas de réptil, em diagonais. */
function legs(ctx: CanvasRenderingContext2D, time: number, far: boolean, gait?: MountGaitState): void {
  for (const [hipX, front, offset] of [[15, true, far ? Math.PI : 0], [-18, false, far ? 0 : Math.PI]] as const) {
    const spec: LegSpec = { hipX: hipX + (far ? -2 : 0), hipY: -19, upper: 9, lower: 10.5, widthTop: front ? 8 : 10, widthKnee: 5, widthAnkle: 3.8, front, far, foot: "paw", stride: 5 * (gait?.moving ?? 1), lift: 4.2 * (gait?.moving ?? 1) };
    drawLeg(ctx, PALETTE, spec, legPose(spec, (gait ? gait.phase : time * 3.3) + offset));
  }
}
function scales(ctx: CanvasRenderingContext2D): void {
  ctx.save(); torsoPath(ctx, SAND_BASILISK_TORSO); ctx.clip();
  for (let row = 0; row < 6; row++) for (let col = 0; col < 13; col++) {
    const x = -30 + col * 4.7 + row % 2 * 2.2, y = -38 + row * 4.2;
    ctx.fillStyle = (row + col) % 4 === 0 ? C.lit : (row + col) % 3 === 0 ? C.gold : C.base;
    ctx.strokeStyle = rgba(C.deep, .6); ctx.lineWidth = .6;
    ctx.beginPath(); ctx.moveTo(x - 2, y - 2); ctx.lineTo(x + 1, y - 4); ctx.lineTo(x + 3.4, y - 1); ctx.lineTo(x, y + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = rgba(C.glint, .4); ctx.lineWidth = .4; ctx.beginPath(); ctx.moveTo(x - 1.3, y - 1.5); ctx.lineTo(x + .6, y - 2.5); ctx.stroke();
  }
  ctx.restore();
}
function crest(ctx: CanvasRenderingContext2D, time: number): void {
  for (let i = 0; i < 13; i++) {
    const t = i / 12, x = -26 + t * 48, y = -32 - Math.sin(t * Math.PI) * 1.8 + (t < .15 ? 1.5 : 0);
    ctx.fillStyle = i % 3 === 0 ? C.gold : C.lit; ctx.strokeStyle = C.deep; ctx.lineWidth = .7;
    ctx.beginPath(); ctx.moveTo(x - 3, y + 1); ctx.lineTo(x, y - 6.4 - Math.sin(time * .8 + i) * .3); ctx.lineTo(x + 3.6, y + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = rgba(C.glint, .6); ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(x - .4, y - 4); ctx.lineTo(x + 1.6, y); ctx.stroke();
  }
}
function tail(ctx: CanvasRenderingContext2D, time: number): void {
  const sway = Math.sin(time * 1.6) * 2.4;
  const g = ctx.createLinearGradient(-30, -26, -62, -14); g.addColorStop(0, C.base); g.addColorStop(1, C.deep);
  ctx.fillStyle = g; ctx.strokeStyle = C.black; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-27, -29); ctx.bezierCurveTo(-42, -31, -54, -24 + sway, -66, -14 + sway); ctx.bezierCurveTo(-54, -17 + sway, -42, -17, -27, -19); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 6; i++) { const x = -34 - i * 5.4, y = -26.4 + i * .8 + sway * i / 6; ctx.fillStyle = i % 2 ? C.lit : C.gold; ctx.beginPath(); ctx.moveTo(x - 2.4, y + .6); ctx.lineTo(x, y - 4 + i * .3); ctx.lineTo(x + 2.4, y + .6); ctx.closePath(); ctx.fill(); }
}
/** O leque da nuca: espinhos que saem de trás do crânio, ligados por uma membrana que balança; fica atrás do olho. */
function frill(ctx: CanvasRenderingContext2D, time: number): void {
  const tips: Array<readonly [number, number]> = [];
  for (let i = 0; i < 7; i++) {
    const t = i / 6, a = -2.95 + t * 1.55, len = 12 + Math.sin(t * Math.PI) * 6 + Math.sin(time * 2.2 + i * .8) * .7;
    tips.push([18 + Math.cos(a) * len, -49 + Math.sin(a) * len]);
  }
  const fan = ctx.createRadialGradient(18, -49, 2, 12, -55, 22); fan.addColorStop(0, C.copper); fan.addColorStop(.45, C.gold); fan.addColorStop(1, C.lime);
  ctx.beginPath(); ctx.moveTo(18, -49);
  for (const [x, y] of tips) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fillStyle = C.black; ctx.fill();
  for (let i = 0; i < tips.length - 1; i++) {
    const [x0, y0] = tips[i]!, [x1, y1] = tips[i + 1]!, mx = (x0 + x1) / 2 * .78 + 18 * .22, my = (y0 + y1) / 2 * .78 - 49 * .22;
    ctx.beginPath(); ctx.moveTo(18, -49); ctx.lineTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.closePath();
    ctx.fillStyle = fan; ctx.fill(); ctx.strokeStyle = C.deep; ctx.lineWidth = .8; ctx.stroke();
    ctx.fillStyle = i % 2 ? rgba(C.lit, .35) : rgba(C.deep, .22); ctx.fill();
  }
  for (const [i, [x, y]] of tips.entries()) {
    ctx.strokeStyle = C.black; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(18, -49); ctx.lineTo(x, y); ctx.stroke();
    ctx.strokeStyle = i % 2 ? C.copper : C.bone; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(18, -49); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = C.bone; ctx.beginPath(); ctx.moveTo(x - 1.1, y + .6); ctx.lineTo(x + (x - 18) * .12, y + (y + 49) * .12 - .4); ctx.lineTo(x + 1.1, y - .6); ctx.closePath(); ctx.fill();
  }
}
/** O papo: pele dourada sob a mandíbula, com nervuras, que pulsa com a respiração. */
function dewlap(ctx: CanvasRenderingContext2D, time: number): void {
  const sag = Math.sin(time * 1.9) * .8, low = -29.6 + sag;
  const g = ctx.createLinearGradient(20, -38, 24, low); g.addColorStop(0, C.gold); g.addColorStop(1, C.copper);
  ctx.beginPath(); ctx.moveTo(14, -38); ctx.bezierCurveTo(12, -32, 17, low - 1, 24, low); ctx.bezierCurveTo(31, low + .4, 35, -34, 34, -38.4); ctx.bezierCurveTo(28, -36.4, 20, -36.4, 14, -38); ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = C.black; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = rgba(C.deep, .7); ctx.lineWidth = .8;
  for (let i = 0; i < 5; i++) { const x = 17.5 + i * 3.6; ctx.beginPath(); ctx.moveTo(x, -37.4); ctx.quadraticCurveTo(x + (i - 2) * .9, -33, x + (i - 2) * .5, low - .6 - Math.abs(i - 2) * 1.5); ctx.stroke(); }
}
/** A cabeça de lagarto: leque da nuca, pescoço de escamas, papo, mandíbula que abre e fecha e o crânio comprido (as vistas em três quartos a reaproveitam, girada). */
export function drawSandBasiliskHead(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.save(); ctx.translate(6, 9);
  frill(ctx, time);
  // pescoço grosso de réptil, com escamas, ligando o ombro ao crânio
  const nk = ctx.createLinearGradient(2, -48, 12, -28); nk.addColorStop(0, C.lit); nk.addColorStop(.5, C.base); nk.addColorStop(1, C.deep);
  ctx.beginPath(); ctx.moveTo(-3, -39); ctx.bezierCurveTo(3, -43, 9, -47.5, 15, -49); ctx.lineTo(17, -37); ctx.bezierCurveTo(12, -31, 5, -28.5, -3, -29); ctx.closePath();
  ctx.fillStyle = nk; ctx.fill(); ctx.strokeStyle = C.black; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.save(); ctx.clip();
  for (let row = 0; row < 4; row++) for (let col = 0; col < 6; col++) {
    const x = -2 + col * 3.6 + row % 2 * 1.8, y = -45 + row * 4 + col * -.5;
    ctx.fillStyle = (row + col) % 3 === 0 ? C.gold : C.base; ctx.strokeStyle = rgba(C.deep, .6); ctx.lineWidth = .5;
    ctx.beginPath(); ctx.moveTo(x - 1.8, y); ctx.lineTo(x, y - 2); ctx.lineTo(x + 1.8, y); ctx.lineTo(x, y + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  dewlap(ctx, time);
  // boca: o fundo escuro e a mandíbula de baixo, que abre e fecha com o tempo
  const open = .05 + (Math.sin(time * 1.2) + 1) * .025;
  ctx.fillStyle = C.black; ctx.beginPath(); ctx.moveTo(22, -43.5); ctx.lineTo(45, -44); ctx.lineTo(45, -44 + 45 * open); ctx.lineTo(22, -40); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(22, -41.5); ctx.rotate(open);
  const jawG = ctx.createLinearGradient(0, -3, 0, 6); jawG.addColorStop(0, C.base); jawG.addColorStop(1, C.deep);
  ctx.beginPath(); ctx.moveTo(0, -1); ctx.bezierCurveTo(8, -1, 16, -1.2, 23, -1.4); ctx.bezierCurveTo(24.4, .4, 23, 2.6, 19, 3.6); ctx.bezierCurveTo(12, 5.4, 4, 5.8, -3, 4.2); ctx.bezierCurveTo(-5, 2, -4, -.6, 0, -1); ctx.closePath();
  ctx.fillStyle = jawG; ctx.fill(); ctx.strokeStyle = C.black; ctx.lineWidth = 1.3; ctx.stroke();
  ctx.fillStyle = C.lit; ctx.beginPath(); ctx.moveTo(-2, 3.6); ctx.bezierCurveTo(6, 5, 14, 4.6, 20, 3); ctx.bezierCurveTo(14, 5.8, 5, 6, -2, 4.8); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i++) { const x = 7 + i * 4.4; ctx.fillStyle = C.bone; ctx.strokeStyle = rgba(C.black, .8); ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(x - 1, -.9); ctx.lineTo(x + .2, -4 - (i % 2) * .8); ctx.lineTo(x + 1.3, -1); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  // o crânio: testa óssea, focinho comprido que desce, narina, e a linha da boca
  const sk = ctx.createLinearGradient(14, -62, 40, -41); sk.addColorStop(0, C.lit); sk.addColorStop(.55, C.base); sk.addColorStop(1, shade(C.deep, .1));
  const skull = (): void => { ctx.beginPath(); ctx.moveTo(12, -47); ctx.bezierCurveTo(13, -57, 23, -62, 32, -59.4); ctx.bezierCurveTo(37.5, -57.8, 42, -54, 46.4, -50.6); ctx.bezierCurveTo(49.4, -49, 49.6, -45.6, 46.6, -44.4);
    ctx.bezierCurveTo(40, -43.4, 32, -43.2, 24, -42.6); ctx.bezierCurveTo(19, -41.8, 14, -40.5, 12, -39); ctx.bezierCurveTo(9.6, -42, 10, -45, 12, -47); ctx.closePath(); };
  skull(); ctx.fillStyle = sk; ctx.fill(); ctx.strokeStyle = C.black; ctx.lineWidth = 1.5; ctx.lineJoin = "round"; ctx.stroke();
  ctx.save(); skull(); ctx.clip();
  for (let row = 0; row < 3; row++) for (let col = 0; col < 8; col++) {
    const x = 15 + col * 4.2 + row % 2 * 2, y = -57 + row * 4.4 + col * .55;
    ctx.fillStyle = (row + col) % 3 === 0 ? C.lit : (row + col) % 4 === 0 ? C.gold : C.base; ctx.strokeStyle = rgba(C.deep, .55); ctx.lineWidth = .5;
    ctx.beginPath(); ctx.moveTo(x - 1.9, y); ctx.lineTo(x, y - 2.1); ctx.lineTo(x + 1.9, y); ctx.lineTo(x, y + 2.1); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  const shadeG = ctx.createLinearGradient(0, -50, 0, -41); shadeG.addColorStop(0, rgba(C.deep, 0)); shadeG.addColorStop(1, rgba(C.deep, .45)); ctx.fillStyle = shadeG; ctx.fillRect(10, -50, 42, 10);
  ctx.restore();
  ctx.strokeStyle = rgba(C.glint, .55); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(17, -57); ctx.bezierCurveTo(24, -60.4, 33, -58.4, 44, -50.6); ctx.stroke();
  // dentes de cima, caindo sobre a mandíbula
  for (let i = 0; i < 5; i++) { const x = 28 + i * 3.8; ctx.fillStyle = C.bone; ctx.strokeStyle = rgba(C.black, .8); ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(x - 1.2, -43.2); ctx.lineTo(x + .2, -39.6 - (i % 2) * .8); ctx.lineTo(x + 1.5, -43.3); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = C.black; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(46, -44.4); ctx.bezierCurveTo(38, -43.4, 30, -43.2, 22, -42.2); ctx.quadraticCurveTo(19.4, -42.6, 18.6, -45); ctx.stroke();
  ellipse(ctx, 45.4, -48, 1.5, 1, C.black); ellipse(ctx, 44.9, -48.4, .45, .3, C.glint);
  // a sobrancelha óssea e o olho dourado de pupila em fenda
  ctx.strokeStyle = C.black; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(22.5, -56.6); ctx.quadraticCurveTo(29, -60.2, 36.4, -56.4); ctx.stroke();
  ctx.strokeStyle = C.bone; ctx.lineWidth = 1.5; ctx.stroke(); ctx.lineCap = "butt";
  ellipse(ctx, 29.6, -53.2, 4.2, 3.2, C.black); ellipse(ctx, 29.9, -53.4, 3, 2.3, C.gold); ellipse(ctx, 30.4, -53.4, .7, 2.1, C.black); ellipse(ctx, 28.8, -54.3, .9, .7, C.glint);
  ctx.strokeStyle = rgba(C.deep, .8); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(25.6, -52.4); ctx.quadraticCurveTo(29.6, -50.4, 33.8, -52.2); ctx.stroke();
  ellipse(ctx, 19.6, -49, 1.7, 2.1, C.black);
  // espinhos da bochecha, para trás e para baixo
  for (const [x, y, a] of [[15.5, -44.5, 2.55], [17.5, -42, 2.2]] as const) { ctx.fillStyle = C.bone; ctx.strokeStyle = C.black; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(x, y - 1.7); ctx.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); ctx.lineTo(x + 1.2, y + 1.7); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function sandTrail(ctx: CanvasRenderingContext2D, time: number): void {
  for (let i = 0; i < 16; i++) ellipse(ctx, -36 + i * 3.8, Math.sin(time * 1.2 + i) * 2 + 2, 1.7 + i % 3 * .4, .7, rgba(i % 2 ? C.mud : C.gold, (1 - i / 16) * .25));
}
export function renderSandBasiliskDetail(ctx: CanvasRenderingContext2D, time: number, gait?: MountGaitState): void {
  legs(ctx, time, true, gait);
  tail(ctx, time);
  drawTorso(ctx, PALETTE, SAND_BASILISK_TORSO);
  scales(ctx);
  crest(ctx, time);
  legs(ctx, time, false, gait);
  drawSandBasiliskHead(ctx, time);
  drawSaddle(ctx, PALETTE, SAND_BASILISK_TORSO);
  sandTrail(ctx, time);
}
