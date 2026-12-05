/**
 * Bárbaro Berserker (Norte, ADR 0208): de frente, magro e nervoso, peito nu riscado de tinta vermelha, colar de dentes, saiote de peles, pernas enfaixadas de pele, cabelo e barba
 * selvagens e dois machadinhos de osso. Andando, as pernas se alternam e o corpo balança; ao preparar o golpe (`bite`), o machadinho da esquerda do desenho sobe. Com a vida em
 * metade ou menos (`wound` ≥ 0,5: a fúria) os olhos ardem em vermelho, a boca se abre num grito, as veias saltam e sai vapor da cabeça. Não decide acerto, dano nem fúria.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { furAlong } from "../../shared/anatomy/fur.ts";
import { ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#5b4636", light: "#98775a", dark: "#261a13", accent: "#ecf0f2", eye: "#2a1a1a", extra: "#c93a30" };
const MAX_HP = 150;
const PAINT_RED = "#c93a30";
const SKIN = "#c8977a", SKIN_DARK = "#8b5d47", BONE = "#efe4c6", BONE_DARK = "#b3a27a";
/** O ferimento em que a fúria começa: a vida em metade, igual ao `RAGE_AT` da ficha. */
export const RAGE_WOUND = .5;

/** A passada: de −1 a 1, no ritmo da fase andada; zero parado. */
export function stride(m: Pick<CreatureMotion, "phase" | "moving">): number { return m.moving * Math.sin(m.phase); }

/** Quanto o machadinho da frente sobe no preparo do golpe (0 a 1, direto do `bite`). */
export function swingWind(m: Pick<CreatureMotion, "bite">): number { return m.bite; }

/** Se a fúria tomou conta (a vida em metade ou menos). */
export function raging(m: Pick<CreatureMotion, "wound">): boolean { return m.wound >= RAGE_WOUND; }

function line(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, color: string, width: number): void {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineCap = "butt";
}

/** Pernas nuas de coxa magra, enfaixadas de pele até o joelho, e pés descalços de sola escura que se alternam. */
function legs(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion): void {
  const s = stride(m);
  for (const side of [-1, 1]) {
    const lift = Math.max(0, s * side) * 3.6, x = side * 6.4;
    const g = ctx.createLinearGradient(x - 4, -22, x + 4, 0); g.addColorStop(0, "#d6a687"); g.addColorStop(1, SKIN_DARK);
    ctx.beginPath(); ctx.moveTo(x - 4.2, -22 - lift); ctx.lineTo(x + 4.2, -22 - lift); ctx.lineTo(x + 3.6, -3 - lift); ctx.lineTo(x + 5.8 + side, -.4 - lift); ctx.lineTo(x - 5.8 + side, -.4 - lift); ctx.lineTo(x - 3.6, -3 - lift); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
    for (let i = 0; i < 4; i++) line(ctx, [[x - 4, -15 + i * 2.6 - lift], [x + 4, -13.6 + i * 2.6 - lift]], "#4a3626", 1.5);
    furAlong(ctx, [[x - 4.4, -16 - lift], [x, -17 - lift], [x + 4.4, -16 - lift]], -1, { seed: m.seed + side * 4, count: 7, length: 3, sweep: 0, dark: "#c9c3b8", light: c.accent, alpha: .95, width: 1.2 });
    ctx.fillStyle = "#1b120c"; ctx.fillRect(x - 5.2, -1.4 - lift, 10.4, 1.6);
  }
}

