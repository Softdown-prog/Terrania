/**
 * Corvo da Nevasca (Norte, ADR 0191): ave negra de brilho azulado, bico grosso, olho claro de pupila escura e penas do pescoço eriçadas. Parado, apoia-se nas duas patas
 * com as asas dobradas ao longo do corpo; andando (voando), as asas batem em leque de penas e as patas se recolhem. A mandíbula do bico gira no golpe. O desenho olha para
 * a esquerda (como as outras de perfil); o corpo é montado olhando para a direita e espelhado. Não decide acerto, dano nem saque.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { furAlong } from "../../shared/anatomy/fur.ts";
import { clamp01, ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#232a38", light: "#5d6b82", dark: "#0c0f15", accent: "#8c919b", eye: "#ece6d2", extra: "#3b4658" };
const MAX_HP = 35;
const SHOULDER = [3, -23.5] as const;

/** Quanto a asa está levantada: 0 parada e dobrada; andando, bate entre -1 (para baixo) e 1 (para cima) no ritmo da passada e do relógio. */
export function wingBeat(m: Pick<CreatureMotion, "phase" | "moving" | "seed">, time: number): number {
  return m.moving * Math.sin(time * 9 + m.phase * .5 + m.seed);
}

/** O ângulo da asa a partir do ombro (0 = para a frente, π = para trás): dobrada para trás, sobe e desce com a batida. */
export function wingAngle(beat: number): number { return Math.PI - .2 - beat * 1.05; }

/** Uma asa: um leque de seis penas primárias a partir do ombro mais as penas de cobertura. A asa do outro lado fica atrás do corpo e é mais escura. */
function wing(ctx: CanvasRenderingContext2D, c: Palette, far: boolean, beat: number, folded: number): void {
  const a = wingAngle(far ? beat * .85 - .12 : beat), reach = 17 - folded * 2.4 + (far ? -1.4 : 0), [sx, sy] = SHOULDER;
  for (let i = 0; i < 6; i++) {
    const t = i - 2.5, ang = a + t * (.13 + (1 - folded) * .06), len = reach * (1 - Math.abs(t) * .06), x = sx + Math.cos(ang) * len, y = sy - Math.sin(ang) * len;
    const nx = -Math.sin(ang) * 1.8, ny = -Math.cos(ang) * 1.8;
    ctx.beginPath(); ctx.moveTo(sx + nx * .5, sy + ny * .5); ctx.lineTo(x + nx * .4, y + ny * .4); ctx.lineTo(x - nx * .2, y - ny * .2); ctx.lineTo(sx - nx * .5, sy - ny * .5); ctx.closePath();
    ctx.fillStyle = far ? c.dark : i % 2 ? c.base : c.extra; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.stroke();
  }
  const cx = sx + Math.cos(a) * 5, cy = sy - Math.sin(a) * 5;
  ellipse(ctx, cx, cy, 6.4, 3.6, far ? c.dark : c.base); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(cx, cy, 6.4, 3.6, -a, 0, Math.PI * 2); ctx.stroke();
  if (!far) ellipse(ctx, cx - 1, cy - 1.2, 4, 1.4, rgba(c.light, .55));
}

/** O corpo: peito cheio, dorso de brilho azulado, cauda de penas em leque. */
function body(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const breath = Math.sin(time * 3 + m.seed * 4) * .35;
  // cauda: quatro penas em leque
  for (let i = 0; i < 4; i++) {
    const ang = Math.PI + .32 - i * .2 + Math.sin(time * 2 + i + m.seed) * .03 * (1 - m.moving), len = 14 - Math.abs(i - 1.5) * 1.4;
    const x = -10 + Math.cos(ang) * len, y = -22 - Math.sin(ang) * len * .6;
    ctx.beginPath(); ctx.moveTo(-9, -24); ctx.lineTo(x, y - 1.3); ctx.lineTo(x - .6, y + 1.3); ctx.lineTo(-9, -21); ctx.closePath();
    ctx.fillStyle = i % 2 ? c.base : c.extra; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.stroke();
  }
  ctx.save(); ctx.translate(0, breath * .3);
  const g = ctx.createLinearGradient(0, -31, 0, -14); g.addColorStop(0, c.light); g.addColorStop(.35, c.base); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.moveTo(14, -24); ctx.bezierCurveTo(13, -31, 3, -32, -5, -29); ctx.bezierCurveTo(-11, -27, -13, -23, -10, -20.5);
  ctx.bezierCurveTo(-5, -15.6, 6, -14.4, 11.6, -18.4); ctx.bezierCurveTo(14.6, -20.4, 15, -22, 14, -24); ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.4; ctx.lineJoin = "round"; ctx.stroke();
  furAlong(ctx, [[12, -29], [4, -31.4], [-4, -29.4], [-10, -25]], -1, { seed: m.seed, count: 12, length: 2.4, sweep: -.5, dark: c.dark, light: c.light, alpha: .7, width: .9 });
  furAlong(ctx, [[13, -19], [8, -15.8], [0, -15.4], [-7, -17.4]], 1, { seed: m.seed + 5, count: 9, length: 2, sweep: -.4, dark: c.dark, light: c.extra, alpha: .6, width: .8 });
  ctx.restore();
}

