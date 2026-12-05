/**
 * Esquimó Xamã (Norte, ADR 0206): de frente, com manto longo azul-acinzentado bordado de zigue-zague branco, barra de pele, cinto com contas de osso, capuz de pele com uma
 * galhada de osso, rosto pintado de azul e olhos de gelo. Segura o cajado do totem (poste de madeira com caveira de osso e cristal de geada) na mão direita (a esquerda do
 * desenho); ao chamar o frio (`bite`) o cajado sobe, o cristal brilha e a mão livre solta lascas de gelo; ferido, mostra cortes no manto. Não decide acerto, dano nem cura.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { furAlong } from "../../shared/anatomy/fur.ts";
import { ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#4d6280", light: "#86a3c2", dark: "#222c3d", accent: "#eaf6ff", eye: "#9cecff", extra: "#d8c797" };
const MAX_HP = 95;
const SKIN = "#c4967a", SKIN_DARK = "#8a5f48", BONE = "#efe4c6", BONE_DARK = "#b3a27a", ICE = "#9fe6ff";

/** A passada: de −1 a 1, no ritmo da fase andada; zero parado. */
export function stride(m: Pick<CreatureMotion, "phase" | "moving">): number { return m.moving * Math.sin(m.phase); }

/** Quanto o cajado sobe no chamado do frio (0 a 1, direto do `bite`). */
export function callWind(m: Pick<CreatureMotion, "bite">): number { return m.bite; }

function line(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, color: string, width: number): void {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineCap = "butt";
}

/** As botas de pele aparecem sob a barra do manto e se alternam com a passada. */
function boots(ctx: CanvasRenderingContext2D, m: CreatureMotion): void {
  const s = stride(m);
  for (const side of [-1, 1]) {
    const lift = Math.max(0, s * side) * 2.8, x = side * 6;
    ctx.beginPath(); ctx.moveTo(x - 4, -6 - lift); ctx.lineTo(x + 4, -6 - lift); ctx.lineTo(x + 4.6, -1.6 - lift); ctx.quadraticCurveTo(x + 6 + side, -1 - lift, x + 5.6 + side, 0 - lift); ctx.lineTo(x - 5.6 + side, 0 - lift); ctx.quadraticCurveTo(x - 5.8 + side, -1 - lift, x - 4.6, -1.6 - lift); ctx.closePath();
    ctx.fillStyle = "#4a382a"; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.1; ctx.stroke();
    line(ctx, [[x - 4.4, -1 - lift], [x + 4.6, -1 - lift]], "#20170f", 1.2);
  }
}

