/**
 * Esquimó Caçador (Norte, ADR 0204): de frente, com parca de couro forrada de pele branca, capuz com aro de pelo e rosto de pele curtida, botas de pele, cinto de
 * corda com amuletos de osso e uma lança de osso na mão direita (a esquerda do desenho). Andando, as pernas se alternam e o corpo balança; ao preparar o arremesso
 * (`bite`), o braço recua e a lança se inclina para trás; ferido, mostra cortes na parca e no rosto. Não decide acerto, dano nem saque.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { furAlong } from "../../shared/anatomy/fur.ts";
import { ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#7b5c45", light: "#b8966d", dark: "#3b2a1e", accent: "#eef2f4", eye: "#1c1916", extra: "#4f7088" };
const MAX_HP = 110;
const SKIN = "#c89a78", SKIN_DARK = "#8f6448", BONE = "#efe4c6", BONE_DARK = "#b8a780";

/** A passada: de −1 a 1, no ritmo da fase andada; zero parado. */
export function stride(m: Pick<CreatureMotion, "phase" | "moving">): number { return m.moving * Math.sin(m.phase); }

/** Quanto o braço da lança recua no preparo do arremesso (0 a 1, direto do `bite`). */
export function throwWind(m: Pick<CreatureMotion, "bite">): number { return m.bite; }

function line(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, color: string, width: number): void {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineCap = "butt";
}

/** Botas de pele: a da frente pisa mais baixo, a de trás sobe com a passada; cada uma com cano peludo e solado escuro. */
function boots(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion): void {
  const s = stride(m);
  for (const side of [-1, 1]) {
    const lift = Math.max(0, s * side) * 3.2, x = side * 6.2;
    const g = ctx.createLinearGradient(x - 4, -14, x + 4, 0);
    g.addColorStop(0, c.light); g.addColorStop(1, c.dark);
    ctx.beginPath(); ctx.moveTo(x - 4.4, -14 - lift); ctx.lineTo(x + 4.4, -14 - lift); ctx.lineTo(x + 4.8, -3 - lift); ctx.quadraticCurveTo(x + 5.6 + side * 1.4, -2 - lift, x + 5.4 + side * 1.4, 0 - lift); ctx.lineTo(x - 5.4 + side * 1.4, 0 - lift); ctx.quadraticCurveTo(x - 5.6 + side * 1.4, -2 - lift, x - 4.8, -3 - lift); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = "#231a13"; ctx.fillRect(x - 4.6, -1.1 - lift, 9.6, 1.4);
    furAlong(ctx, [[x - 4.6, -14 - lift], [x, -14.6 - lift], [x + 4.6, -14 - lift]], -1, { seed: m.seed + side * 5, count: 7, length: 3, sweep: 0, dark: "#c9d0d4", light: c.accent, alpha: .95, width: 1.2 });
    line(ctx, [[x - 3, -9 - lift], [x + 3, -9 - lift]], rgba(c.dark, .7), .8);
  }
}

