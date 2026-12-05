/**
 * Banshee da Geada (Norte), redesenhada (ADR 0198): um espectro de mulher que **flutua** sem tocar o chão, visto de frente. O vestido rasgado desce do ombro e se desfaz
 * em fiapos que balançam (e se arrastam para o lado em que ela se move); o cabelo comprido corre ao vento; o rosto é pálido, de olhos ocos com brilho gelado, e uma coroa de
 * cristais. No **lamento** (o golpe de longe) a boca se abre, os braços sobem de mãos abertas, ondas de som surgem dos dois lados e os cacos de gelo que giram em volta crescem.
 * A vida que falta aparece em rachaduras no peito e no rosto. Desenhada de frente, não entra na tabela de lados e nunca espelha. Não decide acerto, dano nem saque.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { clamp01, ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#6aa6c4", light: "#d8f3fa", dark: "#2c4f68", accent: "#8fe3ff", eye: "#e8ffff", extra: "#a9d3e4" };
const MAX_HP = 155;

/** Quantas pontas tem a barra rasgada do vestido e quantos cacos de gelo giram em volta. */
export const HEM_POINTS = 7;
export const ORBIT_SHARDS = 5;
/** O desenho é montado em 100 %, mas reduzido a este fator para não passar da barra de vida (a coroa chegaria a 83 de altura). */
export const BODY_SCALE = .74;
/** A altura em que ela paira (negativa: acima do chão) e como balança com o tempo; cada indivíduo numa fase. */
export function hoverHeight(time: number, seed: number): number { return -7 + Math.sin(time * 1.8 + seed * 4) * 1.6; }
/** O quanto a boca e os braços se abrem no lamento (0 a 1). */
export function wail(bite: number): number { return clamp01(bite); }

/** Um caco de gelo: losango alongado de ponta fina, com fio de luz. */
function shard(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, w: number, h: number, tilt: number, alpha: number): void {
  ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + tilt * .4, y - h * .6); ctx.lineTo(x + tilt, y - h); ctx.lineTo(x + w * .6 + tilt * .5, y - h * .5); ctx.lineTo(x + w, y); ctx.closePath();
  ctx.fillStyle = rgba(c.accent, alpha); ctx.fill(); ctx.strokeStyle = rgba(c.dark, .7); ctx.lineWidth = .8; ctx.lineJoin = "round"; ctx.stroke();
  ctx.strokeStyle = rgba(c.eye, alpha * .9); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(x, y - 1); ctx.lineTo(x + tilt * .85, y - h * .85); ctx.stroke();
}

/** O vestido: do ombro se alarga e termina numa barra de pontas que balançam; some em transparência para baixo, como névoa. */
function gown(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number, lean: number): void {
  ctx.beginPath(); ctx.moveTo(-9, -46); ctx.bezierCurveTo(-13, -36, -19, -22, -22 + lean, -12);
  for (let i = 0; i < HEM_POINTS; i++) {
    const t = i / (HEM_POINTS - 1);
    ctx.lineTo(-22 + lean * 1.4 + t * 44, -12 + (i % 2 ? 6 + Math.sin(time * 2.2 + i * 1.3 + m.seed * 5) * 2.2 : 0));
  }
  ctx.bezierCurveTo(19 + lean, -22, 13, -36, 9, -46); ctx.closePath();
  const g = ctx.createLinearGradient(0, -46, 0, -4); g.addColorStop(0, rgba(c.light, .96)); g.addColorStop(.55, rgba(c.base, .72)); g.addColorStop(1, rgba(c.base, .12));
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(c.dark, .55); ctx.lineWidth = 1; ctx.stroke();
  ctx.strokeStyle = rgba(c.dark, .28); ctx.lineWidth = .9;
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 2.2, -41); ctx.quadraticCurveTo(k * 5 + lean * .4, -26, k * 7.4 + lean, -13); ctx.stroke(); }
  shard(ctx, c, -5, -30, 1.4, 5, -.6, .55); shard(ctx, c, 6, -24, 1.2, 4.4, .5, .5);
}

/** Um braço do ombro ao cotovelo e à mão: caído para a frente em repouso, erguido de mão aberta no lamento. */
function arm(ctx: CanvasRenderingContext2D, c: Palette, side: -1 | 1, open: number, time: number): void {
  const sx = side * 8, sy = -44, ex = side * (14 + open * 10), ey = -34 - open * 13, hx = side * (16 + open * 14), hy = -25 - open * 36 + Math.sin(time * 2 + side) * 1.2;
  ctx.lineCap = "round";
  for (const [w, color] of [[7, OUTLINE], [5, rgba(c.light, .9)]] as const) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(ex, ey, hx, hy); ctx.stroke(); }
  ctx.strokeStyle = rgba(c.dark, .6); ctx.lineWidth = 1.2;
  for (let f = -1.5; f <= 1.5; f++) { ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + f * 2.2 * side + side * open * 1.5, hy - 5.6 - Math.abs(f) * -.8 - open * 2); ctx.stroke(); }
  ctx.lineCap = "butt";
}

