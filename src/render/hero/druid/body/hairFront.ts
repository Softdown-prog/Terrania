import { ellipse, rgba } from "../../../draw.ts";
import type { HeroDrawContext } from "../../context.ts";
import { DRUID_BODY as B } from "../palette.ts";

/**
 * O cabelo do Druida por cima do rosto e a coroa de folhas (ADR 0129): cabelo repartido ao meio que cai em duas mechas pelos lados do rosto, e um cipó trançado
 * com folhas e uma florzinha cingindo a testa. De costas, o couro cabeludo com a repartição e o cipó por cima. Desenha-se depois do rosto. O cocar de chifres dos conjuntos
 * altos virá por cima, como o chapéu do Mago.
 */
export function hairFront(c: HeroDrawContext, ctx: CanvasRenderingContext2D): void {
  const { tone, headX: hx, headY: hy, side, back, tailSway } = c;
  if (back) {
    ctx.strokeStyle = tone(B.hair.light); ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(hx - 5, hy - 6); ctx.quadraticCurveTo(hx, hy - 9, hx + 4, hy - 6.4); ctx.stroke();
    ctx.strokeStyle = tone(B.hair.dark); ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(hx, hy - 8.4); ctx.lineTo(hx + 0.2, hy - 1); ctx.stroke();
    ctx.strokeStyle = rgba(B.hair.light, 0.85); ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(hx - 7, hy - 3); ctx.quadraticCurveTo(hx - 6.6, hy + 1, hx - 5.4, hy + 4); ctx.moveTo(hx + 6.6, hy - 3); ctx.quadraticCurveTo(hx + 6.8, hy + 1, hx + 5.6, hy + 4); ctx.stroke();
    ellipse(ctx, hx - 3, hy - 7.4, 3.2, 1.2, rgba("#fff1d6", 0.4));
    ctx.fillStyle = rgba("#000000", 0.2); ctx.fillRect(hx - 6, hy + 1.6, 12, 1.4);
    // o cipó da coroa por cima, com as folhas e o nó atrás
    ctx.strokeStyle = tone(B.vine); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(hx - 8.6, hy - 1.2); ctx.quadraticCurveTo(hx, hy + 1.4, hx + 8.6, hy - 1.2); ctx.stroke();
    for (const [lx, ly] of [[-6.2, -0.3], [-2.4, 0.9], [2.6, 0.9], [6.4, -0.3]] as const) ellipse(ctx, hx + lx, hy + ly, 1.5, 0.8, tone(B.leaf));
    return;
  }
  // repartido ao meio: duas mechas que contornam o rosto
  ctx.fillStyle = tone(B.hair.mid);
  ctx.beginPath();
  ctx.moveTo(hx - 9, hy - 1.4);
  ctx.quadraticCurveTo(hx - 10, hy - 10, hx + side * 0.6, hy - 10.6);
  ctx.quadraticCurveTo(hx + 9.2, hy - 10, hx + 9, hy - 1.4);
  ctx.quadraticCurveTo(hx + 7.4, hy - 4.6, hx + side * 0.6 + 0.4, hy - 7);       // mecha direita
  ctx.quadraticCurveTo(hx - 6.6, hy - 4.8, hx - 9, hy - 1.4);                     // mecha esquerda
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = tone(B.hair.light); ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(hx - 6.5, hy - 8); ctx.quadraticCurveTo(hx - 2, hy - 10.2, hx + 3, hy - 8.8); ctx.stroke();
  ctx.strokeStyle = tone(B.hair.dark); ctx.lineWidth = 0.6;
  ctx.beginPath(); ctx.moveTo(hx + side * 0.6, hy - 10.4); ctx.lineTo(hx + side * 0.6 + 0.3, hy - 7); ctx.stroke();
  // mechas soltas dos dois lados do rosto
  ctx.fillStyle = tone(B.hair.dark);
  for (const k of side === 0 ? [-1, 1] : [-side]) {
    ctx.beginPath(); ctx.moveTo(hx + k * 8.4, hy - 2); ctx.quadraticCurveTo(hx + k * 9.8, hy + 3, hx + k * 8, hy + 7.4); ctx.quadraticCurveTo(hx + k * 7.2, hy + 3, hx + k * 7.4, hy - 1.2); ctx.closePath(); ctx.fill();
  }
  // a coroa de cipó com folhas e uma florzinha, cingindo a testa
  ctx.strokeStyle = tone(B.vine); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(hx - 8.6, hy - 3.6); ctx.quadraticCurveTo(hx + side * 0.8, hy - 5.8, hx + 8.6, hy - 3.6); ctx.stroke();
  for (const [lx, ly, a] of [[-6.4, -3.7, -0.5], [-3.2, -4.7, -0.2], [3.4, -4.7, 0.2], [6.6, -3.7, 0.5]] as const) {
    ctx.save(); ctx.translate(hx + lx + side * 0.4, hy + ly); ctx.rotate(a);
    ellipse(ctx, 0, 0, 1.8, 0.95, tone(B.leaf)); ellipse(ctx, -0.2, -0.2, 0.9, 0.35, tone(B.leafLight));
    ctx.restore();
  }
  const fx = hx + side * 1.4 + 0.2, fy = hy - 5.1;
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; ellipse(ctx, fx + Math.cos(a) * 1, fy + Math.sin(a) * 1, 0.7, 0.7, "#f3e8c8"); }
  ellipse(ctx, fx, fy, 0.65, 0.65, "#d9a63a");
  // o nó do cipó e a ponta pendendo para o lado de trás, balançando de leve
  const kx = side !== 0 ? hx - side * 7.8 : hx - 7.6, sway = tailSway * 0.3;
  ctx.strokeStyle = tone(B.vine); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(kx, hy - 3.8); ctx.quadraticCurveTo(kx - 1.8 + sway, hy - 1, kx - 1 + sway, hy + 1.6); ctx.stroke();
  ellipse(ctx, kx - 1 + sway, hy + 1.8, 1.2, 0.7, tone(B.leaf));
}
