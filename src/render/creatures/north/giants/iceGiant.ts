/**
 * Gigante de Gelo (Norte, ADR 0222): um brutamontes de gelo azulado e pelo branco. Cabeça pesada de testa saliente com olhos que brilham, barba de pingentes, coroa de dois chifres de gelo,
 * peito largo com uma rachadura, saia de pele rasgada presa por um cinto de ossos com uma caveira, braços enormes de punhos com espinhos de gelo e pernas grossas de botas de pele que andam com a passada
 * (`lumber`). No preparo do arremesso (`m.bite`) o braço esquerdo ergue por cima da cabeça um bloco de gelo que cresce; o direito se fecha. Ferido, racha mais e perde pingentes da barba e espinhos dos punhos.
 * O desenho não decide dano, arremesso nem pisão.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { ellipse, rgba } from "../../../draw.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";

export const CREATURE_PALETTE: Palette = { base: "#7fa4c4", light: "#e3f3ff", dark: "#2f4d6e", accent: "#7fdcff", eye: "#eafcff", extra: "#16273b" };
const MAX_HP = 470;
const FUR = "#eef3f6", FUR_DARK = "#aebccb", BONE = "#efe6c8", BONE_DARK = "#b3a27a", LEATHER = "#5a4630";
/** Quantos pingentes a barba tem, intacta. */
export const BEARD_ICICLES = 6;
/** Quantos espinhos de gelo tem cada punho, intacto. */
export const KNUCKLE_SPIKES = 3;

/** O passo: -1 a 1, a perna da frente quando positivo. */
export function stride(m: Pick<CreatureMotion, "phase" | "moving">): number { return m.moving * Math.sin(m.phase); }
/** Quantos pingentes ainda pendem da barba: perde até três com o ferimento (de 0 a 1). */
export function icicleCount(wound: number): number { return BEARD_ICICLES - Math.min(3, Math.floor(wound * 4)); }
/** Quantos espinhos ainda tem cada punho: perde até dois. */
export function spikeCount(wound: number): number { return KNUCKLE_SPIKES - Math.min(2, Math.floor(wound * 3)); }
/** O quanto o bloco já cresceu nas mãos: 0 sem arremesso a 1 pronto para voar (o preparo). */
export function blockRise(m: Pick<CreatureMotion, "bite">): number { return Math.max(0, Math.min(1, m.bite)); }

function line(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, color: string, width: number): void {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineCap = "butt";
}

/** Massa de gelo: elipse com gradiente claro→escuro e contorno. */
function mass(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, rx: number, ry: number, rot = 0): void {
  const g = ctx.createRadialGradient(x - rx * .35, y - ry * .45, 1, x, y, Math.max(rx, ry) * 1.1);
  g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .75); ctx.lineWidth = 1.1; ctx.stroke();
}

/** Uma perna grossa: coxa, joelho e bota de pele; `swing` anda com a passada. */
function leg(ctx: CanvasRenderingContext2D, c: Palette, side: number, swing: number): void {
  const x = side * 7, fwd = swing * side * 2.6, lift = Math.max(0, swing * side) * 3;
  mass(ctx, c, x + fwd * .3, -17, 5.6, 9);
  ctx.beginPath(); ctx.moveTo(x - 6.4 + fwd, -9 - lift); ctx.bezierCurveTo(x - 7.6 + fwd, -4 - lift, x - 7 + fwd, 0 - lift, x - 3 + fwd, -.4 - lift);
  ctx.quadraticCurveTo(x + 2 + fwd, 1.4 - lift, x + 7 + fwd, -.4 - lift); ctx.bezierCurveTo(x + 8 + fwd, -4 - lift, x + 7 + fwd, -8 - lift, x + 6 + fwd, -9 - lift); ctx.closePath();
  ctx.fillStyle = FUR; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .7); ctx.lineWidth = 1; ctx.stroke();
  for (let i = 0; i < 3; i++) line(ctx, [[x - 5 + i * 5 + fwd, -8.4 - lift], [x - 4 + i * 5 + fwd, -3 - lift]], FUR_DARK, 1);
}

