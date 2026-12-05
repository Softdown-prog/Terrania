/**
 * Urso Polar Rúnico (Norte, ADR 0196), redesenhado com o kit de anatomia: tronco pesado e peludo de ombros altos, pescoço grosso, cabeça de focinho comprido e nariz
 * preto, orelhas pequenas e redondas, patas largas de garras de cristal e **runas azuis brilhantes** gravadas no ombro, no flanco, na anca e na testa. As runas
 * pulsam devagar e, no golpe (a mordida rúnica), acendem com tudo e a mandíbula se abre mostrando os dentes. O desenho olha para a direita (como o desenho antigo, o
 * lobo, o mamute e o grifo); não é espelhado ao desenhar: o espelho de quem anda para a esquerda é da tabela de lados. Não decide acerto, dano nem saque.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { drawLeg, legPose } from "../../shared/anatomy/limbs.ts";
import { drawTorso, torsoPath, type TorsoSpec } from "../../shared/anatomy/torso.ts";
import { quadrupedLegs, type QuadrupedSpec } from "../../shared/anatomy/quadruped.ts";
import { furAlong, furFlow } from "../../shared/anatomy/fur.ts";
import { clamp01, ellipse, rgba } from "../../../draw.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";

export const CREATURE_PALETTE: Palette = { base: "#cfe3e8", light: "#f5fdff", dark: "#6f9db0", accent: "#53baf0", eye: "#1f3a52", extra: "#a6c4cf" };
const MAX_HP = 340;

/** As medidas do urso (olhando para +x): ombros altos, lombo longo, barriga baixa e peluda. */
export const POLAR_BEAR_BODY: QuadrupedSpec = {
  torso: { front: 24, rear: -26, withers: -41, back: -38, croup: -33, bellyFront: -16, bellyRear: -18, shoulderX: 11, haunchX: -14, muscle: 7.4, shaggy: true },
  frontLeg: { upper: 10, lower: 9.6, widthTop: 9, widthKnee: 6.6, widthAnkle: 5.4, foot: "paw" },
  rearLeg: { upper: 10, lower: 9.6, widthTop: 10, widthKnee: 6.8, widthAnkle: 5.4, foot: "paw" },
  frontHipX: 13, rearHipX: -16, hipY: -22, stride: 7.4, lift: 4.2,
};
const TORSO: TorsoSpec = POLAR_BEAR_BODY.torso;
const BACK_LINE = [[20, -41], [8, -42], [-8, -39], [-24, -34]] as const;

/** O brilho das runas (0 a 1): pulsa devagar com o tempo e, no golpe, acende até o máximo. */
export function runeGlow(bite: number, time: number, seed: number): number {
  return clamp01(.38 + Math.sin(time * 2.2 + seed * 6) * .12 + clamp01(bite) * .5);
}

/** Uma runa: três traços angulosos dentro de um aro fino, com halo azul que cresce com o brilho. */
function rune(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, size: number, glow: number): void {
  ellipse(ctx, x, y, size * (1.5 + glow), size * (1.5 + glow), rgba(c.accent, .14 + glow * .22));
  ctx.strokeStyle = rgba(c.accent, .5 + glow * .5); ctx.lineWidth = .9; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(x - size * .5, y - size); ctx.lineTo(x + size * .5, y - size * .2); ctx.lineTo(x - size * .3, y + size * .3); ctx.lineTo(x + size * .6, y + size); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - size * .8, y + size * .1); ctx.lineTo(x - size * .1, y + size * .1); ctx.stroke();
  ctx.lineCap = "butt";
}

/** Tronco de pelo denso: dorso sombreado de azul, peito e barriga mais claros, mechas no dorso e runas no ombro, no flanco e na anca. */
function torso(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const breath = Math.sin(time * 1.6 + m.seed * 5) * .5, glow = runeGlow(m.bite, time, m.seed);
  ctx.save(); ctx.translate(0, breath * .3);
  drawTorso(ctx, c, TORSO);
  ctx.save(); torsoPath(ctx, TORSO); ctx.clip();
  furFlow(ctx, { x0: -26, y0: -41, x1: 24, y1: -16 }, { seed: m.seed, count: 70, length: 4.4, dx: -1, dy: .2, bend: .3, dark: c.dark, light: c.light, alpha: .3, width: .7 });
  const chest = ctx.createRadialGradient(22, -24, 1, 22, -24, 13); chest.addColorStop(0, rgba(c.light, .9)); chest.addColorStop(1, rgba(c.light, 0));
  ctx.fillStyle = chest; ctx.fillRect(8, -40, 20, 26);
  const saddle = ctx.createLinearGradient(0, -41, 0, -30); saddle.addColorStop(0, rgba(c.dark, .32)); saddle.addColorStop(1, rgba(c.dark, 0));
  ctx.fillStyle = saddle; ctx.fillRect(-26, -41, 52, 11);
  ctx.restore();
  furAlong(ctx, BACK_LINE, -1, { seed: m.seed, count: 26, length: 3.6, sweep: -.5, dark: c.extra, light: c.light, alpha: .75, width: 1 });
  rune(ctx, c, 11, -30, 3.2, glow); rune(ctx, c, -3, -27, 3.6, glow); rune(ctx, c, -16, -28, 3, glow);
  ctx.restore();
}

/** Orelha pequena e redonda, de dentro azulado; encosta para trás no golpe. */
function ear(ctx: CanvasRenderingContext2D, c: Palette, x: number, far: boolean, pin: number): void {
  const px = x - pin * 1.6 - (far ? 2.4 : 0), py = -47 + pin * 1.4 + (far ? .6 : 0);
  ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fillStyle = far ? c.extra : c.base; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.beginPath(); ctx.arc(px + .3, py + .3, 1.8, 0, Math.PI * 2); ctx.fillStyle = rgba(c.accent, far ? .35 : .55); ctx.fill();
}

