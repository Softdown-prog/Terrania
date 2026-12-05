/**
 * Dragão de Gelo Jovem (Norte, ADR 0223): um dragão esguio de escamas azul-gelo e barriga clara, desenhado de perfil olhando para a direita (`NATURAL_FACING = 1`; o motor espelha).
 * Corpo alongado com placas na barriga, pescoço em S, cabeça de focinho em cunha com dois chifres para trás, olho que brilha e mandíbula que abre; fileira de espinhos de gelo no dorso,
 * cauda comprida que balança e termina em lâmina de gelo, duas pernas com garras e duas asas de membrana presas por ossos que batem (mais rápido andando). No preparo do sopro
 * (`m.bite`) a boca abre e um **cone de geada** cresce à frente do focinho. Ferido, as asas rasgam e os espinhos do dorso caem. O desenho não decide o dano, o cone da colisão nem a lentidão.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#5fa6d6", light: "#d9f3ff", dark: "#1f4a78", accent: "#8fe9ff", eye: "#f2ffff", extra: "#10263f" };
const MAX_HP = 440;
const BELLY = "#e6f1f7", BELLY_DARK = "#a9c3d6", HORN = "#f0ead6", HORN_DARK = "#b9ad88", MOUTH = "#7a1f2f";
/** Quantos espinhos de gelo tem o dorso, intacto. */
export const DORSAL_SPIKES = 7;
/** Quantos rasgos a asa pode ter, no máximo. */
export const MAX_WING_TEARS = 3;

/** A batida das asas: -1 (embaixo) a 1 (no alto); mais rápida quando anda. */
export function wingBeat(time: number, m: Pick<CreatureMotion, "seed" | "moving">): number { return Math.sin(time * (3.2 + m.moving * 2.8) + m.seed * 6); }
/** Quantos espinhos ainda enfeitam o dorso: perde até três com o ferimento (de 0 a 1). */
export function spikeCount(wound: number): number { return DORSAL_SPIKES - Math.min(3, Math.floor(wound * 4)); }
/** Quantos rasgos a asa tem: um a cada .3 de ferimento, até o máximo. */
export function wingTears(wound: number): number { return Math.min(MAX_WING_TEARS, Math.floor(wound / .3)); }
/** O quanto a boca abre e o cone cresce: 0 fechada a 1 no sopro (o preparo). */
export function breathOpen(m: Pick<CreatureMotion, "bite">): number { return Math.max(0, Math.min(1, m.bite)); }

const line = (ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, color: string, width: number): void => {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineCap = "butt";
};
const scaleMass = (ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, rx: number, ry: number, rot = 0): void => {
  const g = ctx.createRadialGradient(x - rx * .3, y - ry * .5, 1, x, y, Math.max(rx, ry) * 1.1);
  g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .75); ctx.lineWidth = 1.1; ctx.stroke();
};

/** Uma asa: três ossos em leque, membrana entre eles com bainhas e rasgos; `lift` (-1 a 1) a abre para cima ou fecha para baixo; `far` a escurece (a asa de trás). */
const wing = (ctx: CanvasRenderingContext2D, c: Palette, lift: number, far: boolean, tears: number, ox: number): void => {
  const rootX = -2 + ox, rootY = -33, rise = 10 + lift * 9, reach = 22 - Math.abs(lift) * 2;
  const tipX = rootX - 6 + reach * .5, tipY = rootY - rise - 10;
  const f1: [number, number] = [rootX - 15, rootY - rise * .5 - 1], f2: [number, number] = [rootX - 6 - reach * .15, rootY - rise - 6], f3: [number, number] = [tipX, tipY];
  ctx.beginPath(); ctx.moveTo(rootX, rootY);
  ctx.lineTo(f1[0], f1[1]); ctx.quadraticCurveTo((f1[0] + f2[0]) / 2 - 1, (f1[1] + f2[1]) / 2 + 5, f2[0], f2[1]);
  ctx.quadraticCurveTo((f2[0] + f3[0]) / 2 + 1, (f2[1] + f3[1]) / 2 + 5, f3[0], f3[1]);
  ctx.quadraticCurveTo(tipX + 2, rootY - rise * .4, rootX + 4, rootY - 2); ctx.closePath();
  const g = ctx.createLinearGradient(rootX, rootY, tipX, tipY);
  g.addColorStop(0, far ? c.dark : c.base); g.addColorStop(.6, far ? c.extra : c.accent); g.addColorStop(1, far ? c.dark : c.light);
  ctx.globalAlpha = far ? .85 : .95; ctx.fillStyle = g; ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = rgba(OUTLINE, .75); ctx.lineWidth = 1; ctx.stroke();
  line(ctx, [[rootX, rootY], f1], rgba(c.extra, .9), 1.3); line(ctx, [[rootX, rootY], f2], rgba(c.extra, .9), 1.3); line(ctx, [[rootX, rootY], f3], rgba(c.extra, .9), 1.3);
  for (let i = 0; i < Math.min(tears, MAX_WING_TEARS); i++) {
    const t = .35 + i * .22, x = rootX + (f2[0] - rootX) * t - 2, y = rootY + (f2[1] - rootY) * t + 3;
    ctx.beginPath(); ctx.moveTo(x - 1.8, y - 1.4); ctx.lineTo(x + 2.4, y + 1.2); ctx.lineTo(x - .6, y + 3.6); ctx.closePath(); ctx.fillStyle = rgba("#dff3ff", .9); ctx.fill();
  }
};

