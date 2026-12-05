/**
 * Troll do Gelo (Norte, ADR 0214): troll corcunda de pele azul-acinzentada com placas de geada, ombros enormes, cabeça pequena e baixa entre eles, olhos azuis fundos,
 * duas presas de gelo e uma barba de pingentes; espinhos de gelo nas costas e um cacete de gelo no punho direito, apoiado no ombro e erguido por cima da cabeça ao preparar o golpe
 * (`bite`). Andando, as pernas grossas se alternam e os braços balançam; ferido, ganha manchas escuras (hematomas) e a pele racha. Não decide dano, atordoamento nem cura.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#7e9db3", light: "#cfe6f2", dark: "#3d5870", accent: "#8fdcff", eye: "#c9f2ff", extra: "#e8f6fb" };
const MAX_HP = 200;
const WOOD = "#7c6a5a", WOOD_DARK = "#4a3d33", BRUISE = "#2c3b52", TUSK = "#f1f8fb", FUR = "#d9ecf4";

/** A passada: de −1 a 1, no ritmo da fase andada; zero parado. */
export function stride(m: Pick<CreatureMotion, "phase" | "moving">): number { return m.moving * Math.sin(m.phase); }

/** A altura do cacete no preparo do golpe: 0 apoiado no ombro a 1 erguido sobre a cabeça. */
export function clubRaise(m: Pick<CreatureMotion, "bite">): number { return m.bite; }

function line(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, color: string, width: number): void {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineCap = "butt";
}

/** Massa de carne com volume: luz no alto à esquerda, contorno escuro; `seed` espalha as manchas de geada. */
function mass(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, rx: number, ry: number, seed: number): void {
  const g = ctx.createRadialGradient(x - rx * .35, y - ry * .45, 1, x, y, Math.max(rx, ry) * 1.1);
  g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.sin(seed * 2.7 + i * 2.17) * Math.PI, d = .2 + Math.abs(Math.sin(seed + i * 4.1)) * .55;
    ellipse(ctx, x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 1.2 + (i % 3) * .4, .8, rgba(i % 2 ? c.extra : c.accent, .5));
  }
}

/** Espinho de gelo (cristal pontudo) com a face clara. */
function spike(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, h: number, lean: number): void {
  ctx.beginPath(); ctx.moveTo(x - 2.4, y); ctx.lineTo(x + lean, y - h); ctx.lineTo(x + 2.6, y); ctx.closePath();
  const g = ctx.createLinearGradient(x - 3, y, x + 3, y - h); g.addColorStop(0, c.dark); g.addColorStop(.5, c.accent); g.addColorStop(1, "#f2fcff");
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.stroke();
}

/** As pernas: duas colunas grossas que se alternam; a que sobe ergue o pé um pouco. */
function legs(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion): void {
  const s = stride(m);
  for (const side of [-1, 1]) {
    const lift = Math.max(0, s * side) * 3.2, x = side * 8;
    ctx.beginPath(); ctx.moveTo(x - 6.2, -26); ctx.quadraticCurveTo(x - 7.4, -12 - lift, x - 6.4, -1.6 - lift); ctx.lineTo(x + 6.4, -1.6 - lift); ctx.quadraticCurveTo(x + 7.4, -12 - lift, x + 6.2, -26); ctx.closePath();
    const g = ctx.createLinearGradient(x - 7, -20, x + 7, -4); g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.dark);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
    ellipse(ctx, x, -2 - lift, 7.4, 2.6, rgba(c.dark, .85)); ellipse(ctx, x, -14, 3, 1.4, rgba(c.extra, .5));
    for (let k = -1; k <= 1; k++) ellipse(ctx, x + k * 3.6, -.9 - lift, 1.3, 1.1, rgba(TUSK, .9));
    if (lift < .3) ellipse(ctx, x, 0, 7.4, 1.5, rgba(c.light, .45));
  }
}

/** Braço comprido de punho grande; `swing` balança o antebraço. A mão direita segura o cacete e `up` a leva do ombro à cabeça. */
function arm(ctx: CanvasRenderingContext2D, c: Palette, side: number, hand: readonly [number, number], seed: number): void {
  const shoulder: readonly [number, number] = [side * 17, -42], mid: readonly [number, number] = [side * 20.4, (shoulder[1] + hand[1]) / 2 + 1];
  line(ctx, [shoulder, mid, hand], OUTLINE, 11.4); line(ctx, [shoulder, mid, hand], c.base, 9);
  line(ctx, [[shoulder[0], shoulder[1] - 1.5], [mid[0], mid[1] - 1]], rgba(c.light, .8), 2.4);
  mass(ctx, c, side * 17, -43, 8.2, 7.2, seed + side);
}

/** O punho grande, com os nós dos dedos: desenhado por cima do cabo do cacete, que ele aperta. */
function fist(ctx: CanvasRenderingContext2D, c: Palette, hand: readonly [number, number], seed: number): void {
  mass(ctx, c, hand[0], hand[1], 6.6, 6, seed);
  for (let k = -1; k <= 1; k++) ellipse(ctx, hand[0] + k * 2.8, hand[1] + 3.6, 1.3, 1, rgba(c.dark, .8));
}

