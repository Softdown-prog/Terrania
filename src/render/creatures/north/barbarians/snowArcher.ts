/**
 * Arqueiro Bárbaro (Norte, ADR 0210): de frente, esguio, com capuz de pele de lobo, colete de couro cru, braços e rosto pintados de azul, perneiras de pele, aljava de flechas
 * de gelo nas costas e um arco longo de osso e madeira na mão esquerda do desenho. Parado, a flecha de gelo já está encaixada; ao preparar o tiro (`bite`) a mão da corda
 * puxa a flecha até o queixo e o arco se curva; andando, as botas se alternam; ferido, mostra cortes no peito e no rosto. Não decide acerto, dano nem lentidão.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { furAlong } from "../../shared/anatomy/fur.ts";
import { ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#5b5a52", light: "#8f8b7c", dark: "#25241f", accent: "#e8eef0", eye: "#27506e", extra: "#8fd3f0" };
const MAX_HP = 105;
const SKIN = "#cfa384", SKIN_DARK = "#8f6650", BONE = "#efe4c6", BONE_DARK = "#b3a27a", PAINT = "#4f88c6", WOOD = "#7a5a3a";

/** A passada: de −1 a 1, no ritmo da fase andada; zero parado. */
export function stride(m: Pick<CreatureMotion, "phase" | "moving">): number { return m.moving * Math.sin(m.phase); }

/** Quanto a corda é puxada no preparo do tiro (0 a 1, direto do `bite`). */
export function drawPull(m: Pick<CreatureMotion, "bite">): number { return m.bite; }

function line(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, color: string, width: number): void {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineCap = "butt";
}

/** Pernas esguias de couro com perneiras de pele e botas que se alternam com a passada. */
function legs(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion): void {
  const s = stride(m);
  for (const side of [-1, 1]) {
    const lift = Math.max(0, s * side) * 3.2, x = side * 5.6;
    const g = ctx.createLinearGradient(x - 4, -20, x + 4, 0); g.addColorStop(0, c.light); g.addColorStop(1, c.dark);
    ctx.beginPath(); ctx.moveTo(x - 4.2, -22 - lift); ctx.lineTo(x + 4.2, -22 - lift); ctx.lineTo(x + 4.6, -4 - lift); ctx.quadraticCurveTo(x + 5.8 + side * 1.4, -2.4 - lift, x + 5.6 + side * 1.4, 0 - lift); ctx.lineTo(x - 5.6 + side * 1.4, 0 - lift); ctx.quadraticCurveTo(x - 5.8 + side * 1.4, -2.4 - lift, x - 4.6, -4 - lift); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = "#1e1a15"; ctx.fillRect(x - 5, -1.2 - lift, 10.4, 1.4);
    furAlong(ctx, [[x - 4.6, -11 - lift], [x, -11.8 - lift], [x + 4.6, -11 - lift]], -1, { seed: m.seed + side * 4, count: 7, length: 3, sweep: 0, dark: "#c9d0d4", light: c.accent, alpha: .95, width: 1.2 });
    line(ctx, [[x - 3, -17 - lift], [x + 3, -17 - lift]], rgba(c.dark, .6), .8);
  }
}

/** A aljava com as penas das flechas, atrás do ombro direito do desenho (vista de frente: aparece por cima do ombro). */
function quiver(ctx: CanvasRenderingContext2D, c: Palette): void {
  ctx.save(); ctx.translate(9, -46); ctx.rotate(.28);
  ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(3, 0); ctx.lineTo(3.8, -17); ctx.lineTo(-3.8, -17); ctx.closePath();
  ctx.fillStyle = "#4a3624"; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke();
  line(ctx, [[-3.4, -9], [3.4, -9]], BONE_DARK, .8);
  for (let i = 0; i < 4; i++) { const x = -2.6 + i * 1.8; line(ctx, [[x, -17], [x + .3, -22.4 - (i % 2)]], BONE, 1); ellipse(ctx, x + .3, -23.4 - (i % 2), 1.1, 1.3, rgba(c.extra, .9)); }
  ctx.restore();
}