/** Onde ficam o joelho e o pé de uma pata (de quadril em `x`): paradas, apoiam-se no chão; quanto mais ele voa, mais sobem, dobradas para trás. */
export function crowLeg(x: number, moving: number): { readonly knee: readonly [number, number]; readonly foot: readonly [number, number] } {
  return { knee: [x - 1.6 - moving * 3, -13 + moving * 2.4], foot: [x + 1.4 - moving * 6.6, -.8 - moving * 9.6] };
}

/** As duas patas, desenhadas por `crowLeg`. */
function legs(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion): void {
  for (const [x, shade] of [[-2, c.dark], [2.4, c.accent]] as const) {
    const { knee: [kneeX, kneeY], foot: [footX, footY] } = crowLeg(x, m.moving);
    ctx.lineCap = "round"; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x, -17); ctx.lineTo(kneeX, kneeY); ctx.lineTo(footX, footY); ctx.stroke();
    ctx.strokeStyle = shade; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x, -17); ctx.lineTo(kneeX, kneeY); ctx.lineTo(footX, footY); ctx.stroke();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(footX, footY); ctx.lineTo(footX + 3 - Math.abs(k) * .5, footY + k * 1.4 + .4); ctx.stroke(); }
    ctx.lineCap = "butt";
  }
}

/** Cabeça redonda, pescoço de penas eriçadas, bico grosso com mandíbula que gira, olho claro. */
function head(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const snap = clamp01(m.bite), open = snap * .55;
  ctx.save(); ctx.translate(20.4, -25.4); ctx.rotate(open);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(8.4, 1.2); ctx.lineTo(0, 2.8); ctx.closePath(); ctx.fillStyle = c.dark; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.stroke();
  ctx.restore();
  const g = ctx.createLinearGradient(12, -34, 18, -22); g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.ellipse(15, -28, 5.4, 5.2, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();
  // bico de cima: grosso, com a ponta curva
  ctx.beginPath(); ctx.moveTo(18.4, -30.4); ctx.quadraticCurveTo(24, -30, 28.6, -26.4); ctx.quadraticCurveTo(24, -25.6 + open * 2, 19.6, -25.2); ctx.closePath();
  ctx.fillStyle = c.accent; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke();
  ctx.strokeStyle = rgba(c.dark, .6); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(19.6, -28.6); ctx.quadraticCurveTo(24, -28, 27, -26.8); ctx.stroke();
  const blink = Math.sin(time * .8 + m.seed * 11) > .985;
  if (blink) { ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(14.4, -29.4); ctx.lineTo(18.2, -29.6); ctx.stroke(); }
  else { ellipse(ctx, 16.2, -29.4, 2.2, 2, c.eye); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .7; ctx.beginPath(); ctx.ellipse(16.2, -29.4, 2.2, 2, 0, 0, Math.PI * 2); ctx.stroke(); ellipse(ctx, 16.6, -29.3, 1, 1.1, "#15151c"); ellipse(ctx, 16, -29.9, .4, .4, "#ffffff"); }
  furAlong(ctx, [[10.4, -31], [8.4, -26.4], [9.4, -22]], -1, { seed: m.seed + 17, count: 6, length: 3, sweep: -.5, dark: c.dark, light: c.light, alpha: .8, width: 1 });
}

/** Arranhões no peito, cada vez mais fundos conforme a vida cai. */
function wounds(ctx: CanvasRenderingContext2D, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba("#b9606a", .45 + wound * .5); ctx.lineWidth = .9; ctx.lineCap = "round";
  for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(1 + s * 2.8, -26); ctx.lineTo(3 + s * 2.8, -19.4); ctx.stroke(); }
  ctx.lineCap = "butt";
}

/** O Corvo da Nevasca inteiro, sem moldura nem sombra: `m` traz passada, bicada e ferimento (testável parte por parte). */
export function drawBlizzardCrow(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  ctx.save(); ctx.scale(-1, 1); // montado olhando para a direita; o Corvo olha para a esquerda
  const beat = wingBeat(m, time), folded = 1 - m.moving;
  wing(ctx, c, true, beat, folded);
  legs(ctx, c, m);
  body(ctx, c, m, time);
  head(ctx, c, time, m);
  wing(ctx, c, false, beat, folded);
  wounds(ctx, m.wound);
  ctx.restore();
}

export function renderBlizzardCrowCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "blizzard-crow", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawBlizzardCrow(surface, colors, t, motion), 14);
}
