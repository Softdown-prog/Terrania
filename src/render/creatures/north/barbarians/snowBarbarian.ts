/**
 * Bárbaro da Neve (Norte, ADR 0207): de frente, largo e musculoso, com colete e capa de pele de urso, ombros e braços nus pintados de azul, calça de couro, botas de pele, capacete de
 * couro com chifres e tranças, barba cheia e um machado de gelo. Andando, as botas se alternam e o corpo pesa de lado; ao preparar a machadada (`bite`), o machado sobe acima da
 * cabeça; ferido, mostra cortes no peito e no rosto. Não decide acerto, dano nem empurrão.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { furAlong } from "../../shared/anatomy/fur.ts";
import { ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#6a4a36", light: "#a9805a", dark: "#2c1e16", accent: "#eef3f6", eye: "#2a394a", extra: "#86cbea" };
const MAX_HP = 170;
const SKIN = "#c99a7c", SKIN_DARK = "#8c5f48", BONE = "#efe4c6", BONE_DARK = "#b3a27a", PAINT = "#4f88c6";

/** A passada: de −1 a 1, no ritmo da fase andada; zero parado. */
export function stride(m: Pick<CreatureMotion, "phase" | "moving">): number { return m.moving * Math.sin(m.phase); }

/** Quanto o machado sobe no preparo da machadada (0 a 1, direto do `bite`). */
export function swingWind(m: Pick<CreatureMotion, "bite">): number { return m.bite; }

function line(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, color: string, width: number): void {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineCap = "butt";
}

/** Pernas de couro grossas e botas de pele que se alternam com a passada. */
function legs(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion): void {
  const s = stride(m);
  for (const side of [-1, 1]) {
    const lift = Math.max(0, s * side) * 3.4, x = side * 7;
    const g = ctx.createLinearGradient(x - 5, -20, x + 5, 0); g.addColorStop(0, c.light); g.addColorStop(1, c.dark);
    ctx.beginPath(); ctx.moveTo(x - 5.4, -22 - lift); ctx.lineTo(x + 5.4, -22 - lift); ctx.lineTo(x + 5.8, -4 - lift); ctx.quadraticCurveTo(x + 7 + side * 1.6, -2.4 - lift, x + 6.8 + side * 1.6, 0 - lift); ctx.lineTo(x - 6.8 + side * 1.6, 0 - lift); ctx.quadraticCurveTo(x - 7 + side * 1.6, -2.4 - lift, x - 5.8, -4 - lift); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = "#221812"; ctx.fillRect(x - 6, -1.2 - lift, 12.4, 1.5);
    furAlong(ctx, [[x - 5.6, -10 - lift], [x, -10.8 - lift], [x + 5.6, -10 - lift]], -1, { seed: m.seed + side * 4, count: 8, length: 3.4, sweep: 0, dark: "#c9d0d4", light: c.accent, alpha: .95, width: 1.3 });
    line(ctx, [[x - 3.6, -17 - lift], [x + 3.6, -17 - lift]], rgba(c.dark, .6), .8);
  }
}