/** O tronco: peito estreito pintado, colete de couro cru fechado por tiras, gola de pele e cinto com a faca de osso. */
function torso(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const heave = Math.sin(time * 1.6 + m.seed) * .35 * (1 - m.moving);
  const vest = ctx.createLinearGradient(-12, -46, 12, -22); vest.addColorStop(0, c.light); vest.addColorStop(1, c.base);
  ctx.beginPath(); ctx.moveTo(-12, -45 + heave); ctx.quadraticCurveTo(0, -48 + heave, 12, -45 + heave); ctx.lineTo(10.4, -22); ctx.quadraticCurveTo(0, -20, -10.4, -22); ctx.closePath();
  ctx.fillStyle = vest; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();
  for (let i = 0; i < 4; i++) { const y = -41 + i * 5; line(ctx, [[-3, y], [3, y + 2]], "#2a1f16", 1); line(ctx, [[3, y], [-3, y + 2]], "#2a1f16", 1); }
  line(ctx, [[0, -43], [0, -24]], rgba(c.dark, .55), .8);
  line(ctx, [[-9, -40], [-4, -35]], rgba(PAINT, .85), 1.1); line(ctx, [[9, -40], [4, -35]], rgba(PAINT, .85), 1.1);
  furAlong(ctx, [[-13, -45], [-6, -48.4], [0, -49], [6, -48.4], [13, -45]], -1, { seed: m.seed + 2, count: 16, length: 3.8, sweep: 0, dark: "#cfd6da", light: c.accent, alpha: .96, width: 1.5 });
  ctx.fillStyle = "#3a2a1e"; ctx.fillRect(-11, -26.4, 22, 4.4); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.strokeRect(-11, -26.4, 22, 4.4);
  ctx.beginPath(); ctx.moveTo(5, -22); ctx.lineTo(7.6, -22); ctx.lineTo(7, -14); ctx.lineTo(5.4, -14); ctx.closePath(); ctx.fillStyle = BONE; ctx.fill(); ctx.stroke();
}

/** A posição da mão da corda: perto do cinto parada, no queixo com o arco puxado. */
function pullHand(w: number): readonly [number, number] { return [-12 + w * 14, -34 - w * 8]; }

/** Braços: o esquerdo do desenho estica o arco; o direito leva a mão da corda ao queixo. A pintura azul e a faixa de couro marcam os dois. */
function arms(ctx: CanvasRenderingContext2D, m: CreatureMotion): { bowHand: readonly [number, number]; drawHand: readonly [number, number] } {
  const w = drawPull(m), s = stride(m);
  const arm = (pts: ReadonlyArray<readonly [number, number]>): void => {
    line(ctx, pts, OUTLINE, 6.6); line(ctx, pts, SKIN, 5); line(ctx, [[pts[0]![0], pts[0]![1] + 3], [pts[1]![0], pts[1]![1] - 1.2]], rgba(PAINT, .9), 1);
    const bx = (pts[0]![0] + pts[1]![0]) / 2, by = (pts[0]![1] + pts[1]![1]) / 2;
    line(ctx, [[bx - 2.8, by - .8], [bx + 2.8, by + .8]], "#3a2a1e", 1.8);
  };
  const bowHand: readonly [number, number] = [-21, -37 - s * 1];
  arm([[-12, -43], [-17, -40], bowHand]);
  const drawHand = pullHand(w);
  arm([[12, -43], [8 + w * 3, -39 - w * 3], drawHand]);
  for (const h of [bowHand, drawHand]) { ellipse(ctx, h[0], h[1], 3.2, 3, SKIN); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(h[0], h[1], 3.2, 3, 0, 0, Math.PI * 2); ctx.stroke(); }
  return { bowHand, drawHand };
}

