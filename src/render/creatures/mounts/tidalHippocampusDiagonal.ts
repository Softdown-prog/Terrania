/**
 * O Hipocampo das Marés em três quartos (ADR 0174): para a direita e para baixo (vem de frente e de lado) ou para a direita e para cima (de costas e de lado). Não tem pernas nem usa o molde
 * `quarter.ts`: é o desenho de lado, camada por camada (`drawTidalHippocampusLayers`), com o corpo inclinado e encurtado em volta do centro (vira para quem olha), o pescoço com a cabeça e a
 * crina girados e encurtados em volta da base do pescoço, a cauda e as nadadeiras no tronco, a sela estreitada e as bolhas no lugar. O lombo sobe e desce com o passo.
 */
import type { Palette } from "./geometry.ts";
import { drawTidalHippocampusLayers, type HippocampusAround } from "./tidalHippocampus.ts";
import { mountBob, type MountGaitState } from "../shared/anatomy/gait.ts";

/** O corpo gira em volta do centro (0, −26): inclinação (positiva de frente, negativa de costas) e o quanto encurta ao longo. */
const BODY = { y: -26, tilt: .17, squeeze: .9 } as const;
/** O pescoço, a cabeça e a crina giram em volta da base do pescoço (15, −30): de frente o focinho vem para quem olha; de costas se afastam, menores. */
const NECK_TURN = { x: 15, y: -30, front: { tilt: .3, sx: .92, sy: .95 }, rear: { tilt: -.34, sx: .84, sy: .9 } } as const;
const SADDLE_SQUEEZE = .82;

const around = (ctx: CanvasRenderingContext2D, s: 1 | -1): HippocampusAround => (layer, paint) => {
  if (layer === "bubbles") { paint(); return; }
  ctx.save();
  ctx.translate(0, BODY.y); ctx.rotate(s * BODY.tilt); ctx.scale(BODY.squeeze, 1); ctx.translate(0, -BODY.y);
  if (layer === "neck" || layer === "head" || layer === "mane") {
    const t = s > 0 ? NECK_TURN.front : NECK_TURN.rear;
    ctx.translate(NECK_TURN.x, NECK_TURN.y); ctx.rotate(t.tilt); ctx.scale(t.sx, t.sy); ctx.translate(-NECK_TURN.x, -NECK_TURN.y);
  }
  if (layer === "saddle") ctx.scale(SADDLE_SQUEEZE, 1);
  paint();
  ctx.restore();
};

function drawQuarter(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait: MountGaitState | undefined, s: 1 | -1): void {
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  drawTidalHippocampusLayers(ctx, p, time, around(ctx, s));
  ctx.restore();
}

/** O hipocampo vindo para a direita e para baixo da tela. */
export const drawHippocampusFrontQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarter(ctx, p, time, gait, 1);
/** O hipocampo indo para a direita e para cima da tela. */
export const drawHippocampusRearQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => drawQuarter(ctx, p, time, gait, -1);
