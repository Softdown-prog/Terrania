/**
 * Yeti Boreal (Norte, ADR 0194), redesenhado de perfil: gigante curvado de ombros enormes e braços tão longos que os nós dos dedos quase tocam o chão; pelagem
 * branco-azulada em mechas pesadas, rosto escuro e chato de testa saliente, olhos de gelo brilhantes, presas à mostra e cristais de gelo nascendo no ombro e nas costas.
 * Ao andar os braços balançam em sentidos opostos e o tronco sobe e desce; no golpe (a bola de neve) o braço da frente se ergue sobre a cabeça segurando a bola.
 * O desenho olha para a esquerda (como as outras de perfil); o corpo é montado olhando para a direita e espelhado. Não decide acerto, dano nem saque.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { furAlong } from "../../shared/anatomy/fur.ts";
import { clamp01, ellipse, rgba } from "../../../draw.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";

export const CREATURE_PALETTE: Palette = { base: "#cfdde8", light: "#f6fbff", dark: "#6f89a3", accent: "#9edcf1", eye: "#7fe6ff", extra: "#3b4a5c" };
const MAX_HP = 380;
/** Escala geral: braço erguido e cristais chegam a 80 unidades, e a moldura das criaturas tem uns 70. */
export const BODY_SCALE = .86;

/** O quanto o braço se adianta (−1 a 1) na passada: parado, fica no meio; andando, balança com a fase, o de longe em sentido oposto. */
export function armSwing(phase: number, moving: number, far: boolean): number {
  return Math.sin(phase + (far ? Math.PI : 0)) * moving;
}

/** Quanto o braço da frente se ergue (0 a 1) no arremesso: sobe antes de a bola sair. */
export function throwRaise(bite: number): number {
  return clamp01(bite);
}

/** Uma perna curta e grossa de pelo: coxa que afina até o tornozelo, pé largo e peludo; levanta um pouco na passada. */
function leg(ctx: CanvasRenderingContext2D, c: Palette, far: boolean, swing: number): void {
  const x = far ? -7 : -2, footX = x + swing * 4.6, lift = Math.max(0, -swing) * 3.2;
  ctx.beginPath(); ctx.moveTo(x - 8, -29); ctx.bezierCurveTo(x - 10, -20, footX - 6, -12 - lift, footX - 5, -5 - lift); ctx.lineTo(footX + 5, -5 - lift); ctx.bezierCurveTo(footX + 5, -13 - lift, x + 9, -20, x + 8, -29); ctx.closePath();
  ctx.fillStyle = far ? c.dark : c.base; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5; ctx.lineJoin = "round"; ctx.stroke();
  furAlong(ctx, [[x - 8, -28], [x - 7, -18], [footX - 5, -8 - lift]], -1, { seed: x, count: 5, length: 2.6, sweep: .3, dark: c.dark, light: c.light, alpha: .8, width: .8 });
  // o pé: bola larga e peluda com dedos marcados
  ctx.beginPath(); ctx.ellipse(footX + 2, -3.2 - lift, 9.2, 4.6, 0, 0, Math.PI * 2); ctx.fillStyle = far ? c.dark : c.base; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.strokeStyle = rgba(c.extra, .6); ctx.lineWidth = .8;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(footX + 4.4 + k * 2.4, -3 - lift); ctx.lineTo(footX + 5 + k * 2.4, -6 - lift); ctx.stroke(); }
}

/** O braço comprido: do ombro ao punho; parado e andando pende até quase o chão, no arremesso sobe sobre a cabeça. Devolve a posição do punho. */
export function armPoints(far: boolean, swing: number, raise: number): { readonly shoulder: readonly [number, number]; readonly elbow: readonly [number, number]; readonly fist: readonly [number, number] } {
  const shoulder: [number, number] = far ? [8, -44] : [11, -42];
  const low: [number, number] = [shoulder[0] + 11 + swing * 7, -5 - Math.max(0, -swing) * 4], elbowLow: [number, number] = [shoulder[0] + 9 + swing * 3, -23];
  if (far || raise <= 0) return { shoulder, elbow: elbowLow, fist: low };
  const high: [number, number] = [shoulder[0] + 6, -72], elbowHigh: [number, number] = [shoulder[0] + 15, -56];
  return { shoulder, elbow: [elbowLow[0] + (elbowHigh[0] - elbowLow[0]) * raise, elbowLow[1] + (elbowHigh[1] - elbowLow[1]) * raise], fist: [low[0] + (high[0] - low[0]) * raise, low[1] + (high[1] - low[1]) * raise] };
}

