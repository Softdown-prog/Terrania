/**
 * Espírito da Geada (Norte), redesenhado (ADR 0199): um **espírito do vento**, visto de frente, bem diferente da banshee. O corpo é um redemoinho de geada, estreito embaixo
 * e largo em cima, feito de seis anéis de neve que giram cada um no seu ritmo; por dentro brilha um **coração de cristal** que pulsa. No alto, uma máscara pálida de olhos
 * em fenda e dois chifres de gelo curvos. Oito cacos de gelo giram em volta (os de trás passam atrás do corpo, os da frente à frente). No **ataque** (chuva de cacos de gelo
 * de longe) o coração acende, os cacos giram mais depressa e se erguem, e lanças de gelo irradiam do coração. A vida que falta aparece em rachaduras. Desenhado de frente,
 * não entra na tabela de lados e nunca espelha. Não decide acerto, dano nem saque.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { clamp01, ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#519bcc", light: "#dcf7ff", dark: "#205c8e", accent: "#83e4ff", eye: "#cffaff", extra: "#9cc9e6" };
const MAX_HP = 160;

/** Quantos anéis tem o redemoinho e quantos cacos giram em volta. */
export const BANDS = 6;
export const ORBIT_SHARDS = 8;
/** A altura em que paira (negativa: acima do chão) e como balança com o tempo; cada espírito numa fase. */
export function hoverHeight(time: number, seed: number): number { return -5 + Math.sin(time * 1.6 + seed * 4) * 1.4; }
/** O quanto o espírito se abre no ataque (0 a 1). */
export function surge(bite: number): number { return clamp01(bite); }
/** O brilho do coração de cristal (0 a 1): pulsa devagar e acende no ataque. */
export function coreGlow(bite: number, time: number, seed: number): number { return clamp01(.5 + Math.sin(time * 2 + seed * 6) * .18 + surge(bite) * .32); }

/** Um caco de gelo: losango alongado de ponta fina, com fio de luz. */
function shard(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, w: number, h: number, alpha: number): void {
  ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x, y + h * .35); ctx.closePath();
  ctx.fillStyle = rgba(c.accent, alpha); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.lineJoin = "round"; ctx.stroke();
  ctx.strokeStyle = rgba(c.eye, alpha * .9); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(x, y + h * .2); ctx.lineTo(x, y - h * .8); ctx.stroke();
}

/** Onde cada caco está na órbita neste instante: giram mais depressa e mais para cima no ataque. */
function orbit(i: number, time: number, seed: number, s: number): { x: number; y: number; front: boolean } {
  const a = time * .9 * (1 + s * 1.5) + i * (Math.PI * 2 / ORBIT_SHARDS) + seed * 3;
  return { x: Math.cos(a) * (25 - s * 5), y: -30 - s * 9 + Math.sin(a) * 6, front: Math.sin(a) >= 0 };
}

/** O redemoinho: um funil translúcido e seis anéis de neve que giram, cada um com um trecho mais claro que corre pela borda. */
function whirl(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number, lean: number): void {
  const ring = (k: number): { x: number; y: number; w: number } => { const t = k / (BANDS - 1); return { x: lean * t + Math.sin(time * 1.3 + k * .7 + m.seed * 3) * 1.6, y: -8 - k * 7.2, w: 5 + t * 16 }; };
  ctx.beginPath(); const bottom = ring(0), top = ring(BANDS - 1);
  ctx.moveTo(bottom.x - bottom.w, bottom.y);
  for (let k = 1; k < BANDS; k++) { const r = ring(k); ctx.lineTo(r.x - r.w, r.y); }
  ctx.lineTo(top.x + top.w, top.y);
  for (let k = BANDS - 2; k >= 0; k--) { const r = ring(k); ctx.lineTo(r.x + r.w, r.y); }
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -46, 0, -6); g.addColorStop(0, rgba(c.light, .62)); g.addColorStop(.6, rgba(c.base, .5)); g.addColorStop(1, rgba(c.base, .12));
  ctx.fillStyle = g; ctx.fill();
  ctx.lineCap = "round";
  for (let k = 0; k < BANDS; k++) {
    const r = ring(k), start = time * (1.1 + k * .2) + k * 1.3 + m.seed * 5;
    ctx.strokeStyle = rgba(c.dark, .35); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.w, r.w * .28, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = rgba(k % 2 ? c.accent : c.light, .85); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.w, r.w * .28, 0, start, start + 2.2); ctx.stroke();
  }
  // riscos de vento que sobem em espiral pelo funil e fiapos de névoa que se soltam da base
  for (let k = 0; k < 5; k++) {
    const r0 = ring(k), r1 = ring(k + 1), side = k % 2 ? -1 : 1, sway = Math.sin(time * 1.5 + k * 1.1 + m.seed * 2) * 1.8;
    ctx.strokeStyle = rgba(c.extra, .6); ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(r0.x + side * r0.w * .75, r0.y); ctx.quadraticCurveTo(r0.x + side * (r0.w + 3) + sway, (r0.y + r1.y) / 2, r1.x - side * r1.w * .45, r1.y); ctx.stroke();
  }
  for (let k = -1; k <= 1; k++) {
    const sway = Math.sin(time * 1.9 + k * 1.4 + m.seed * 4) * 2.4;
    ctx.strokeStyle = rgba(c.light, .32); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(k * 3, -8); ctx.bezierCurveTo(k * 5 + sway * .5, -6, k * 7 - sway * .5, -4, k * 8 + sway, -2); ctx.stroke();
  }
  ctx.lineCap = "butt";
}

