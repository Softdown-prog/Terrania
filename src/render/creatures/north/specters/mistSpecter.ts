/**
 * Espectro do Nevoeiro (Norte, ADR 0218): uma nuvem com rosto que grita. O corpo é um monte de nuvens sobrepostas (cada uma incha e murcha no seu tempo) que afina numa cauda de fiapos,
 * a cabeça é uma máscara pálida com órbitas vazias, olhos azuis e uma boca larga (ao preparar o disparo a boca se abre e a nuvem incha), três chifres de névoa na coroa e mangas de névoa
 * rasgadas no lugar dos braços. Anéis de névoa giram em volta (só o tempo decide onde estão). Ferido, perde nuvens do corpo e ganha rachaduras escuras na máscara. Não decide dano,
 * cegueira nem grito.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#b9b3d1", light: "#f0eefc", dark: "#5d5880", accent: "#9fe3ff", eye: "#e6fbff", extra: "#2f2b4d" };
const MAX_HP = 280;
const VOID = "#1b1833", FOG = "#e9e6f7";
/** Quantas nuvens formam o corpo, intacto. */
export const BODY_PUFFS = 7;

/** Quantas nuvens ainda formam o corpo: perde até três com o ferimento (de 0 a 1). */
export function puffCount(wound: number): number { return BODY_PUFFS - Math.min(3, Math.floor(wound * 4)); }

/** O quanto a boca está aberta: 0 fechada a 1 no grito (o preparo do disparo). */
export function mouthOpen(m: Pick<CreatureMotion, "bite">): number { return m.bite; }

function strand(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, color: string, width: number): void {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(pts[0]![0], pts[0]![1]);
  for (let i = 1; i + 1 < pts.length; i += 2) ctx.quadraticCurveTo(pts[i]![0], pts[i]![1], pts[i + 1]![0], pts[i + 1]![1]);
  ctx.stroke(); ctx.lineCap = "butt";
}

/** Uma nuvem do corpo: elipse com gradiente claro→escuro e contorno suave. */
function puff(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, rx: number, ry: number): void {
  const g = ctx.createRadialGradient(x - rx * .3, y - ry * .4, 1, x, y, Math.max(rx, ry));
  g.addColorStop(0, c.light); g.addColorStop(.55, c.base); g.addColorStop(1, c.dark);
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = rgba(OUTLINE, .4); ctx.lineWidth = .9; ctx.stroke();
}

/** Fiapos da cauda: afinam para baixo e balançam com o tempo e a passada. */
function tail(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  for (let i = 0; i < 5; i++) {
    const x = -10 + i * 5, sway = Math.sin(time * 2 + i * 1.4 + m.seed) * 3 + Math.sin(m.phase + i) * 1.6 * m.moving;
    strand(ctx, [[x, -17], [x + sway, -9], [x + sway * 1.5, -2 - (i % 2) * 2]], rgba(i % 2 ? FOG : c.base, .8 - (i % 3) * .12), 2.6 - (i % 2) * .6);
  }
  ellipse(ctx, 0, 1, 15, 2.8, rgba(c.accent, .22));
}

/** O corpo: nuvens em dois andares, cada uma respirando no seu tempo. */
function body(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const n = puffCount(m.wound), swell = 1 + m.bite * .14;
  const spots: ReadonlyArray<readonly [number, number, number, number]> = [[0, -20, 12, 7], [-9, -26, 9, 7], [9, -26, 9, 7], [-5, -34, 9, 7], [5, -34, 9, 7], [-12, -19, 6, 5], [12, -19, 6, 5]];
  for (let i = 0; i < n; i++) {
    const [x, y, rx, ry] = spots[i]!, k = .5 + .5 * Math.sin(time * 1.6 + i * 1.7 + m.seed);
    puff(ctx, c, x, y, (rx + k * 1.4) * swell, (ry + k) * swell);
  }
  strand(ctx, [[-8, -30], [-2, -24], [-9, -17]], rgba(c.dark, .5), 1);
  strand(ctx, [[8, -30], [2, -24], [9, -17]], rgba(c.light, .7), 1);
}

