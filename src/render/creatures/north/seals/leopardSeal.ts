/**
 * Foca-Leopardo (Norte, ADR 0193): corpo comprido de fuso, cinza-azulado no lombo e claro na barriga, coberto de manchas escuras como as de um leopardo; cabeça chata
 * de réptil, de boca larga e dentes à mostra; nadadeiras da frente pequenas e as de trás juntas em leque. Ao andar o corpo ondula (sobe e desce em onda da cabeça à
 * cauda); no golpe a boca se abre e a cabeça avança. O desenho olha para a esquerda (como as outras de perfil); o corpo é montado olhando para a direita e espelhado.
 * Não decide acerto, dano nem saque.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { clamp01, ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#8e9aa3", light: "#d3dbe0", dark: "#3d474f", accent: "#f2f4f0", eye: "#15191c", extra: "#5f6b74" };
const MAX_HP = 130;

/** O quanto o corpo se ergue (em unidades) em `along` (0 = cauda, 1 = cabeça): uma onda que corre da cabeça para a cauda; parada, fica reta. */
export function bodyWave(along: number, phase: number, moving: number): number {
  return Math.sin(phase * 1.3 - along * 4.2) * 2.4 * moving;
}

/** Nadadeira da frente: pequena, de remo, colada ao peito; balança de leve ao andar. */
function foreFlipper(ctx: CanvasRenderingContext2D, c: Palette, far: boolean, m: CreatureMotion): void {
  const x = far ? 16 : 20, swing = Math.sin(m.phase + (far ? Math.PI : 0)) * 2 * m.moving, y = bodyWave(.75, m.phase, m.moving);
  ctx.beginPath(); ctx.moveTo(x - 3, -9 + y); ctx.quadraticCurveTo(x - 4 + swing, -3, x - 1 + swing, -.6); ctx.quadraticCurveTo(x + 4 + swing, -2, x + 3, -8 + y); ctx.closePath();
  ctx.fillStyle = far ? c.dark : c.extra; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.1; ctx.lineJoin = "round"; ctx.stroke();
}

/** As nadadeiras de trás, juntas em leque na ponta da cauda, mexendo com a onda do corpo. */
function tail(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion): void {
  const y = bodyWave(0, m.phase, m.moving) * 1.4;
  ctx.beginPath(); ctx.moveTo(-30, -13 + y); ctx.quadraticCurveTo(-39, -15 + y, -46, -11 + y); ctx.quadraticCurveTo(-48, -8 + y, -45, -5.4 + y);
  ctx.quadraticCurveTo(-38, -7 + y, -30, -8 + y); ctx.closePath(); ctx.fillStyle = c.extra; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = rgba(c.dark, .7); ctx.lineWidth = .7;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-34 - k * 3, -12 + k * .8 + y); ctx.lineTo(-44 - k * .4, -9 + k * 1.2 + y); ctx.stroke(); }
}

/** O corpo em fuso: o contorno acompanha a onda; gradiente de lombo a barriga, barriga clara, manchas escuras estáveis. */
function body(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const w = (a: number): number => bodyWave(a, m.phase, m.moving), breath = Math.sin(time * 1.8 + m.seed * 3) * .5;
  const path = (): void => {
    ctx.beginPath(); ctx.moveTo(-32, -11 + w(0));
    ctx.bezierCurveTo(-24, -24 + w(.2) - breath, -4, -26 + w(.5) - breath, 14, -23 + w(.75)); ctx.bezierCurveTo(24, -22 + w(.9), 31, -19 + w(1), 33, -14 + w(1));
    ctx.bezierCurveTo(30, -6 + w(1), 20, -2 + w(.8), 6, -2.4 + w(.55)); ctx.bezierCurveTo(-8, -2 + w(.3), -24, -4 + w(.1), -32, -11 + w(0)); ctx.closePath();
  };
  const g = ctx.createLinearGradient(0, -26, 0, -2); g.addColorStop(0, c.base); g.addColorStop(.55, c.base); g.addColorStop(1, c.light);
  path(); ctx.fillStyle = g; ctx.fill();
  ctx.save(); path(); ctx.clip();
  // as manchas do leopardo, de forma estável por indivíduo
  for (let i = 0; i < 38; i++) {
    const u = Math.sin(i * 12.9898 + m.seed * 78.233) * 43758.5453, fx = u - Math.floor(u), v = Math.sin(i * 4.1 + m.seed * 9.1) * 9631.7, fy = v - Math.floor(v);
    const x = -30 + fx * 62, y = -24 + fy * 16 + w(clamp01((x + 32) / 66)) * .6;
    ellipse(ctx, x, y, 1.1 + (i % 3) * .55, .8 + (i % 2) * .35, rgba(c.dark, .72));
  }
  ctx.strokeStyle = rgba(c.dark, .35); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-28, -8 + w(.05)); ctx.quadraticCurveTo(0, -4 + w(.45), 28, -10 + w(.95)); ctx.stroke();
  ctx.restore();
  path(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.lineJoin = "round"; ctx.stroke();
}

