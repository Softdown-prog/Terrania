/**
 * Golem de Neve (Norte, ADR 0213): três bolas de neve compacta empilhadas (quadril, peito e cabeça), com placas de gelo azul nos ombros e nas costas, pedras presas no corpo,
 * olhos fundos que brilham em azul-gelo e um núcleo de gelo que pulsa numa rachadura do peito. Andando, os dois pés de bloco se alternam, pesados; ao preparar o soco (`bite`)
 * o braço direito do desenho se ergue até a altura da cabeça com o punho fechado e desce no golpe; ferido, as rachaduras do peito crescem e o núcleo pisca mais forte. Não decide dano, empurrão nem fraqueza a fogo.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#c6dbe6", light: "#f4fbff", dark: "#5f7c90", accent: "#9fe0ff", eye: "#d6f5ff", extra: "#3c5163" };
const MAX_HP = 210;
const ROCK = "#4d5a63", ROCK_LIGHT = "#7a8a94", SOCKET = "#0f1a24";

/** A passada: de −1 a 1, no ritmo da fase andada; zero parado. */
export function stride(m: Pick<CreatureMotion, "phase" | "moving">): number { return m.moving * Math.sin(m.phase); }

/** A altura do punho erguido no preparo do soco: 0 parado (junto ao corpo) a 1 (na altura da cabeça). */
export function fistRaise(m: Pick<CreatureMotion, "bite">): number { return m.bite; }

function line(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, color: string, width: number): void {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineCap = "butt";
}

/** Uma bola de neve com volume: luz no alto à esquerda, borda azulada e contorno escuro; `seed` espalha os grãos de gelo. */
function snowball(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, rx: number, ry: number, seed: number): void {
  const g = ctx.createRadialGradient(x - rx * .35, y - ry * .45, 1, x, y, Math.max(rx, ry) * 1.08);
  g.addColorStop(0, c.light); g.addColorStop(.55, c.base); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const a = Math.sin(seed * 3.1 + i * 2.39) * Math.PI, d = .25 + (Math.abs(Math.sin(seed + i * 5.3)) * .55);
    ellipse(ctx, x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 1 + (i % 3) * .35, .7, rgba(i % 2 ? c.accent : c.dark, .5));
  }
}

/** Pedra de rio presa na neve (preta-azulada, com um brilho), usada nos ombros e na cintura. */
function stone(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, tilt: number): void {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(-w * .5, -h); ctx.lineTo(w * .6, -h * .8); ctx.lineTo(w, h * .2); ctx.lineTo(0, h); ctx.closePath();
  ctx.fillStyle = ROCK; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.stroke();
  line(ctx, [[-w * .5, -h * .7], [w * .3, -h * .6]], ROCK_LIGHT, .9); ctx.restore();
}

/** Uma placa de gelo azul (cristal pontudo), com a face clara e a sombra. */
function crystal(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, h: number, lean: number): void {
  ctx.beginPath(); ctx.moveTo(x - 2.6, y); ctx.lineTo(x + lean, y - h); ctx.lineTo(x + 2.8, y); ctx.closePath();
  const g = ctx.createLinearGradient(x - 3, y, x + 3, y - h); g.addColorStop(0, c.dark); g.addColorStop(.5, c.accent); g.addColorStop(1, "#f2fcff");
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.stroke();
  line(ctx, [[x - .4, y - 1], [x + lean * .8, y - h * .8]], rgba("#ffffff", .7), .7);
}

/** Os pés: dois blocos de neve dura que se alternam; o que sobe ergue o outro um pouco e deixa um farelo no chão. */
function feet(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion): void {
  const s = stride(m);
  for (const side of [-1, 1]) {
    const lift = Math.max(0, s * side) * 3.6, x = side * 8.4;
    ctx.beginPath(); ctx.moveTo(x - 6.4, -1.4 - lift); ctx.quadraticCurveTo(x - 7.2, -9 - lift, x - 3.4, -11 - lift); ctx.lineTo(x + 3.4, -11 - lift); ctx.quadraticCurveTo(x + 7.2, -9 - lift, x + 6.4, -1.4 - lift); ctx.closePath();
    const g = ctx.createLinearGradient(x, -11, x, 0); g.addColorStop(0, c.base); g.addColorStop(1, c.dark);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
    line(ctx, [[x - 4, -7 - lift], [x + 3, -6 - lift]], rgba(c.dark, .6), .8);
    if (lift < .3) ellipse(ctx, x, 0, 6.8, 1.6, rgba(c.light, .5));
  }
}