/** O arco longo de osso e madeira, curvado mais quanto mais a corda é puxada, com a corda e a flecha de gelo encaixada. */
function bow(ctx: CanvasRenderingContext2D, c: Palette, hand: readonly [number, number], drawHand: readonly [number, number], w: number): void {
  const top: readonly [number, number] = [hand[0] + 2 - w * 2, hand[1] - 24], bottom: readonly [number, number] = [hand[0] + 2 - w * 2, hand[1] + 22], bulge = hand[0] - 5.4 - w * 2;
  ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.quadraticCurveTo(bulge - 2, hand[1], bottom[0], bottom[1]);
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4.2; ctx.lineCap = "round"; ctx.stroke(); ctx.strokeStyle = WOOD; ctx.lineWidth = 2.6; ctx.stroke(); ctx.lineCap = "butt";
  line(ctx, [[hand[0] - 3, hand[1] - 5], [hand[0] - 3, hand[1] + 5]], BONE, 3); line(ctx, [[hand[0] - 3, hand[1] - 5], [hand[0] - 3, hand[1] + 5]], BONE_DARK, .7);
  for (const tip of [top, bottom]) ellipse(ctx, tip[0], tip[1], 1.4, 1.4, BONE);
  line(ctx, [top, drawHand, bottom], rgba("#efe6cf", .9), .8);
  // a flecha de gelo, do dedo da corda até a ponta além do arco
  const tipX = hand[0] - 9;
  line(ctx, [[drawHand[0], drawHand[1]], [tipX, hand[1]]], OUTLINE, 2); line(ctx, [[drawHand[0], drawHand[1]], [tipX, hand[1]]], "#cdb98f", 1);
  ctx.beginPath(); ctx.moveTo(tipX - 4.4, hand[1]); ctx.lineTo(tipX, hand[1] - 2.2); ctx.lineTo(tipX + .6, hand[1]); ctx.lineTo(tipX, hand[1] + 2.2); ctx.closePath();
  const g = ctx.createLinearGradient(tipX - 4.4, hand[1], tipX + .6, hand[1]); g.addColorStop(0, "#f2fcff"); g.addColorStop(1, c.extra);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .8; ctx.stroke();
  line(ctx, [[drawHand[0] + 1.4, drawHand[1] - 1.4], [drawHand[0] + 3.4, drawHand[1] - 2.6]], BONE, 1.1); line(ctx, [[drawHand[0] + 1.4, drawHand[1] + 1.4], [drawHand[0] + 3.4, drawHand[1] + 2.6]], BONE, 1.1);
}

