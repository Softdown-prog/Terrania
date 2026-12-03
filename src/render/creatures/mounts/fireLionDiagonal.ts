/**
 * O Leão do Fogo em três quartos (ADR 0166): para a direita e para baixo (vem de frente e de lado) ou para a direita e para cima (de costas e de lado). O corpo, as quatro patas e a
 * ordem de desenho vêm do molde `quarter.ts`; aqui ficam as medidas do leão, a juba com a cabeça (a do desenho de lado, virada para quem olha ou se afastando) e a cauda de fogo
 * (a do desenho de lado, no alto da garupa). A sela é a do leão, estreitada pela perspectiva.
 */
import type { Palette } from "./geometry.ts";
import { drawFireLion, drawFireLionBehind, FIRE_LION_BODY } from "./fireLion.ts";
import { drawSaddle } from "./saddle.ts";
import { drawQuarterBody, type QuarterParts, type QuarterSpec } from "../shared/anatomy/quarter.ts";
import type { MountGaitState } from "../shared/anatomy/gait.ts";

const FRONT_LEG = { hipY: -24, top: 9.4, knee: 6.4, ankle: 4.8, upper: 11, lower: 11.5, foot: "paw", splay: .5 } as const;
const REAR_LEG = { hipY: -24, top: 11.5, knee: 6.6, ankle: 4.8, upper: 11.5, lower: 11.5, foot: "paw", splay: .7 } as const;
const SADDLE_SQUEEZE = .78;

/** As medidas do leão no molde: tronco mais baixo e comprido que o do cavalo, garupa e peito musculosos. */
export const LION_QUARTER: QuarterSpec = {
  lift: 4.6, reach: 14, spread: 5.5, frontLeg: FRONT_LEG, rearLeg: REAR_LEG,
  barrel: { x: -1, y: -28, rx: 17.5, ry: 9, k: .05, tilt: .3 },
  rump: { dx: -1, dy: -29, rx: 10.8, ry: 9.4, muscle: [1, -28, 5.6, 6.8], scale: [1, 1.12] },
  chest: { dx: 1, dy: -31, rx: 9.8, ry: 10.4, muscle: [2.4, -30, 4.8, 6.4], scale: [1.1, .9] },
  ridge: { rump: -40, mid: -41.6, chest: -39 },
  belly: { y: -25, rx: 16, ry: 7.4 },
};

/** A juba e a cabeça do desenho de lado, giradas e encurtadas: de frente o focinho vem para baixo e para a direita; de costas a cabeça se afasta, menor, por trás do tronco. */
function mane(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  ctx.save();
  if (s > 0) { ctx.translate(13, -40); ctx.rotate(.45); ctx.scale(.82, .95); }
  else { ctx.translate(14, -44); ctx.rotate(-.45); ctx.scale(.78, .9); }
  ctx.translate(-19, 41);
  drawFireLionBehind(ctx, p, time);
  ctx.restore();
}

/** A cauda de fogo do desenho de lado, presa ao alto da garupa: atrás do tronco de frente, perto de quem olha de costas. */
function tail(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  ctx.save(); ctx.translate(13, s > 0 ? -7 : 1);
  drawFireLion(ctx, p, time);
  ctx.restore();
}

function saddle(ctx: CanvasRenderingContext2D, p: Palette): void {
  ctx.save(); ctx.scale(SADDLE_SQUEEZE, 1); ctx.translate(2, 0);
  drawSaddle(ctx, p, FIRE_LION_BODY.torso);
  ctx.restore();
}

const PARTS: QuarterParts<Palette> = { head: mane, tail, saddle };

/** O leão vindo para a direita e para baixo da tela. */
export const drawLionFrontQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, 1, LION_QUARTER, PARTS);
/** O leão indo para a direita e para cima da tela. */
export const drawLionRearQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, -1, LION_QUARTER, PARTS);