/** O tronco: peito nu e magro com costelas, riscos de tinta vermelha, colar de dentes, cinto de corda e saiote de peles. */
function torso(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const heave = Math.sin(time * (raging(m) ? 7 : 1.8) + m.seed) * (raging(m) ? .8 : .35) * (1 - m.moving);
  const skin = ctx.createLinearGradient(-12, -46, 12, -22); skin.addColorStop(0, "#dcab8c"); skin.addColorStop(1, SKIN);
  ctx.beginPath(); ctx.moveTo(-12.4, -45 + heave); ctx.quadraticCurveTo(0, -48 + heave, 12.4, -45 + heave); ctx.lineTo(9.6, -24); ctx.quadraticCurveTo(0, -22.4, -9.6, -24); ctx.closePath();
  ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();
  for (let i = 0; i < 3; i++) { line(ctx, [[-6.4, -38 + i * 3.6], [-1, -37 + i * 3.6]], rgba(SKIN_DARK, .75), .8); line(ctx, [[6.4, -38 + i * 3.6], [1, -37 + i * 3.6]], rgba(SKIN_DARK, .75), .8); }
  line(ctx, [[0, -43], [0, -26]], rgba(SKIN_DARK, .7), .9);
  // tinta de guerra vermelha em riscos
  for (const side of [-1, 1]) { line(ctx, [[side * 3, -43], [side * 10, -36]], rgba(c.extra, .95), 1.5); line(ctx, [[side * 3, -38], [side * 9.6, -31]], rgba(c.extra, .95), 1.5); }
  if (raging(m)) for (const [x, y] of [[-8.6, -41], [8.4, -41.6], [-7.6, -30], [8, -30.6]] as const) line(ctx, [[x, y], [x + 1.6, y + 3.4], [x - .6, y + 6]], rgba("#9b3a3a", .85), .9);
  // colar de dentes
  line(ctx, [[-7.6, -44], [0, -39.4], [7.6, -44]], "#6a4f33", 1);
  for (let i = 0; i < 7; i++) { const t = (i + .5) / 7, x = -7 + t * 14, y = -44 + Math.sin(t * Math.PI) * 4.4; ctx.beginPath(); ctx.moveTo(x - .9, y); ctx.lineTo(x + .9, y); ctx.lineTo(x, y + 3.2); ctx.closePath(); ctx.fillStyle = BONE; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .5; ctx.stroke(); }
  // cinto de corda e saiote de peles
  line(ctx, [[-10, -25.6], [0, -24.4], [10, -25.6]], "#cdb680", 2.2);
  const kilt = ctx.createLinearGradient(-13, -26, 13, -15); kilt.addColorStop(0, c.light); kilt.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.moveTo(-10.4, -25); ctx.lineTo(10.4, -25); ctx.lineTo(13.6, -15); ctx.quadraticCurveTo(0, -12, -13.6, -15); ctx.closePath();
  ctx.fillStyle = kilt; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.1; ctx.stroke();
  furAlong(ctx, [[-13.6, -15], [-7, -13.2], [0, -12.6], [7, -13.2], [13.6, -15]], 1, { seed: m.seed + 5, count: 15, length: 3.6, sweep: 0, dark: "#c9c3b8", light: c.accent, alpha: .95, width: 1.4 });
  for (const x of [-6, 0, 6]) line(ctx, [[x, -24], [x * 1.2, -15]], rgba(c.dark, .6), .8);
}

/** Dois braços magros e nervosos, cada um com um machadinho de osso: o da esquerda do desenho sobe no preparo; o outro balança com a passada. */
function arms(ctx: CanvasRenderingContext2D, m: CreatureMotion): { handL: readonly [number, number]; handR: readonly [number, number] } {
  const w = swingWind(m), s = stride(m);
  const arm = (pts: ReadonlyArray<readonly [number, number]>): void => {
    line(ctx, pts, OUTLINE, 6.4); line(ctx, pts, SKIN, 4.8); line(ctx, [[pts[0]![0], pts[0]![1] + 3], [pts[1]![0], pts[1]![1] - 1.4]], rgba(PAINT_RED, .9), 1.1);
  };
  const handR: readonly [number, number] = [16.6 - s * 2.4, -23.6];
  arm([[11.4, -43], [16.4, -33 + s * 1.2], handR]);
  ellipse(ctx, handR[0], handR[1] + 1, 3.2, 3, SKIN);
  const handL: readonly [number, number] = [-17.4 - w * 1.2, -28 - w * 16];
  arm([[-11.4, -43], [-17.4 - w * 1.6, -36 - w * 9], handL]);
  ellipse(ctx, handL[0], handL[1], 3.4, 3.2, SKIN);
  return { handL, handR };
}