/** O tronco: peito largo com uma rachadura, ombros caídos, saia de pele com barra rasgada e cinto de ossos com caveira. */
function torso(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion): void {
  ctx.beginPath(); ctx.moveTo(-14, -40); ctx.bezierCurveTo(-18, -34, -16, -26, -12, -22); ctx.lineTo(12, -22); ctx.bezierCurveTo(16, -26, 18, -34, 14, -40);
  ctx.quadraticCurveTo(0, -45, -14, -40); ctx.closePath();
  const g = ctx.createLinearGradient(-14, -44, 14, -22); g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.dark);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .8); ctx.lineWidth = 1.2; ctx.stroke();
  ellipse(ctx, -5, -36, 5.4, 3.4, rgba(c.light, .7)); ellipse(ctx, 6, -35, 5, 3.2, rgba(c.light, .45));
  line(ctx, [[1, -41], [-1, -35], [2, -30], [0, -25]], rgba(c.extra, .9), 1.1);
  line(ctx, [[1.8, -41], [-.2, -35], [2.8, -30], [.8, -25]], rgba(c.light, .6), .6);
  if (m.wound > .3) line(ctx, [[-9, -37], [-6, -32], [-9, -28]], rgba(c.extra, .85), 1);
  if (m.wound > .6) line(ctx, [[8, -38], [10, -32], [7, -27]], rgba(c.extra, .85), 1);
  // saia de pele
  ctx.beginPath(); ctx.moveTo(-13, -24); ctx.quadraticCurveTo(-14, -16, -12, -11); ctx.lineTo(-8, -13); ctx.lineTo(-4, -9.5); ctx.lineTo(0, -13); ctx.lineTo(4, -9.5); ctx.lineTo(8, -13); ctx.lineTo(12, -11);
  ctx.quadraticCurveTo(14, -16, 13, -24); ctx.closePath(); ctx.fillStyle = FUR; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .7); ctx.lineWidth = 1; ctx.stroke();
  for (let i = 0; i < 4; i++) line(ctx, [[-9 + i * 6, -23], [-9.6 + i * 6, -14]], FUR_DARK, .9);
  // cinto de ossos com caveira
  ctx.fillStyle = LEATHER; ctx.fillRect(-13, -26, 26, 3.2); ctx.strokeStyle = rgba(OUTLINE, .8); ctx.lineWidth = .9; ctx.strokeRect(-13, -26, 26, 3.2);
  for (const x of [-9, -4.6, 4.6, 9]) { ellipse(ctx, x, -24.4, 1.2, 1.8, BONE); }
  ctx.beginPath(); ctx.ellipse(0, -24.4, 3.2, 3.4, 0, 0, Math.PI * 2); ctx.fillStyle = BONE; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .8); ctx.lineWidth = .8; ctx.stroke();
  ellipse(ctx, -1.2, -25, .8, .9, OUTLINE); ellipse(ctx, 1.2, -25, .8, .9, OUTLINE); line(ctx, [[-1.2, -22.8], [1.2, -22.8]], BONE_DARK, .6);
}

/** O braço direito, caído, de punho fechado com espinhos de gelo. */
function fist(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, swing: number): void {
  const sway = swing * 2;
  mass(ctx, c, 17, -33, 6, 5.4);
  ctx.beginPath(); ctx.moveTo(15, -35); ctx.bezierCurveTo(24, -33, 25 + sway, -26, 24 + sway, -19); ctx.lineTo(17 + sway, -18); ctx.bezierCurveTo(18, -25, 14, -29, 11, -32); ctx.closePath();
  const g = ctx.createLinearGradient(12, -35, 25, -18); g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.dark);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .75); ctx.lineWidth = 1.1; ctx.stroke();
  mass(ctx, c, 21 + sway, -16.4, 5.4, 4.8);
  for (let i = 0; i < spikeCount(m.wound); i++) { const x = 17.4 + sway + i * 3.4; ctx.beginPath(); ctx.moveTo(x - 1.4, -19.8); ctx.lineTo(x + .2, -24.4); ctx.lineTo(x + 1.6, -19.8); ctx.closePath(); ctx.fillStyle = c.light; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .7); ctx.lineWidth = .7; ctx.stroke(); }
}

/** O braço esquerdo: caído quando calmo, sobe por cima da cabeça no arremesso, sustentando o bloco que cresce com `blockRise`. */
function throwingArm(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const k = blockRise(m), hx = -20 + k * 14, hy = -18 - k * 22;
  mass(ctx, c, -17, -33, 6, 5.4);
  ctx.beginPath(); ctx.moveTo(-15, -35); ctx.bezierCurveTo(-23 + k * 3, -34 - k * 6, hx - 3, hy + 6, hx - 2, hy + 1); ctx.lineTo(hx + 4, hy + 2); ctx.bezierCurveTo(hx + 2, hy + 10, -12, -30 - k * 3, -11, -32); ctx.closePath();
  const g = ctx.createLinearGradient(-14, -35, hx, hy); g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.dark);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .75); ctx.lineWidth = 1.1; ctx.stroke();
  mass(ctx, c, hx + 1, hy, 5.2, 4.6);
  if (k > .05) {
    // O bloco de gelo cresce: facetas, um brilho e uma rachadura.
    const r = 4 + k * 5, bx = hx + 1, by = hy - r - 2;
    ctx.beginPath(); ctx.moveTo(bx - r, by + r * .4); ctx.lineTo(bx - r * .6, by - r * .8); ctx.lineTo(bx + r * .3, by - r); ctx.lineTo(bx + r, by - r * .2); ctx.lineTo(bx + r * .7, by + r * .8); ctx.lineTo(bx - r * .4, by + r); ctx.closePath();
    const bg = ctx.createLinearGradient(bx - r, by - r, bx + r, by + r); bg.addColorStop(0, c.light); bg.addColorStop(.5, c.accent); bg.addColorStop(1, c.base);
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .8); ctx.lineWidth = 1.1; ctx.stroke();
    line(ctx, [[bx - r * .5, by - r * .5], [bx + r * .1, by - r * .1], [bx - r * .1, by + r * .5]], rgba(c.extra, .6), .8);
    ellipse(ctx, bx - r * .3, by - r * .45, r * .25, r * .16, rgba("#ffffff", .75 * (.7 + .3 * Math.sin(time * 5))));
  }
}