/** O coração de cristal: um diamante grande no meio do redemoinho, com halo que pulsa e acende no ataque. */
function core(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number, lean: number): void {
  const glow = coreGlow(m.bite, time, m.seed), x = lean * .5;
  ellipse(ctx, x, -29, 8 + glow * 6, 11 + glow * 6, rgba(c.accent, .16 + glow * .3));
  ctx.beginPath(); ctx.moveTo(x, -42); ctx.lineTo(x + 6, -31); ctx.lineTo(x, -17); ctx.lineTo(x - 6, -31); ctx.closePath();
  const g = ctx.createLinearGradient(x - 6, -42, x + 6, -17); g.addColorStop(0, rgba(c.eye, .95)); g.addColorStop(1, rgba(c.accent, .9));
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.lineJoin = "round"; ctx.stroke();
  ellipse(ctx, x, -31, 2.6, 7, rgba("#b9b6ff", .4 + glow * .3)); // reflexo de aurora no coração
  ctx.strokeStyle = rgba(c.eye, .5 + glow * .4); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(x, -42); ctx.lineTo(x, -17); ctx.moveTo(x - 6, -31); ctx.lineTo(x + 6, -31); ctx.stroke();
}

/** A máscara: oval pálido de olhos em fenda que brilham, sem boca, e dois chifres de gelo curvos que sobem dos lados. */
function mask(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number, lean: number): void {
  const x = lean * 1.05, y = -49, glow = coreGlow(m.bite, time, m.seed);
  for (const s of [-1, 1] as const) {
    ctx.beginPath(); ctx.moveTo(x + s * 5, y - 3); ctx.quadraticCurveTo(x + s * 14, y - 4, x + s * 13, y - 9); ctx.quadraticCurveTo(x + s * 9, y - 6.4, x + s * 3.4, y - 6); ctx.closePath();
    ctx.fillStyle = rgba(c.accent, .9); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.strokeStyle = rgba(c.eye, .7); ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(x + s * 5.4, y - 4.4); ctx.quadraticCurveTo(x + s * 11, y - 4.6, x + s * 12.2, y - 8); ctx.stroke();
  }
  const g = ctx.createLinearGradient(0, y - 7, 0, y + 7); g.addColorStop(0, c.light); g.addColorStop(1, c.extra);
  ctx.beginPath(); ctx.ellipse(x, y, 8, 7, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
  for (const s of [-1, 1] as const) {
    ellipse(ctx, x + s * 3.4, y - .6, 2.4 + glow * 1.6, 1.6 + glow, rgba(c.accent, .2 + glow * .3));
    ctx.beginPath(); ctx.moveTo(x + s * 1.4, y - 1.8); ctx.lineTo(x + s * 5.4, y - 2.6); ctx.lineTo(x + s * 4.6, y + .6); ctx.closePath(); ctx.fillStyle = rgba(c.dark, .95); ctx.fill();
    ellipse(ctx, x + s * 3.8, y - 1.2, .9, .6, c.eye);
  }
}

/** Lanças de gelo que irradiam do coração no ataque: oito, mais longas e mais fortes quanto mais perto o golpe. */
function lances(ctx: CanvasRenderingContext2D, c: Palette, s: number, lean: number): void {
  if (s <= .02) return;
  ctx.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + Math.PI / 8, len = 10 + s * 9, x0 = lean * .5 + Math.cos(a) * 8, y0 = -29 + Math.sin(a) * 10;
    ctx.strokeStyle = rgba(i % 2 ? c.light : c.accent, clamp01(s * .95)); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a) * len, y0 + Math.sin(a) * len * .8); ctx.stroke();
  }
  ctx.lineCap = "butt";
}

/** Rachaduras no corpo e na máscara, mais fundas conforme a vida cai. */
function cracks(ctx: CanvasRenderingContext2D, c: Palette, wound: number, lean: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba(c.dark, .5 + wound * .45); ctx.lineWidth = 1.1; ctx.lineJoin = "round";
  for (let k = 0; k < 3; k++) { const x = lean * .5 - 9 + k * 9; ctx.beginPath(); ctx.moveTo(x, -42); ctx.lineTo(x + 2.4, -35); ctx.lineTo(x - 1.2, -28); ctx.lineTo(x + 1.6, -20); ctx.stroke(); }
  if (wound > .6) for (let k = 0; k < 2; k++) { const x = lean * 1.05 - 3 + k * 6; ctx.beginPath(); ctx.moveTo(x, -55); ctx.lineTo(x + 1.4, -51.6); ctx.lineTo(x - 1, -48.4); ctx.stroke(); }
}

/** O Espírito inteiro, sem moldura nem sombra: `m` traz passada, ataque e ferimento (testável parte por parte). */
export function drawFrostSpirit(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const s = surge(m.bite), lean = Math.sin(m.phase) * 3 * m.moving + Math.sin(time * 1.1 + m.seed * 3) * 1.2;
  ctx.save(); ctx.translate(lean * .2, hoverHeight(time, m.seed));
  const shards = Array.from({ length: ORBIT_SHARDS }, (_, i) => orbit(i, time, m.seed, s));
  for (const p of shards) if (!p.front) shard(ctx, c, p.x, p.y, 1.8 + s, 5 + s * 4, .42 + s * .3);
  whirl(ctx, c, m, time, lean);
  core(ctx, c, m, time, lean);
  lances(ctx, c, s, lean);
  mask(ctx, c, m, time, lean);
  for (const p of shards) if (p.front) shard(ctx, c, p.x, p.y, 2.2 + s, 6 + s * 4, .7 + s * .25);
  cracks(ctx, c, m.wound, lean);
  ctx.restore();
}

export function renderFrostSpiritCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "frost-spirit", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawFrostSpirit(surface, colors, t, motion), 18);
}
