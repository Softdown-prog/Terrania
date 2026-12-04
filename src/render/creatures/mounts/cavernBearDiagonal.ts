/**
 * O Urso das Cavernas em três quartos (ADR 0170): para a direita e para baixo (vem de frente e de lado) ou para a direita e para cima (de costas e de lado). O corpo, as quatro patas e a
 * ordem de desenho vêm do molde `quarter.ts`; aqui ficam as medidas do urso (maciço, patas largas de almofada e garra), o pescoço grosso com a cabeça do desenho de lado (girados e
 * encurtados, presos ao peito), as placas de gelo cravadas no dorso, o cotoco de rabo e a sela do urso, estreitada pela perspectiva.
 */
import type { Palette } from "./geometry.ts";
import { EDGE } from "./geometry.ts";
import { CAVERN_BEAR_BODY, drawCavernBearBehind } from "./cavernBear.ts";
import { drawSaddle } from "./saddle.ts";
import { drawQuarterBody, quarterGround, type QuarterParts, type QuarterSpec } from "../shared/anatomy/quarter.ts";
import type { MountGaitState } from "../shared/anatomy/gait.ts";
import { ellipse } from "../../draw.ts";

const FRONT_LEG = { hipY: -25, top: 13, knee: 9.4, ankle: 7, upper: 11, lower: 11.5, foot: "paw", splay: .6 } as const;
const REAR_LEG = { hipY: -25, top: 14, knee: 9.6, ankle: 7.2, upper: 11, lower: 11.5, foot: "paw", splay: .8 } as const;
const REACH = 14.5;
const SADDLE_SQUEEZE = .78;
/** Quantas placas de gelo ficam no dorso. */
const PLATES = 8;

/** As medidas do urso no molde: tronco grande e baixo (dorso 19×11,4 a −30), corcova nos ombros, patas largas. */
export const BEAR_QUARTER: QuarterSpec = {
  lift: 4.2, reach: REACH, spread: 6.2, frontLeg: FRONT_LEG, rearLeg: REAR_LEG,
  barrel: { x: -1, y: -30, rx: 19, ry: 11.4, k: .05, tilt: .3 },
  rump: { dx: -1, dy: -30, rx: 12, ry: 12, muscle: [1, -29, 6.6, 8], scale: [1, 1.12] },
  chest: { dx: 1, dy: -31.5, rx: 11.6, ry: 13.4, muscle: [2.4, -31, 6.2, 8.4], scale: [1.1, .9] },
  ridge: { rump: -43, mid: -45.4, chest: -46 },
  belly: { y: -26, rx: 17.5, ry: 8 },
};

/** O pescoço grosso e a cabeça do desenho de lado, girados e encurtados em volta da base do pescoço: de frente o focinho vem para quem olha; de costas se afastam, menores. */
function neck(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  ctx.save();
  if (s > 0) { ctx.translate(11, -37); ctx.rotate(.4); ctx.scale(.86, .95); }
  else { ctx.translate(12, -42); ctx.rotate(-.45); ctx.scale(.8, .86); }
  ctx.translate(-14, 36);
  drawCavernBearBehind(ctx, p, time);
  ctx.restore();
}

/** O cotoco de rabo, atrás do alto da garupa: atrás do tronco de frente, perto de quem olha de costas. */
function tail(ctx: CanvasRenderingContext2D, p: Palette, _time: number, s: 1 | -1): void {
  const [bx, by] = quarterGround(s, -REACH * 1.25, 0);
  ellipse(ctx, bx, by - 27, 3.6, 3.2, p.base);
  ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(bx, by - 27, 3.6, 3.2, 0, 0, Math.PI * 2); ctx.stroke();
}

/** As placas de gelo do dorso: ficam sobre a linha do dorso, da garupa ao ombro (a corcova), cada uma mais alta que a anterior e inclinada de um jeito, e a sela vai por cima. */
function plates(ctx: CanvasRenderingContext2D, p: Palette, s: 1 | -1): void {
  for (let i = 0; i < PLATES; i++) {
    const t = i / (PLATES - 1), [x, y0] = quarterGround(s, (t * 2 - 1) * REACH * .8, 0), y = y0 + BEAR_QUARTER.ridge.rump + (BEAR_QUARTER.ridge.chest - BEAR_QUARTER.ridge.rump) * t + 2, h = 6 + (i % 3) * 2, tilt = -.2 + (i % 3) * .12;
    const g = ctx.createLinearGradient(x, y, x + 4, y - h); g.addColorStop(0, p.accent); g.addColorStop(1, "#ffffff");
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.beginPath(); ctx.moveTo(-2.4, 0); ctx.lineTo(-.8, -h); ctx.lineTo(2.8, -h * .62); ctx.lineTo(3.4, 0); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  }
}

function saddle(ctx: CanvasRenderingContext2D, p: Palette, s: 1 | -1): void {
  plates(ctx, p, s);
  ctx.save(); ctx.scale(SADDLE_SQUEEZE, 1); ctx.translate(2, 0);
  drawSaddle(ctx, p, CAVERN_BEAR_BODY.torso);
  ctx.restore();
}

const PARTS: QuarterParts<Palette> = { head: neck, tail, saddle };

/** O urso vindo para a direita e para baixo da tela. */
export const drawBearFrontQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, 1, BEAR_QUARTER, PARTS);
/** O urso indo para a direita e para cima da tela. */
export const drawBearRearQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, -1, BEAR_QUARTER, PARTS);
