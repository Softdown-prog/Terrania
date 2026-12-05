/**
 * Elemental de Gelo (Norte, ADR 0215): espírito de cristal que flutua. Um tronco de cristal facetado com um núcleo azul que pulsa, cabeça de losango com olhos de fenda brilhantes,
 * braços de lâmina de gelo, uma cauda de cristais no lugar das pernas e estilhaços que giram em volta (sempre os mesmos pelo tempo, em órbita). Ao preparar o disparo (`bite`) os braços
 * se erguem e o núcleo cresce; ferido, perde estilhaços em órbita e racha o tronco. Não decide dano, estilhaços da morte nem imunidade.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { renderSpriteCreature } from "../../shared/creatureSprites.ts";
import { renderWave3Frame } from "../../shared/wave3Frame.ts";
import { OUTLINE } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { ellipse, rgba } from "../../../draw.ts";

export const CREATURE_PALETTE: Palette = { base: "#8fd6ff", light: "#effcff", dark: "#2f6fa3", accent: "#5ec8ff", eye: "#ffffff", extra: "#1b4a78" };
const MAX_HP = 330;
const FROST = "#c9f2ff", DEEP = "#134060";
/** Quantos estilhaços giram em volta, intacto. */
export const ORBIT_SHARDS = 6;

/** Quantos estilhaços ainda giram: perde até 3 com o ferimento (de 0 a 1). */
export function orbitCount(wound: number): number { return ORBIT_SHARDS - Math.min(3, Math.floor(wound * 4)); }

/** A altura dos braços no preparo do disparo: 0 baixos a 1 erguidos. */
export function armRaise(m: Pick<CreatureMotion, "bite">): number { return m.bite; }

function line(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<readonly [number, number]>, color: string, width: number): void {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineCap = "butt";
}

/** Polígono de cristal com gradiente claro→escuro e contorno. */
function facet(ctx: CanvasRenderingContext2D, c: Palette, pts: ReadonlyArray<readonly [number, number]>, from: readonly [number, number], to: readonly [number, number]): void {
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  const g = ctx.createLinearGradient(from[0], from[1], to[0], to[1]); g.addColorStop(0, c.light); g.addColorStop(.5, c.base); g.addColorStop(1, c.dark);
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke();
}

/** Um estilhaço em órbita: losango fino inclinado. */
function shard(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, size: number, tilt: number): void {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  facet(ctx, c, [[0, -size], [size * .38, 0], [0, size * .7], [-size * .38, 0]], [0, -size], [0, size]);
  ctx.restore();
}

/** Os estilhaços em órbita: o ângulo de cada um vem do tempo; os de trás (seno negativo) saem antes do corpo e os da frente depois. */
function orbit(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion, front: boolean): void {
  const n = orbitCount(m.wound);
  for (let i = 0; i < n; i++) {
    const a = time * 1.5 + i * Math.PI * 2 / ORBIT_SHARDS + m.seed;
    if ((Math.sin(a) > 0) !== front) continue;
    shard(ctx, c, Math.cos(a) * 22, -35 + Math.sin(a) * 7, 4.4 + (i % 2) * 1.2, Math.cos(a) * .5);
  }
}

/** Braço de lâmina de gelo: do ombro para fora e para baixo; `up` o ergue. */
function arm(ctx: CanvasRenderingContext2D, c: Palette, side: number, up: number, sway: number): void {
  const sx = side * 11, sy = -41, tx = side * (24 - up * 4), ty = -26 - up * 24 + sway;
  facet(ctx, c, [[sx, sy - 3.4], [tx, ty], [sx + side * 3.6, sy + 4.4], [sx - side * 1.6, sy + 1]], [sx, sy], [tx, ty]);
  line(ctx, [[sx + side * .6, sy - 1], [tx - side * 1.2, ty + 1.4]], rgba("#ffffff", .75), .9);
}

