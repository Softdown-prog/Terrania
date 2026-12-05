/**
 * Morsa Brutal (Norte, ADR 0192): corpo enorme e enrugado de pele marrom-acinzentada, cabeça pequena de focinho largo e bigodudo, dois dentes de marfim compridos e as
 * nadadeiras: as da frente sustentam o peso e se arrastam em passadas curtas, as de trás vão atrás, em leque. O corpo sobe e desce ao andar e a morsa respira devagar.
 * No golpe a cabeça se projeta para a frente e as presas descem. O desenho olha para a esquerda (como as outras de perfil); o corpo é montado olhando para a direita e
 * espelhado. Não decide acerto, dano nem saque.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { clamp01, ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#8c6c58", light: "#bf9f88", dark: "#4a382d", accent: "#f0e8cf", eye: "#1b1411", extra: "#6f5545" };
const MAX_HP = 180;

/** O quanto a nadadeira da frente se adianta (−1 a 1) na passada: parada, fica no meio; andando, balança com a fase. */
export function flipperSwing(phase: number, moving: number, far: boolean): number {
  return Math.sin(phase + (far ? Math.PI : 0)) * moving;
}

/** Uma nadadeira da frente: um remo de ponta larga que sai do ombro e toca o chão. */
function foreFlipper(ctx: CanvasRenderingContext2D, c: Palette, far: boolean, swing: number): void {
  const hipX = far ? 10 : 15, tipX = hipX + 4 + swing * 7, tipY = -1.2 - Math.max(0, -swing) * 3.5;
  ctx.beginPath(); ctx.moveTo(hipX - 4.4, -11); ctx.quadraticCurveTo(hipX - 3 + swing * 3, -4, tipX - 4.2, tipY - 1); ctx.quadraticCurveTo(tipX + .8, tipY + 2.4, tipX + 4, tipY);
  ctx.quadraticCurveTo(hipX + 3.6, -5, hipX + 4.4, -12); ctx.closePath();
  ctx.fillStyle = far ? c.dark : c.extra; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.lineJoin = "round"; ctx.stroke();
  ctx.strokeStyle = rgba(c.dark, .7); ctx.lineWidth = .7;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(tipX - 2.4 + k * 2, tipY + .6); ctx.lineTo(tipX - 2.8 + k * 2.2, tipY - 2.2); ctx.stroke(); }
}

/** As nadadeiras de trás, juntas em leque e arrastadas atrás do corpo; mexem de leve com a passada. */
function rearFlippers(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion): void {
  const sway = Math.sin(m.phase * .9) * 1.6 * m.moving;
  ctx.beginPath(); ctx.moveTo(-26, -13); ctx.quadraticCurveTo(-33, -11 + sway, -40, -6 + sway); ctx.quadraticCurveTo(-41, -2 + sway, -37, -2.6 + sway);
  ctx.quadraticCurveTo(-31, -3.6, -25, -6); ctx.closePath(); ctx.fillStyle = c.extra; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = rgba(c.dark, .7); ctx.lineWidth = .7; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-32 - k * 2.4, -9.4 + k * 1.2 + sway * .5); ctx.lineTo(-37.4 - k * .6, -4.4 + k * .6 + sway); ctx.stroke(); }
}

