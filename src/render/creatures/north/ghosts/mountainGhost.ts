/**
 * Fantasma da Montanha (Norte, ADR 0217): um espírito de lençol de névoa com capuz. O corpo é um manto pálido que termina em franjas rasgadas e ondula (só o tempo e a passada decidem a
 * onda), a cabeça é um capuz vazio com dois olhos azuis que brilham, os braços são fios longos e finos que se estendem para a frente e há lascas de gelo e névoa soltas em volta. Ferido, o manto
 * ganha rasgos e as franjas encurtam. O desenho NÃO decide a opacidade: quem esmaece é `renderRegionalCreature` (campo `fade`). Não decide dano, golpe nem intangibilidade.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#d6e4f2", light: "#fbfdff", dark: "#7f9bbd", accent: "#7fd4ff", eye: "#bff3ff", extra: "#3c5a82" };
const MAX_HP = 150;
const HOLLOW = "#16243d", MIST = "#e8f4ff";
/** Quantas franjas rasgadas tem a barra do manto, intacto. */
export const HEM_STRANDS = 6;

/** Quantas franjas ainda aparecem: perde até duas com o ferimento (de 0 a 1). */
export function hemCount(wound: number): number { return HEM_STRANDS - Math.min(2, Math.floor(wound * 3)); }

/** O quanto o manto ondula de lado: a passada (`phase`) e o tempo, sempre a mesma conta para o mesmo instante. */
export function drift(time: number, m: Pick<CreatureMotion, "phase" | "moving" | "seed">): number { return Math.sin(time * 1.7 + m.seed) * 1.4 + Math.sin(m.phase) * 1.6 * m.moving; }

function strand(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, color: string, width: number): void {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(pts[0]![0], pts[0]![1]);
  for (let i = 1; i + 1 < pts.length; i += 2) ctx.quadraticCurveTo(pts[i]![0], pts[i]![1], pts[i + 1]![0], pts[i + 1]![1]);
  ctx.stroke(); ctx.lineCap = "butt";
}

/** Névoa aos pés: voltas de curva que sobem e se desfazem no lugar da sombra. */
function groundMist(ctx: CanvasRenderingContext2D, c: Palette, time: number, seed: number): void {
  ellipse(ctx, 0, 1, 14, 2.8, rgba(c.accent, .22));
  for (let i = 0; i < 4; i++) {
    const a = time * .7 + seed + i * 1.9, x = Math.cos(a) * 8, y = -2 - i * 2.4;
    strand(ctx, [[x - 8, y], [x, y - 3], [x + 8, y + 1]], rgba(i % 2 ? MIST : c.accent, .42 - i * .07), 1.6 - i * .25);
  }
}

/** O manto: do capuz até a barra, com a onda de lado e as franjas rasgadas embaixo. */
function robe(ctx: CanvasRenderingContext2D, c: Palette, d: number, time: number, m: CreatureMotion): void {
  const n = hemCount(m.wound), left = -14 + d * .6, right = 14 + d * .6;
  ctx.beginPath();
  ctx.moveTo(-6 + d * .2, -48);
  ctx.bezierCurveTo(-15 + d * .3, -44, left - 2, -30, left, -12);
  for (let i = 0; i < n; i++) {
    const x0 = left + (right - left) * i / n, x1 = left + (right - left) * (i + 1) / n;
    const wob = Math.sin(time * 2.1 + i * 1.3 + m.seed) * 2.2, drop = 4 + (i % 3) * 3.2 + wob;
    ctx.quadraticCurveTo((x0 + x1) / 2, -4 + drop, x1, -12 + (i % 2) * 2);
  }
  ctx.bezierCurveTo(right + 2, -30, 15 + d * .3, -44, 6 + d * .2, -48);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -50, 0, -2);
  g.addColorStop(0, c.light); g.addColorStop(.45, c.base); g.addColorStop(1, rgba(c.dark, .78));
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .55); ctx.lineWidth = 1.1; ctx.stroke();
  // Dobras do pano, claras e escuras, que seguem a onda.
  strand(ctx, [[-4 + d * .3, -42], [-8 + d * .5, -26], [-6 + d * .6, -10]], rgba(c.dark, .5), 1);
  strand(ctx, [[4 + d * .3, -42], [8 + d * .5, -27], [6 + d * .6, -11]], rgba(c.light, .75), 1);
  strand(ctx, [[0 + d * .3, -40], [1 + d * .5, -24], [0 + d * .6, -8]], rgba(c.extra, .35), .9);
  // Rasgos do ferimento: cortes escuros no manto.
  if (m.wound > .25) for (let i = 0; i < Math.ceil(m.wound * 3); i++) strand(ctx, [[-8 + i * 7 + d * .4, -34 + i * 2], [-5 + i * 6 + d * .5, -28], [-8 + i * 7 + d * .5, -20]], rgba(HOLLOW, .6), 1.3);
}