/** Mangas de névoa rasgadas que pendem dos ombros; `m.bite` as ergue no grito. */
function sleeve(ctx: CanvasRenderingContext2D, c: Palette, side: number, time: number, m: CreatureMotion): void {
  const lift = m.bite * 10, sway = Math.sin(time * 1.9 + side) * 2;
  const sx = side * 13, sy = -34, ex = side * (24 + m.bite * 4), ey = -24 - lift + sway;
  ctx.beginPath(); ctx.moveTo(sx, sy - 3);
  ctx.bezierCurveTo(side * 21, sy - 1, ex + side * 2, ey - 5, ex, ey);
  ctx.quadraticCurveTo(ex - side * 3, ey + 4, ex - side * 6, ey + 3);
  ctx.quadraticCurveTo(side * 15, sy + 8, sx, sy + 5);
  ctx.closePath();
  const g = ctx.createLinearGradient(sx, sy, ex, ey); g.addColorStop(0, c.base); g.addColorStop(1, rgba(c.dark, .75));
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .4); ctx.lineWidth = .9; ctx.stroke();
  for (let i = 0; i < 3; i++) strand(ctx, [[ex - side * (4 - i), ey + 2], [ex - side * (3 - i), ey + 6 + i], [ex - side * (5 - i * 1.5), ey + 9 + i * 2]], rgba(FOG, .7), .9);
}

/** A máscara: oval pálida com órbitas vazias, olhos que brilham, boca que se abre no grito e três chifres de névoa. */
function mask(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const open = mouthOpen(m);
  ctx.beginPath(); ctx.moveTo(0, -57);
  ctx.bezierCurveTo(8, -57, 10, -49, 7, -43); ctx.quadraticCurveTo(0, -38 + open * 2, -7, -43); ctx.bezierCurveTo(-10, -49, -8, -57, 0, -57);
  ctx.closePath();
  const g = ctx.createRadialGradient(-2, -52, 1, 0, -49, 11); g.addColorStop(0, c.light); g.addColorStop(.6, c.base); g.addColorStop(1, c.dark);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(OUTLINE, .55); ctx.lineWidth = 1; ctx.stroke();
  for (const side of [-1, 1]) {
    const flare = .7 + .3 * Math.sin(time * 2.6 + side);
    ellipse(ctx, side * 3.4, -51, 2.6, 3.2, rgba(VOID, .95));
    ellipse(ctx, side * 3.4, -50.6, 2, 2.4, rgba(c.accent, .4 * flare));
    ellipse(ctx, side * 3.4, -50.4, 1, 1.4, rgba(c.eye, flare));
  }
  // A boca: larga e escura, abre para baixo no grito.
  ellipse(ctx, 0, -43.6 + open * 1.2, 3 + open * 1.6, 1.4 + open * 3.2, rgba(VOID, .95));
  strand(ctx, [[-4, -45.6], [0, -46.6], [4, -45.6]], rgba(c.dark, .6), .9);
  // Chifres de névoa na coroa: três pontas curvas.
  for (const [x, lean] of [[-5, -2.4], [0, 0], [5, 2.4]] as const)
    strand(ctx, [[x * .8, -56], [x + lean * .6, -59.4], [x + lean, -62.2 + (x === 0 ? 0 : 1.2)]], rgba(c.base, .95), 1.7);
  // Rachaduras do ferimento.
  if (m.wound > .3) for (let i = 0; i < Math.ceil(m.wound * 3); i++) strand(ctx, [[-4 + i * 3.4, -55], [-2 + i * 3, -51], [-4 + i * 3.4, -47]], rgba(VOID, .8), .9);
}

/** Anéis de névoa que giram em volta do corpo: o ângulo vem do tempo. */
function rings(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion, front: boolean): void {
  for (let i = 0; i < 3; i++) {
    const a = time * (.9 + m.bite * 1.8) + i * 2.1 + m.seed;
    if ((Math.sin(a) > 0) !== front) continue;
    const x = Math.cos(a) * (19 + m.bite * 6), y = -30 + Math.sin(a) * 5 - i * 3;
    ellipse(ctx, x, y, 5 - i * .8, 1.6, rgba(i % 2 ? FOG : c.accent, .6));
  }
}

/** O Espectro do Nevoeiro inteiro, sem moldura nem sombra: `m` traz a passada, o preparo do grito e o ferimento (testável parte por parte). */
export function drawMistSpecter(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const hover = Math.sin(time * 1.8 + m.seed) * 1.1 - 1.4;
  ctx.save(); ctx.translate(0, hover);
  rings(ctx, c, time, m, false);
  tail(ctx, c, time, m);
  sleeve(ctx, c, -1, time, m);
  body(ctx, c, time, m);
  mask(ctx, c, time, m);
  sleeve(ctx, c, 1, time, m);
  rings(ctx, c, time, m, true);
  ctx.restore();
}

export function renderMistSpecterCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "mist-specter", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawMistSpecter(surface, colors, t, motion), 18);
}
