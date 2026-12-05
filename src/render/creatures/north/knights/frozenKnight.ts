/**
 * Cavaleiro Congelado (Norte, ADR 0219): um cavaleiro de armadura preso no gelo. Elmo de viseira com uma fenda azul que brilha e um penacho de cristais, ombreiras grandes, peitoral com uma
 * rachadura de gelo, uma espada longa de gelo na mão direita e, na esquerda, o escudo redondo com um brasão rachado. Pernas de placas que andam com a passada (`stride`), capa rasgada atrás
 * e geada que sobe da armadura. Ferido, a armadura racha (mais rachaduras) e perde pedaços de geada. O desenho não decide dano nem escudo (o escudo é regra do jogo, em `knightShield`).
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#8fa6bd", light: "#e6f4ff", dark: "#3d526b", accent: "#6fd0ff", eye: "#d9f6ff", extra: "#1d2c40" };
const MAX_HP = 400;
const STEEL = "#c3d3e2", CAPE = "#34506f", FROST = "#f2fbff";

/** O passo: -1 a 1, a perna da frente quando positivo. */
export function stride(m: Pick<CreatureMotion, "phase" | "moving">): number { return m.moving * Math.sin(m.phase); }

/** Quantas rachaduras a armadura tem: nenhuma intacto, até 3 quase destruído. */
export function crackCount(wound: number): number { return wound < .25 ? 0 : Math.min(3, Math.ceil(wound * 3)); }

function line(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, color: string, width: number): void {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineCap = "butt";
}

/** Placa de armadura: polígono com gradiente claro→escuro e contorno. */
function plate(ctx: CanvasRenderingContext2D, c: Palette, pts: ReadonlyArray<readonly [number, number]>, from: readonly [number, number], to: readonly [number, number]): void {
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  const g = ctx.createLinearGradient(from[0], from[1], to[0], to[1]); g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.dark);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
}

/** Capa rasgada atrás do corpo, que balança com a passada. */
function cape(ctx: CanvasRenderingContext2D, time: number, m: CreatureMotion): void {
  const sway = Math.sin(time * 1.8 + m.seed) * 1.6 + stride(m) * 2;
  ctx.beginPath(); ctx.moveTo(-10, -44);
  ctx.bezierCurveTo(-15 + sway, -34, -14 + sway, -18, -11 + sway, -9);
  ctx.quadraticCurveTo(-6 + sway, -12, -2 + sway, -7); ctx.quadraticCurveTo(3 + sway, -12, 7 + sway, -8);
  ctx.quadraticCurveTo(12 + sway, -13, 13 + sway, -22);
  ctx.bezierCurveTo(14 + sway, -34, 11, -41, 10, -44); ctx.closePath();
  ctx.fillStyle = rgba(CAPE, .95); ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .6); ctx.lineWidth = 1; ctx.stroke();
  ctx.strokeStyle = rgba(FROST, .55); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-11 + sway, -12); ctx.quadraticCurveTo(-6 + sway, -15, -2 + sway, -10); ctx.quadraticCurveTo(3 + sway, -15, 7 + sway, -11); ctx.stroke();
}

/** Uma perna de placas: coxa, joelho e bota; `lift` ergue o pé da frente. */
function leg(ctx: CanvasRenderingContext2D, c: Palette, side: number, swing: number): void {
  const x = side * 5.2, lift = Math.max(0, swing * side) * 3.4, fwd = swing * side * 2.2;
  plate(ctx, c, [[x - 3.2, -22], [x + 3.2, -22], [x + 2.8 + fwd * .3, -12], [x - 2.8 + fwd * .3, -12]], [x, -22], [x, -12]);
  ellipse(ctx, x + fwd * .3, -12, 3.4, 2.2, rgba(c.light, .85));
  plate(ctx, c, [[x - 2.6 + fwd * .3, -11], [x + 2.6 + fwd * .3, -11], [x + 3.6 + fwd, -3 - lift], [x - 3.6 + fwd, -3 - lift]], [x, -11], [x, -3]);
  plate(ctx, c, [[x - 4 + fwd, -3 - lift], [x + 4.4 + fwd, -3 - lift], [x + 5 + fwd, -.6 - lift], [x - 4.4 + fwd, -.6 - lift]], [x, -3], [x, 0]);
}