/** A cabeça chata e comprida de réptil: boca larga, dentes de cima e de baixo; no golpe a mandíbula desce e a cabeça avança. */
function head(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const bite = clamp01(m.bite), hx = bite * 3.4, hy = bodyWave(1, m.phase, m.moving) + Math.sin(time * 1.8 + m.seed * 3) * .3, open = bite * 5.4;
  ctx.save(); ctx.translate(hx, hy);
  // mandíbula de baixo (desce com a bocada)
  ctx.beginPath(); ctx.moveTo(30, -11); ctx.quadraticCurveTo(38, -9 + open * .5, 46, -9.6 + open); ctx.quadraticCurveTo(38, -5.6 + open, 30, -6.6); ctx.closePath();
  ctx.fillStyle = c.light; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.lineJoin = "round"; ctx.stroke();
  // cabeça de cima
  const g = ctx.createLinearGradient(0, -22, 0, -9); g.addColorStop(0, c.base); g.addColorStop(1, c.light);
  ctx.beginPath(); ctx.moveTo(24, -20); ctx.bezierCurveTo(32, -24, 42, -20, 47, -13.6); ctx.quadraticCurveTo(46, -10.6, 40, -11); ctx.quadraticCurveTo(34, -10.6, 28, -10.4); ctx.bezierCurveTo(25, -12, 23, -16, 24, -20); ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.4; ctx.stroke();
  for (let k = 0; k < 6; k++) ellipse(ctx, 29 + k * 2.6, -19 + (k % 3) * 1.6, .9 + (k % 2) * .3, .7, rgba(c.dark, .65));
  // boca: linha e dentes que aparecem mais quando abre
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(46.6, -11); ctx.quadraticCurveTo(38, -10 + open * .3, 29, -11); ctx.stroke();
  ctx.fillStyle = c.accent;
  for (let k = 0; k < 5; k++) {
    const x = 33 + k * 2.8; ctx.beginPath(); ctx.moveTo(x - .9, -10.8); ctx.lineTo(x, -7.6 - bite * 1.6); ctx.lineTo(x + .9, -10.8); ctx.closePath(); ctx.fill();
    if (open > 1) { ctx.beginPath(); ctx.moveTo(x - .8, -9.8 + open); ctx.lineTo(x + .1, -12.6 + open - bite); ctx.lineTo(x + .9, -9.8 + open); ctx.closePath(); ctx.fill(); }
  }
  // narina, olho amarelado de pupila escura e a testa franzida
  ellipse(ctx, 45.4, -15, .9, .6, c.eye);
  ellipse(ctx, 36, -17, 1.6, 1.3, "#e8d78a"); ellipse(ctx, 36.2, -17, .75, .9, c.eye); ellipse(ctx, 36.5, -17.5, .3, .3, rgba("#ffffff", .8));
  ctx.strokeStyle = rgba(c.dark, .6); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(33, -19.6); ctx.quadraticCurveTo(36, -20.8, 39, -19.4); ctx.stroke();
  ctx.restore();
}

/** Arranhões nas costas, mais fundos conforme a vida cai. */
function wounds(ctx: CanvasRenderingContext2D, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba("#b9606a", .45 + wound * .5); ctx.lineWidth = 1.1; ctx.lineCap = "round";
  for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(-6 + s * 4, -23); ctx.lineTo(-3.6 + s * 4, -14); ctx.stroke(); }
  if (wound > .6) for (let s = 0; s < 2; s++) { ctx.beginPath(); ctx.moveTo(8 + s * 3.4, -23); ctx.lineTo(10.4 + s * 3.4, -15); ctx.stroke(); }
  ctx.lineCap = "butt";
}

/** A Foca-Leopardo inteira, sem moldura nem sombra: `m` traz passada, golpe e ferimento (testável parte por parte). */
export function drawLeopardSeal(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  ctx.save(); ctx.scale(-1, 1); // montada olhando para a direita; a Foca olha para a esquerda
  foreFlipper(ctx, c, true, m);
  tail(ctx, c, m);
  body(ctx, c, m, time);
  foreFlipper(ctx, c, false, m);
  head(ctx, c, time, m);
  wounds(ctx, m.wound);
  ctx.restore();
}

export function renderLeopardSealCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "leopard-seal", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawLeopardSeal(surface, colors, t, motion), 24);
}