/** O manto: trapézio longo com degradê, faixa de zigue-zague e pontos brancos, barra de pele, cinto com contas e franja de osso. */
function robe(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const sway = Math.sin(time * 1.2 + m.seed) * .5 * (1 - m.moving) + Math.sin(m.phase) * 1.2 * m.moving;
  const g = ctx.createLinearGradient(-15, -44, 15, -6);
  g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.moveTo(-10, -43); ctx.quadraticCurveTo(0, -46, 10, -43); ctx.lineTo(17 + sway, -6); ctx.quadraticCurveTo(0, -3.4, -17 + sway, -6); ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();
  line(ctx, [[0, -43], [.3, -26], [0, -5]], rgba(c.dark, .7), .9);
  line(ctx, [[-8, -38], [-12.4, -14]], rgba(c.dark, .5), .9); line(ctx, [[8, -38], [12.6, -14]], rgba(c.dark, .5), .9);
  // faixa de zigue-zague bordada em branco e pontos
  const zig: Array<readonly [number, number]> = []; for (let i = 0; i <= 12; i++) zig.push([-15 + i * 2.5 + sway * .75, -13 + (i % 2) * -3.2]);
  line(ctx, zig, rgba(c.accent, .92), 1.1);
  for (let i = 0; i < 6; i++) ellipse(ctx, -12.4 + i * 4.9 + sway * .7, -8.6, .8, .8, rgba(c.accent, .85));
  // barra de pele e ombreira de pele
  furAlong(ctx, [[-17 + sway, -6.6], [-8, -4.6], [0, -4], [8, -4.6], [17 + sway, -6.6]], 1, { seed: m.seed + 3, count: 17, length: 3.4, sweep: 0, dark: "#ccd5db", light: c.accent, alpha: .95, width: 1.4 });
  ellipse(ctx, 0, -5.6, 16.4, 2, rgba(c.accent, .9));
  furAlong(ctx, [[-13, -42], [-7, -44.4], [0, -45], [7, -44.4], [13, -42]], -1, { seed: m.seed + 8, count: 14, length: 3.4, sweep: 0, dark: "#ccd5db", light: c.accent, alpha: .95, width: 1.4 });
  // cinto com contas e franja de osso
  line(ctx, [[-13.4, -24], [0, -22.4], [13.4, -24]], "#cdb680", 2.2); line(ctx, [[-13.4, -24], [0, -22.4], [13.4, -24]], rgba(c.dark, .6), .7);
  for (const [x, len] of [[-8, 4.6], [-4, 6.4], [-.4, 4], [3.6, 6], [7.6, 4.4]] as const) {
    line(ctx, [[x, -22.8], [x, -22.8 + len]], c.dark, .8);
    ellipse(ctx, x, -22 + len, 1.4, 1.9, BONE); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .6; ctx.beginPath(); ctx.ellipse(x, -22 + len, 1.4, 1.9, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

/** Os braços: o do cajado (esquerda do desenho) sobe no chamado; o livre se abre e solta lascas de gelo quando o frio é chamado. */
function arms(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): { hand: readonly [number, number] } {
  const w = callWind(m), s = stride(m);
  const free: ReadonlyArray<readonly [number, number]> = [[10.6, -41], [15.6 + w * 2, -33 - w * 4], [15 + w * 3 - s * 2, -25 - w * 9]];
  line(ctx, free, OUTLINE, 6.4); line(ctx, free, c.base, 4.8); line(ctx, [[11, -40.6], [15.6, -33]], rgba(c.light, .6), 1.4);
  ellipse(ctx, free[2]![0], free[2]![1] + 1, 3, 2.8, SKIN); ctx.strokeStyle = SKIN_DARK; ctx.lineWidth = .7; ctx.beginPath(); ctx.ellipse(free[2]![0], free[2]![1] + 1, 3, 2.8, 0, 0, Math.PI * 2); ctx.stroke();
  if (w > .15) for (let i = 0; i < 4; i++) {
    const a = time * 3 + i * 1.7, r = 4 + w * 5 + (i % 2) * 2, x = free[2]![0] + Math.cos(a) * r, y = free[2]![1] - 4 + Math.sin(a) * r * .8;
    ctx.beginPath(); ctx.moveTo(x, y - 2.4); ctx.lineTo(x + 1.1, y); ctx.lineTo(x, y + 2.4); ctx.lineTo(x - 1.1, y); ctx.closePath();
    ctx.fillStyle = rgba(ICE, .55 + w * .4); ctx.fill(); ctx.strokeStyle = rgba(c.accent, .8); ctx.lineWidth = .6; ctx.stroke();
  }
  const hand: readonly [number, number] = [-15.6 - w * 1.4, -28 - w * 9];
  const arm: ReadonlyArray<readonly [number, number]> = [[-10.6, -41], [-15.6 - w, -35 - w * 6], hand];
  line(ctx, arm, OUTLINE, 6.4); line(ctx, arm, c.base, 4.8); line(ctx, [[-11, -40.6], [-15.8 - w, -35.4 - w * 6]], rgba(c.light, .6), 1.4);
  ellipse(ctx, hand[0], hand[1], 3.2, 3, SKIN); ctx.strokeStyle = SKIN_DARK; ctx.lineWidth = .7; ctx.beginPath(); ctx.ellipse(hand[0], hand[1], 3.2, 3, 0, 0, Math.PI * 2); ctx.stroke();
  return { hand };
}

/** O cajado do totem: poste de madeira com tiras e penas, caveira de osso e cristal de geada que brilha mais no chamado. */
function totem(ctx: CanvasRenderingContext2D, c: Palette, hand: readonly [number, number], w: number, time: number): void {
  ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(-.04 - w * .1 + Math.sin(time * 1.1) * .01);
  line(ctx, [[0, 20], [0, -16]], OUTLINE, 3.8); line(ctx, [[0, 20], [0, -16]], "#7d5d3d", 2.4); line(ctx, [[-.6, 20], [-.6, -16]], rgba("#c8a678", .8), .6);
  for (let i = 0; i < 3; i++) line(ctx, [[-1.6, -9 + i * 3.4], [1.6, -8 + i * 3.4]], "#dbcc9f", .9);
  // caveira de osso no alto do poste
  ctx.beginPath(); ctx.moveTo(-4.4, -15); ctx.quadraticCurveTo(-5.4, -24, 0, -25); ctx.quadraticCurveTo(5.4, -24, 4.4, -15); ctx.lineTo(2.6, -13); ctx.lineTo(-2.6, -13); ctx.closePath();
  const g = ctx.createLinearGradient(-4, -25, 4, -13); g.addColorStop(0, "#fffaea"); g.addColorStop(1, BONE_DARK);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke();
  const glow = .5 + w * .5 + Math.sin(time * 2.4) * .08;
  ellipse(ctx, -1.9, -20, 1.2, 1.5, OUTLINE); ellipse(ctx, 1.9, -20, 1.2, 1.5, OUTLINE);
  ellipse(ctx, -1.9, -20, .7, .9, rgba(ICE, glow)); ellipse(ctx, 1.9, -20, .7, .9, rgba(ICE, glow));
  line(ctx, [[-1.6, -15.6], [1.6, -15.6]], rgba(c.dark, .8), .7);
  // cristal de geada, penas e brilho
  ctx.beginPath(); ctx.moveTo(-2.6, -25); ctx.lineTo(0, -37); ctx.lineTo(2.6, -25); ctx.lineTo(0, -23.4); ctx.closePath();
  const cg = ctx.createLinearGradient(-2.6, -37, 2.6, -24); cg.addColorStop(0, "#eefcff"); cg.addColorStop(1, rgba(ICE, .9));
  ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.stroke(); line(ctx, [[0, -35], [0, -25.4]], rgba("#ffffff", .8), .6);
  ellipse(ctx, 0, -30, 5 + w * 4, 7 + w * 4, rgba(ICE, .14 + w * .22));
  for (const side of [-1, 1]) { line(ctx, [[side * 3.6, -14], [side * 5.4, -9 + Math.sin(time * 1.6 + side) * .6], [side * 5, -4]], "#d8cdb0", .8); ellipse(ctx, side * 5, -3.4, 1, 2.2, rgba(c.extra, .95)); }
  ctx.restore();
}

/** A cabeça: capuz de pele com galhada de osso, rosto pintado de azul, olhos de gelo, sobrancelhas brancas e barbicha. */
function head(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const bob = Math.sin(m.phase * 2) * .5 * m.moving;
  ctx.save(); ctx.translate(0, bob);
  // galhada de osso atrás do capuz
  for (const side of [-1, 1]) {
    line(ctx, [[side * 8, -59], [side * 11.6, -63], [side * 11, -65]], OUTLINE, 3); line(ctx, [[side * 8, -59], [side * 11.6, -63], [side * 11, -65]], BONE, 1.8);
    line(ctx, [[side * 11.4, -62.6], [side * 15, -64.2]], OUTLINE, 2.4); line(ctx, [[side * 11.4, -62.6], [side * 15, -64.2]], BONE, 1.3);
  }
  const hood = ctx.createRadialGradient(-3, -56, 2, 0, -52, 14); hood.addColorStop(0, c.light); hood.addColorStop(1, c.base);
  ellipse(ctx, 0, -52, 13.4, 13, hood); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(0, -52, 13.4, 13, 0, 0, Math.PI * 2); ctx.stroke();
  const face = ctx.createRadialGradient(-2, -53, 1, 0, -51, 9); face.addColorStop(0, "#d9ad90"); face.addColorStop(1, SKIN);
  ellipse(ctx, 0, -51, 8.4, 8.8, face); ctx.strokeStyle = rgba(SKIN_DARK, .9); ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(0, -51, 8.4, 8.8, 0, 0, Math.PI * 2); ctx.stroke();
  const ring: Array<readonly [number, number]> = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (1.04 + .92 * i / 16); ring.push([Math.cos(a) * 10, -50.6 + Math.sin(a) * 10.8]); }
  furAlong(ctx, ring, -1, { seed: m.seed + 9, count: 24, length: 4, sweep: 0, dark: "#c3cbd0", light: c.accent, alpha: .96, width: 1.5 });
  // pintura de guerra azul: faixa sob os olhos e riscos no queixo
  line(ctx, [[-7, -50], [-1.6, -49.2]], rgba("#4d86c4", .95), 1.5); line(ctx, [[7, -50], [1.6, -49.2]], rgba("#4d86c4", .95), 1.5);
  for (const side of [-1, 1]) for (let i = 0; i < 2; i++) line(ctx, [[side * (2.4 + i * 1.8), -45.4], [side * (2.4 + i * 1.8), -42.6]], rgba("#4d86c4", .95), .9);
  // olhos de gelo, sobrancelhas brancas, nariz e barbicha
  const blink = Math.sin(time * .8 + m.seed * 7) > .985;
  for (const side of [-1, 1]) {
    const ex = side * 3.5;
    if (blink) line(ctx, [[ex - 1.9, -52], [ex + 1.9, -52]], OUTLINE, 1.1);
    else { ctx.beginPath(); ctx.ellipse(ex, -52, 2.2, 1.2, side * .1, 0, Math.PI * 2); ctx.fillStyle = "#e9faff"; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .7; ctx.stroke(); ellipse(ctx, ex, -52, 1, 1, c.eye); ellipse(ctx, ex, -52, .45, .5, "#28506b"); ellipse(ctx, ex - .3, -52.4, .3, .3, "#ffffff"); }
    line(ctx, [[ex - side * 2.6, -54.4], [ex + side * 2.4, -55.4]], c.accent, 1.4);
  }
  line(ctx, [[0, -51], [-.5, -48.6], [.8, -48]], rgba(SKIN_DARK, .9), .8);
  line(ctx, [[-2.4, -45], [2.4, -45]], rgba(SKIN_DARK, .85), .8);
  furAlong(ctx, [[-2.6, -43.6], [0, -42.4], [2.6, -43.6]], 1, { seed: m.seed + 11, count: 6, length: 4.6, sweep: 0, dark: "#cdd5da", light: c.accent, alpha: .95, width: 1.2 });
  if (m.moving > .1) for (let i = 0; i < 3; i++) ellipse(ctx, 3 + i * 3, -44 - i * 1.6 - ((time * 6 + i) % 3), 1.2 + i * .4, 1 + i * .3, rgba("#ffffff", .32 - i * .08));
  ctx.restore();
}

/** Cortes no manto e no rosto, mais fundos conforme a vida cai. */
function wounds(ctx: CanvasRenderingContext2D, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba("#a3433f", .45 + wound * .5); ctx.lineWidth = 1; ctx.lineCap = "round";
  for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(2 + s * 3, -38); ctx.lineTo(4 + s * 3, -28); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-6, -54.6); ctx.lineTo(-4.4, -48.6); ctx.stroke(); ctx.lineCap = "butt";
}

/** O Esquimó Xamã inteiro, sem moldura nem sombra: `m` traz passada, chamado do frio e ferimento (testável parte por parte). */
export function drawEskimoShaman(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const rock = Math.sin(m.phase) * .9 * m.moving;
  ctx.save(); ctx.translate(rock * .5, 0);
  boots(ctx, m);
  robe(ctx, c, m, time);
  const { hand } = arms(ctx, c, m, time);
  head(ctx, c, m, time);
  totem(ctx, c, hand, callWind(m), time);
  wounds(ctx, m.wound);
  ctx.restore();
}

export function renderEskimoShamanCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "eskimo-shaman", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawEskimoShaman(surface, colors, t, motion), 15);
}