/** A cauda: comprida, em curva, com a ponta em lâmina de gelo; balança com o tempo e a passada. */
const tail = (ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void => {
  const sway = Math.sin(time * 2.1 + m.seed * 5) * 3 + Math.sin(m.phase) * 2 * m.moving;
  ctx.beginPath(); ctx.moveTo(-14, -30); ctx.bezierCurveTo(-26, -29, -32 + sway * .4, -20, -37 + sway, -14 + sway * .4);
  ctx.bezierCurveTo(-34 + sway, -12, -28, -18, -18, -21); ctx.closePath();
  const g = ctx.createLinearGradient(-14, -30, -37, -14); g.addColorStop(0, c.base); g.addColorStop(1, c.dark);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .75); ctx.lineWidth = 1.1; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-36 + sway, -16 + sway * .4); ctx.lineTo(-45 + sway * 1.2, -10 + sway * .5); ctx.lineTo(-37 + sway, -11 + sway * .4); ctx.closePath();
  ctx.fillStyle = c.light; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .7); ctx.lineWidth = .9; ctx.stroke();
  for (let i = 0; i < 3; i++) line(ctx, [[-19 - i * 5, -26 + i * 1.6], [-20 - i * 5, -22 + i * 1.8]], rgba(c.extra, .6), .9);
};

/** Uma perna: coxa grossa que desce até o joelho, canela fina que volta e pé com três garras; `swing` anda com a passada. */
const leg = (ctx: CanvasRenderingContext2D, c: Palette, x: number, swing: number, far: boolean): void => {
  const fwd = swing * 3.4, lift = Math.max(0, swing) * 3;
  const kx = x + 4 + fwd * .4, ky = -14 - lift * .5, ax = x - 1 + fwd, ay = -5 - lift;
  ctx.beginPath(); ctx.moveTo(x - 5, -26); ctx.bezierCurveTo(x - 6, -20, kx - 4, ky - 3, kx - 3, ky + 1);
  ctx.quadraticCurveTo(ax - 3.4, ay - 4, ax - 2, ay + .6); ctx.lineTo(ax + 2, ay + .6);
  ctx.quadraticCurveTo(ax + .6, ay - 4, kx + 3, ky + 1); ctx.bezierCurveTo(kx + 5, ky - 4, x + 6, -22, x + 5, -26); ctx.closePath();
  const g = ctx.createLinearGradient(x - 5, -26, x + 5, ay); g.addColorStop(0, far ? c.dark : c.base); g.addColorStop(1, far ? c.extra : c.dark);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .75); ctx.lineWidth = 1; ctx.stroke();
  ellipse(ctx, kx, ky - 1, 2.4, 3.2, rgba(c.light, far ? .12 : .3));
  ctx.beginPath(); ctx.moveTo(ax - 3.4, ay + .6); ctx.quadraticCurveTo(ax, ay - 1.4, ax + 5.4, ay + .6); ctx.lineTo(ax + 5, ay + 2.6 - lift * .2); ctx.lineTo(ax - 3, ay + 2.6 - lift * .2); ctx.closePath();
  ctx.fillStyle = far ? c.dark : c.base; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .7); ctx.lineWidth = .9; ctx.stroke();
  for (let i = 0; i < 3; i++) { const cx = ax - 2 + i * 2.7; ctx.beginPath(); ctx.moveTo(cx - 1, ay + 2.4); ctx.lineTo(cx + .9, ay + 5.2 - lift * .2); ctx.lineTo(cx + 1.5, ay + 2.4); ctx.closePath(); ctx.fillStyle = HORN; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .6); ctx.lineWidth = .6; ctx.stroke(); }
};