/** A parca: trapézio de couro com degradê, forro de pele no barra, costura central, remendos azuis e fio de contas. */
function parka(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const sway = Math.sin(time * 1.4 + m.seed) * .4 * (1 - m.moving);
  const g = ctx.createLinearGradient(-14, -42, 14, -12);
  g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.moveTo(-11, -42); ctx.quadraticCurveTo(0, -45, 11, -42); ctx.lineTo(16 + sway, -13); ctx.quadraticCurveTo(0, -10, -16 + sway, -13); ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();
  // pregas e costura central
  line(ctx, [[0, -42], [.4, -28], [0, -12]], rgba(c.dark, .75), 1);
  for (let i = 0; i < 6; i++) line(ctx, [[-.2 + (i % 2) * .8, -40 + i * 4.6], [1.4, -38.6 + i * 4.6]], rgba(c.light, .7), .7);
  line(ctx, [[-9, -34], [-11, -22]], rgba(c.dark, .5), .9); line(ctx, [[9, -34], [11.5, -22]], rgba(c.dark, .5), .9);
  // remendos azuis bordados nos ombros e no peito
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 5, -39); ctx.lineTo(side * 11.2, -37.4); ctx.lineTo(side * 11.8, -32); ctx.lineTo(side * 5.6, -33.2); ctx.closePath();
    ctx.fillStyle = c.extra; ctx.fill(); ctx.strokeStyle = rgba(c.accent, .7); ctx.lineWidth = .8; ctx.setLineDash([1.6, 1.2]); ctx.stroke(); ctx.setLineDash([]);
  }
  // barra forrado de pele
  furAlong(ctx, [[-16 + sway, -13], [-8, -11], [0, -10.4], [8, -11], [16 + sway, -13]], 1, { seed: m.seed + 3, count: 16, length: 3.6, sweep: 0, dark: "#cfd6da", light: c.accent, alpha: .95, width: 1.4 });
  ellipse(ctx, 0, -11.6, 15.6, 2.2, rgba(c.accent, .9));
  // cinto de corda com amuletos de osso
  line(ctx, [[-14.4, -22], [0, -20.4], [14.4, -22]], "#d7c08c", 2.4); line(ctx, [[-14.4, -22], [0, -20.4], [14.4, -22]], rgba(c.dark, .6), .7);
  for (const [x, len] of [[-6, 4.4], [-1.5, 6], [4, 4.8], [8.4, 3.6]] as const) {
    line(ctx, [[x, -20.8], [x, -20.8 + len]], c.dark, .8);
    ellipse(ctx, x, -20 + len, 1.5, 2, BONE); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .6; ctx.beginPath(); ctx.ellipse(x, -20 + len, 1.5, 2, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

/** Os braços: o da lança (esquerda do desenho) sobe e recua no preparo; o outro balança com a passada. A mão é uma luva de pele. */
function arms(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion): { hand: readonly [number, number] } {
  const w = throwWind(m), s = stride(m);
  const free: ReadonlyArray<readonly [number, number]> = [[11, -40], [15.4, -30 + s * 1.2], [14 - s * 2.4, -21.4]];
  line(ctx, free, OUTLINE, 6.4); line(ctx, free, c.base, 4.8); line(ctx, [[11.6, -39.6], [15.8, -30.4]], rgba(c.light, .6), 1.4);
  ellipse(ctx, free[2]![0], free[2]![1] + 1, 3.2, 3, c.dark); ellipse(ctx, free[2]![0] - .6, free[2]![1] + .4, 2.2, 1.8, rgba(c.accent, .8));
  const hand: readonly [number, number] = [-16.4 - w * 3, -27.4 - w * 11];
  const arm: ReadonlyArray<readonly [number, number]> = [[-11, -40], [-16.6 - w * 2, -34 - w * 6], hand];
  line(ctx, arm, OUTLINE, 6.4); line(ctx, arm, c.base, 4.8); line(ctx, [[-11.6, -39.6], [-16.8 - w * 2, -34.4 - w * 6]], rgba(c.light, .6), 1.4);
  ellipse(ctx, hand[0], hand[1], 3.4, 3.2, c.dark); ellipse(ctx, hand[0] - .5, hand[1] - .6, 2.4, 1.8, rgba(c.accent, .8));
  return { hand };
}

/** A lança de osso: haste de madeira com tiras de nervo, ponta de osso lascado e uma pena; segurada pela mão e inclinada para trás no preparo. */
function spear(ctx: CanvasRenderingContext2D, c: Palette, hand: readonly [number, number], w: number, time: number): void {
  ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(-.06 - w * .85 + Math.sin(time * 1.3) * .01);
  line(ctx, [[0, 13], [0, -24]], OUTLINE, 3.6); line(ctx, [[0, 13], [0, -24]], "#8a6a46", 2.2); line(ctx, [[-.5, 13], [-.5, -24]], rgba("#caa97a", .8), .6);
  for (let i = 0; i < 4; i++) line(ctx, [[-1.5, -15 + i * 2], [1.5, -14 + i * 2]], "#d8c9a0", .9);
  ctx.beginPath(); ctx.moveTo(-3, -24); ctx.lineTo(0, -37); ctx.lineTo(3, -24); ctx.quadraticCurveTo(0, -22.4, -3, -24); ctx.closePath();
  const g = ctx.createLinearGradient(-3, -35, 3, -23); g.addColorStop(0, "#fffaea"); g.addColorStop(1, BONE_DARK);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke();
  line(ctx, [[0, -35], [0, -25]], rgba("#ffffff", .7), .7);
  ctx.beginPath(); ctx.moveTo(.6, -7); ctx.quadraticCurveTo(7, -10, 6.2, -18); ctx.quadraticCurveTo(2.4, -13, .6, -7); ctx.closePath();
  ctx.fillStyle = rgba(c.extra, .9); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .7; ctx.stroke();
  ctx.restore();
}

/** A cabeça: capuz de couro com aro de pelo cheio, rosto curtido pelo frio com olhos em fenda, sobrancelhas, nariz vermelho e bigode. */
function head(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const bob = Math.sin(m.phase * 2) * .5 * m.moving;
  ctx.save(); ctx.translate(0, bob);
  const hood = ctx.createRadialGradient(-3, -56, 2, 0, -52, 14); hood.addColorStop(0, c.light); hood.addColorStop(1, c.base);
  ellipse(ctx, 0, -52, 14, 13.4, hood); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(0, -52, 14, 13.4, 0, 0, Math.PI * 2); ctx.stroke();
  const face = ctx.createRadialGradient(-2, -53, 1, 0, -51, 9.4); face.addColorStop(0, "#e3b895"); face.addColorStop(1, SKIN);
  ellipse(ctx, 0, -51.2, 8.8, 9, face); ctx.strokeStyle = rgba(SKIN_DARK, .9); ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(0, -51.2, 8.8, 9, 0, 0, Math.PI * 2); ctx.stroke();
  // aro de pelo em volta do rosto
  const ring: Array<readonly [number, number]> = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (1.04 + .92 * i / 16); ring.push([Math.cos(a) * 10.4, -51 + Math.sin(a) * 11]); }
  furAlong(ctx, ring, -1, { seed: m.seed + 9, count: 26, length: 4.2, sweep: 0, dark: "#c3cbd0", light: c.accent, alpha: .96, width: 1.5 });
  ellipse(ctx, 0, -41.4, 8.6, 2.2, rgba(c.accent, .95));
  // olhos em fenda, sobrancelhas grossas, nariz e bigode
  const blink = Math.sin(time * .8 + m.seed * 7) > .985;
  for (const side of [-1, 1]) {
    const ex = side * 3.6;
    if (blink) line(ctx, [[ex - 2, -52], [ex + 2, -52]], OUTLINE, 1.1);
    else { ctx.beginPath(); ctx.ellipse(ex, -52, 2.2, 1.1, side * .12, 0, Math.PI * 2); ctx.fillStyle = "#f3e9d6"; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .7; ctx.stroke(); ellipse(ctx, ex + side * .2, -52, .85, .9, c.eye); ellipse(ctx, ex - .2, -52.4, .3, .3, "#ffffff"); }
    line(ctx, [[ex - side * 2.6, -54.6 + (side < 0 ? 0 : .3)], [ex + side * 2.4, -55.6]], "#2c1f16", 1.3);
  }
  line(ctx, [[0, -51], [-.6, -48.4], [.9, -47.8]], rgba(SKIN_DARK, .9), .8); ellipse(ctx, .2, -47.6, 1.5, 1, "#c4685e");
  line(ctx, [[-4.6, -45.4], [-1, -46.2], [0, -46]], "#2c1f16", 1.1); line(ctx, [[4.6, -45.4], [1, -46.2], [0, -46]], "#2c1f16", 1.1);
  line(ctx, [[-2.4, -44], [2.4, -44]], rgba(SKIN_DARK, .85), .8);
  ellipse(ctx, -5.2, -48, 1.8, 1.2, rgba("#d77f73", .5)); ellipse(ctx, 5.2, -48, 1.8, 1.2, rgba("#d77f73", .5));
  // geada no pelo e hálito quando anda
  for (let i = 0; i < 7; i++) ellipse(ctx, -9 + i * 3, -62.6 + Math.abs(i - 3) * .9, .7, .7, rgba("#ffffff", .85));
  if (m.moving > .1) for (let i = 0; i < 3; i++) ellipse(ctx, 3 + i * 3, -44 - i * 1.6 - ((time * 6 + i) % 3), 1.2 + i * .4, 1 + i * .3, rgba("#ffffff", .32 - i * .08));
  ctx.restore();
}

/** Cortes na parca e no rosto, mais fundos conforme a vida cai. */
function wounds(ctx: CanvasRenderingContext2D, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba("#a3433f", .45 + wound * .5); ctx.lineWidth = 1; ctx.lineCap = "round";
  for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(2 + s * 3, -36); ctx.lineTo(4 + s * 3, -27); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-6.4, -55); ctx.lineTo(-4.6, -49); ctx.stroke(); ctx.lineCap = "butt";
}

/** O Esquimó Caçador inteiro, sem moldura nem sombra: `m` traz passada, preparo do arremesso e ferimento (testável parte por parte). */
export function drawEskimoHunter(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const rock = Math.sin(m.phase) * 1.1 * m.moving;
  ctx.save(); ctx.translate(rock * .5, 0);
  boots(ctx, c, m);
  parka(ctx, c, m, time);
  const { hand } = arms(ctx, c, m);
  head(ctx, c, m, time);
  spear(ctx, c, hand, throwWind(m), time);
  wounds(ctx, m.wound);
  ctx.restore();
}

export function renderEskimoHunterCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "eskimo-hunter", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawEskimoHunter(surface, colors, t, motion), 15);
}
