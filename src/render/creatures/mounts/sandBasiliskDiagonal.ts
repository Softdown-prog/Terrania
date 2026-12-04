/**
 * O Lagarto das Areias em três quartos (ADR 0172): para a direita e para baixo (vem de frente e de lado) ou para a direita e para cima (de costas e de lado). O corpo, as quatro patas
 * dobradas de garra e a ordem de desenho vêm do molde `quarter.ts`; aqui ficam as medidas do lagarto (tronco comprido e baixo, pernas curtas e abertas), a cabeça do desenho de lado
 * (com o leque da nuca e o papo) girada e encurtada, a crista de espinhos sobre a linha do dorso, a cauda grossa que afina em seis anéis e a sela do lagarto, estreitada pela perspectiva.
 */
import type { Palette } from "./geometry.ts";
import { EDGE } from "./geometry.ts";
import { C, SAND_BASILISK_TORSO, drawSandBasiliskHead } from "./sandBasilisk.ts";
import { drawSaddle } from "./saddle.ts";
import { drawQuarterBody, quarterGround, type QuarterParts, type QuarterSpec } from "../shared/anatomy/quarter.ts";
import type { MountGaitState } from "../shared/anatomy/gait.ts";
import { ellipse } from "../../draw.ts";

const FRONT_LEG = { hipY: -19, top: 8, knee: 5, ankle: 3.8, upper: 9, lower: 10.5, foot: "paw", splay: 5 } as const;
const REAR_LEG = { hipY: -19, top: 10, knee: 5, ankle: 3.8, upper: 9, lower: 10.5, foot: "paw", splay: 6 } as const;
const REACH = 16;
const SADDLE_SQUEEZE = .8;
/** Quantos espinhos tem a crista do dorso e quantos anéis a cauda. */
const SPIKES = 9;
const RINGS = 6;

/** As medidas do lagarto no molde: tronco comprido e baixo (dorso 21×7,6 a −25), pernas curtas e abertas, cauda grossa. */
export const BASILISK_QUARTER: QuarterSpec = {
  lift: 4.2, reach: REACH, spread: 5.6, frontLeg: FRONT_LEG, rearLeg: REAR_LEG,
  barrel: { x: -2, y: -25, rx: 21, ry: 7.6, k: .04, tilt: .3 },
  rump: { dx: -1, dy: -25, rx: 9.4, ry: 8.4, muscle: [1, -24.4, 5.6, 6], scale: [1, 1.1] },
  chest: { dx: 1, dy: -25.6, rx: 8.6, ry: 8.8, muscle: [2, -25, 5, 6.2], scale: [1.1, .9] },
  ridge: { rump: -33, mid: -34.4, chest: -34.6 },
  belly: { y: -21, rx: 19, ry: 5 },
};

/** A cabeça e o pescoço do desenho de lado, girados e encurtados em volta da base do pescoço: de frente o focinho vem para quem olha; de costas se afastam, menores. */
function head(ctx: CanvasRenderingContext2D, _p: Palette, time: number, s: 1 | -1): void {
  ctx.save();
  if (s > 0) { ctx.translate(12, -27); ctx.rotate(.42); ctx.scale(.84, .94); }
  else { ctx.translate(13, -31); ctx.rotate(-.42); ctx.scale(.78, .86); }
  ctx.translate(-14, 27);
  drawSandBasiliskHead(ctx, time);
  ctx.restore();
}

/** A cauda grossa: uma fila de anéis que afinam e se afastam do alto da garupa (para trás e para cima de frente; para trás e para baixo, perto de quem olha, de costas), balançando de leve. */
function tail(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  const sway = Math.sin(time * 1.6) * 2;
  for (let i = 0; i < RINGS; i++) {
    const [x, y] = quarterGround(s, -REACH * 1.25 - i * 4.6, 0), r = 5.4 - i * .7;
    ellipse(ctx, x, y - 22 + sway * i / RINGS, r, r * .86, i % 2 ? p.dark : p.base);
    ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y - 22 + sway * i / RINGS, r, r * .86, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

/** A crista: espinhos de ouro e de verde-claro sobre a linha do dorso, da garupa ao ombro, cada um um pouco mais alto no meio; a sela vai por cima. */
function crest(ctx: CanvasRenderingContext2D, s: 1 | -1): void {
  for (let i = 0; i < SPIKES; i++) {
    const t = i / (SPIKES - 1), [x, y0] = quarterGround(s, (t * 2 - 1) * REACH * .8, 0), y = y0 + BASILISK_QUARTER.ridge.rump + (BASILISK_QUARTER.ridge.chest - BASILISK_QUARTER.ridge.rump) * t + 1.6, h = 4.6 + Math.sin(t * Math.PI) * 2.4;
    ctx.fillStyle = i % 3 === 0 ? C.gold : C.lit; ctx.strokeStyle = C.deep; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.moveTo(x - 2.8, y); ctx.lineTo(x + 1, y - h); ctx.lineTo(x + 3.2, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

function saddle(ctx: CanvasRenderingContext2D, _p: Palette, s: 1 | -1): void {
  crest(ctx, s);
  ctx.save(); ctx.scale(SADDLE_SQUEEZE, 1); ctx.translate(1, 0);
  drawSaddle(ctx, _p, SAND_BASILISK_TORSO);
  ctx.restore();
}

const PARTS: QuarterParts<Palette> = { head, tail, saddle };

/** O lagarto vindo para a direita e para baixo da tela. */
export const drawBasiliskFrontQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, 1, BASILISK_QUARTER, PARTS);
/** O lagarto indo para a direita e para cima da tela. */
export const drawBasiliskRearQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarterBody(ctx, p, time, gait, -1, BASILISK_QUARTER, PARTS);
