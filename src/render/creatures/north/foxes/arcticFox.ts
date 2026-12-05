/**
 * Raposa Ártica (Norte, ADR 0190), feita com o kit de anatomia: corpo esguio e baixo, patas finas, pelagem branca de inverno com sombra azulada, focinho comprido e
 * pontudo de nariz preto, orelhas grandes e triangulares, olho âmbar de pupila estreita e a cauda enorme e felpuda que é a marca da espécie: ela se estica para trás
 * quando a raposa corre e pende quando está parada. A mandíbula gira no golpe e mostra os dentes. O desenho olha para a esquerda (como as outras de perfil); o corpo é
 * montado olhando para a direita e espelhado. Não decide acerto, dano nem saque.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { drawLeg, legPose } from "../../shared/anatomy/limbs.ts";
import { drawTorso, torsoPath, type TorsoSpec } from "../../shared/anatomy/torso.ts";
import { quadrupedLegs, type QuadrupedSpec } from "../../shared/anatomy/quadruped.ts";
import { furAlong, furFlow } from "../../shared/anatomy/fur.ts";
import { clamp01, ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#e8ecee", light: "#fdfefe", dark: "#9fb0c2", accent: "#25252b", eye: "#d79a32", extra: "#c5d0da" };
const MAX_HP = 45;

/** As medidas da raposa (olhando para +x antes do espelho): esguia, de peito fundo e garupa baixa. */
export const ARCTIC_FOX_BODY: QuadrupedSpec = {
  torso: { front: 15, rear: -16, withers: -23, back: -24.5, croup: -22, bellyFront: -10.5, bellyRear: -13, shoulderX: 7, haunchX: -9, muscle: 4.6 },
  frontLeg: { upper: 6.2, lower: 7, widthTop: 3.8, widthKnee: 2.6, widthAnkle: 1.9, foot: "paw" },
  rearLeg: { upper: 6.6, lower: 6.8, widthTop: 4.6, widthKnee: 2.8, widthAnkle: 1.9, foot: "paw" },
  frontHipX: 8, rearHipX: -10, hipY: -12.5, stride: 6.4, lift: 3.6,
};
const TORSO: TorsoSpec = ARCTIC_FOX_BODY.torso;
const BACK_LINE = [[11, -23.4], [3, -25], [-6, -24.6], [-14, -22.2]] as const;

/** Pontos da linha central da cauda (curva suave por quatro pontos) e a largura em cada um: fina na raiz, larga no meio, em ponta redonda. */
export function foxTailOutline(pts: ReadonlyArray<readonly [number, number]>, steps = 18): { readonly top: Array<[number, number]>; readonly bottom: Array<[number, number]> } {
  const top: Array<[number, number]> = [], bottom: Array<[number, number]> = [];
  const at = (t: number): [number, number] => { const u = 1 - t; return [u * u * u * pts[0]![0] + 3 * u * u * t * pts[1]![0] + 3 * u * t * t * pts[2]![0] + t * t * t * pts[3]![0], u * u * u * pts[0]![1] + 3 * u * u * t * pts[1]![1] + 3 * u * t * t * pts[2]![1] + t * t * t * pts[3]![1]]; };
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, [x, y] = at(t), [x2, y2] = at(Math.min(1, t + .02)), [x1, y1] = at(Math.max(0, t - .02));
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, half = 1.6 + 4.4 * Math.sin(Math.PI * Math.pow(t, .8)) + (i % 2 ? .55 : -.25) * Math.sin(Math.PI * t);
    top.push([x - dy / len * half, y + dx / len * half]); bottom.push([x + dy / len * half, y - dx / len * half]);
  }
  return { top, bottom };
}

/** A cauda enorme e felpuda: um só corpo curvo de ponta clara; pende parada e se estica para trás correndo, com mechas dos dois lados. */
function tail(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const sway = Math.sin(m.phase * 1.1) * 2.4 * m.moving + Math.sin(time * 1.4 + m.seed) * .8, stretch = m.moving;
  const pts: ReadonlyArray<readonly [number, number]> = [[-14, -21.5], [-24, -23 - stretch * 1.5], [-32, -19.6 - stretch * 3 + sway * .4], [-38.5, -11 - stretch * 7 + sway]];
  const { top, bottom } = foxTailOutline(pts);
  const tip = pts[3]!;
  const g = ctx.createLinearGradient(-14, -21, tip[0], tip[1]); g.addColorStop(0, c.base); g.addColorStop(.55, c.light); g.addColorStop(1, c.extra);
  ctx.beginPath(); ctx.moveTo(top[0]![0], top[0]![1]);
  for (const [x, y] of top) ctx.lineTo(x, y);
  for (let i = bottom.length - 1; i >= 0; i--) ctx.lineTo(bottom[i]![0], bottom[i]![1]);
  ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.lineJoin = "round"; ctx.stroke();
  ctx.strokeStyle = rgba(c.dark, .4); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(bottom[2]![0], bottom[2]![1]); for (let i = 3; i < bottom.length - 2; i++) ctx.lineTo(bottom[i]![0], bottom[i]![1]); ctx.stroke();
  for (const side of [-1, 1] as const) furAlong(ctx, pts, side, { seed: m.seed + side * 3, count: 14, length: 2.8, sweep: -.35, dark: c.extra, light: c.light, alpha: .75, width: .8 });
}

