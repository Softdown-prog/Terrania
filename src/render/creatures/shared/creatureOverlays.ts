import { clamp01, ellipse, mix, pill, rgba, TAU } from "../../draw.ts";
import type { Palette } from "./southGeometry.ts";
import { GLOW, OUTLINE } from "./southGeometry.ts";

/** Os avisos que toda criatura carrega por cima do corpo, desenhado ou de sprite: clarão do golpe recebido, anel do preparo e barra de vida. */

/** Clarão suave no corpo logo depois de apanhar (`hurtTime` de 0,3 s a 0). */
export const drawHurtGlow = (ctx: CanvasRenderingContext2D, hurtTime: number): void => {
  if (hurtTime > 0) ellipse(ctx, 0, -24, 19, 22, rgba(GLOW, clamp01(hurtTime / .3) * .22));
};

/** Anel de energia do preparo (`casting` de 0 a 1), na cor de destaque da paleta. */
export const drawCastRing = (ctx: CanvasRenderingContext2D, c: Pick<Palette, "accent">, casting: number): void => {
  if (casting <= 0) return;
  ctx.strokeStyle = rgba(c.accent, .44 + clamp01(casting) * .5);
  ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -23, 20, 0, TAU); ctx.stroke();
};

/** Barra de vida sobre a cabeça (só com a vida abaixo do máximo); origem nos pés da criatura, em y = -66 (`top`) a menos que o corpo seja mais alto. */
export const drawHealthBar = (ctx: CanvasRenderingContext2D, sx: number, sy: number, hp: number, maxHp: number, top = -66): void => {
  if (hp >= maxHp) return;
  const f = clamp01(hp / maxHp);
  ctx.save(); ctx.translate(sx, sy);
  ctx.fillStyle = rgba(OUTLINE, .87); pill(ctx, -17, top, 34, 6); ctx.fill();
  ctx.fillStyle = mix("#cb5e44", "#a6e08f", f); pill(ctx, -15, top + 1.3, 30 * f, 3); ctx.fill();
  ctx.strokeStyle = rgba(GLOW, .7); ctx.lineWidth = .7; ctx.strokeRect(-15, top + 1.3, 30 * f, 1);
  ctx.restore();
};