/** O tronco: peito largo nu e pintado, colete e capa de pele de urso, cinto largo com fivela de osso. */
function torso(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const heave = Math.sin(time * 1.6 + m.seed) * .35 * (1 - m.moving);
  const skin = ctx.createLinearGradient(-15, -46, 15, -22); skin.addColorStop(0, "#dba98a"); skin.addColorStop(1, SKIN);
  ctx.beginPath(); ctx.moveTo(-14, -45 + heave); ctx.quadraticCurveTo(0, -48.4 + heave, 14, -45 + heave); ctx.lineTo(12.4, -22); ctx.quadraticCurveTo(0, -20, -12.4, -22); ctx.closePath();
  ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();
  // pintura azul no peito e músculos
  line(ctx, [[-8, -42], [-3, -37], [-8, -32]], rgba(PAINT, .95), 1.4); line(ctx, [[8, -42], [3, -37], [8, -32]], rgba(PAINT, .95), 1.4);
  line(ctx, [[0, -41], [0, -28]], rgba(PAINT, .8), 1); line(ctx, [[-3, -34], [3, -34]], rgba(SKIN_DARK, .8), .9); line(ctx, [[-2.6, -30], [2.6, -30]], rgba(SKIN_DARK, .7), .8);
  ellipse(ctx, -5.6, -39, 4, 2.6, rgba("#ffffff", .1)); ellipse(ctx, 5.6, -39, 4, 2.6, rgba("#ffffff", .1));
  // colete de pele e capa nos ombros
  const cape = ctx.createLinearGradient(-16, -46, 16, -34); cape.addColorStop(0, c.light); cape.addColorStop(1, c.base);
  ctx.beginPath(); ctx.moveTo(-17, -44); ctx.quadraticCurveTo(0, -50, 17, -44); ctx.lineTo(15.4, -35); ctx.quadraticCurveTo(0, -39, -15.4, -35); ctx.closePath();
  ctx.fillStyle = cape; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
  furAlong(ctx, [[-17, -44.4], [-9, -48], [0, -49], [9, -48], [17, -44.4]], -1, { seed: m.seed + 2, count: 20, length: 4, sweep: 0, dark: "#cfd6da", light: c.accent, alpha: .96, width: 1.6 });
  furAlong(ctx, [[-15.4, -35.2], [-8, -38], [0, -38.8], [8, -38], [15.4, -35.2]], 1, { seed: m.seed + 6, count: 16, length: 3.6, sweep: 0, dark: "#cfd6da", light: c.accent, alpha: .95, width: 1.5 });
  // cinto largo e fivela de osso
  ctx.fillStyle = "#3a2a1e"; ctx.fillRect(-13, -26.4, 26, 5); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.strokeRect(-13, -26.4, 26, 5);
  ctx.beginPath(); ctx.moveTo(-3.4, -26.4); ctx.lineTo(3.4, -26.4); ctx.lineTo(3.4, -21.4); ctx.lineTo(-3.4, -21.4); ctx.closePath(); ctx.fillStyle = BONE; ctx.fill(); ctx.stroke();
  line(ctx, [[-1.4, -25], [1.4, -25]], BONE_DARK, .8); line(ctx, [[-1.4, -22.8], [1.4, -22.8]], BONE_DARK, .8);
}

/** Braços nus e grossos: o do machado (esquerda do desenho) sobe no preparo; o outro balança com a passada. Faixa de couro e pintura azul. */
function arms(ctx: CanvasRenderingContext2D, m: CreatureMotion): { hand: readonly [number, number] } {
  const w = swingWind(m), s = stride(m);
  const arm = (pts: ReadonlyArray<readonly [number, number]>, sx: number): void => {
    line(ctx, pts, OUTLINE, 8); line(ctx, pts, SKIN, 6.4); line(ctx, [[pts[0]![0] + sx * .4, pts[0]![1] + .4], [pts[1]![0] + sx * .4, pts[1]![1]]], rgba("#ffffff", .22), 1.6);
    line(ctx, [[pts[0]![0], pts[0]![1] + 3.6], [pts[1]![0] + sx * .2, pts[1]![1] - 1.4]], rgba(PAINT, .9), 1.1);
    const bx = (pts[0]![0] + pts[1]![0]) / 2, by = (pts[0]![1] + pts[1]![1]) / 2;
    line(ctx, [[bx - 3.4, by - 1], [bx + 3.4, by + 1]], "#3a2a1e", 2.2);
  };
  const free: ReadonlyArray<readonly [number, number]> = [[14, -43], [18.6, -33 + s * 1.2], [17 - s * 2.6, -23]];
  arm(free, 1);
  ellipse(ctx, free[2]![0], free[2]![1] + 1.4, 3.8, 3.6, SKIN); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(free[2]![0], free[2]![1] + 1.4, 3.8, 3.6, 0, 0, Math.PI * 2); ctx.stroke();
  const hand: readonly [number, number] = [-19 - w * 1.4, -29 - w * 17];
  const upper: ReadonlyArray<readonly [number, number]> = [[-14, -43], [-19.6 - w * 2, -37 - w * 10], hand];
  arm(upper, -1);
  ellipse(ctx, hand[0], hand[1], 4, 3.8, SKIN); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(hand[0], hand[1], 4, 3.8, 0, 0, Math.PI * 2); ctx.stroke();
  return { hand };
}

