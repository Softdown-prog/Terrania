/**
 * Lobo de Cristal Glacial (Norte), redesenhado com o kit de anatomia (ADR 0197): maior e mais pesado que o lobo comum, de pelagem azul-aço e peito branco, com uma fileira
 * de **cristais de gelo** saindo do dorso, orelhas de ponta cristalina e cauda de foice que termina em lasca de gelo. Quatro patas de dois ossos em diagonais (as de trás
 * empurram, as da frente alcançam). A cabeça tem focinho longo, olho branco-azulado que brilha, e a mandíbula gira: no golpe abre mostrando presas e solta um **sopro de
 * geada** à frente do focinho. A vida que falta aparece em arranhões. O desenho olha para a direita (como `NATURAL_FACING = 1`) e nunca espelha ao desenhar. Não decide
 * acerto, dano nem saque.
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
import { clamp01, ellipse, rgba, shade } from "../../../draw.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";

export const CREATURE_PALETTE: Palette = { base: "#5f8fb8", light: "#cdeaf7", dark: "#233a58", accent: "#7fe0ff", eye: "#eaffff", extra: "#9cc3dc" };
const MAX_HP = 140;

/** As medidas do lobo (olhando para +x): tronco, pernas e passada. */
export const GLACIAL_WOLF_BODY: QuadrupedSpec = {
  torso: { front: 21, rear: -23, withers: -37, back: -35, croup: -33, bellyFront: -16, bellyRear: -23.5, shoulderX: 10, haunchX: -12, muscle: 6.9 },
  frontLeg: { upper: 8.8, lower: 9.6, widthTop: 5.6, widthKnee: 3.9, widthAnkle: 2.8, foot: "paw" },
  rearLeg: { upper: 9.2, lower: 9.2, widthTop: 6.8, widthKnee: 4.1, widthAnkle: 2.8, foot: "paw" },
  frontHipX: 11.5, rearHipX: -14.5, hipY: -17.5, stride: 8.4, lift: 4.2,
};
const TORSO: TorsoSpec = GLACIAL_WOLF_BODY.torso;
const BACK_LINE = [[17, -36.2], [8, -36.4], [-1, -35.4], [-11, -34.4], [-21, -32.6]] as const;

/** Quantas lascas de gelo se erguem no dorso, onde ficam e quanto o brilho delas oscila. */
export const SPINE_COUNT = 8;
/** O sopro de geada (0 a 1): só existe quando o lobo prepara o golpe; cresce junto com ele. */
export function frostBreath(bite: number): number { return clamp01(bite); }

/** Uma lasca de gelo: losango alongado de ponta fina, com fio de luz no meio e contorno escuro. */
function shard(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, w: number, h: number, tilt: number, glow: number): void {
  ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x - w * .3 + tilt * .4, y - h * .62); ctx.lineTo(x + tilt, y - h); ctx.lineTo(x + w * .5 + tilt * .5, y - h * .5); ctx.lineTo(x + w, y); ctx.closePath();
  ctx.fillStyle = rgba(c.accent, .55 + glow * .4); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.lineJoin = "round"; ctx.stroke();
  ctx.strokeStyle = rgba(c.eye, .45 + glow * .45); ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(x - w * .1, y - 1); ctx.lineTo(x + tilt * .9, y - h * .86); ctx.stroke();
}

/** Cauda de foice: grossa na raiz, cai atrás e se ergue correndo; a ponta é uma lasca de gelo. */
function tail(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const sway = Math.sin(m.phase * 1.2) * 4 * m.moving + Math.sin(time * 1.4) * 1.1, lift = m.moving * 5;
  const pts: ReadonlyArray<readonly [number, number]> = [[-22, -31], [-29, -29.5 - lift * .7], [-35, -24.6 - lift * .4 + sway * .5], [-38, -17 - lift * .2 + sway]];
  ctx.lineCap = "round";
  for (let k = 0; k < 3; k++) {
    const [x0, y0] = pts[k]!, [x1, y1] = pts[k + 1]!, w = [6, 7.4, 4.6][k]!;
    for (const [extra, color] of [[2.4, OUTLINE], [0, k === 1 ? c.extra : c.base]] as const) {
      ctx.strokeStyle = color; ctx.lineWidth = w + extra;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 - 1.2, (y0 + y1) / 2 - .6, x1, y1); ctx.stroke();
    }
  }
  ctx.strokeStyle = rgba(c.light, .6); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-26, -30); ctx.quadraticCurveTo(-33, -26.4 - lift * .5, -37.4, -18 - lift * .2 + sway); ctx.stroke();
  ctx.lineCap = "butt";
  for (const side of [-1, 1] as const) furAlong(ctx, pts, side, { seed: m.seed + side, count: 6, length: 2.2, sweep: -.35, dark: c.extra, light: c.light, alpha: .55, width: .8 });
  shard(ctx, c, -38, -17 - lift * .2 + sway, 2.2, 9, -1.4, .5);
}

