/**
 * Lebre da Neve (Norte, ADR 0189), feita com o kit de anatomia: tronco curvo de dorso alto (a garupa é mais alta que o peito, como de quem vive pronto para saltar), patas de
 * trás compridas e fortes, patas da frente curtas, pelagem de inverno branca com sombra azulada, rabo de bolinha e as orelhas longas de ponta preta, que balançam com a
 * passada e se deitam para trás quando ela corre. A cabeça é redonda, de olho grande, nariz rosado e bigodes. O desenho olha para a esquerda (como as outras criaturas
 * de perfil); o corpo é montado olhando para a direita e espelhado. Não decide acerto, dano nem saque.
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

export const CREATURE_PALETTE: Palette = { base: "#e3eaf0", light: "#fdfeff", dark: "#9fb1c6", accent: "#e8a3b0", eye: "#2b2530", extra: "#c6d3e0" };
const MAX_HP = 30;

/** As medidas da lebre (olhando para +x antes do espelho): dorso alto, patas de trás grandes. */
export const SNOW_HARE_BODY: QuadrupedSpec = {
  torso: { front: 12, rear: -14, withers: -19, back: -23, croup: -22, bellyFront: -9, bellyRear: -11, shoulderX: 6, haunchX: -8, muscle: 4.2 },
  frontLeg: { upper: 4.6, lower: 5, widthTop: 3.4, widthKnee: 2.4, widthAnkle: 1.8, foot: "paw" },
  rearLeg: { upper: 7, lower: 7.2, widthTop: 5.2, widthKnee: 2.8, widthAnkle: 2, foot: "paw" },
  frontHipX: 7, rearHipX: -9, hipY: -10, stride: 4.6, lift: 4.2,
};
const TORSO: TorsoSpec = SNOW_HARE_BODY.torso;
const BACK_LINE = [[9, -20.4], [2, -23], [-6, -23.6], [-13, -21.4]] as const;

/** Rabo de bolinha: um tufo redondo que balança com a passada. */
function tail(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const bob = Math.sin(m.phase * 1.3) * 1.2 * m.moving + Math.sin(time * 2.1 + m.seed) * .35;
  ellipse(ctx, -15.4, -19.6 + bob, 4.2, 3.9, c.base); ellipse(ctx, -15.8, -20.6 + bob, 2.8, 2.4, c.light, .9);
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(-15.4, -19.6 + bob, 4.2, 3.9, 0, Math.PI * .55, Math.PI * 1.45); ctx.stroke();
  furAlong(ctx, [[-17, -22.6 + bob], [-19.4, -19.6 + bob], [-17.6, -16.6 + bob]], -1, { seed: m.seed + 3, count: 5, length: 1.8, sweep: -.3, dark: c.extra, light: c.light, alpha: .7, width: .8 });
}

/** Tronco de pelagem densa, com a barriga mais clara e o dorso sombreado de azul. */
function torso(ctx: CanvasRenderingContext2D, c: Palette, seed: number, time: number): void {
  const breath = Math.sin(time * 3 + seed * 5) * .35;
  ctx.save(); ctx.translate(0, breath * .3);
  drawTorso(ctx, c, TORSO);
  ctx.save(); torsoPath(ctx, TORSO); ctx.clip();
  furFlow(ctx, { x0: -14, y0: -23, x1: 12, y1: -9 }, { seed, count: 40, length: 3.2, dx: -1, dy: .15, bend: .25, dark: c.dark, light: c.light, alpha: .28, width: .6 });
  const saddle = ctx.createLinearGradient(0, -24, 0, -16); saddle.addColorStop(0, rgba(c.dark, .4)); saddle.addColorStop(1, rgba(c.dark, 0));
  ctx.fillStyle = saddle; ctx.fillRect(-14, -24, 26, 8);
  ctx.restore();
  furAlong(ctx, BACK_LINE, -1, { seed, count: 16, length: 2.4, sweep: -.5, dark: c.extra, light: c.light, alpha: .7, width: .9 });
  ctx.restore();
}