/** O machadinho: cabo curto de madeira com tira de couro e lâmina de osso lascado; o da esquerda sobe e gira no preparo. */
function hatchet(ctx: CanvasRenderingContext2D, hand: readonly [number, number], tilt: number, time: number): void {
  ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(tilt + Math.sin(time * 5) * .015);
  line(ctx, [[0, 9], [0, -14]], OUTLINE, 3.4); line(ctx, [[0, 9], [0, -14]], "#7a5a3a", 2.1);
  for (let i = 0; i < 3; i++) line(ctx, [[-1.5, 4 - i * 2.4], [1.5, 5 - i * 2.4]], "#2c1e16", 1);
  ctx.beginPath(); ctx.moveTo(1, -14); ctx.lineTo(8.6, -17.6); ctx.lineTo(9.4, -11.4); ctx.lineTo(7.4, -8.4); ctx.lineTo(1, -9.6); ctx.closePath();
  const g = ctx.createLinearGradient(1, -17, 9, -8); g.addColorStop(0, "#fffaea"); g.addColorStop(1, BONE_DARK);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke(); line(ctx, [[2.6, -13.6], [8, -15.4]], rgba("#ffffff", .8), .7);
  ctx.restore();
}

/** A cabeça: cabelo e barba selvagens, rosto riscado de vermelho; na fúria os olhos ardem, a boca se abre num grito e sai vapor. */
function head(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const bob = Math.sin(m.phase * 2) * .6 * m.moving, rage = raging(m);
  ctx.save(); ctx.translate(0, bob + (rage ? Math.sin(time * 18) * .35 : 0));
  // cabelo selvagem atrás e em cima
  const mane: Array<readonly [number, number]> = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * (1 + i / 18); mane.push([Math.cos(a) * 10.6, -52 + Math.sin(a) * 9.8]); }
  furAlong(ctx, mane, -1, { seed: m.seed + 21, count: 30, length: 4.4, sweep: 0, dark: "#6d4a2c", light: "#b27a47", alpha: .98, width: 2 });
  ellipse(ctx, 0, -52, 10.6, 10, "#6d4a2c"); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(0, -52, 10.6, 10, 0, 0, Math.PI * 2); ctx.stroke();
  const face = ctx.createRadialGradient(-2, -50, 1, 0, -48, 9.6); face.addColorStop(0, "#e0b190"); face.addColorStop(1, SKIN);
  ellipse(ctx, 0, -48.6, 8.6, 9, face); ctx.strokeStyle = rgba(SKIN_DARK, .9); ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(0, -48.6, 8.6, 9, 0, 0, Math.PI * 2); ctx.stroke();
  // tinta vermelha: faixa sobre os olhos e riscos nas bochechas
  line(ctx, [[-8.4, -51.4], [8.4, -51.4]], rgba(c.extra, .9), 2.1);
  for (const side of [-1, 1]) for (let i = 0; i < 2; i++) line(ctx, [[side * (5.6 + i * 1.4), -46.8 + i * 1.2], [side * (7.6 + i * 1.4), -43.6 + i * 1.2]], rgba(c.extra, .9), 1);
  // olhos arregalados, sobrancelhas franzidas, nariz
  const blink = !rage && Math.sin(time * .75 + m.seed * 7) > .985;
  for (const side of [-1, 1]) {
    const ex = side * 3.8;
    if (blink) line(ctx, [[ex - 2, -49.4], [ex + 2, -49.4]], OUTLINE, 1.2);
    else { ctx.beginPath(); ctx.ellipse(ex, -49.4, 2.4, rage ? 2 : 1.5, 0, 0, Math.PI * 2); ctx.fillStyle = rage ? "#fff1e8" : "#f2e8d4"; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .7; ctx.stroke(); ellipse(ctx, ex, -49.4, 1.2, 1.2, rage ? "#e0281d" : c.eye); if (rage) ellipse(ctx, ex, -49.4, 3.6, 3.2, rgba("#ff3a2a", .22)); else ellipse(ctx, ex - .3, -49.8, .3, .3, "#ffffff"); }
    line(ctx, [[ex - side * 3, -52.6 + side * .2], [ex + side * 2.2, -51.6 - (rage ? 1.1 : 0)]], "#241810", 1.7);
  }
  line(ctx, [[0, -49], [-.7, -45.6], [.9, -45]], rgba(SKIN_DARK, .9), .8);
  // boca: fechada de cara amarrada; na fúria, aberta num grito com dentes
  if (rage) { ctx.beginPath(); ctx.ellipse(0, -42.4, 3.8, 2.8, 0, 0, Math.PI * 2); ctx.fillStyle = "#3a0f10"; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .8; ctx.stroke(); for (const x of [-2.4, -.8, .8, 2.4]) { ctx.beginPath(); ctx.moveTo(x - .7, -44.2); ctx.lineTo(x + .7, -44.2); ctx.lineTo(x, -42.6); ctx.closePath(); ctx.fillStyle = BONE; ctx.fill(); } }
  else line(ctx, [[-3, -42.6], [0, -41.8], [3, -42.6]], rgba(SKIN_DARK, .9), 1);
  // barba rala e desgrenhada
  furAlong(ctx, [[-6.6, -44.4], [-3.4, -40.6], [0, -39.8], [3.4, -40.6], [6.6, -44.4]], 1, { seed: m.seed + 13, count: 14, length: 4.6, sweep: 0, dark: "#80552f", light: "#c78a4c", alpha: .98, width: 1.7 });
  // vapor da cabeça na fúria
  if (rage) for (let i = 0; i < 4; i++) ellipse(ctx, -4.8 + i * 3.2, -62 - i * 1.4 - ((time * 8 + i * 2) % 4), 1.4 + i * .3, 1.1 + i * .3, rgba("#ffffff", .42 - i * .08));
  else if (m.moving > .1) for (let i = 0; i < 3; i++) ellipse(ctx, 3 + i * 3, -42 - i * 1.6 - ((time * 6 + i) % 3), 1.2 + i * .4, 1 + i * .3, rgba("#ffffff", .3 - i * .08));
  ctx.restore();
}