/** O corpo: tronco alongado, barriga de placas claras, escamas e a fileira de espinhos de gelo no dorso. */
const body = (ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion): void => {
  scaleMass(ctx, c, -1, -27, 17, 9.4, -.06);
  ctx.beginPath(); ctx.moveTo(-14, -22); ctx.quadraticCurveTo(0, -17.4, 14, -23); ctx.quadraticCurveTo(0, -20.6, -14, -22); ctx.closePath();
  ctx.fillStyle = BELLY; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .5); ctx.lineWidth = .7; ctx.stroke();
  for (let i = 0; i < 6; i++) line(ctx, [[-11 + i * 4.6, -22], [-11 + i * 4.6, -19.6 + (i % 2) * .5]], BELLY_DARK, .8);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = -8 + i * 6 + j * 3, y = -29 + j * 3.6; ctx.beginPath(); ctx.arc(x, y, 1.8, Math.PI, 0); ctx.strokeStyle = rgba(c.extra, .55); ctx.lineWidth = .8; ctx.stroke(); }
  ellipse(ctx, -4, -32, 7, 2.4, rgba(c.light, .55));
  const n = spikeCount(m.wound);
  for (let i = 0; i < n; i++) {
    const x = -14 + i * 4.2, base = -36 + Math.abs(i - 2.5) * .35, h = 5.4 - Math.abs(i - 3) * .55;
    ctx.beginPath(); ctx.moveTo(x - 1.6, base); ctx.lineTo(x + .2, base - h); ctx.lineTo(x + 1.8, base); ctx.closePath();
    ctx.fillStyle = i % 2 ? c.light : c.accent; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .65); ctx.lineWidth = .7; ctx.stroke();
  }
};