/** Um braço de fio de névoa que se estende para a frente; `reach` (0 a 1) o estica quando o fantasma persegue. */
function arm(ctx: CanvasRenderingContext2D, c: Palette, side: number, d: number, reach: number, time: number): void {
  const sx = side * 11 + d * .5, sy = -38, sway = Math.sin(time * 2.4 + side * 1.3) * 1.8;
  const ex = side * (21 + reach * 6) + d, ey = -26 - reach * 10 + sway;
  strand(ctx, [[sx, sy], [side * 19 + d * .8, sy + 8 + sway], [ex, ey]], rgba(c.base, .92), 3.1);
  strand(ctx, [[sx, sy], [side * 19 + d * .8, sy + 8 + sway], [ex, ey]], rgba(c.light, .8), 1.2);
  // Três dedos finos na ponta.
  for (let i = -1; i <= 1; i++) strand(ctx, [[ex, ey], [ex + side * 2.4, ey + 1.4 + i * 1.6], [ex + side * (4 + Math.abs(i)), ey + 3.2 + i * 2.8]], rgba(c.light, .85), .8);
}

/** O capuz com o rosto vazio e os dois olhos azuis que brilham. */
function hood(ctx: CanvasRenderingContext2D, c: Palette, d: number, time: number): void {
  ctx.beginPath();
  ctx.moveTo(-9 + d * .2, -44);
  ctx.bezierCurveTo(-11 + d * .2, -54, -5 + d * .2, -61, 0 + d * .2, -61);
  ctx.bezierCurveTo(5 + d * .2, -61, 11 + d * .2, -54, 9 + d * .2, -44);
  ctx.bezierCurveTo(5 + d * .2, -46, -5 + d * .2, -46, -9 + d * .2, -44);
  ctx.closePath();
  const g = ctx.createRadialGradient(-2, -56, 1, 0, -52, 12);
  g.addColorStop(0, c.light); g.addColorStop(.6, c.base); g.addColorStop(1, c.dark);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .55); ctx.lineWidth = 1; ctx.stroke();
  // O rosto: uma boca de sombra e duas órbitas vazias.
  ellipse(ctx, d * .2, -51.5, 6.2, 5.4, rgba(HOLLOW, .92));
  ellipse(ctx, d * .2, -46.6, 2.2, 1.5, rgba(HOLLOW, .85));
  for (const side of [-1, 1]) {
    const flare = .7 + .3 * Math.sin(time * 2.8 + side * 1.1);
    ellipse(ctx, side * 2.7 + d * .2, -52.2, 2.8, 2, rgba(c.accent, .4 * flare));
    ellipse(ctx, side * 2.7 + d * .2, -52.2, 1.3, 1.5, rgba(c.eye, flare));
  }
  strand(ctx, [[-8 + d * .2, -50], [-10 + d * .2, -46], [-9 + d * .2, -42]], rgba(c.light, .7), .9);
}

/** Lascas de gelo e fiapos de névoa soltos em volta: ficam onde o tempo os põe, sem sortear nada. */
function drifters(ctx: CanvasRenderingContext2D, c: Palette, time: number, seed: number): void {
  for (let i = 0; i < 5; i++) {
    const k = (time * .35 + i * .2 + seed) % 1, x = Math.sin(i * 2.1 + seed + time * .6) * (14 + (i % 2) * 5), y = -14 - k * 38;
    ellipse(ctx, x, y, 1.3 - k * .6, 1 - k * .4, rgba(i % 2 ? c.eye : MIST, .85 - k * .8));
  }
}

/** O Fantasma da Montanha inteiro, sem moldura nem sombra: `m` traz a passada, o preparo e o ferimento (testável parte por parte). */
export function drawMountainGhost(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const bob = Math.sin(time * 2 + m.seed) * 1.3 - 2.4, d = drift(time, m);
  ctx.save(); ctx.translate(0, bob);
  groundMist(ctx, c, time, m.seed);
  arm(ctx, c, -1, d, m.moving, time);
  robe(ctx, c, d, time, m);
  hood(ctx, c, d, time);
  arm(ctx, c, 1, d, m.moving, time);
  drifters(ctx, c, time, m.seed);
  ctx.restore();
}

export function renderMountainGhostCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "mountain-ghost", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawMountainGhost(surface, colors, t, motion), 18);
}
