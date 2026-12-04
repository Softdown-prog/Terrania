/**
 * A Cabra da Montanha em três quartos (ADR 0169): para a direita e para baixo (vem de frente e de lado) ou para a direita e para cima (de costas e de lado). O corpo, as quatro patas e a
 * ordem de desenho vêm do molde `quarter.ts`; aqui ficam as medidas da cabra (baixa, compacta e peluda, patas curtas de casco fendido), o pescoço com a cabeça, os chifres de anéis e o pelo do
 * desenho de lado (girados e encurtados, presos ao peito), o rabinho curto do desenho de lado e a sela da cabra, estreitada pela perspectiva.
 */
import type { Palette } from "./geometry.ts";
import { drawMountainGoat, drawMountainGoatBehind, MOUNTAIN_GOAT_BODY } from "./mountainGoat.ts";
import { drawSaddle } from "./saddle.ts";
import { drawQuarterBody, type QuarterParts, type QuarterSpec } from "../shared/anatomy/quarter.ts";
import type { MountGaitState } from "../shared/anatomy/gait.ts";

const FRONT_LEG = { hipY: -23, top: 7, knee: 4.2, ankle: 2.9, upper: 10, lower: 10.5, foot: "cloven", splay: .35 } as const;
const REAR_LEG = { hipY: -23, top: 9, knee: 4.4, ankle: 2.9, upper: 10.5, lower: 10.5, foot: "cloven", splay: .45 } as const;
const SADDLE_SQUEEZE = .78;

/** As medidas da cabra no molde: tronco baixo e redondo (dorso 17×8,6 a −28), patas curtas. */
export const GOAT_QUARTER: QuarterSpec = {
  lift: 4.2, reach: 13, spread: 5, frontLeg: FRONT_LEG, rearLeg: REAR_LEG,
  barrel: { x: -1, y: -28, rx: 17, ry: 8.6, k: .05, tilt: .3 },
  rump: { dx: -1, dy: -28.5, rx: 10, ry: 10, muscle: [1, -28, 5.4, 6.6], scale: [1, 1.12] },
  chest: { dx: 1, dy: -28.5, rx: 9.2, ry: 10.4, muscle: [2.4, -28, 4.6, 6.4], scale: [1.1, .9] },
  ridge: { rump: -38, mid: -38.6, chest: -38.4 },
  belly: { y: -24.5, rx: 15.5, ry: 6 },
};

/** O pescoço, a cabeça, os chifres e o pelo do desenho de lado, girados e encurtados em volta da base do pescoço: de frente o focinho vem para quem olha; de costas se afastam, menores. */
function neck(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  ctx.save();
  if (s > 0) { ctx.translate(10, -28); ctx.rotate(.35); ctx.scale(.86, .95); }
  else { ctx.translate(11, -33); ctx.rotate(-.4); ctx.scale(.8, .86); }
  ctx.translate(-13, 27);
  drawMountainGoatBehind(ctx, p, time);
  ctx.restore();
}

/** O rabinho curto do desenho de lado, preso ao alto da garupa: atrás do tronco de frente, perto de quem olha de costas. */
function tail(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  ctx.save(); ctx.translate(11, s > 0 ? -4 : 5);
  drawMountainGoat(ctx, p, time);
  ctx.restore();
}

function saddle(ctx: CanvasRenderingContext2D, p: Palette): void {
  ctx.save(); ctx.scale(SADDLE_SQUEEZE, 1); ctx.translate(2, 0);
  drawSaddle(ctx, p, MOUNTAIN_GOAT_BODY.torso);
  ctx.restore();
}

const PARTS: QuarterParts<Palette> = { head: neck, tail, saddle };

/** A cabra vindo para a direita e para baixo da tela. */
export const drawGoatFrontQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, 1, GOAT_QUARTER, PARTS);
/** A cabra indo para a direita e para cima da tela. */
export const drawGoatRearQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, -1, GOAT_QUARTER, PARTS);