/** Uma orelha: comprida, de dentro rosado e ponta preta; `lean` deita para trás quanto mais ela corre. */
function ear(ctx: CanvasRenderingContext2D, c: Palette, baseX: number, back: boolean, lean: number, flick: number): void {
  // a orelha do outro lado abre um pouco para trás, para as duas se verem mesmo com a lebre parada
  const tipX = baseX - 3 - lean * 9 + flick - (back ? 4 : 0), tipY = -37 + lean * 7 + (back ? 1.5 : 0), dark = back;
  ctx.fillStyle = dark ? c.extra : c.base; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(baseX - 2.6, -24.6); ctx.quadraticCurveTo(baseX - 5 - lean * 4, -31 + lean * 3, tipX, tipY);
  ctx.quadraticCurveTo(baseX + 3.4 - lean * 2, -30 + lean * 3, baseX + 2.2, -24.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = rgba(c.accent, dark ? .4 : .7);
  ctx.beginPath(); ctx.moveTo(baseX - 1.4, -25.2); ctx.quadraticCurveTo(baseX - 3.6 - lean * 3, -30.6 + lean * 3, tipX + .8, tipY + 3.4); ctx.quadraticCurveTo(baseX + 1.6 - lean, -29.6 + lean * 3, baseX + 1, -25); ctx.closePath(); ctx.fill();
  ctx.fillStyle = OUTLINE; ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.quadraticCurveTo(tipX + 2.4, tipY + 1.8, tipX + 2, tipY + 4.4); ctx.quadraticCurveTo(tipX - .6, tipY + 2.6, tipX - 1.8, tipY + 3.4); ctx.closePath(); ctx.fill();
}

/** Cabeça redonda de focinho curto, olho grande, nariz rosado, boca partida e bigodes. */
function head(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const nibble = clamp01(m.bite), lean = clamp01(m.moving), flick = Math.sin(time * 1.6 + m.seed * 9) * .9;
  ear(ctx, c, 12.6, true, lean, -flick); ear(ctx, c, 15.4, false, lean, flick);
  const g = ctx.createLinearGradient(14, -28, 20, -16); g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.extra);
  ctx.beginPath(); ctx.moveTo(11.6, -24.6); ctx.quadraticCurveTo(15, -29.6, 20.4, -26); ctx.quadraticCurveTo(25, -23, 24.4, -19.6); ctx.quadraticCurveTo(24, -16.6, 19, -16.4); ctx.quadraticCurveTo(12, -16.4, 11.4, -21); ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.1; ctx.stroke();
  furAlong(ctx, [[13, -26], [11.6, -21.4], [13, -17.6]], -1, { seed: m.seed + 9, count: 5, length: 2, sweep: -.4, dark: c.extra, light: c.light, width: .8 });
  ellipse(ctx, 22.6, -19, 2.2, 1.7, rgba(c.light, .8));
  ellipse(ctx, 24.2, -20.6, 1.2, .9, c.accent); ellipse(ctx, 24.5, -20.9, .4, .3, rgba("#ffffff", .8));
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(24, -19.6); ctx.lineTo(23.4, -18.4 + nibble * 1.2); ctx.quadraticCurveTo(21.6, -17.4 + nibble * 1.6, 19.6, -18 + nibble * 1.4); ctx.stroke();
  if (nibble > .1) { ctx.fillStyle = "#f6f0dc"; ctx.fillRect(22.6, -18.2 + nibble, 1.2, 1.6 + nibble * .8); }
  const blink = Math.sin(time * .8 + m.seed * 11) > .985;
  if (blink) { ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(18, -22.6); ctx.lineTo(21.4, -22.6); ctx.stroke(); }
  else { ellipse(ctx, 19.8, -22.4, 2, 2.2, c.eye); ellipse(ctx, 20.4, -23.2, .7, .7, "#ffffff"); ellipse(ctx, 19.2, -21.6, .4, .4, rgba("#ffffff", .5)); }
  ctx.strokeStyle = rgba(c.dark, .75); ctx.lineWidth = .5;
  for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(22.4, -19.4 + k * .8); ctx.lineTo(27.4, -20.6 + k * 1.9); ctx.stroke(); }
}

/** Arranhões no flanco, cada vez mais fundos conforme a vida cai. */
function wounds(ctx: CanvasRenderingContext2D, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba("#a04a52", .4 + wound * .5); ctx.lineWidth = .9; ctx.lineCap = "round";
  for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(-5 + s * 2.6, -21); ctx.lineTo(-3 + s * 2.6, -14.6); ctx.stroke(); }
  ctx.lineCap = "butt";
}

/** A Lebre da Neve inteira, sem moldura nem sombra: `m` traz passada, mordida e ferimento (testável parte por parte). */
export function drawSnowHare(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  ctx.save(); ctx.scale(-1, 1); // montada olhando para a direita; a Lebre olha para a esquerda
  const legs = quadrupedLegs(SNOW_HARE_BODY, m.phase, m.moving);
  tail(ctx, c, m, time);
  for (const leg of legs) if (leg.spec.far) drawLeg(ctx, c, leg.spec, legPose(leg.spec, leg.phase));
  torso(ctx, c, m.seed, time);
  for (const leg of legs) if (!leg.spec.far) drawLeg(ctx, c, leg.spec, legPose(leg.spec, leg.phase));
  head(ctx, c, time, m);
  wounds(ctx, m.wound);
  ctx.restore();
}

export function renderSnowHareCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "snow-hare", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawSnowHare(surface, colors, t, motion), 13);
}