/** O cacete: tronco com cabeça de gelo e pedaços de pingente; da mão ao topo, inclinado para fora. */
function club(ctx: CanvasRenderingContext2D, c: Palette, hand: readonly [number, number], top: readonly [number, number]): void {
  line(ctx, [hand, top], OUTLINE, 7.4); line(ctx, [hand, top], WOOD, 5.2); line(ctx, [[hand[0] - 1, hand[1] - 3], [top[0] - 1, top[1] + 3]], WOOD_DARK, 1);
  const bx = top[0], by = top[1];
  ctx.beginPath(); ctx.ellipse(bx, by, 6.4, 5, 0, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(bx - 2, by - 2, 1, bx, by, 7); g.addColorStop(0, "#f2fcff"); g.addColorStop(.5, c.accent); g.addColorStop(1, c.dark);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
  for (let i = -1; i <= 1; i++) spike(ctx, c, bx + i * 4, by - 2.6 + Math.abs(i) * 1.4, 2.6, i * .8);
}

/** Tronco curvado, barriga clara, tanga de pele branca e espinhos nas costas; `wound` espalha hematomas e rachaduras. */
function body(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion): void {
  for (let i = 0; i < 5; i++) spike(ctx, c, -11 + i * 5.5, -49 + Math.abs(i - 2) * 1.6, 8 + (i % 2) * 3, (i - 2) * 1.2);
  mass(ctx, c, 0, -35, 16.4, 13.6, m.seed + 1);
  ellipse(ctx, 0, -31, 9, 8, rgba(c.light, .55));
  ctx.beginPath(); ctx.moveTo(-14, -25); ctx.quadraticCurveTo(0, -17, 14, -25); ctx.lineTo(12, -19); for (let i = 0; i < 6; i++) ctx.lineTo(10 - i * 4, -17 + (i % 2) * 3); ctx.lineTo(-12, -19); ctx.closePath();
  ctx.fillStyle = FUR; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke();
  line(ctx, [[-11, -42], [-4, -38.4], [0, -39]], rgba(c.dark, .55), 1); line(ctx, [[11, -42], [4, -38.4], [0, -39]], rgba(c.dark, .55), 1);
  if (m.wound > .2) for (let i = 0; i < Math.ceil(m.wound * 3); i++) ellipse(ctx, -8 + i * 8, -34 + (i % 2) * 5, 3.4, 2.4, rgba(BRUISE, .7));
  if (m.wound > .55) line(ctx, [[-6, -41], [-3, -35], [-5, -29]], rgba(BRUISE, .9), 1);
}

/** A cabeça pequena e baixa: testa pesada, olhos fundos azuis, nariz grande, mandíbula com duas presas e barba de pingentes. */
function head(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const bob = Math.sin(m.phase * 2) * .7 * m.moving, open = m.bite;
  ctx.save(); ctx.translate(0, bob);
  mass(ctx, c, 0, -50, 9.4, 8.2, m.seed + 3);
  ctx.beginPath(); ctx.moveTo(-8.8, -53.6); ctx.quadraticCurveTo(0, -57.4, 8.8, -53.6); ctx.lineTo(8.2, -52); ctx.quadraticCurveTo(0, -55, -8.2, -52); ctx.closePath();
  ctx.fillStyle = rgba(c.dark, .85); ctx.fill();
  for (const side of [-1, 1]) {
    const flare = .75 + .25 * Math.sin(time * 2.2 + side);
    ellipse(ctx, side * 3.8, -51.6, 2.6, 2, "#0d1824"); ellipse(ctx, side * 3.8, -51.6, 1.5, 1.2, rgba(c.eye, flare)); ellipse(ctx, side * 3.8 - .4, -52, .5, .4, "#ffffff");
  }
  for (const side of [-1, 1]) line(ctx, [[side * 7, -54.4], [side * 1.6, -52.6]], rgba("#0d1824", .95), 2);
  ellipse(ctx, 0, -48.4, 2.4, 2, rgba(c.dark, .9)); ellipse(ctx, -.6, -49, .8, .6, rgba(c.light, .8));
  ctx.beginPath(); ctx.ellipse(0, -44.6 + open * 1.4, 5.4, 2.6 + open * 1.8, 0, 0, Math.PI * 2); ctx.fillStyle = "#1a1f2b"; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke();
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * 3.6 - 1.2, -45.4); ctx.lineTo(side * 3.9, -51 - open); ctx.lineTo(side * 3.6 + 1.2, -45.4); ctx.closePath(); ctx.fillStyle = TUSK; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .8; ctx.stroke(); }
  for (let i = 0; i < 5; i++) { const x = -4.8 + i * 2.4; ctx.beginPath(); ctx.moveTo(x - 1, -43.2); ctx.lineTo(x, -39.4 - (i % 2) * 2.2 + open * 1.6); ctx.lineTo(x + 1, -43.2); ctx.closePath(); ctx.fillStyle = c.extra; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .6; ctx.stroke(); }
  spike(ctx, c, -5.6, -56.4, 5, -1.4); spike(ctx, c, 0, -57.6, 5.6, 0); spike(ctx, c, 5.4, -56.4, 4.8, 1.4);
  ctx.restore();
}

/** O Troll do Gelo inteiro, sem moldura nem sombra: `m` traz passada, preparo do golpe e ferimento (testável parte por parte). */
export function drawIceTroll(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const sway = Math.sin(m.phase) * 1.5 * m.moving, up = clubRaise(m);
  ctx.save(); ctx.translate(sway * .5, 0);
  legs(ctx, c, m);
  const swing = Math.sin(m.phase + 1) * 3 * m.moving;
  const lhand: readonly [number, number] = [-22.4, -22 + swing];
  arm(ctx, c, -1, lhand, m.seed);
  fist(ctx, c, lhand, m.seed - 3);
  body(ctx, c, m);
  head(ctx, c, m, time);
  const hand: readonly [number, number] = [22 - up * 6, -26 - up * 21];
  const top: readonly [number, number] = [33 - up * 2 + Math.sin(m.phase) * m.moving, -45 - up * 10];
  arm(ctx, c, 1, hand, m.seed);
  club(ctx, c, hand, top);
  fist(ctx, c, hand, m.seed + 3);
  ctx.restore();
}

export function renderIceTrollCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "ice-troll", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawIceTroll(surface, colors, t, motion), 18);
}