/** O pescoço em S e a cabeça: focinho em cunha, dois chifres para trás, olho que brilha e mandíbula que abre no sopro. */
const head = (ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void => {
  const open = breathOpen(m);
  ctx.beginPath(); ctx.moveTo(9, -34); ctx.bezierCurveTo(17, -37, 16, -44, 21, -47); ctx.lineTo(25, -41); ctx.bezierCurveTo(22, -38, 22, -31, 15, -24); ctx.closePath();
  const ng = ctx.createLinearGradient(9, -36, 25, -26); ng.addColorStop(0, c.base); ng.addColorStop(1, c.dark);
  ctx.fillStyle = ng; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .75); ctx.lineWidth = 1.1; ctx.stroke();
  for (let i = 0; i < 3; i++) line(ctx, [[14 + i * 2.4, -35 + i * 2.8], [17 + i * 2.2, -33 + i * 3]], rgba(BELLY, .8), .9);
  // maxilar inferior (abre no sopro) por trás da cabeça
  ctx.save(); ctx.translate(22, -44); ctx.rotate(open * .5);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(11, 1.4); ctx.lineTo(10, 3.6); ctx.lineTo(1.4, 3.2); ctx.closePath();
  ctx.fillStyle = c.dark; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .75); ctx.lineWidth = .9; ctx.stroke();
  if (open > .05) { ctx.beginPath(); ctx.moveTo(1, .8); ctx.lineTo(10, 1.6); ctx.lineTo(9, 3); ctx.closePath(); ctx.fillStyle = MOUTH; ctx.fill(); }
  ctx.restore();
  // crânio e focinho em cunha
  ctx.beginPath(); ctx.moveTo(18, -52); ctx.bezierCurveTo(23, -55, 31, -53, 34, -47); ctx.lineTo(33, -45.4); ctx.lineTo(22, -44); ctx.bezierCurveTo(18, -45, 16, -49, 18, -52); ctx.closePath();
  const hg = ctx.createLinearGradient(18, -54, 33, -44); hg.addColorStop(0, c.light); hg.addColorStop(.5, c.base); hg.addColorStop(1, c.dark);
  ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .8); ctx.lineWidth = 1.1; ctx.stroke();
  ellipse(ctx, 32, -48.4, .9, .6, OUTLINE);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(24 + i * 3, -44.2); ctx.lineTo(24.8 + i * 3, -42.2 + open * .6); ctx.lineTo(25.8 + i * 3, -44.2); ctx.closePath(); ctx.fillStyle = HORN; ctx.fill(); }
  const flare = .75 + .25 * Math.sin(time * 2.6);
  ellipse(ctx, 25, -49.6, 2.2, 1.6, rgba(c.accent, .4 * flare)); ellipse(ctx, 25.4, -49.6, 1.1, 1, rgba(c.eye, flare));
  line(ctx, [[22, -51.4], [26, -51.8], [29, -50.6]], rgba(c.extra, .9), 1);
  // dois chifres para trás
  for (const [dx, dy, len] of [[0, 0, 1], [-3, 1.6, .7]] as const) {
    ctx.beginPath(); ctx.moveTo(19 + dx, -52 + dy); ctx.bezierCurveTo(14 + dx, -55 + dy, 10 + dx - len * 2, -59 + dy, 6 + dx - len * 3, -59.4 + dy); ctx.bezierCurveTo(10 + dx - len, -56 + dy, 14 + dx, -53 + dy, 21 + dx, -50.4 + dy); ctx.closePath();
    ctx.fillStyle = HORN; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .7); ctx.lineWidth = .8; ctx.stroke();
    line(ctx, [[17 + dx, -53 + dy], [11 + dx, -57 + dy]], HORN_DARK, .7);
  }
};

/** O cone de geada à frente do focinho: grãos que nascem na boca e se abrem com a distância; cresce com `breathOpen`. */
const breath = (ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void => {
  const k = breathOpen(m);
  if (k < .05) return;
  const mouthX = 34, mouthY = -45;
  ctx.beginPath(); ctx.moveTo(mouthX, mouthY); ctx.lineTo(mouthX + 10 + k * 26, mouthY - 3 - k * 11); ctx.lineTo(mouthX + 10 + k * 26, mouthY + 3 + k * 11); ctx.closePath();
  ctx.fillStyle = rgba(c.accent, .22 * k); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const t = (time * .9 + i * .113 + m.seed) % 1, x = mouthX + 4 + t * (8 + k * 26), spread = t * (3 + k * 11), y = mouthY + Math.sin(i * 2.7 + m.seed * 9) * spread;
    ellipse(ctx, x, y, 1.6 + t * 1.8, 1.2 + t * 1.4, rgba(i % 2 ? "#ffffff" : c.light, (.9 - t * .7) * k));
  }
};

/** O Dragão de Gelo Jovem inteiro, sem moldura nem sombra: `m` traz a passada, o preparo do sopro e o ferimento (testável parte por parte). */
export const drawIceDragon = (ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void => {
  const beat = wingBeat(time, m), s = Math.sin(m.phase) * m.moving, bob = Math.sin(time * 2 + m.seed * 4) * 1.2 - 1.6 - Math.abs(beat) * .6;
  ellipse(ctx, 0, 1, 20, 3.2, rgba(c.accent, .22));
  ctx.save(); ctx.translate(0, bob);
  wing(ctx, c, -beat * .7, true, wingTears(m.wound), -5);
  tail(ctx, c, time, m);
  leg(ctx, c, -8, -s, true); leg(ctx, c, 6, s, true);
  body(ctx, c, m);
  leg(ctx, c, -6, s, false); leg(ctx, c, 8, -s, false);
  head(ctx, c, time, m);
  wing(ctx, c, beat, false, wingTears(m.wound), 2);
  breath(ctx, c, time, m);
  ctx.restore();
};

export function renderIceDragonCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "ice-dragon", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawIceDragon(surface, colors, t, motion), 18);
}