/** O tronco: peitoral com rachadura de gelo, cinto e saia de placas. */
function torso(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  plate(ctx, c, [[-9, -23], [9, -23], [11, -26], [-11, -26]], [-9, -26], [9, -23]);
  plate(ctx, c, [[0, -48], [12, -43], [10, -26], [-10, -26], [-12, -43]], [-9, -48], [9, -26]);
  line(ctx, [[0, -46], [0, -27]], rgba(c.dark, .55), .9);
  line(ctx, [[-10, -38], [0, -34], [10, -38]], rgba(c.light, .8), .9);
  line(ctx, [[-3, -44], [-1.4, -38], [-4, -33], [-2, -28]], rgba(c.accent, .9), 1.1);
  ellipse(ctx, 0, -35.5, 3.6, 3.2, rgba(c.accent, .22 + .12 * Math.sin(time * 2.4 + m.seed)));
  for (const [x, y] of [[-7, -41], [7, -41], [-6, -29], [6, -29]] as const) ellipse(ctx, x, y, 1.1, 1.1, rgba(c.light, .95));
  ellipse(ctx, 0, -46.4, 6.4, 2, rgba(STEEL, .9));
  for (let i = 0; i < crackCount(m.wound); i++) line(ctx, [[5 + i * 1.4, -46 + i * 3], [3 - i, -39], [6 - i * 1.4, -31]], rgba(c.extra, .9), 1.1);
}

/** Ombreira grande e braço; a espada na direita (`side` 1), o escudo na esquerda (`side` -1). */
function shoulder(ctx: CanvasRenderingContext2D, c: Palette, side: number): void {
  const g = ctx.createRadialGradient(side * 12 - 1.2, -45, .5, side * 12, -43.4, 7.4);
  g.addColorStop(0, c.light); g.addColorStop(.6, c.base); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.ellipse(side * 12.6, -43.6, 6.6, 5, side * .3, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.1; ctx.stroke();
  line(ctx, [[side * 8, -45.4], [side * 12, -47], [side * 16.4, -44]], rgba(c.accent, .8), 1);
  ellipse(ctx, side * 16.4, -33, 2.6, 2.2, rgba(c.light, .9));
  ctx.strokeStyle = rgba(FROST, .8); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(side * 9.6, -47.6); ctx.quadraticCurveTo(side * 12.6, -50.4, side * 15.4, -47.4); ctx.stroke();
}

/** O escudo redondo no braço esquerdo, com o brasão rachado. */
function shield(ctx: CanvasRenderingContext2D, c: Palette, time: number): void {
  const x = -17, y = -30, bob = Math.sin(time * 1.6) * .5;
  const g = ctx.createRadialGradient(x - 2, y - 3 + bob, 1, x, y + bob, 11);
  g.addColorStop(0, c.light); g.addColorStop(.55, c.base); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.ellipse(x, y + bob, 8.6, 11, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();
  ctx.strokeStyle = rgba(STEEL, .9); ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y + bob, 6.4, 8.8, 0, 0, Math.PI * 2); ctx.stroke();
  line(ctx, [[x, y - 7 + bob], [x - 1.4, y - 2 + bob], [x + 1.2, y + 2 + bob], [x, y + 7 + bob]], rgba(c.accent, .95), 1.2);
  line(ctx, [[x - 4.4, y + bob], [x - 1.4, y - 2 + bob], [x + 4.2, y - 1 + bob]], rgba(c.extra, .7), .9);
  ellipse(ctx, x, y + bob, 2.4, 2.4, rgba(c.accent, .6));
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .3; ellipse(ctx, x + Math.cos(a) * 7.6, y + bob + Math.sin(a) * 10, .9, .9, rgba(STEEL, .95)); }
}