/** Cabeça de focinho comprido: crânio, focinho com nariz preto, olho pequeno, orelhas, runa na testa e a mandíbula que gira com os dentes no golpe. */
function head(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const snap = clamp01(m.bite), open = snap * .55, glow = runeGlow(m.bite, time, m.seed);
  const bob = Math.sin(m.phase) * 1.2 * m.moving, sway = Math.sin(time * 1.6 + m.seed * 5) * .3;
  ctx.save(); ctx.translate(snap * 1.4, bob * .5 + sway);
  // pescoço grosso ligando ao ombro
  ctx.beginPath(); ctx.moveTo(14, -42); ctx.quadraticCurveTo(24, -44, 30, -38); ctx.lineTo(28, -24); ctx.quadraticCurveTo(22, -20, 15, -22); ctx.closePath();
  ctx.fillStyle = c.base; ctx.fill();
  ear(ctx, c, 26, true, snap); ear(ctx, c, 31, false, snap);
  // mandíbula de baixo, na dobradiça sob a bochecha
  ctx.save(); ctx.translate(31, -26.6); ctx.rotate(open);
  ctx.beginPath(); ctx.moveTo(0, -.6); ctx.lineTo(12.6, -.2); ctx.quadraticCurveTo(13.6, 1.4, 11.6, 2.8); ctx.lineTo(2, 4.4); ctx.quadraticCurveTo(-2, 3.4, 0, -.6); ctx.closePath();
  ctx.fillStyle = c.extra; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke();
  if (snap > .05) ellipse(ctx, 7.4, 1 + snap * .8, 5, .9 + snap * 1.1, rgba("#b84056", .85));
  ctx.fillStyle = "#f6f4ea";
  for (let t = 0; t < 3; t++) { const x = 4 + t * 3, h = 1.8 + snap * 1.1; ctx.beginPath(); ctx.moveTo(x, .4); ctx.lineTo(x + .9, .4 - h); ctx.lineTo(x + 1.8, .4); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  // crânio e focinho
  const g = ctx.createLinearGradient(28, -42, 36, -24); g.addColorStop(0, c.light); g.addColorStop(.55, c.base); g.addColorStop(1, c.extra);
  ctx.beginPath(); ctx.moveTo(23, -38); ctx.quadraticCurveTo(26, -48, 35, -45.4); ctx.quadraticCurveTo(41, -42.4, 45.4, -36); ctx.quadraticCurveTo(47.6, -32.8, 45.2, -30.4);
  ctx.quadraticCurveTo(39, -28, 32, -26.6); ctx.quadraticCurveTo(23, -27.6, 21.6, -33); ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = "#1c242c"; ctx.beginPath(); ctx.ellipse(46, -33.4, 2.4, 1.9, .2, 0, Math.PI * 2); ctx.fill(); ellipse(ctx, 45.4, -34.2, .7, .5, rgba("#ffffff", .5));
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(45, -30.4); ctx.quadraticCurveTo(39, -28.2 + open * 3, 32, -27 + open * 3.4); ctx.stroke();
  ctx.fillStyle = "#f6f4ea"; for (let t = 0; t < 3; t++) { const x = 43 - t * 3, h = 2 + snap * 1.3; ctx.beginPath(); ctx.moveTo(x, -30); ctx.lineTo(x - .9, -30 + h); ctx.lineTo(x - 1.8, -29.8); ctx.closePath(); ctx.fill(); }
  // olho pequeno e fundo, sobrancelha pesada e a runa na testa
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(33, -40.4); ctx.lineTo(39.4, -38.6 - snap * .8); ctx.stroke(); ctx.lineCap = "butt";
  ellipse(ctx, 37, -37.2, 1.6, 1.3, c.eye); ellipse(ctx, 36.6, -37.7, .5, .4, rgba("#ffffff", .8));
  rune(ctx, c, 29, -42, 2.2, glow);
  furAlong(ctx, [[26, -39], [24.4, -34.4], [27, -30]], 1, { seed: m.seed + 41, count: 6, length: 3, sweep: -.5, dark: c.extra, light: c.light, width: .9 });
  ctx.restore();
}

/** Arranhões e rachaduras de gelo no flanco, cada vez mais fundos conforme a vida cai. */
function wounds(ctx: CanvasRenderingContext2D, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba("#b9606a", .45 + wound * .5); ctx.lineWidth = 1.2; ctx.lineCap = "round";
  for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(-8 + s * 4, -38); ctx.lineTo(-5.4 + s * 4, -24); ctx.stroke(); }
  if (wound > .6) for (let s = 0; s < 2; s++) { ctx.beginPath(); ctx.moveTo(8 + s * 3.6, -40); ctx.lineTo(10.6 + s * 3.6, -30); ctx.stroke(); }
  ctx.lineCap = "butt";
}

/** O Urso inteiro, sem moldura nem sombra, olhando para a direita: `m` traz passada, mordida e ferimento (testável parte por parte). */
export function drawRunicPolarBear(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  ctx.save();
  const legs = quadrupedLegs(POLAR_BEAR_BODY, m.phase, m.moving);
  for (const leg of legs) if (leg.spec.far) drawLeg(ctx, c, leg.spec, legPose(leg.spec, leg.phase));
  torso(ctx, c, m, time);
  for (const leg of legs) if (!leg.spec.far) drawLeg(ctx, c, leg.spec, legPose(leg.spec, leg.phase));
  head(ctx, c, time, m);
  wounds(ctx, m.wound);
  ctx.restore();
}

export function renderRunicPolarBearCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "runic-polar-bear", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawRunicPolarBear(surface, colors, t, motion), 28);
}
