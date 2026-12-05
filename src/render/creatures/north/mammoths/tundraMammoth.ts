/**
 * Mamute Blindado da Tundra (Norte, ADR 0195), redesenhado: gigante de lombo em cúpula e ombro alto, quatro pernas-pilar de pés largos, pelagem marrom que cai em
 * franja pesada até perto do chão, cabeça alta de testa abobadada, orelha pequena, tromba que desce em curva e duas presas compridas que sobem em arco; o "blindado"
 * do nome são as **placas de gelo** sobrepostas nos ombros e no lombo. Ao andar as pernas pisam uma de cada vez e o corpo balança de leve; no golpe (o pisão) a pata
 * da frente se ergue e desce com a cabeça baixando. O desenho olha para a direita (como o desenho antigo e como o lobo, o urso e o grifo); não é espelhado ao desenhar:
 * o espelho para quem anda para a esquerda é da tabela de lados. Não decide acerto, dano nem saque.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { furAlong } from "../../shared/anatomy/fur.ts";
import { clamp01, ellipse, rgba } from "../../../draw.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";

export const CREATURE_PALETTE: Palette = { base: "#7a5a46", light: "#b08e6c", dark: "#40322d", accent: "#e4eef2", eye: "#1d140f", extra: "#9fc4d6" };
const MAX_HP = 450;
/** Escala geral: o mamute é o maior do povo comum do Norte, mas cabe na moldura das outras criaturas. */
export const BODY_SCALE = .8;

/** Quanto a pata levanta (0 a 1) na passada: as quatro pisam em fases diferentes (0 = frente de perto, 1 = trás de longe, 2 = frente de longe, 3 = trás de perto). */
export function legLift(phase: number, moving: number, index: number): number {
  return Math.max(0, Math.sin(phase + index * Math.PI / 2)) * moving;
}

/** O quanto a pata da frente se ergue no pisão (0 a 1). */
export function stompRaise(bite: number): number {
  return clamp01(bite);
}

/** Uma perna-pilar: coxa grossa, joelho largo, pé redondo de unhas; sobe com o passo e, a da frente de perto, com o pisão. */
function leg(ctx: CanvasRenderingContext2D, c: Palette, x: number, far: boolean, lift: number): void {
  const up = lift * 6, w = 8.2;
  ctx.beginPath(); ctx.moveTo(x - w, -26); ctx.bezierCurveTo(x - w - 2, -16, x - w - 1, -9 - up, x - w - .6, -3 - up); ctx.lineTo(x + w + .6, -3 - up); ctx.bezierCurveTo(x + w + 1, -9 - up, x + w + 2, -16, x + w, -26); ctx.closePath();
  ctx.fillStyle = far ? c.dark : c.base; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.lineJoin = "round"; ctx.stroke();
  // pelo pesado na perna e o pé com unhas
  furAlong(ctx, [[x - w, -25], [x - w - 1.4, -14], [x - w - .4, -5 - up]], -1, { seed: x, count: 6, length: 3, sweep: .25, dark: c.dark, light: c.light, alpha: .8, width: .9 });
  ctx.beginPath(); ctx.ellipse(x + .6, -3 - up, w + 1.6, 3.8, 0, 0, Math.PI * 2); ctx.fillStyle = far ? c.dark : c.light; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();
  for (let k = 0; k < 3; k++) ellipse(ctx, x - 4 + k * 4.2, -2 - up, 1.2, 1, c.accent);
}