/** A cabeça: capuz de pele de lobo com orelhas, rosto pintado de azul, olhos apertados de mira, barba curta trançada. */
function head(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const bob = Math.sin(m.phase * 2) * .5 * m.moving;
  ctx.save(); ctx.translate(0, bob);
  const hood = ctx.createRadialGradient(-3, -57, 2, 0, -53, 14); hood.addColorStop(0, c.light); hood.addColorStop(1, c.base);
  ctx.beginPath(); ctx.ellipse(0, -53, 12.6, 11, 0, Math.PI * .92, Math.PI * 2.08); ctx.closePath(); ctx.fillStyle = hood; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * 7, -61); ctx.lineTo(side * 11, -64.4); ctx.lineTo(side * 12.4, -60); ctx.closePath(); ctx.fillStyle = c.base; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke(); ctx.beginPath(); ctx.moveTo(side * 8.6, -61); ctx.lineTo(side * 10.8, -62.6); ctx.lineTo(side * 11.4, -61); ctx.closePath(); ctx.fillStyle = rgba("#e8b5a8", .8); ctx.fill(); }
  furAlong(ctx, [[-12, -50], [-9, -58], [0, -61.4], [9, -58], [12, -50]], -1, { seed: m.seed + 8, count: 22, length: 3.4, sweep: 0, dark: "#cfd6da", light: c.accent, alpha: .95, width: 1.5 });
  const face = ctx.createRadialGradient(-2, -51, 1, 0, -49, 10); face.addColorStop(0, "#e0b595"); face.addColorStop(1, SKIN);
  ellipse(ctx, 0, -49, 9, 8.6, face); ctx.strokeStyle = rgba(SKIN_DARK, .9); ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(0, -49, 9, 8.6, 0, 0, Math.PI * 2); ctx.stroke();
  line(ctx, [[-7.6, -53], [-2.6, -54]], rgba(PAINT, .95), 1.6); line(ctx, [[7.6, -53], [2.6, -54]], rgba(PAINT, .95), 1.6); line(ctx, [[0, -56], [0, -52.6]], rgba(PAINT, .9), 1.2);
  const blink = Math.sin(time * .8 + m.seed * 7) > .985;
  for (const side of [-1, 1]) {
    const ex = side * 3.8;
    if (blink) line(ctx, [[ex - 1.8, -50.2], [ex + 1.8, -50.2]], OUTLINE, 1.1);
    else { ctx.beginPath(); ctx.ellipse(ex, -50.2, 2.1, 1, 0, 0, Math.PI * 2); ctx.fillStyle = "#f2e8d4"; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .7; ctx.stroke(); ellipse(ctx, ex, -50.2, .9, .9, c.eye); }
    line(ctx, [[ex - side * 2.8, -52], [ex + side * 2.2, -53]], "#2a1c14", 1.5);
  }
  line(ctx, [[0, -49.6], [-.7, -46.8], [.9, -46.4]], rgba(SKIN_DARK, .9), .8);
  const beard: Array<readonly [number, number]> = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (.18 + .64 * i / 10); beard.push([Math.cos(a) * 8.2, -46 + Math.sin(a) * 7.6]); }
  furAlong(ctx, beard, 1, { seed: m.seed + 13, count: 16, length: 4, sweep: 0, dark: "#8f6a3f", light: "#c99a5c", alpha: .98, width: 1.5 });
  line(ctx, [[0, -41], [0, -36.4]], "#8f6a3f", 1.6); ellipse(ctx, 0, -35.8, 1, 1, BONE);
  if (m.moving > .1) for (let i = 0; i < 3; i++) ellipse(ctx, 3 + i * 3, -42 - i * 1.6 - ((time * 6 + i) % 3), 1.2 + i * .4, 1 + i * .3, rgba("#ffffff", .3 - i * .08));
  ctx.restore();
}

/** Cortes no peito e no rosto, mais fundos conforme a vida cai. */
function wounds(ctx: CanvasRenderingContext2D, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba("#a3433f", .45 + wound * .5); ctx.lineWidth = 1.1; ctx.lineCap = "round";
  for (let s = 0; s < 2; s++) { ctx.beginPath(); ctx.moveTo(-8 + s * 3, -41); ctx.lineTo(-5 + s * 3, -32); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(4, -53); ctx.lineTo(6, -46); ctx.stroke(); ctx.lineCap = "butt";
}

/** O Arqueiro Bárbaro inteiro, sem moldura nem sombra: `m` traz passada, puxada da corda e ferimento (testável parte por parte). */
export function drawSnowArcher(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const rock = Math.sin(m.phase) * 1.1 * m.moving;
  ctx.save(); ctx.translate(rock * .5, 0);
  legs(ctx, c, m);
  quiver(ctx, c);
  torso(ctx, c, m, time);
  const { bowHand, drawHand } = arms(ctx, m);
  head(ctx, c, m, time);
  bow(ctx, c, bowHand, drawHand, drawPull(m));
  wounds(ctx, m.wound);
  ctx.restore();
}

export function renderSnowArcherCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "snow-archer", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawSnowArcher(surface, colors, t, motion), 15);
}
