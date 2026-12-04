/**
 * O Grifo Sombrio em três quartos (ADR 0171): para a direita e para baixo (vem de frente e de lado) ou para a direita e para cima (de costas e de lado). O corpo de leão, as quatro patas
 * de garra e a ordem de desenho vêm do molde `quarter.ts`; aqui ficam as medidas do grifo, **as duas asas** do desenho de lado (encurtadas e giradas, sempre atrás do tronco: no lugar da
 * cauda de frente, no da cabeça de costas), o pescoço de penas com a cabeça de águia (girados e encurtados, presos ao peito), a cauda felina com leque de penas e a sela do grifo.
 */
import type { Palette } from "./geometry.ts";
import { DARK_GRIFFIN_BODY, drawDarkGriffin, drawDarkGriffinHead, drawDarkGriffinWings } from "./darkGriffin.ts";
import { drawSaddle } from "./saddle.ts";
import { drawQuarterBody, type QuarterParts, type QuarterSpec } from "../shared/anatomy/quarter.ts";
import type { MountGaitState } from "../shared/anatomy/gait.ts";

const FRONT_LEG = { hipY: -26, top: 8.4, knee: 5.2, ankle: 3.8, upper: 12, lower: 12, foot: "paw", splay: .5 } as const;
const REAR_LEG = { hipY: -26, top: 11, knee: 6, ankle: 4.4, upper: 12, lower: 11.5, foot: "paw", splay: .7 } as const;
const SADDLE_SQUEEZE = .78;

/** As medidas do grifo no molde: corpo de leão alto no peito (dorso 18×9,6 a −31), garupa e peito musculosos. */
export const GRIFFIN_QUARTER: QuarterSpec = {
  lift: 4.8, reach: 14, spread: 5.4, frontLeg: FRONT_LEG, rearLeg: REAR_LEG,
  barrel: { x: -1, y: -31, rx: 18, ry: 9.6, k: .05, tilt: .3 },
  rump: { dx: -1, dy: -31.5, rx: 11, ry: 10.4, muscle: [1, -31, 5.8, 7], scale: [1, 1.12] },
  chest: { dx: 1, dy: -32.5, rx: 10, ry: 11, muscle: [2.4, -32, 5, 7], scale: [1.1, .9] },
  ridge: { rump: -42.4, mid: -44, chest: -43.4 },
  belly: { y: -27, rx: 16.4, ry: 7 },
};

/** As asas do desenho de lado, giradas e encurtadas em volta do meio do dorso: de frente abrem para trás e para cima; de costas, para cima e um pouco para a frente. */
function wings(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  ctx.save();
  if (s > 0) { ctx.translate(-2, -4); ctx.rotate(-.12); ctx.scale(.9, 1); }
  else { ctx.translate(1, -3); ctx.rotate(.12); ctx.scale(.84, .96); }
  drawDarkGriffinWings(ctx, p, time);
  ctx.restore();
}

/** O pescoço de penas e a cabeça de águia, girados e encurtados em volta da base do pescoço: de frente o bico vem para quem olha; de costas se afastam, menores. */
function head(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  if (s < 0) wings(ctx, p, time, s);
  ctx.save();
  if (s > 0) { ctx.translate(10, -34); ctx.rotate(.35); ctx.scale(.86, .95); }
  else { ctx.translate(11, -39); ctx.rotate(-.45); ctx.scale(.8, .86); }
  ctx.translate(-15, 33);
  drawDarkGriffinHead(ctx, p, time);
  ctx.restore();
}

/** A cauda felina com o leque de penas, presa ao alto da garupa; de frente vai primeiro (e leva as asas), de costas por último. */
function tail(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  if (s > 0) wings(ctx, p, time, s);
  ctx.save(); ctx.translate(16, s > 0 ? -9 : -1);
  drawDarkGriffin(ctx, p, time);
  ctx.restore();
}

function saddle(ctx: CanvasRenderingContext2D, p: Palette): void {
  ctx.save(); ctx.scale(SADDLE_SQUEEZE, 1); ctx.translate(2, 0);
  drawSaddle(ctx, p, DARK_GRIFFIN_BODY.torso);
  ctx.restore();
}

const PARTS: QuarterParts<Palette> = { head, tail, saddle };

/** O grifo vindo para a direita e para baixo da tela. */
export const drawGriffinFrontQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, 1, GRIFFIN_QUARTER, PARTS);
/** O grifo indo para a direita e para cima da tela. */
export const drawGriffinRearQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, -1, GRIFFIN_QUARTER, PARTS);