/** O corpanzil em cúpula, com a franja de pelo caindo dos flancos e as placas de gelo do "blindado" sobre os ombros e o lombo. */
function body(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  const sway = Math.sin(m.phase * .5) * .8 * m.moving + Math.sin(time * 1.3 + m.seed * 3) * .4;
  ctx.save(); ctx.translate(0, sway);
  const path = (): void => { ctx.beginPath(); ctx.moveTo(26, -34); ctx.bezierCurveTo(26, -52, 14, -62, -2, -60); ctx.bezierCurveTo(-18, -58, -34, -48, -36, -32); ctx.bezierCurveTo(-37, -22, -30, -17, -20, -17); ctx.lineTo(18, -17); ctx.bezierCurveTo(24, -19, 26, -27, 26, -34); ctx.closePath(); };
  const g = ctx.createLinearGradient(0, -62, 0, -16); g.addColorStop(0, c.light); g.addColorStop(.45, c.base); g.addColorStop(1, c.dark);
  path(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8; ctx.lineJoin = "round"; ctx.stroke();
  // franja de pelo: mechas compridas descendo dos flancos
  ctx.strokeStyle = rgba(c.dark, .75); ctx.lineWidth = 1.4; ctx.lineCap = "round";
  for (let k = 0; k < 12; k++) { const x = -32 + k * 5.2, y = -21 - Math.abs(Math.sin(k * 1.7 + m.seed * 5)) * 3, len = 9 + Math.abs(Math.cos(k * 2.3 + m.seed)) * 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 1.4, y + len * .55, x - 2.6 + Math.sin(time * 1.5 + k) * .8, y + len); ctx.stroke(); }
  ctx.strokeStyle = rgba(c.light, .45); ctx.lineWidth = 1;
  for (let k = 0; k < 8; k++) { const x = -28 + k * 6.4; ctx.beginPath(); ctx.moveTo(x, -23); ctx.quadraticCurveTo(x - 1, -17, x - 1.6, -10); ctx.stroke(); }
  ctx.lineCap = "butt";
  furAlong(ctx, [[22, -48], [8, -60], [-8, -60], [-26, -50], [-35, -34]], 1, { seed: m.seed, count: 26, length: 4.8, sweep: -.45, dark: c.dark, light: c.light, alpha: .85, width: 1 });
  // as placas de gelo: cinco placas que se sobrepõem do ombro à garupa
  const plates = [[14, -54, 11, 9, .5], [4, -58, 11, 9, .3], [-6, -58, 11, 9, .1], [-16, -54, 10, 8, -.15], [-25, -47, 9, 8, -.4]] as const;
  for (const [x, y, w, h, rot] of plates) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w / 3, -h); ctx.lineTo(w / 3, -h); ctx.lineTo(w / 2, 0); ctx.lineTo(0, h * .55); ctx.closePath();
    const pg = ctx.createLinearGradient(0, -h, 0, h * .55); pg.addColorStop(0, c.accent); pg.addColorStop(1, c.extra);
    ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = rgba("#ffffff", .8); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(-w / 4, -h + 1.4); ctx.lineTo(-w / 6, -1); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/** A cabeça alta: testa abobadada de topete, orelha pequena, olho fundo, a tromba que desce em curva até enrolar a ponta e as presas em arco para cima. */