/** Tronco com volume, pelagem deitada pelo flanco, peito branco, barriga clara e a fileira de cristais no dorso. */
function torso(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const breath = Math.sin(time * 1.9 + m.seed * 5) * .45;
  ctx.save(); ctx.translate(0, breath * .3);
  drawTorso(ctx, c, TORSO);
  ctx.save(); torsoPath(ctx, TORSO); ctx.clip();
  furFlow(ctx, { x0: -23, y0: -37, x1: 20, y1: -16 }, { seed: m.seed, count: 66, length: 4.8, dx: -1, dy: .2, bend: .3, dark: c.dark, light: c.light, alpha: .3, width: .7 });
  const chest = ctx.createRadialGradient(19, -22, 1, 19, -22, 13); chest.addColorStop(0, rgba(c.light, .9)); chest.addColorStop(1, rgba(c.light, 0));
  ctx.fillStyle = chest; ctx.fillRect(4, -36, 22, 22);
  const belly = ctx.createLinearGradient(0, -23, 0, -16); belly.addColorStop(0, rgba(c.light, 0)); belly.addColorStop(1, rgba(c.light, .55));
  ctx.fillStyle = belly; ctx.fillRect(-23, -24, 40, 9);
  ctx.restore();
  furAlong(ctx, BACK_LINE, -1, { seed: m.seed, count: 24, length: 3.2, sweep: -.5, dark: c.extra, light: c.light, alpha: .7, width: 1 });
  for (let i = 0; i < SPINE_COUNT; i++) {
    const x = 15 - i * 4.7, y = -36.6 + (15 - x) * .105, size = 6.6 + Math.sin(i * 1.7 + m.seed * 3) * 1.2 + (i < 3 ? 1.2 : 0), glow = (Math.sin(time * 1.3 + i * .9 + m.seed * 4) + 1) / 2;
    shard(ctx, c, x, y, 2.1, size, -1.6, glow * .6);
  }
  ctx.restore();
}

/** A gola: o pescoço grosso de pelo comprido que liga o tronco à cabeça. */
function ruff(ctx: CanvasRenderingContext2D, c: Palette, seed: number): void {
  const g = ctx.createLinearGradient(14, -41, 29, -22); g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, shade(c.dark, .1));
  ctx.beginPath(); ctx.moveTo(13, -36); ctx.bezierCurveTo(19, -41.4, 28, -42.4, 32, -37); ctx.bezierCurveTo(34, -30, 29, -22, 21.4, -19.4); ctx.bezierCurveTo(16, -19.4, 12, -26, 13, -36); ctx.closePath();
  ctx.fillStyle = g; ctx.fill();
  furAlong(ctx, [[14, -36.4], [20, -40.6], [28, -41], [32, -37.2]], -1, { seed: seed + 21, count: 11, length: 3.8, sweep: -.5, dark: c.dark, light: c.light, width: 1 });
  furAlong(ctx, [[32, -36], [33, -30], [29, -23.6], [22.4, -19.8]], -1, { seed: seed + 29, count: 10, length: 4, sweep: -.35, dark: c.extra, light: c.light, width: 1 });
}

/** O sopro de geada: nuvens que saem do focinho, crescem e se desfazem, mais fortes quanto mais perto o golpe. */
function frostCloud(ctx: CanvasRenderingContext2D, c: Palette, time: number, bite: number, seed: number): void {
  const f = frostBreath(bite);
  if (f <= .02) return;
  for (let i = 0; i < 7; i++) {
    const drift = (time * .9 + i * .37 + seed * 3) % 1, x = 47 + drift * 15 + i * 1.4, y = -30.4 + Math.sin(time * 2 + i * 1.6) * 2.6 - drift * 3;
    ellipse(ctx, x, y, (1.8 + i % 3 * .7 + drift * 3.4) * (.6 + f * .6), (1.3 + i % 2 * .6 + drift * 2.2) * (.6 + f * .6), rgba(i % 2 ? c.light : c.accent, Math.min(1, f * (1 - drift) * 1.1)));
  }
}