/** Cortes no peito e no rosto, mais fundos conforme a vida cai (a partir de 35 %, antes da fúria). */
function wounds(ctx: CanvasRenderingContext2D, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba("#7a2a2a", .5 + wound * .5); ctx.lineWidth = 1.1; ctx.lineCap = "round";
  for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(-7 + s * 2.8, -33); ctx.lineTo(-5 + s * 2.8, -26.4); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(4, -52); ctx.lineTo(6.2, -45.4); ctx.stroke(); ctx.lineCap = "butt";
}

/** O Berserker inteiro, sem moldura nem sombra: `m` traz passada, preparo do golpe e ferimento (a fúria vem do ferimento). */
export function drawSnowBerserker(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const rock = Math.sin(m.phase) * 1.6 * m.moving;
  ctx.save(); ctx.translate(rock * .5, 0);
  legs(ctx, c, m);
  torso(ctx, c, m, time);
  const { handL, handR } = arms(ctx, m);
  hatchet(ctx, handR, .3, time);
  head(ctx, c, m, time);
  hatchet(ctx, handL, -.2 + swingWind(m) * .9, time);
  wounds(ctx, m.wound);
  ctx.restore();
}

export function renderSnowBerserkerCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "snow-berserker", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawSnowBerserker(surface, colors, t, motion), 16);
}