/** Tronco de pelo denso: dorso sombreado de azul, peito e barriga mais claros, mechas no dorso. */
function torso(ctx: CanvasRenderingContext2D, c: Palette, seed: number, time: number): void {
  const breath = Math.sin(time * 2 + seed * 5) * .4;
  ctx.save(); ctx.translate(0, breath * .3);
  drawTorso(ctx, c, TORSO);
  ctx.save(); torsoPath(ctx, TORSO); ctx.clip();
  furFlow(ctx, { x0: -16, y0: -25, x1: 15, y1: -10 }, { seed, count: 44, length: 3.6, dx: -1, dy: .18, bend: .28, dark: c.dark, light: c.light, alpha: .28, width: .6 });
  const chest = ctx.createRadialGradient(14, -17, 1, 14, -17, 9); chest.addColorStop(0, rgba(c.light, .9)); chest.addColorStop(1, rgba(c.light, 0));
  ctx.fillStyle = chest; ctx.fillRect(3, -26, 16, 18);
  const saddle = ctx.createLinearGradient(0, -25, 0, -18); saddle.addColorStop(0, rgba(c.dark, .35)); saddle.addColorStop(1, rgba(c.dark, 0));
  ctx.fillStyle = saddle; ctx.fillRect(-16, -25, 32, 7);
  ctx.restore();
  furAlong(ctx, BACK_LINE, -1, { seed, count: 20, length: 2.6, sweep: -.5, dark: c.extra, light: c.light, alpha: .7, width: .9 });
  ctx.restore();
}