function arm(ctx: CanvasRenderingContext2D, c: Palette, far: boolean, swing: number, raise: number): void {
  const { shoulder: s, elbow: e, fist: f } = armPoints(far, swing, raise), fill = far ? c.dark : c.base;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  // braço superior grosso, antebraço mais fino: contorno e depois cor
  for (const [w, color] of [[15.4, OUTLINE], [13, fill]] as const) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo((s[0] + e[0]) / 2, (s[1] + e[1]) / 2); ctx.stroke(); }
  for (const [w, color] of [[12.4, OUTLINE], [10, fill]] as const) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo((s[0] + e[0]) / 2, (s[1] + e[1]) / 2); ctx.quadraticCurveTo(e[0], e[1], f[0], f[1]); ctx.stroke(); }
  if (!far) { ctx.strokeStyle = rgba(c.light, .5); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(s[0] - 2, s[1] - 1); ctx.quadraticCurveTo(e[0] - 2.4, e[1], f[0] - 2, f[1] - 3); ctx.stroke(); }
  ctx.lineCap = "butt";
  furAlong(ctx, [s, e, f], 1, { seed: far ? 7 : 3, count: 10, length: 3.2, sweep: .4, dark: c.dark, light: c.light, alpha: .85, width: .9 });
  // o punho: mão grande de nós marcados
  ctx.beginPath(); ctx.ellipse(f[0], f[1], 6.6, 5.8, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();
  for (let k = 0; k < 3; k++) ellipse(ctx, f[0] - 2.6 + k * 2.6, f[1] + 1.8, .9, .9, rgba(c.extra, .7));
}

/** O tronco curvado: ombros altos, costas arqueadas, barriga caída; pelo em mechas pesadas e cristais de gelo nas costas. */
function torso(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const bob = -Math.abs(Math.sin(m.phase * .5)) * 1.3 * m.moving + Math.sin(time * 1.7 + m.seed * 4) * .5;
  ctx.save(); ctx.translate(0, bob);
  const path = (): void => { ctx.beginPath(); ctx.moveTo(14, -34); ctx.bezierCurveTo(16, -52, 6, -60, -6, -57); ctx.bezierCurveTo(-18, -54, -22, -42, -18, -30); ctx.bezierCurveTo(-14, -20, -2, -20, 6, -24); ctx.bezierCurveTo(12, -26, 13, -30, 14, -34); ctx.closePath(); };
  const g = ctx.createLinearGradient(0, -60, 0, -20); g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.dark);
  path(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8; ctx.lineJoin = "round"; ctx.stroke();
  const back = [[12, -52], [3, -58], [-9, -55], [-17, -44], [-18, -32]] as const;
  for (const side of [1] as const) furAlong(ctx, back, side, { seed: m.seed, count: 22, length: 4.6, sweep: -.5, dark: c.dark, light: c.light, alpha: .85, width: 1 });
  // mechas pesadas no peito e na barriga
  ctx.strokeStyle = rgba(c.dark, .55); ctx.lineWidth = 1;
  for (let k = 0; k < 7; k++) { const x = -12 + k * 3.8, y = -28 - (k % 3) * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 1.2, y + 5, x - 2.6, y + 10); ctx.stroke(); }
  // cristais de gelo nascendo no lombo
  for (const [x, y, h, lean] of [[-5, -57, 9, -.35], [-11, -54, 7, -.5], [1, -59, 7, -.1]] as const) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(lean);
    ctx.beginPath(); ctx.moveTo(-2.2, 0); ctx.lineTo(0, -h); ctx.lineTo(2.2, 0); ctx.closePath(); ctx.fillStyle = c.accent; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = rgba("#ffffff", .75); ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(-.6, -1); ctx.lineTo(-.2, -h + 2); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