/** O machado de gelo: cabo de madeira com tiras de couro e uma lâmina grande de gelo azul; sobe acima da cabeça no preparo. */
function axe(ctx: CanvasRenderingContext2D, c: Palette, hand: readonly [number, number], w: number, time: number): void {
  ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(-.12 + w * .5 + Math.sin(time * 1.2) * .01);
  line(ctx, [[0, 14], [0, -22]], OUTLINE, 3.8); line(ctx, [[0, 14], [0, -22]], "#7a5a3a", 2.4); line(ctx, [[-.6, 14], [-.6, -22]], rgba("#c8a678", .8), .6);
  for (let i = 0; i < 4; i++) line(ctx, [[-1.7, 6 - i * 2.6], [1.7, 7 - i * 2.6]], "#2c1e16", 1);
  ctx.beginPath(); ctx.moveTo(1.4, -22); ctx.lineTo(10.4, -27); ctx.quadraticCurveTo(13.4, -19, 10.4, -11); ctx.lineTo(1.4, -14.4); ctx.closePath();
  const g = ctx.createLinearGradient(1.4, -27, 12, -11); g.addColorStop(0, "#f2fcff"); g.addColorStop(.5, c.extra); g.addColorStop(1, "#4f93b8");
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.1; ctx.stroke();
  line(ctx, [[3, -20.4], [10, -24]], rgba("#ffffff", .85), .8); line(ctx, [[4, -16.4], [10.4, -17.6]], rgba("#2c6488", .5), .7);
  ellipse(ctx, 6.6, -18.6, 1.4, 1, rgba("#ffffff", .7));
  ctx.beginPath(); ctx.moveTo(-1.4, -21); ctx.lineTo(-4.6, -23.6); ctx.lineTo(-4, -19.6); ctx.closePath(); ctx.fillStyle = BONE; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .8; ctx.stroke();
  ctx.restore();
}

