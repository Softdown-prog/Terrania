/**
 * O Unicórnio de Prata em três quartos (ADR 0168): para a direita e para baixo (vem de frente e de lado) ou para a direita e para cima (de costas e de lado). O corpo, as quatro patas e a
 * ordem de desenho vêm do molde `quarter.ts`; aqui ficam as medidas do unicórnio (esguio como o cavalo, um pouco menor), o pescoço com a cabeça, o chifre e a crina de seda do desenho de lado
 * (girados e encurtados, presos ao peito), a cauda de seda e a sela, estreitada pela perspectiva.
 */
import type { Palette } from "./geometry.ts";
import { EDGE } from "./geometry.ts";
import { drawSaddle } from "./saddle.ts";
import { drawSilverUnicornBehind, SILVER_UNICORN_BODY } from "./silverUnicorn.ts";
import { drawQuarterBody, quarterGround, type QuarterParts, type QuarterSpec } from "../shared/anatomy/quarter.ts";
import type { MountGaitState } from "../shared/anatomy/gait.ts";

const FRONT_LEG = { hipY: -28.5, top: 6.6, knee: 4, ankle: 2.6, upper: 14.5, lower: 14.5, foot: "hoof", splay: .35 } as const;
const REAR_LEG = { hipY: -28.5, top: 8.6, knee: 4.2, ankle: 2.6, upper: 15, lower: 14.5, foot: "hoof", splay: .5 } as const;
const REACH = 14;
const SADDLE_SQUEEZE = .78;

/** As medidas do unicórnio no molde: dorso 18×10,6 inclinado, garupa (maior de costas) e peito (maior de frente). */
export const UNICORN_QUARTER: QuarterSpec = {
  lift: 5.2, reach: REACH, spread: 4.8, frontLeg: FRONT_LEG, rearLeg: REAR_LEG,
  barrel: { x: -1, y: -33.5, rx: 18, ry: 10.6, k: .05, tilt: .3 },
  rump: { dx: -1, dy: -34.5, rx: 10.8, ry: 11.2, muscle: [1, -33.5, 5.6, 7.4], scale: [1, 1.12] },
  chest: { dx: 1, dy: -33.5, rx: 9.4, ry: 11.6, muscle: [2.4, -32.5, 4.8, 7], scale: [1.1, .9] },
  ridge: { rump: -44.4, mid: -46.2, chest: -43.6 },
  belly: { y: -29.5, rx: 16.5, ry: 7.4 },
};

/** O pescoço, a cabeça, o chifre e a crina do desenho de lado, girados e encurtados em volta da base do pescoço: de frente o focinho vem para quem olha; de costas se afastam, menores. */
function neck(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  ctx.save();
  if (s > 0) { ctx.translate(9, -36); ctx.rotate(.4); ctx.scale(.86, .95); }
  else { ctx.translate(11, -41); ctx.rotate(-.45); ctx.scale(.8, .86); }
  ctx.translate(-13, 33);
  drawSilverUnicornBehind(ctx, p, time);
  ctx.restore();
}

/** A cauda de seda: mechas claras que nascem no alto da garupa e caem para trás, balançando. */
function tail(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  const [bx, by] = quarterGround(s, -REACH * 1.25, 0);
  for (let i = 0; i < 10; i++) {
    const sway = Math.sin(time * 1.8 + i * .4) * 2, ox = bx + (i % 4 - 1.5) * .7, oy = by - 40 + i * .45;
    for (const [color, width] of [[EDGE, 3.2], [i % 3 ? p.accent : "#ffffff", 1.8]] as const) {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.bezierCurveTo(ox - 5, oy + 3, ox - 9 + sway, oy + 13, ox - 8 - (i % 4) + sway * 1.3, oy + 25 + (i % 3) * 2); ctx.stroke();
    }
  }
  ctx.lineCap = "butt";
}

function saddle(ctx: CanvasRenderingContext2D, p: Palette): void {
  ctx.save(); ctx.scale(SADDLE_SQUEEZE, 1); ctx.translate(2, 0);
  drawSaddle(ctx, p, SILVER_UNICORN_BODY.torso);
  ctx.restore();
}

const PARTS: QuarterParts<Palette> = { head: neck, tail, saddle };

/** O unicórnio vindo para a direita e para baixo da tela. */
export const drawUnicornFrontQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, 1, UNICORN_QUARTER, PARTS);
/** O unicórnio indo para a direita e para cima da tela. */
export const drawUnicornRearQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, -1, UNICORN_QUARTER, PARTS);