/** A cabeça baixa e projetada: testa saliente, rosto escuro e chato, olhos de gelo, nariz largo e a boca de presas que se abre no golpe. */
function head(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const bite = clamp01(m.bite), bob = -Math.abs(Math.sin(m.phase * .5)) * 1.3 * m.moving + Math.sin(time * 1.7 + m.seed * 4) * .5;
  ctx.save(); ctx.translate(bite * 1.6 + 5, bob - 1); ctx.translate(19, -52); ctx.scale(1.18, 1.18); ctx.translate(-19, 52);
  // pelo da cabeça e juba
  ctx.beginPath(); ctx.ellipse(19, -52, 11.4, 10.6, -.1, 0, Math.PI * 2); ctx.fillStyle = c.base; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.stroke();
  furAlong(ctx, [[10, -58], [17, -62], [25, -58]], 1, { seed: m.seed + 2, count: 9, length: 3.6, sweep: -.4, dark: c.dark, light: c.light, alpha: .85, width: .9 });
  // rosto escuro e chato
  ctx.beginPath(); ctx.ellipse(24, -49, 7.4, 7.2, .1, 0, Math.PI * 2); ctx.fillStyle = c.extra; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = rgba(c.light, .5); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(17.6, -53.2); ctx.quadraticCurveTo(23, -56.8, 29.4, -52.4); ctx.stroke(); // a testa saliente
  // olho de gelo brilhante
  ellipse(ctx, 25.6, -51.4, 2.6, 2.2, rgba(c.eye, .35)); ellipse(ctx, 25.6, -51.4, 1.6, 1.4, c.eye); ellipse(ctx, 26, -51.6, .5, .5, rgba("#ffffff", .95));
  // nariz largo e boca com presas
  ellipse(ctx, 29.8, -48.4, 1.6, 1.2, OUTLINE);
  const open = bite * 3.6;
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(18.6, -45); ctx.quadraticCurveTo(24, -43.4 + open, 30, -45.4); ctx.stroke();
  ctx.fillStyle = c.light;
  for (const [x, len] of [[23, 3.6 + bite * 1.4], [27.4, 3.2 + bite * 1.4]] as const) { ctx.beginPath(); ctx.moveTo(x - 1.1, -44.6 + open * .6); ctx.lineTo(x, -44.6 + open * .6 + len); ctx.lineTo(x + 1.1, -44.6 + open * .6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .6; ctx.stroke(); }
  ctx.restore();
}

/** A bola de neve que o braço ergue no arremesso: aparece quando o braço sobe e cresce com ele. */
function snowball(ctx: CanvasRenderingContext2D, c: Palette, raise: number): void {
  if (raise <= .3) return;
  const { fist } = armPoints(false, 0, raise), r = 3.4 + raise * 4.6;
  ellipse(ctx, fist[0] + 1, fist[1] - r * .8, r, r, c.light); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(fist[0] + 1, fist[1] - r * .8, r, r, 0, 0, Math.PI * 2); ctx.stroke();
  ellipse(ctx, fist[0] - r * .3, fist[1] - r * 1.1, r * .35, r * .25, rgba("#ffffff", .8)); ellipse(ctx, fist[0] + r * .3, fist[1] - r * .4, r * .4, r * .3, rgba(c.accent, .6));
}

/** Arranhões e rachaduras no pelo, cada vez mais fundos conforme a vida cai. */
function wounds(ctx: CanvasRenderingContext2D, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba("#b9606a", .45 + wound * .5); ctx.lineWidth = 1.2; ctx.lineCap = "round";
  for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(-10 + s * 4.4, -52); ctx.lineTo(-7.4 + s * 4.4, -38); ctx.stroke(); }
  if (wound > .6) for (let s = 0; s < 2; s++) { ctx.beginPath(); ctx.moveTo(2 + s * 3.6, -50); ctx.lineTo(4.6 + s * 3.6, -40); ctx.stroke(); }
  ctx.lineCap = "butt";
}

/** O Yeti inteiro, sem moldura nem sombra: `m` traz passada, golpe e ferimento (testável parte por parte). */
export function drawBorealYeti(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const raise = throwRaise(m.bite);
  ctx.save(); ctx.scale(-1, 1); // montado olhando para a direita; o Yeti olha para a esquerda
  ctx.scale(BODY_SCALE, BODY_SCALE); // o gigante cabe na mesma moldura das outras criaturas
  arm(ctx, c, true, armSwing(m.phase, m.moving, true), 0);
  leg(ctx, c, true, armSwing(m.phase, m.moving, false));
  torso(ctx, c, m, time);
  leg(ctx, c, false, armSwing(m.phase, m.moving, true));
  head(ctx, c, time, m);
  arm(ctx, c, false, armSwing(m.phase, m.moving, false), raise);
  snowball(ctx, c, raise);
  wounds(ctx, m.wound);
  ctx.restore();
}

export function renderBorealYetiCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "boreal-yeti", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawBorealYeti(surface, colors, t, motion), 30);
}