function head(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const stomp = stompRaise(m.bite), dip = stomp * 4, sway = Math.sin(m.phase * .5) * .8 * m.moving + Math.sin(time * 1.3 + m.seed * 3) * .4;
  ctx.save(); ctx.translate(stomp * 2, sway + dip);
  // cabeça
  const g = ctx.createRadialGradient(34, -52, 3, 36, -44, 17); g.addColorStop(0, c.light); g.addColorStop(.6, c.base); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.moveTo(22, -40); ctx.bezierCurveTo(22, -56, 32, -64, 41, -58); ctx.bezierCurveTo(48, -53, 49, -44, 46, -37); ctx.lineTo(30, -33); ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.7; ctx.lineJoin = "round"; ctx.stroke();
  furAlong(ctx, [[24, -52], [32, -62], [42, -60]], 1, { seed: m.seed + 4, count: 9, length: 4, sweep: -.35, dark: c.dark, light: c.light, alpha: .85, width: 1 });
  // orelha e olho
  ctx.beginPath(); ctx.ellipse(27, -46, 4.6, 6.2, -.3, 0, Math.PI * 2); ctx.fillStyle = c.dark; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
  ellipse(ctx, 40.4, -47, 1.9, 1.5, c.eye); ellipse(ctx, 40.8, -47.5, .6, .5, rgba("#ffffff", .75));
  ctx.strokeStyle = rgba(c.dark, .7); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(37, -50); ctx.quadraticCurveTo(40.4, -51.6, 44, -49); ctx.stroke();
  // tromba: do focinho para baixo em curva, ponta enrolada, com dobras
  const sw = Math.sin(time * 1.6 + m.seed * 2) * 1.6 + Math.sin(m.phase) * 2.2 * m.moving;
  ctx.beginPath(); ctx.moveTo(41, -42); ctx.bezierCurveTo(51, -40, 54 + sw, -26, 52 + sw, -10); ctx.quadraticCurveTo(51 + sw, -4, 46 + sw, -5); ctx.quadraticCurveTo(48 + sw, -9, 47 + sw, -14);
  ctx.bezierCurveTo(47, -26, 44, -33, 36, -36); ctx.closePath(); ctx.fillStyle = c.base; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = rgba(c.dark, .6); ctx.lineWidth = .9;
  for (let k = 0; k < 6; k++) { const t = k / 5; ctx.beginPath(); ctx.moveTo(43 + t * 7 + sw * t * .5, -38 + t * 24); ctx.quadraticCurveTo(46 + t * 6 + sw * t * .5, -37 + t * 24, 48.6 + t * 4.6 + sw * t * .5, -38.6 + t * 24); ctx.stroke(); }
  // presas: duas, saindo ao lado da tromba e subindo em arco
  for (const far of [true, false] as const) {
    const ox = far ? -2 : 0, oy = far ? -2 : 0;
    ctx.beginPath(); ctx.moveTo(38 + ox, -38 + oy); ctx.bezierCurveTo(50 + ox, -32 + oy, 62 + ox, -34 + oy, 66 + ox, -48 + oy); ctx.bezierCurveTo(61 + ox, -38 + oy, 51 + ox, -36 + oy, 38 + ox, -34 + oy); ctx.closePath();
    ctx.fillStyle = far ? c.extra : c.accent; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
    if (!far) { ctx.strokeStyle = rgba(c.extra, .6); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(44, -35); ctx.quadraticCurveTo(56, -33, 63, -44); ctx.stroke(); }
  }
  ctx.restore();
}

/** Marcas de golpes e rachaduras nas placas, mais fundas conforme a vida cai. */
function wounds(ctx: CanvasRenderingContext2D, wound: number): void {
  if (wound <= .35) return;
  ctx.strokeStyle = rgba("#b9606a", .45 + wound * .5); ctx.lineWidth = 1.3; ctx.lineCap = "round";
  for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(-14 + s * 5, -50); ctx.lineTo(-11 + s * 5, -34); ctx.stroke(); }
  if (wound > .6) for (let s = 0; s < 2; s++) { ctx.beginPath(); ctx.moveTo(8 + s * 4, -52); ctx.lineTo(11 + s * 4, -38); ctx.stroke(); }
  ctx.lineCap = "butt";
}

/** O Mamute inteiro, sem moldura nem sombra, olhando para a direita: `m` traz passada, pisão e ferimento (testável parte por parte). */
export function drawTundraMammoth(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  ctx.save(); ctx.scale(BODY_SCALE, BODY_SCALE);
  leg(ctx, c, -22, true, legLift(m.phase, m.moving, 1));
  leg(ctx, c, 12, true, legLift(m.phase, m.moving, 2));
  body(ctx, c, m, time);
  leg(ctx, c, -18, false, legLift(m.phase, m.moving, 3));
  leg(ctx, c, 16, false, Math.max(legLift(m.phase, m.moving, 0), stompRaise(m.bite)));
  head(ctx, c, time, m);
  wounds(ctx, m.wound);
  ctx.restore();
}

export function renderTundraMammothCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "tundra-mammoth", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawTundraMammoth(surface, colors, t, motion), 34);
}