/** Névoa de geada em volta da cauda: quatro voltas de curva que sobem e se desfazem; `time` as faz girar devagar. */
function mist(ctx: CanvasRenderingContext2D, c: Palette, time: number, seed: number): void {
  for (let i = 0; i < 4; i++) {
    const a = time * .8 + seed + i * 1.7, x = Math.cos(a) * 9, y = -8 - i * 3.4;
    ctx.strokeStyle = rgba(i % 2 ? FROST : c.accent, .5 - i * .07); ctx.lineWidth = 1.5 - i * .2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.quadraticCurveTo(x, y - 3.2, x + 7, y + 1); ctx.stroke(); ctx.lineCap = "butt";
  }
  ellipse(ctx, 0, -2, 13, 2.6, rgba(c.light, .38)); ellipse(ctx, 0, -2, 8, 1.6, rgba(c.accent, .5));
}

/** Brilhos de geada espalhados pelo corpo (pontos que acendem e apagam, cada um no seu tempo). */
function glints(ctx: CanvasRenderingContext2D, time: number, seed: number): void {
  const spots: ReadonlyArray<readonly [number, number]> = [[-8, -42], [7, -44], [-11, -33], [10, -31], [-5, -26], [5, -25], [-2, -40], [2, -29]];
  spots.forEach(([x, y], i) => {
    const k = .45 + .55 * Math.max(0, Math.sin(time * 2.4 + i * 1.9 + seed));
    ellipse(ctx, x, y, 1.1 + k * .9, .8 + k * .6, rgba("#ffffff", .35 + k * .55));
  });
}

/** Grãos de neve que sobem da cabeça e somem, cada um num ponto do seu ciclo (só o tempo decide onde estão). */
function motes(ctx: CanvasRenderingContext2D, time: number, seed: number): void {
  for (let i = 0; i < 5; i++) {
    const k = (time * .5 + i * .2 + seed) % 1;
    ellipse(ctx, Math.sin(i * 2.3 + seed) * 7, -50 - k * 8, 1.1 - k * .5, .9 - k * .4, rgba(FROST, .9 - k * .85));
  }
}