/** Cabeça de focinho longo: orelhas de ponta cristalina, olho branco-azulado que brilha e mandíbula que gira (presas e língua no golpe). */
function head(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const snap = clamp01(m.bite), open = snap * .5;
  for (const [bx, h, dark] of [[23, 8.4, true], [26, 9.4, false]] as const) {
    ctx.fillStyle = dark ? shade(c.base, -.25) : c.base; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(bx - 3.4, -38); ctx.quadraticCurveTo(bx - 2.6, -38 - h * .8, bx + .6, -38 - h); ctx.quadraticCurveTo(bx + 2.6, -38 - h * .4, bx + 4.2, -37); ctx.closePath(); ctx.fill(); ctx.stroke();
    shard(ctx, c, bx + .4, -38 - h * .55, 1.1, 4.6, -.6, .4);
  }
  ctx.save(); ctx.translate(29, -29.2); ctx.rotate(open);
  ctx.beginPath(); ctx.moveTo(0, -.6); ctx.lineTo(14.6, .2); ctx.quadraticCurveTo(16, 1.6, 14.2, 3); ctx.lineTo(3, 4.8); ctx.quadraticCurveTo(-1.6, 3.8, 0, -.6); ctx.closePath();
  ctx.fillStyle = c.dark; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.stroke();
  if (snap > .05) { ellipse(ctx, 8.4, .8 + snap * .8, 5.4, .9 + snap * 1.1, rgba("#c2384a", .8)); }
  ctx.fillStyle = "#f2f6f8";
  for (let t = 0; t < 4; t++) { const x = 4 + t * 2.8, h = t === 0 ? 3.4 : 1.9 + snap * .6; ctx.beginPath(); ctx.moveTo(x, .4); ctx.lineTo(x + .8, .4 - h); ctx.lineTo(x + 1.7, .4); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  const g = ctx.createLinearGradient(31, -41, 37, -27); g.addColorStop(0, c.light); g.addColorStop(.45, c.base); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.moveTo(24, -38); ctx.quadraticCurveTo(30, -42.4, 36.4, -37.6); ctx.quadraticCurveTo(41, -35, 45.4, -32.6); ctx.quadraticCurveTo(46.8, -30.6, 44.8, -29.2);
  ctx.quadraticCurveTo(38, -28, 30.4, -28.4); ctx.quadraticCurveTo(24, -29, 23.4, -34); ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
  ellipse(ctx, 39.8, -31.4, 6.6, 2.6, rgba(c.extra, .75), .14);
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(44.2, -29.6); ctx.quadraticCurveTo(37, -28.2 + open * 3, 30, -28.6 + open * 4); ctx.stroke();
  ctx.fillStyle = "#f6fafc"; ctx.strokeStyle = rgba(OUTLINE, .6); ctx.lineWidth = .4;
  for (let t = 0; t < 4; t++) { const x = 42.2 - t * 2.9, h = t === 0 ? 3.4 + snap * 1.2 : 1.9 + snap * .6; ctx.beginPath(); ctx.moveTo(x, -29.3 + t * .1); ctx.lineTo(x - .8, -29.3 + h); ctx.lineTo(x - 1.7, -29.1 + t * .1); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ellipse(ctx, 45, -31.4, 2.2, 1.8, "#101a22"); ellipse(ctx, 44.4, -32.1, .8, .5, rgba("#b6d6e6", .8));
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(29.4, -38.4); ctx.lineTo(36.8, -36.4 - snap * .6); ctx.stroke(); ctx.lineCap = "butt";
  const glow = clamp01(.55 + Math.sin(time * 2.4 + m.seed * 6) * .15 + snap * .3);
  ellipse(ctx, 33.6, -35.2, 4.2 + glow * 1.6, 2.8 + glow, rgba(c.eye, .18 + glow * .22));
  ctx.fillStyle = OUTLINE; ctx.beginPath(); ctx.moveTo(30.2, -34.4); ctx.quadraticCurveTo(33, -37.6, 36.4, -35.6); ctx.quadraticCurveTo(34, -33.4, 30.2, -34.4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = c.eye; ctx.beginPath(); ctx.moveTo(31, -34.6); ctx.quadraticCurveTo(33.2, -36.8, 35.6, -35.6); ctx.quadraticCurveTo(33.6, -34, 31, -34.6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#17324a"; ctx.beginPath(); ctx.ellipse(33.6, -35.4, .55, 1.1, .5, 0, Math.PI * 2); ctx.fill();
  furAlong(ctx, [[26, -36.4], [25, -32.4], [26.4, -29]], 1, { seed: m.seed + 41, count: 5, length: 2.8, sweep: -.5, dark: c.dark, light: c.light, width: .9 });
  frostCloud(ctx, c, time, m.bite, m.seed);
}

/** Arranhões pelo flanco e pelo pescoço, cada vez mais fundos conforme a vida cai. */
function wounds(ctx: CanvasRenderingContext2D, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba("#8c3b3d", .4 + wound * .5); ctx.lineWidth = 1; ctx.lineCap = "round";
  for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(-2 + s * 3.2, -34); ctx.lineTo(.6 + s * 3.2, -26); ctx.stroke(); }
  if (wound > .6) for (let s = 0; s < 2; s++) { ctx.beginPath(); ctx.moveTo(14 + s * 2.6, -38); ctx.lineTo(16.4 + s * 2.6, -31); ctx.stroke(); }
  ctx.lineCap = "butt";
}

/** O Lobo Glacial inteiro, sem moldura nem sombra: `m` traz passada, golpe e ferimento (testável parte por parte). */
export function drawGlacialWolf(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  ctx.save();
  const legs = quadrupedLegs(GLACIAL_WOLF_BODY, m.phase, m.moving);
  tail(ctx, c, m, time);
  for (const leg of legs) if (leg.spec.far) drawLeg(ctx, c, leg.spec, legPose(leg.spec, leg.phase));
  torso(ctx, c, m, time);
  for (const leg of legs) if (!leg.spec.far) drawLeg(ctx, c, leg.spec, legPose(leg.spec, leg.phase));
  ruff(ctx, c, m.seed);
  head(ctx, c, time, m);
  wounds(ctx, m.wound);
  ctx.restore();
}

export function renderGlacialWolfCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "glacial-wolf", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawGlacialWolf(surface, colors, t, motion), 23);
}