/** O corpanzil: pele enrugada com gradiente, dobras, bolinhas de pele e uma sombra de barriga; sobe e desce a cada passo e respira devagar. */
function body(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const bob = -Math.abs(Math.sin(m.phase * .5)) * 1.2 * m.moving + Math.sin(time * 1.6 + m.seed * 4) * .5;
  ctx.save(); ctx.translate(0, bob);
  const path = (): void => { ctx.beginPath(); ctx.moveTo(24, -18); ctx.bezierCurveTo(23, -31, 10, -37, -6, -35); ctx.bezierCurveTo(-22, -33, -31, -24, -30, -13); ctx.bezierCurveTo(-29, -5, -16, -3, -2, -4); ctx.bezierCurveTo(12, -4, 23, -6, 24, -18); ctx.closePath(); };
  const g = ctx.createLinearGradient(0, -37, 0, -3); g.addColorStop(0, c.light); g.addColorStop(.4, c.base); g.addColorStop(1, c.dark);
  path(); ctx.fillStyle = g; ctx.fill();
  ctx.save(); path(); ctx.clip();
  // dobras de pele: arcos que acompanham o corpo
  ctx.strokeStyle = rgba(c.dark, .5); ctx.lineWidth = 1;
  for (let k = 0; k < 5; k++) { const x = -22 + k * 9; ctx.beginPath(); ctx.moveTo(x, -34 + Math.abs(k - 2) * 2); ctx.quadraticCurveTo(x + 3.4, -20, x - 1.4, -6); ctx.stroke(); }
  ctx.strokeStyle = rgba(c.light, .35); ctx.lineWidth = .8;
  for (let k = 0; k < 4; k++) { const x = -18 + k * 10; ctx.beginPath(); ctx.moveTo(x + 2, -33); ctx.quadraticCurveTo(x + 5.4, -21, x + 1, -8); ctx.stroke(); }
  // bolinhas de pele (verrugas) espalhadas de forma estável
  for (let i = 0; i < 26; i++) { const u = Math.sin(i * 12.9898 + m.seed * 78.233) * 43758.5453; const fx = u - Math.floor(u), v = Math.sin(i * 4.1 + m.seed * 9.1) * 9631.7, fy = v - Math.floor(v); ellipse(ctx, -26 + fx * 48, -33 + fy * 26, .9, .7, rgba(c.dark, .35)); }
  const shade = ctx.createLinearGradient(0, -14, 0, -3); shade.addColorStop(0, rgba(c.dark, 0)); shade.addColorStop(1, rgba(c.dark, .55)); ctx.fillStyle = shade; ctx.fillRect(-32, -14, 58, 12);
  ctx.restore();
  path(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.7; ctx.lineJoin = "round"; ctx.stroke();
  ctx.restore();
}

/** A cabeça: pequena para o corpo, de focinho largo coberto de bigodes grossos, dois dentes de marfim e olho pequeno; no golpe projeta-se para a frente e as presas descem. */
function head(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const lunge = clamp01(m.bite), hx = lunge * 4, bob = Math.sin(time * 1.6 + m.seed * 4) * .5;
  ctx.save(); ctx.translate(hx, bob);
  const g = ctx.createRadialGradient(28, -26, 2, 29, -21, 12); g.addColorStop(0, c.light); g.addColorStop(.6, c.base); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.ellipse(28, -21, 9, 9.6, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5; ctx.stroke();
  // focinho largo e a almofada de bigodes
  ctx.beginPath(); ctx.ellipse(34.4, -15.6, 7.4, 5.4, .1, 0, Math.PI * 2); ctx.fillStyle = c.extra; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();
  ellipse(ctx, 35, -16.6, 5.2, 2.6, rgba(c.light, .45));
  for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) ellipse(ctx, 31.4 + q * 2.6, -16.8 + r * 2, .62, .62, rgba(c.dark, .75));
  ctx.strokeStyle = rgba(c.accent, .85); ctx.lineWidth = .9; ctx.lineCap = "round";
  for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(36 + (k % 3) * 1.4, -14.8 + (k >> 1) * 1.1); ctx.lineTo(40.6 + (k % 3) * 1.1, -12.4 + (k >> 1) * 2.4 + Math.sin(time * 1.6 + k) * .3); ctx.stroke(); }
  ctx.lineCap = "butt";
  ellipse(ctx, 40.4, -18.6, 1.5, 1, c.eye); ellipse(ctx, 40.6, -19, .5, .3, rgba("#ffffff", .5));
  // boca
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(41, -13); ctx.quadraticCurveTo(36.4, -11 + lunge * 1.6, 31, -12.4); ctx.stroke();
  // dentes de marfim: descem mais no golpe
  for (const [x, len] of [[34.6, 12 + lunge * 3], [37.8, 11 + lunge * 3]] as const) {
    ctx.beginPath(); ctx.moveTo(x - 1.5, -12); ctx.quadraticCurveTo(x - 2.4 + lunge * 1.4, -6, x - 1.4 + lunge * 2.6, -12 + len); ctx.quadraticCurveTo(x + .4 + lunge * 2, -6, x + 1.5, -12); ctx.closePath();
    ctx.fillStyle = c.accent; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = rgba(c.dark, .35); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(x - .2, -11); ctx.lineTo(x - .4 + lunge * 1.4, -12 + len - 2); ctx.stroke();
  }
  // olho de cima da cabeça e a testa franzida
  ellipse(ctx, 31.4, -25.4, 1.3, 1, c.eye); ellipse(ctx, 31.7, -25.8, .4, .3, rgba("#ffffff", .5));
  ctx.strokeStyle = rgba(c.dark, .6); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(28, -26.6); ctx.quadraticCurveTo(31, -28, 34, -26.6); ctx.stroke();
  ctx.restore();
}

/** Arranhões e cicatrizes no lombo, cada vez mais fundos conforme a vida cai. */
function wounds(ctx: CanvasRenderingContext2D, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba("#b9606a", .45 + wound * .5); ctx.lineWidth = 1.1; ctx.lineCap = "round";
  for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(-8 + s * 4, -32); ctx.lineTo(-5.4 + s * 4, -20); ctx.stroke(); }
  if (wound > .6) for (let s = 0; s < 2; s++) { ctx.beginPath(); ctx.moveTo(6 + s * 3.4, -33); ctx.lineTo(8.4 + s * 3.4, -23); ctx.stroke(); }
  ctx.lineCap = "butt";
}

/** A Morsa Brutal inteira, sem moldura nem sombra: `m` traz passada, golpe e ferimento (testável parte por parte). */
export function drawBrutalWalrus(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  ctx.save(); ctx.scale(-1, 1); // montada olhando para a direita; a Morsa olha para a esquerda
  foreFlipper(ctx, c, true, flipperSwing(m.phase, m.moving, true));
  rearFlippers(ctx, c, m);
  body(ctx, c, m, time);
  foreFlipper(ctx, c, false, flipperSwing(m.phase, m.moving, false));
  head(ctx, c, time, m);
  wounds(ctx, m.wound);
  ctx.restore();
}

export function renderBrutalWalrusCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "brutal-walrus", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawBrutalWalrus(surface, colors, t, motion), 26);
}