/** O cabelo: nove mechas compridas que saem do alto da cabeça e correm para os lados e para baixo, ao vento. */
function hair(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number, lean: number): void {
  ctx.lineCap = "round";
  for (let k = 0; k < 9; k++) {
    const sx = -6 + k * 1.5, side = k < 4 ? -1 : 1, flow = Math.sin(time * 1.6 + k * .9 + m.seed * 3) * 2.4;
    ctx.strokeStyle = rgba(k % 2 ? c.extra : c.light, .7); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(sx, -61); ctx.quadraticCurveTo(sx * 2.6 + side * 6 + flow, -48, sx * 3.2 + lean * (k % 3) + flow, -20 - (k % 3) * 5); ctx.stroke();
  }
  ctx.lineCap = "butt";
}

/** O rosto: pálido, de olhos ocos com brilho gelado e uma boca que se abre no lamento; coroa de cristais no alto. */
function face(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const w = wail(m.bite), g = ctx.createLinearGradient(0, -66, 0, -46); g.addColorStop(0, c.light); g.addColorStop(1, c.extra);
  ctx.beginPath(); ctx.ellipse(0, -56, 7.6, 9.4, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(c.dark, .6); ctx.lineWidth = 1; ctx.stroke();
  const glow = clamp01(.5 + Math.sin(time * 2.2 + m.seed * 6) * .15 + w * .35);
  for (const s of [-1, 1] as const) {
    ellipse(ctx, s * 3.3, -57.4, 2.2, 3, rgba(c.dark, .92));
    ellipse(ctx, s * 3.3, -57.4, 2.6 + glow * 2, 3.4 + glow * 2, rgba(c.accent, .15 + glow * .25));
    ellipse(ctx, s * 3.3, -57.2, .9, 1.3, c.eye);
  }
  ctx.strokeStyle = rgba(c.dark, .55); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-6, -61.2 + w * -.6); ctx.lineTo(-1.6, -60); ctx.moveTo(6, -61.2 + w * -.6); ctx.lineTo(1.6, -60); ctx.stroke();
  ellipse(ctx, 0, -50.4, 1.7 + w * 1.4, 1.2 + w * 4.8, "#10212e");
  [[-6, 6, -.7], [-3, 8.4, -.2], [0, 10.4, 0], [3, 8.4, .2], [6, 6, .7]].forEach(([x, h, tilt]) => shard(ctx, c, x!, -64.4, 1.3, h!, tilt!, .85));
}

/** O lamento: ondas de som dos dois lados da cabeça, mais fortes e mais abertas quanto mais perto o golpe. */
function wailWaves(ctx: CanvasRenderingContext2D, c: Palette, w: number): void {
  if (w <= .02) return;
  ctx.lineWidth = 1.4;
  for (let k = 0; k < 3; k++) {
    ctx.strokeStyle = rgba(k % 2 ? c.light : c.accent, clamp01(w * (1 - k * .28)));
    for (const s of [-1, 1] as const) { ctx.beginPath(); ctx.arc(0, -53, 13 + k * 6 + w * 8, s < 0 ? Math.PI - .7 : -.7, s < 0 ? Math.PI + .7 : .7); ctx.stroke(); }
  }
}

/** Rachaduras no peito e no rosto, mais fundas conforme a vida cai. */
function cracks(ctx: CanvasRenderingContext2D, c: Palette, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba(c.dark, .5 + wound * .45); ctx.lineWidth = 1.1; ctx.lineJoin = "round";
  for (let s = 0; s < 3; s++) { const x = -6 + s * 6; ctx.beginPath(); ctx.moveTo(x, -42); ctx.lineTo(x + 2, -36); ctx.lineTo(x - 1, -30); ctx.lineTo(x + 1.5, -24); ctx.stroke(); }
  if (wound > .6) for (let s = 0; s < 2; s++) { ctx.beginPath(); ctx.moveTo(-3 + s * 7, -63); ctx.lineTo(-1.4 + s * 7, -60); ctx.lineTo(-3 + s * 7, -57.6); ctx.stroke(); }
}

/** A Banshee inteira, sem moldura nem sombra: `m` traz passada, lamento e ferimento (testável parte por parte). */
export function drawFrostBanshee(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const w = wail(m.bite), lean = Math.sin(m.phase) * 2.4 * m.moving + Math.sin(time * 1.1 + m.seed * 3) * 1.2;
  ctx.save(); ctx.translate(lean * .3, hoverHeight(time, m.seed) * BODY_SCALE); ctx.scale(BODY_SCALE, BODY_SCALE);
  for (let i = 0; i < ORBIT_SHARDS; i++) { const a = time * .7 + i * (Math.PI * 2 / ORBIT_SHARDS) + m.seed * 3; shard(ctx, c, Math.cos(a) * 27, -32 + Math.sin(a) * 9, 1.6 + w * 1.2, 5 + w * 4, Math.cos(a) * 1.4, .45 + w * .4); }
  hair(ctx, c, m, time, lean);
  gown(ctx, c, m, time, lean);
  arm(ctx, c, -1, w, time); arm(ctx, c, 1, w, time);
  face(ctx, c, m, time);
  wailWaves(ctx, c, w);
  cracks(ctx, c, m.wound);
  ctx.restore();
}

export function renderFrostBansheeCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "frost-banshee", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawFrostBanshee(surface, colors, t, motion), 20);
}