/** A espada longa de gelo na mão direita: sobe um pouco a cada passo. */
function sword(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion): void {
  const lift = stride(m) * 2, hx = 17, hy = -31 - lift;
  plate(ctx, c, [[hx - 1.2, hy], [hx + 1.2, hy], [hx + 1, hy - 26], [hx, hy - 31], [hx - 1, hy - 26]], [hx, hy], [hx, hy - 30]);
  line(ctx, [[hx, hy - 3], [hx, hy - 27]], rgba("#ffffff", .85), .8);
  line(ctx, [[hx - 4, hy + .6], [hx + 4, hy + .6]], rgba(STEEL, 1), 2);
  ellipse(ctx, hx, hy + 3, 1.5, 2.2, rgba(c.extra, 1));
}

/** O elmo de viseira com fenda azul e o penacho de cristais. */
function helm(ctx: CanvasRenderingContext2D, c: Palette, time: number): void {
  plate(ctx, c, [[0, -60], [7, -57], [8, -49], [5, -45], [-5, -45], [-8, -49], [-7, -57]], [-6, -60], [6, -45]);
  const flare = .75 + .25 * Math.sin(time * 2.2);
  line(ctx, [[-5.4, -52], [5.4, -52]], rgba(c.extra, 1), 2.6);
  line(ctx, [[-4.6, -52], [4.6, -52]], rgba(c.eye, flare), 1.3);
  ellipse(ctx, 0, -52, 7, 2.2, rgba(c.accent, .24 * flare));
  line(ctx, [[0, -59], [0, -46]], rgba(c.dark, .5), .9);
  for (const side of [-1, 1]) ellipse(ctx, side * 5.8, -48, 1.6, 2.6, rgba(c.light, .75));
  ctx.strokeStyle = rgba(c.dark, .7); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-6, -55.6); ctx.quadraticCurveTo(0, -57.6, 6, -55.6); ctx.stroke();
  for (const [x, h, lean] of [[-2.6, 3.4, -1.6], [0, 5, 0], [2.6, 3.4, 1.6]] as const)
    plate(ctx, c, [[x - 1.1, -59.4], [x + 1.1, -59.4], [x + lean, -59.4 - h]], [x, -59], [x, -59.4 - h]);
}

/** Geada que sobe da armadura: grãos que nascem e somem, cada um num ponto do seu ciclo. */
function frost(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const n = m.wound > .6 ? 2 : 4;
  for (let i = 0; i < n; i++) {
    const k = (time * .4 + i * .25 + m.seed) % 1;
    ellipse(ctx, Math.sin(i * 2.6 + m.seed) * 13, -22 - k * 28, 1.2 - k * .6, 1 - k * .5, rgba(i % 2 ? FROST : c.accent, .9 - k * .85));
  }
}

/** O Cavaleiro Congelado inteiro, sem moldura nem sombra: `m` traz a passada e o ferimento (testável parte por parte). */
export function drawFrozenKnight(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const s = stride(m), bob = Math.abs(s) * -1.1;
  ellipse(ctx, 0, 1, 14, 2.6, rgba(c.accent, .24));
  cape(ctx, time, m);
  leg(ctx, c, -1, -s); leg(ctx, c, 1, s);
  ctx.save(); ctx.translate(0, bob);
  torso(ctx, c, time, m);
  shield(ctx, c, time);
  sword(ctx, c, m);
  shoulder(ctx, c, -1); shoulder(ctx, c, 1);
  helm(ctx, c, time);
  frost(ctx, c, time, m);
  ctx.restore();
}

export function renderFrozenKnightCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "frozen-knight", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawFrozenKnight(surface, colors, t, motion), 18);
}
