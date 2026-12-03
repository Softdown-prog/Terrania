/**
 * O Cavalo de Batalha em três quartos (ADR 0165): para a direita e para baixo (o cavalo vem de frente e de lado) ou para a direita e para cima (de costas e de lado). Sempre desenhado
 * olhando para a direita; a cena o espelha quando o herói vai para a esquerda, como na vista de lado. O corpo, as quatro pernas e a ordem de desenho vêm do molde `quarter.ts`
 * (ADR 0166); aqui ficam as medidas do cavalo, o pescoço com a crina e a cabeça virada, a cauda de dez mechas e a sela, estreitada pela perspectiva.
 */
import type { Palette } from "./geometry.ts";
import { EDGE } from "./geometry.ts";
import { drawEquineHead } from "./equineHead.ts";
import { drawMane, drawNeck, type NeckSpec } from "./neck.ts";
import { drawSaddle } from "./saddle.ts";
import { WARHORSE_BODY } from "./warhorse.ts";
import { drawQuarterBody, quarterGround, type QuarterParts, type QuarterSpec } from "../shared/anatomy/quarter.ts";
import type { MountGaitState } from "../shared/anatomy/gait.ts";
import { shade } from "../../draw.ts";

const REAR_LEG = { hipY: -30, top: 10, knee: 5.4, ankle: 3.2, upper: 15.5, lower: 15, foot: "hoof", splay: .5 } as const;
const FRONT_LEG = { hipY: -30, top: 8, knee: 4.6, ankle: 3, upper: 15, lower: 15, foot: "hoof", splay: .35 } as const;
const REACH = 14.5;
/** O quanto a sela encolhe na largura: ela é vista de viés. */
const SADDLE_SQUEEZE = .78;

/** As medidas do cavalo no molde: dorso 19×11,4 inclinado, garupa (maior de costas) e peito (maior de frente). */
export const WARHORSE_QUARTER: QuarterSpec = {
  lift: 5.5, reach: REACH, spread: 5, frontLeg: FRONT_LEG, rearLeg: REAR_LEG,
  barrel: { x: -1, y: -35, rx: 19, ry: 11.4, k: .05, tilt: .3 },
  rump: { dx: -1, dy: -36.5, rx: 11.6, ry: 12, muscle: [1, -35, 6, 8], scale: [1, 1.12] },
  chest: { dx: 1, dy: -35.5, rx: 10, ry: 12.4, muscle: [2.4, -34.5, 5.2, 7.6], scale: [1.1, .9] },
  ridge: { rump: -46.4, mid: -48.4, chest: -45.6 },
  belly: { y: -31, rx: 17.5, ry: 8 },
};

const PARTS: QuarterParts<Palette> = { head: headAndNeck, tail: tailStrands, saddle };

/** O cavalo vindo para a direita e para baixo da tela. */
export const drawWarhorseFrontQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, 1, WARHORSE_QUARTER, PARTS);
/** O cavalo indo para a direita e para cima da tela. */
export const drawWarhorseRearQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, -1, WARHORSE_QUARTER, PARTS);

/** O pescoço, a crina e a cabeça. De frente, a cabeça vira para quem olha (focinho para baixo e para a direita); de costas, só se vê a nuca e a orelha do lado de longe. */
function headAndNeck(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  const neck: NeckSpec = s > 0
    ? { baseX: 9, baseY: -36, baseWidth: 16, topX: 20, topY: -58, topWidth: 8, arch: 2.2 }
    : { baseX: 11, baseY: -41, baseWidth: 14, topX: 21, topY: -62, topWidth: 7.5, arch: 2 };
  if (s > 0) {
    drawNeck(ctx, p, neck);
    drawMane(ctx, p, neck, time, 15, 9);
    ctx.save(); ctx.translate(20.5, -57.5); ctx.rotate(.5); ctx.scale(.84, .96); ctx.translate(-20.5, 57.5);
    drawEquineHead(ctx, p, { x: 20.5, y: -57.5, time });
    ctx.restore();
  } else {
    ctx.save(); ctx.translate(21, -62); ctx.rotate(-.6); ctx.scale(.8, .86); ctx.translate(-21, 62);
    drawEquineHead(ctx, p, { x: 21, y: -62, time });
    ctx.restore();
    drawNeck(ctx, p, neck);
    drawMane(ctx, p, neck, time, 15, 9);
  }
}

/** A sela do cavalo no centro do tronco, encolhida na largura pela perspectiva. */
function saddle(ctx: CanvasRenderingContext2D, p: Palette): void {
  ctx.save(); ctx.scale(SADDLE_SQUEEZE, 1); ctx.translate(2, 0);
  drawSaddle(ctx, p, WARHORSE_BODY.torso);
  ctx.restore();
}

/** A cauda: mechas que nascem no alto da garupa e caem para trás, balançando. */
function tailStrands(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  const [bx, by] = quarterGround(s, -REACH * 1.25, 0);
  for (let i = 0; i < 10; i++) {
    const sway = Math.sin(time * 2 + i * .35) * 1.8, ox = bx + (i % 4 - 1.5) * .7, oy = by - 44 + i * .45;
    for (const [color, width] of [[EDGE, 3.2], [i % 3 ? p.dark : shade(p.dark, .35), 1.9]] as const) {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.bezierCurveTo(ox - 5, oy + 4, ox - 9 + sway, oy + 14, ox - 8 - (i % 4) + sway * 1.3, oy + 26 + (i % 3) * 2); ctx.stroke();
    }
  }
  ctx.lineCap = "butt";
}
