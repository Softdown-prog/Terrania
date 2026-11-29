import { ellipse } from "../../../draw.ts";
import type { HeroDrawContext } from "../../context.ts";
import { DRUID_BODY as B } from "../palette.ts";

/**
 * O cabelo do Druida por trás da cabeça (ADR 0129): comprido e **trançado**. Atrás da nuca, uma trança grossa que desce quase até a cintura, em gomos, presa na
 * ponta por um laço de fibra e uma folha, e balança com a inércia do passo (`tailSway`). De costas, o cabelo cobre a nuca e a trança cai no meio. Desenha-se antes da cabeça.
 */
export function hairBack(c: HeroDrawContext, ctx: CanvasRenderingContext2D): void {
  const { tone, headX: hx, headY: hy, side, back, tailSway } = c;
  const sway = tailSway * 0.6;
  const g = ctx.createLinearGradient(0, hy - 2, 0, hy + 10);
  g.addColorStop(0, tone(B.hair.mid)); g.addColorStop(1, tone(B.hair.dark));
  ctx.fillStyle = g;
  ctx.beginPath();
  if (back) {
    ctx.moveTo(hx - 9, hy - 2); ctx.quadraticCurveTo(hx - 9.8, hy + 5, hx - 6.6, hy + 9.4);
    ctx.quadraticCurveTo(hx, hy + 11, hx + 6.6, hy + 9.4); ctx.quadraticCurveTo(hx + 9.8, hy + 5, hx + 9, hy - 2);
  } else {
    const left = side === 1 ? hx - 9.4 : hx - 8.8, right = side === -1 ? hx + 9.4 : hx + 8.8;
    ctx.moveTo(left, hy - 1); ctx.quadraticCurveTo(left - 0.8, hy + 4, left + 1.6, hy + 7.4);
    ctx.lineTo(right - 1.6, hy + 7.4); ctx.quadraticCurveTo(right + 0.8, hy + 4, right, hy - 1);
  }
  ctx.closePath(); ctx.fill();
  // a trança: gomos que descem da nuca (para o lado contrário ao olhar; de frente, atrás da cabeça, só a parte de baixo aparece)
  const tx = side !== 0 ? hx - side * 7.6 : hx, ty = back ? hy + 5 : hy + 3.4, length = 6;
  for (let i = 0; i < length; i++) {
    const t = i / (length - 1), x = tx + sway * (0.4 + t * 1.5), y = ty + i * 2.9, r = 2.4 - t * 0.7;
    ellipse(ctx, x - 0.5, y, r, 1.7, tone(i % 2 ? B.hair.mid : B.hair.dark));
    ellipse(ctx, x + 0.4, y + 0.9, r * 0.9, 1.5, tone(i % 2 ? B.hair.dark : B.hair.mid));
    ellipse(ctx, x - 0.7, y - 0.4, r * 0.5, 0.45, tone(B.hair.light));
  }
  const ex = tx + sway * 1.9, ey = ty + length * 2.9 - 1.4;
  ellipse(ctx, ex, ey, 1.7, 1.1, tone(B.tie)); ellipse(ctx, ex, ey + 0.2, 1.1, 0.5, tone(B.tieDark));
  ctx.fillStyle = tone(B.leaf);
  ctx.beginPath(); ctx.moveTo(ex, ey + 0.6); ctx.quadraticCurveTo(ex + 2.8, ey + 1.4 + sway * 0.2, ex + 1.4, ey + 4.6); ctx.quadraticCurveTo(ex - 0.2, ey + 3, ex, ey + 0.6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = tone(B.leafDark); ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(ex, ey + 0.8); ctx.lineTo(ex + 1.2, ey + 4); ctx.stroke();
}
