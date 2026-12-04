/**
 * O Alce Imperial em três quartos (ADR 0167): para a direita e para baixo (vem de frente e de lado) ou para a direita e para cima (de costas e de lado). O corpo, as quatro patas e a
 * ordem de desenho vêm do molde `quarter.ts`; aqui ficam as medidas do alce (alto e estreito, patas longas de casco fendido), o pescoço com a cabeça e a galhada do desenho de lado
 * (girados e encurtados, presos ao peito), o rabo curto do desenho de lado e a sela do alce, estreitada pela perspectiva.
 */
import type { Palette } from "./geometry.ts";
import { drawImperialElk, drawImperialElkBehind, IMPERIAL_ELK_BODY } from "./imperialElk.ts";
import { drawSaddle } from "./saddle.ts";
import { drawQuarterBody, type QuarterParts, type QuarterSpec } from "../shared/anatomy/quarter.ts";
import type { MountGaitState } from "../shared/anatomy/gait.ts";

const FRONT_LEG = { hipY: -33, top: 6.8, knee: 3.9, ankle: 2.5, upper: 17, lower: 17.5, foot: "cloven", splay: .4 } as const;
const REAR_LEG = { hipY: -33, top: 9, knee: 4.1, ankle: 2.6, upper: 17.5, lower: 17.5, foot: "cloven", splay: .5 } as const;
const SADDLE_SQUEEZE = .78;

/** As medidas do alce no molde: tronco alto e estreito (dorso 18,5×8,4 a −40), patas longas. */
export const ELK_QUARTER: QuarterSpec = {
  lift: 6, reach: 14, spread: 4.6, frontLeg: FRONT_LEG, rearLeg: REAR_LEG,
  barrel: { x: -1, y: -40, rx: 18.5, ry: 8.4, k: .05, tilt: .3 },
  rump: { dx: -1, dy: -38, rx: 9.4, ry: 9.6, muscle: [1, -37, 5, 7], scale: [1, 1.12] },
  chest: { dx: 1, dy: -42, rx: 8.8, ry: 10.4, muscle: [2.4, -41, 4.4, 6.6], scale: [1.1, .9] },
  ridge: { rump: -49, mid: -50.5, chest: -51 },
  belly: { y: -36, rx: 17, ry: 6.5 },
};

/** O pescoço, a cabeça e a galhada do desenho de lado, girados e encurtados em volta da base do pescoço: de frente o focinho vem para quem olha; de costas se afastam, menores. */
function neck(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  ctx.save();
  if (s > 0) { ctx.translate(10, -40); ctx.rotate(.3); ctx.scale(.85, .94); }
  else { ctx.translate(11, -46); ctx.rotate(-.3); ctx.scale(.8, .85); }
  ctx.translate(-15, 38);
  drawImperialElkBehind(ctx, p, time);
  ctx.restore();
}

/** O rabo curto do desenho de lado, preso ao alto da garupa: atrás do tronco de frente, perto de quem olha de costas. */
function tail(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  ctx.save(); ctx.translate(11, s > 0 ? -4 : 5);
  drawImperialElk(ctx, p, time);
  ctx.restore();
}

function saddle(ctx: CanvasRenderingContext2D, p: Palette): void {
  ctx.save(); ctx.scale(SADDLE_SQUEEZE, 1); ctx.translate(2, 0);
  drawSaddle(ctx, p, IMPERIAL_ELK_BODY.torso);
  ctx.restore();
}

const PARTS: QuarterParts<Palette> = { head: neck, tail, saddle };

/** O alce vindo para a direita e para baixo da tela. */
export const drawElkFrontQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, 1, ELK_QUARTER, PARTS);
/** O alce indo para a direita e para cima da tela. */
export const drawElkRearQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, -1, ELK_QUARTER, PARTS);