/** A cabeça: capacete de couro com dois chifres de osso, tranças, rosto largo com barba cheia e pintura azul, olhos duros e sobrancelhas grossas. */
function head(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const bob = Math.sin(m.phase * 2) * .6 * m.moving;
  ctx.save(); ctx.translate(0, bob);
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 9, -58); ctx.quadraticCurveTo(side * 16.6, -59, side * 15.4, -66); ctx.quadraticCurveTo(side * 14, -61.4, side * 8, -61); ctx.closePath();
    ctx.fillStyle = BONE; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke(); line(ctx, [[side * 11, -59.4], [side * 14.4, -63.6]], BONE_DARK, .7);
    line(ctx, [[side * 8.6, -50], [side * 11.6, -44], [side * 10.4, -38]], OUTLINE, 3.4); line(ctx, [[side * 8.6, -50], [side * 11.6, -44], [side * 10.4, -38]], "#c9a15e", 2.2);
    for (let i = 0; i < 3; i++) line(ctx, [[side * (9 + i * .6) - 1, -46 + i * 3.4], [side * (9 + i * .6) + 1, -45 + i * 3.4]], rgba(c.dark, .8), .7);
  }
  const helm = ctx.createRadialGradient(-3, -57, 2, 0, -54, 13); helm.addColorStop(0, c.light); helm.addColorStop(1, c.base);
  ctx.beginPath(); ctx.ellipse(0, -55, 12, 8.6, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = helm; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();
  line(ctx, [[-12, -55], [12, -55]], "#3a2a1e", 2); line(ctx, [[0, -63.4], [0, -56]], rgba(c.dark, .7), .9);
  const face = ctx.createRadialGradient(-2, -51, 1, 0, -49, 11); face.addColorStop(0, "#dfb08f"); face.addColorStop(1, SKIN);
  ellipse(ctx, 0, -49, 10.6, 9.8, face); ctx.strokeStyle = rgba(SKIN_DARK, .9); ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(0, -49, 10.6, 9.8, 0, 0, Math.PI * 2); ctx.stroke();
  // pintura azul sobre os olhos e na bochecha
  line(ctx, [[-9, -52], [-3.6, -53.4]], rgba(PAINT, .95), 1.8); line(ctx, [[9, -52], [3.6, -53.4]], rgba(PAINT, .95), 1.8);
  line(ctx, [[-8.6, -47.6], [-6.4, -45]], rgba(PAINT, .9), 1); line(ctx, [[8.6, -47.6], [6.4, -45]], rgba(PAINT, .9), 1);
  // olhos duros, sobrancelhas grossas, nariz
  const blink = Math.sin(time * .7 + m.seed * 7) > .985;
  for (const side of [-1, 1]) {
    const ex = side * 4.2;
    if (blink) line(ctx, [[ex - 2, -50.4], [ex + 2, -50.4]], OUTLINE, 1.2);
    else { ctx.beginPath(); ctx.ellipse(ex, -50.4, 2.3, 1.3, 0, 0, Math.PI * 2); ctx.fillStyle = "#f2e8d4"; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .7; ctx.stroke(); ellipse(ctx, ex, -50.4, 1, 1.1, c.eye); ellipse(ctx, ex - .3, -50.8, .3, .3, "#ffffff"); }
    line(ctx, [[ex - side * 3, -52.4 - side * .4], [ex + side * 2.4, -54.2 + side * .2 - (side > 0 ? 0 : 0)]], "#2a1c14", 1.9);
  }
  line(ctx, [[0, -50], [-.8, -46.6], [1, -46]], rgba(SKIN_DARK, .9), .9);
  // barba cheia e bigode
  const beard: Array<readonly [number, number]> = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (.12 + .76 * i / 14); beard.push([Math.cos(a) * 9.8, -46 + Math.sin(a) * 9.4]); }
  furAlong(ctx, beard, 1, { seed: m.seed + 13, count: 26, length: 5.4, sweep: 0, dark: "#8f5a2f", light: "#c78a4c", alpha: .98, width: 1.8 });
  line(ctx, [[-4.4, -45], [-1, -46.2], [0, -46]], "#7a4a28", 1.5); line(ctx, [[4.4, -45], [1, -46.2], [0, -46]], "#7a4a28", 1.5);
  line(ctx, [[-2.2, -43.6], [2.2, -43.6]], rgba(c.dark, .85), .9);
  for (let i = 0; i < 5; i++) ellipse(ctx, -6 + i * 3, -41.4 + Math.abs(i - 2) * .6, .7, .7, rgba("#ffffff", .85));
  if (m.moving > .1) for (let i = 0; i < 3; i++) ellipse(ctx, 3 + i * 3, -42 - i * 1.6 - ((time * 6 + i) % 3), 1.3 + i * .4, 1 + i * .3, rgba("#ffffff", .32 - i * .08));
  ctx.restore();
}

/** Cortes no peito e no rosto, mais fundos conforme a vida cai. */
function wounds(ctx: CanvasRenderingContext2D, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba("#a3433f", .45 + wound * .5); ctx.lineWidth = 1.1; ctx.lineCap = "round";
  for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(-9 + s * 3, -41); ctx.lineTo(-6 + s * 3, -31); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(5, -53); ctx.lineTo(7, -46); ctx.stroke(); ctx.lineCap = "butt";
}

/** O Bárbaro da Neve inteiro, sem moldura nem sombra: `m` traz passada, preparo da machadada e ferimento (testável parte por parte). */
export function drawSnowBarbarian(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const rock = Math.sin(m.phase) * 1.4 * m.moving;
  ctx.save(); ctx.translate(rock * .5, 0);
  legs(ctx, c, m);
  torso(ctx, c, m, time);
  const { hand } = arms(ctx, m);
  head(ctx, c, m, time);
  axe(ctx, c, hand, swingWind(m), time);
  wounds(ctx, m.wound);
  ctx.restore();
}

export function renderSnowBarbarianCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "snow-barbarian", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawSnowBarbarian(surface, colors, t, motion), 17);
}