/** Braço: ombro de neve, antebraço grosso e punho de gelo com os nós dos dedos. `up` é a altura do punho (−1 baixo, 1 erguido). */
function arm(ctx: CanvasRenderingContext2D, c: Palette, side: number, up: number, seed: number): readonly [number, number] {
  const shoulder: readonly [number, number] = [side * 15, -40], hand: readonly [number, number] = [side * (20 - up * 6), -28 - up * 24];
  line(ctx, [shoulder, [side * (19 - up * 3), -34 - up * 10], hand], OUTLINE, 11); line(ctx, [shoulder, [side * (19 - up * 3), -34 - up * 10], hand], c.base, 8.6);
  line(ctx, [[shoulder[0], shoulder[1] - 1.4], [side * (18 - up * 3), -35 - up * 10]], rgba(c.light, .8), 2.2);
  snowball(ctx, c, side * 15.4, -42, 6.8, 6.2, seed + side);
  snowball(ctx, c, hand[0], hand[1], 7.4, 6.8, seed + side * 3);
  for (let k = -1; k <= 1; k++) ellipse(ctx, hand[0] + k * 3, hand[1] + 4.2, 1.4, 1.1, rgba(c.dark, .75));
  crystal(ctx, c, hand[0] + side * 2, hand[1] - 5.4, 5.6, side * 1.4);
  return hand;
}

/** Peito e quadril, o núcleo e as rachaduras; `wound` abre mais linhas e faz o núcleo piscar. */
function body(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  snowball(ctx, c, 0, -17, 15.4, 12.6, m.seed + 1);
  snowball(ctx, c, 0, -35, 13.6, 12.4, m.seed + 2);
  stone(ctx, -9, -22, 3.6, 3, -.3); stone(ctx, 10.6, -15, 3, 2.6, .5);
  const pulse = .6 + .4 * Math.sin(time * 3.2 + m.seed) + m.wound * .3 * Math.sin(time * 9);
  const core = ctx.createRadialGradient(0, -34, 0, 0, -34, 10); core.addColorStop(0, "#ffffff"); core.addColorStop(.35, c.accent); core.addColorStop(1, rgba(c.accent, 0));
  ctx.globalAlpha = Math.min(1, .5 + pulse * .5); ctx.fillStyle = core; ctx.beginPath(); ctx.arc(0, -34, 10, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  line(ctx, [[-7.6, -41], [-5.4, -37.6], [-6.4, -33]], SOCKET, 1.1); line(ctx, [[7.6, -41], [5.6, -37.4], [6.8, -32]], SOCKET, 1.1);
  ellipse(ctx, 0, -34, 3, 3.8, rgba("#ffffff", .92)); ellipse(ctx, 0, -34, 4.6, 5.4, rgba(c.accent, .45));
  if (m.wound > .3) for (let i = 0; i < Math.ceil(m.wound * 4); i++) line(ctx, [[-10 + i * 5, -28 - i * 2], [-7 + i * 4, -20 + i], [-9 + i * 5, -14]], rgba(SOCKET, .8), 1);
  for (let i = 0; i < 4; i++) crystal(ctx, c, -9 + i * 6, -45.6 - (i % 2) * 1.4, 7 + (i % 2) * 3, (i - 1.5) * 1.4);
}

/** A cabeça: bola menor, olhos fundos azuis, boca de fenda e um nariz de pedra; levemente inclinada ao andar. */
function head(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const bob = Math.sin(m.phase * 2) * .6 * m.moving;
  ctx.save(); ctx.translate(0, bob);
  snowball(ctx, c, 0, -51, 9.6, 8.6, m.seed + 3);
  stone(ctx, 0, -51.4, 2.2, 2, 0);
  for (const side of [-1, 1]) {
    const flare = .7 + .3 * Math.sin(time * 2.4 + side);
    ellipse(ctx, side * 3.8, -54, 2.8, 2.2, SOCKET); ellipse(ctx, side * 3.8, -54, 1.5, 1.2, rgba(c.eye, flare)); ellipse(ctx, side * 3.8 - .4, -54.4, .5, .4, "#ffffff");
  }
  line(ctx, [[-4.8, -46.6], [-2, -45.4], [2, -45.4], [4.8, -46.6]], SOCKET, 1.4);
  for (let i = 0; i < 3; i++) line(ctx, [[-2.6 + i * 2.6, -46], [-2.6 + i * 2.6, -44.2]], rgba(c.light, .9), .8);
  crystal(ctx, c, -5, -59, 5, -1); crystal(ctx, c, 4, -59.6, 4.4, 1.2);
  ctx.restore();
}

/** O Golem de Neve inteiro, sem moldura nem sombra: `m` traz passada, preparo do soco e ferimento (testável parte por parte). */
export function drawSnowGolem(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const rock = Math.sin(m.phase) * 1.4 * m.moving, up = fistRaise(m);
  ctx.save(); ctx.translate(rock * .5, 0);
  feet(ctx, c, m);
  arm(ctx, c, -1, -.4 + Math.sin(m.phase + 1) * .25 * m.moving, m.seed);
  body(ctx, c, m, time);
  head(ctx, c, m, time);
  arm(ctx, c, 1, up > 0 ? -.4 + up * 1.4 : -.4 - Math.sin(m.phase) * .25 * m.moving, m.seed);
  ctx.restore();
}

export function renderSnowGolemCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "snow-golem", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawSnowGolem(surface, colors, t, motion), 18);
}