/** Esferas de gelo nos ombros, com um reflexo, que seguram os braços. */
function shoulders(ctx: CanvasRenderingContext2D, c: Palette): void {
  for (const side of [-1, 1]) {
    const x = side * 11.4, y = -40.6, g = ctx.createRadialGradient(x - 1.2, y - 1.4, .4, x, y, 4.8);
    g.addColorStop(0, c.light); g.addColorStop(.6, c.base); g.addColorStop(1, c.dark);
    ctx.beginPath(); ctx.ellipse(x, y, 4.6, 4.2, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1; ctx.stroke();
    ellipse(ctx, x - 1.4, y - 1.6, 1.3, .8, rgba("#ffffff", .85));
  }
}

/** O anel do núcleo e as faíscas que o rodeiam: o anel é um arco e as faíscas giram com o tempo, mais rápido ao preparar o disparo. */
function coreSparks(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  ctx.strokeStyle = rgba(c.light, .7); ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(0, -34, 8.6 + m.bite * 3, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = time * (1.2 + m.bite * 3) + i * Math.PI / 3, r = 9.4 + m.bite * 3;
    ellipse(ctx, Math.cos(a) * r, -34 + Math.sin(a) * r * .8, 1, 1, rgba(i % 2 ? "#ffffff" : c.accent, .9));
  }
}

/** O tronco, a cauda de cristais, o núcleo e as rachaduras do ferimento. */
function body(ctx: CanvasRenderingContext2D, c: Palette, m: CreatureMotion, time: number): void {
  mist(ctx, c, time, m.seed);
  // Cauda: três cristais descendo para um ponto, sem pés.
  facet(ctx, c, [[-8, -22], [0, -3], [8, -22]], [0, -22], [0, -3]);
  facet(ctx, c, [[-8, -22], [-12, -9], [-3, -19]], [-10, -22], [-10, -9]);
  facet(ctx, c, [[8, -22], [12, -9], [3, -19]], [10, -22], [10, -9]);
  // Tronco facetado.
  facet(ctx, c, [[0, -47], [13, -36], [9, -21], [-9, -21], [-13, -36]], [-8, -47], [8, -22]);
  line(ctx, [[0, -49], [0, -21]], rgba(c.dark, .45), .9); line(ctx, [[-13, -37], [0, -33], [13, -37]], rgba(c.light, .6), .9); line(ctx, [[-9, -24], [0, -27], [9, -24]], rgba(DEEP, .55), 1);
  glints(ctx, time, m.seed);
  const pulse = .6 + .4 * Math.sin(time * 3 + m.seed), r = 6 + pulse * 2 + m.bite * 3;
  const g = ctx.createRadialGradient(0, -34, 0, 0, -34, r + 4); g.addColorStop(0, "#ffffff"); g.addColorStop(.4, c.accent); g.addColorStop(1, rgba(c.accent, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -34, r + 4, 0, Math.PI * 2); ctx.fill();
  ellipse(ctx, 0, -34, 2.8, 3.6, rgba("#ffffff", .95));
  coreSparks(ctx, c, time, m);
  if (m.wound > .3) for (let i = 0; i < Math.ceil(m.wound * 3); i++) line(ctx, [[-9 + i * 7, -44 + i], [-6 + i * 6, -36], [-9 + i * 7, -26]], rgba(c.extra, .85), 1);
}

/** A cabeça de losango com os olhos de fenda e uma coroa de três pontas de gelo. */
function head(ctx: CanvasRenderingContext2D, c: Palette, time: number): void {
  facet(ctx, c, [[0, -58], [6.4, -52], [0, -45], [-6.4, -52]], [-5, -58], [5, -45]);
  for (const side of [-1, 1]) {
    const flare = .75 + .25 * Math.sin(time * 2.6 + side);
    ellipse(ctx, side * 2.8, -52.8, 3, 1.6, rgba(c.accent, .35 * flare));
    line(ctx, [[side * 4.4, -53.6], [side * 1.2, -51.8]], rgba(c.eye, flare), 1.7);
  }
  facet(ctx, c, [[-3.6, -56], [-4.6, -60.4], [-1.6, -57.4]], [-4, -61], [-2, -56]);
  facet(ctx, c, [[3.6, -56], [4.6, -60.4], [1.6, -57.4]], [4, -61], [2, -56]);
}

/** O Elemental de Gelo inteiro, sem moldura nem sombra: `m` traz a flutuação, o preparo do disparo e o ferimento (testável parte por parte). */
export function drawIceElemental(ctx: CanvasRenderingContext2D, c: Palette, time: number, m: CreatureMotion): void {
  const hover = Math.sin(time * 2.2 + m.seed) * 1.2 - 1.5, up = armRaise(m), sway = Math.sin(m.phase) * 2 * m.moving;
  ctx.save(); ctx.translate(0, hover);
  ellipse(ctx, 0, 1 - hover, 11, 2.2, rgba(c.accent, .3));
  orbit(ctx, c, time, m, false);
  arm(ctx, c, -1, up, -sway);
  body(ctx, c, m, time);
  shoulders(ctx, c);
  head(ctx, c, time);
  motes(ctx, time, m.seed);
  arm(ctx, c, 1, up, sway);
  orbit(ctx, c, time, m, true);
  ctx.restore();
}

export function renderIceElementalCreature(ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, sx: number, sy: number, time = 0): void {
  if (renderSpriteCreature(ctx, actor, CREATURE_PALETTE, sx, sy, time)) return;
  const motion = creatureMotion(actor, "ice-elemental", MAX_HP);
  renderWave3Frame(ctx,actor,sx,sy,time,CREATURE_PALETTE, (surface, colors, t) => drawIceElemental(surface, colors, t, motion), 18);
}