/** Uma orelha triangular e grande, de dentro escuro; `pin` encosta para trás ao rosnar. */
function ear(ctx: CanvasRenderingContext2D, c: Palette, baseX: number, far: boolean, pin: number): void {
  const tipX = baseX - 2 - pin * 3 - (far ? 3 : 0), tipY = -38 + pin * 3 + (far ? 1.2 : 0);
  ctx.fillStyle = far ? c.extra : c.base; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(baseX - 4, -28); ctx.lineTo(tipX, tipY); ctx.lineTo(baseX + 3.4, -27.4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = rgba(c.accent, far ? .5 : .75);
  ctx.beginPath(); ctx.moveTo(baseX - 2.4, -28.2); ctx.lineTo(tipX + .6, tipY + 3.6); ctx.lineTo(baseX + 1.8, -27.8); ctx.closePath(); ctx.fill();
}

/** Cabeça de focinho pontudo: crânio, focinho com nariz preto, olho âmbar, orelhas e mandíbula que gira (dentes no golpe). */
function head(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const snap = clamp01(m.bite), open = snap * .5;
  ear(ctx, c, 19.4, true, snap); ear(ctx, c, 22.6, false, snap);
  // mandíbula de baixo, na dobradiça sob a bochecha
  ctx.save(); ctx.translate(22, -22.6); ctx.rotate(open);
  ctx.beginPath(); ctx.moveTo(0, -.4); ctx.lineTo(11, .4); ctx.quadraticCurveTo(12, 1.6, 10.6, 2.4); ctx.lineTo(2, 3.4); ctx.quadraticCurveTo(-1.2, 2.6, 0, -.4); ctx.closePath();
  ctx.fillStyle = c.extra; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = .9; ctx.stroke();
  if (snap > .05) { ellipse(ctx, 6.4, .8 + snap * .6, 4, .8 + snap * .9, rgba("#c2384a", .85)); }
  ctx.fillStyle = "#f6f0dc";
  for (let t = 0; t < 3; t++) { const x = 3.6 + t * 2.6, h = 1.4 + snap * .8; ctx.beginPath(); ctx.moveTo(x, .2); ctx.lineTo(x + .7, .2 - h); ctx.lineTo(x + 1.4, .2); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  // crânio e focinho num caminho só
  const g = ctx.createLinearGradient(24, -32, 30, -20); g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.extra);
  ctx.beginPath(); ctx.moveTo(17.6, -27); ctx.quadraticCurveTo(22, -32, 27.4, -28.4); ctx.quadraticCurveTo(31, -26, 35.6, -24.2); ctx.quadraticCurveTo(37, -22.8, 35.2, -21.8);
  ctx.quadraticCurveTo(29, -21, 23, -21.2); ctx.quadraticCurveTo(17.4, -22, 17, -25); ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(34.8, -22); ctx.quadraticCurveTo(29, -21 + open * 2.4, 23, -21.4 + open * 3); ctx.stroke();
  ctx.fillStyle = "#f6f0dc"; for (let t = 0; t < 3; t++) { const x = 33.4 - t * 2.4, h = 1.8 + snap * 1.1; ctx.beginPath(); ctx.moveTo(x, -21.9); ctx.lineTo(x - .7, -21.9 + h); ctx.lineTo(x - 1.4, -21.8); ctx.closePath(); ctx.fill(); }
  ellipse(ctx, 36, -24, 1.9, 1.5, c.accent); ellipse(ctx, 35.5, -24.6, .6, .4, rgba("#ffffff", .7));
  // olho âmbar de pupila estreita, sobrancelha e pelo da bochecha
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(23.2, -29.4); ctx.lineTo(28.6, -28 - snap * .5); ctx.stroke(); ctx.lineCap = "butt";
  const blink = Math.sin(time * .8 + m.seed * 11) > .985;
  if (blink) { ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(24, -26.8); ctx.lineTo(27.6, -27.2); ctx.stroke(); }
  else {
    ctx.fillStyle = OUTLINE; ctx.beginPath(); ctx.moveTo(23.6, -26.6); ctx.quadraticCurveTo(26, -29, 28.6, -27.4); ctx.quadraticCurveTo(26.4, -25.6, 23.6, -26.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.eye; ctx.beginPath(); ctx.moveTo(24.2, -26.8); ctx.quadraticCurveTo(26, -28.4, 28, -27.4); ctx.quadraticCurveTo(26.2, -26, 24.2, -26.8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = OUTLINE; ctx.beginPath(); ctx.ellipse(26.2, -27.2, .45, .95, .5, 0, Math.PI * 2); ctx.fill(); ellipse(ctx, 25.6, -27.7, .35, .3, "#fff6dc");
  }
  furAlong(ctx, [[19.4, -27.6], [18.2, -24.4], [20, -21.6]], 1, { seed: m.seed + 41, count: 5, length: 2.4, sweep: -.5, dark: c.extra, light: c.light, width: .8 });
  ctx.strokeStyle = rgba(c.dark, .7); ctx.lineWidth = .5;
  for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(32, -23.4 + k * .7); ctx.lineTo(36.6, -22.6 + k * 1.7); ctx.stroke(); }
}

/** Arranhões no flanco e no pescoço, cada vez mais fundos conforme a vida cai. */
function wounds(ctx: CanvasRenderingContext2D, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba("#a04a52", .4 + wound * .5); ctx.lineWidth = .9; ctx.lineCap = "round";
  for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(-4 + s * 2.8, -23); ctx.lineTo(-1.6 + s * 2.8, -16); ctx.stroke(); }
  if (wound > .6) for (let s = 0; s < 2; s++) { ctx.beginPath(); ctx.moveTo(10 + s * 2.4, -25); ctx.lineTo(12 + s * 2.4, -19); ctx.stroke(); }
  ctx.lineCap = "butt";
}

/** A Raposa Ártica inteira, sem moldura nem sombra: `m` traz passada, mordida e ferimento (testável parte por parte). */
export function drawArcticFox(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  ctx.save(); ctx.scale(-1, 1); // montada olhando para a direita; a Raposa olha para a esquerda
  const legs = quadrupedLegs(ARCTIC_FOX_BODY, m.phase, m.moving);
  tail(ctx, c, m, time);
  for (const leg of legs) if (leg.spec.far) drawLeg(ctx, c, leg.spec, legPose(leg.spec, leg.phase));
  torso(ctx, c, m.seed, time);
  for (const leg of legs) if (!leg.spec.far) drawLeg(ctx, c, leg.spec, legPose(leg.spec, leg.phase));
  head(ctx, c, time, m);
  wounds(ctx, m.wound);
  ctx.restore();
}

export function renderArcticFoxCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "arctic-fox", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawArcticFox(surface, colors, t, motion), 17);
}