/** A cabeça: testa saliente, olhos de brilho azul, barba de pingentes e a coroa de dois chifres de gelo. */
function head(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  ctx.beginPath(); ctx.moveTo(-8, -50); ctx.bezierCurveTo(-9, -58, 9, -58, 8, -50); ctx.bezierCurveTo(9, -44, 4, -41, 0, -41); ctx.bezierCurveTo(-4, -41, -9, -44, -8, -50); ctx.closePath();
  const g = ctx.createRadialGradient(-2, -54, 1, 0, -50, 11); g.addColorStop(0, c.light); g.addColorStop(.6, c.base); g.addColorStop(1, c.dark);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .8); ctx.lineWidth = 1.2; ctx.stroke();
  // sobrancelha pesada e olhos
  ctx.beginPath(); ctx.moveTo(-8, -52); ctx.quadraticCurveTo(-4, -55, 0, -53); ctx.quadraticCurveTo(4, -55, 8, -52); ctx.lineTo(8, -50.4); ctx.quadraticCurveTo(0, -52, -8, -50.4); ctx.closePath();
  ctx.fillStyle = rgba(c.extra, .9); ctx.fill();
  const flare = .75 + .25 * Math.sin(time * 2.4);
  for (const side of [-1, 1]) { ellipse(ctx, side * 3.6, -49.4, 2.2, 1.6, rgba(c.accent, .35 * flare)); ellipse(ctx, side * 3.6, -49.4, 1.1, .9, rgba(c.eye, flare)); }
  line(ctx, [[0, -49], [-.8, -46.4], [.8, -45.6]], rgba(c.dark, .8), .9);
  // barba de pingentes
  const n = icicleCount(m.wound);
  for (let i = 0; i < n; i++) {
    const x = -7 + (14 * i) / Math.max(1, BEARD_ICICLES - 1), len = 5 + (i % 3) * 2.6 + Math.sin(time * 1.2 + i) * .5;
    ctx.beginPath(); ctx.moveTo(x - 1.3, -43.6); ctx.quadraticCurveTo(x - .2, -43.6 + len * .6, x + .1, -43.6 + len); ctx.quadraticCurveTo(x + .8, -43.6 + len * .5, x + 1.3, -43.6); ctx.closePath();
    ctx.fillStyle = rgba(i % 2 ? c.light : c.accent, .95); ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .55); ctx.lineWidth = .6; ctx.stroke();
  }
  // coroa de dois chifres de gelo
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 5.4, -56); ctx.bezierCurveTo(side * 9, -58, side * 11, -61, side * 10.4, -64.4); ctx.bezierCurveTo(side * 8.4, -62.6, side * 7, -60.4, side * 3.6, -57.4); ctx.closePath();
    ctx.fillStyle = c.light; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .75); ctx.lineWidth = .9; ctx.stroke();
  }
  line(ctx, [[-3, -56.4], [0, -58.6], [3, -56.4]], rgba(c.accent, .8), 1.2);
}

/** Geada que sobe do corpo: grãos que nascem e somem, cada um num ponto do seu ciclo. */
function frost(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const n = m.wound > .6 ? 2 : 4;
  for (let i = 0; i < n; i++) {
    const k = (time * .35 + i * .25 + m.seed) % 1;
    ellipse(ctx, Math.sin(i * 2.4 + m.seed) * 15, -18 - k * 30, 1.3 - k * .6, 1 - k * .5, rgba(i % 2 ? FUR : c.accent, .9 - k * .85));
  }
}

/** O Gigante de Gelo inteiro, sem moldura nem sombra: `m` traz a passada, o preparo do arremesso e o ferimento (testável parte por parte). */
export function drawIceGiant(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const s = stride(m), bob = Math.abs(s) * -1.2;
  ellipse(ctx, 0, 1, 18, 3.2, rgba(c.accent, .24));
  leg(ctx, c, -1, -s); leg(ctx, c, 1, s);
  ctx.save(); ctx.translate(0, bob);
  throwingArm(ctx, c, m, time);
  torso(ctx, c, m);
  fist(ctx, c, m, s);
  head(ctx, c, time, m);
  frost(ctx, c, time, m);
  ctx.restore();
}

export function renderIceGiantCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  // Com a folha 3D carregada (ADR 0224) o gigante é o sprite; sem ela (carregando, falha de rede, testes em Node) vale o desenho por código abaixo.
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "ice-giant", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawIceGiant(surface, colors, t, motion), 18);
}
