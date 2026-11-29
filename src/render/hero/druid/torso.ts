import { ellipse, rgba } from "../../draw.ts";
import type { HeroDrawContext } from "../context.ts";
import { DRUID_BODY as B, DRUID_PAL as P } from "./palette.ts";

/**
 * Os detalhes do tronco do Druida (ADR 0129), no mesmo referencial inclinado da túnica: a gola de pelo em volta do pescoço, o cipó com folhas que cruza o peito do ombro
 * ao quadril, o cinto de corda com a cabaça e o osso de amuleto. De costas, o manto de pelo sobre os ombros, com a costura, e o cipó.
 */
export function drawDruidTorso(ctx: CanvasRenderingContext2D, c: HeroDrawContext): void {
  const { tone, wf, side, back } = c;
  // o cipó que cruza o peito (de costas aparece menos), com folhinhas
  const sx = -6.4 * wf, ex = 7.2 * wf;
  ctx.strokeStyle = tone(B.vine); ctx.lineWidth = 1.6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(sx, -24.4); ctx.quadraticCurveTo(0, -15.6, ex, -9.6); ctx.stroke();
  ctx.strokeStyle = rgba(B.leafLight, 0.7); ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(sx + 0.4, -24.6); ctx.quadraticCurveTo(0.4, -15.8, ex + 0.4, -9.8); ctx.stroke();
  ctx.lineCap = "butt";
  for (const t of [0.2, 0.45, 0.7, 0.9]) {
    const x = sx + (ex - sx) * t, y = -24.4 + (24.4 - 9.6) * t * (0.55 + t * 0.45) , r = t % 0.2 < 0.1 ? 1.5 : 1.2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2.4 - 0.6);
    ellipse(ctx, r, 0, r + 0.6, 0.85, tone(B.leaf)); ellipse(ctx, r + 0.2, -0.2, r * 0.5, 0.3, tone(B.leafLight));
    ctx.restore();
  }
  if (!back) {
    // gola de pelo: um arco de tufos em volta do pescoço
    const fur = ctx.createLinearGradient(0, -27, 0, -22.4);
    fur.addColorStop(0, tone(P.fur.light)); fur.addColorStop(1, tone(P.fur.mid));
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.moveTo(-6.4 * wf, -25.6);
    for (let i = 0; i <= 6; i++) { const x = (-6.4 + i * 2.13) * wf; ctx.quadraticCurveTo(x - 0.9 * wf, -22.4 - (i % 2) * 0.8, x + 1 * wf, -23.6 - (i % 2) * 0.6); }
    ctx.lineTo(6.4 * wf, -26.4); ctx.quadraticCurveTo(0, -28.4, -6.4 * wf, -25.6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rgba(P.fur.dark, 0.6); ctx.lineWidth = 0.5; ctx.stroke();
    // gola em V da túnica, com a costura do couro
    ctx.fillStyle = tone(P.hide.dark);
    ctx.beginPath(); ctx.moveTo(-3.2 * wf, -23.4); ctx.lineTo(3.2 * wf, -23.4); ctx.lineTo(side * 0.6, -19); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = tone(P.stitch); ctx.lineWidth = 0.5; ctx.setLineDash([1.2, 1]);
    ctx.beginPath(); ctx.moveTo(-3 * wf, -23); ctx.lineTo(side * 0.6, -19.4); ctx.lineTo(3 * wf, -23); ctx.stroke(); ctx.setLineDash([]);
  } else {
    // manto de pelo sobre os ombros, com a costura e os tufos da barra
    const mantle = ctx.createLinearGradient(0, -26, 0, -16);
    mantle.addColorStop(0, tone(P.fur.light)); mantle.addColorStop(1, tone(P.fur.mid));
    ctx.fillStyle = mantle;
    ctx.beginPath(); ctx.moveTo(-8.6 * wf, -25); ctx.quadraticCurveTo(0, -28.2, 8.6 * wf, -25); ctx.lineTo(9 * wf, -19);
    for (let i = 0; i <= 5; i++) { const x = (9 - i * 3.6) * wf; ctx.quadraticCurveTo(x - 0.8 * wf, -16 - (i % 2) * 1, x - 1.8 * wf, -18.4); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rgba(P.fur.dark, 0.6); ctx.lineWidth = 0.5; ctx.stroke();
    ctx.strokeStyle = tone(P.stitch); ctx.lineWidth = 0.5; ctx.setLineDash([1.2, 1]);
    ctx.beginPath(); ctx.moveTo(0.3, -26); ctx.lineTo(0.2, -17.6); ctx.stroke(); ctx.setLineDash([]);
    ellipse(ctx, -3.6 * wf, -23.4, 2.4, 0.9, rgba(P.fur.light, 0.8));
  }
  // cinto de corda, com o nó
  const belt = ctx.createLinearGradient(0, -10, 0, -7.6);
  belt.addColorStop(0, tone(P.rope)); belt.addColorStop(1, tone(P.ropeDark));
  ctx.fillStyle = belt; ctx.fillRect(-8.9 * wf, -10, 17.8 * wf, 2.2);
  ctx.strokeStyle = rgba("#1f1510", 0.55); ctx.lineWidth = 0.5; ctx.strokeRect(-8.9 * wf, -10, 17.8 * wf, 2.2);
  ctx.strokeStyle = tone(P.ropeDark); ctx.lineWidth = 0.4;
  ctx.beginPath(); for (let x = -8.4; x < 8.6; x += 1.9) { ctx.moveTo(x * wf, -10); ctx.lineTo((x + 1) * wf, -7.8); } ctx.stroke();
  if (!back) {
    ellipse(ctx, side * 0.8, -8.9, 1.5, 1.2, tone(P.ropeDark));
    // a cabaça pendurada no quadril e o osso de amuleto
    ctx.fillStyle = tone(P.gourd);
    ctx.beginPath(); ctx.ellipse(-6.2 * wf, -4.6, 2.5, 3.1, 0.1, 0, Math.PI * 2); ctx.fill();
    ellipse(ctx, -6.2 * wf, -8, 1.3, 1.1, tone(P.gourd));
    ellipse(ctx, -6.2 * wf, -9, 0.8, 0.5, tone(P.cork));
    ctx.strokeStyle = tone(P.gourdDark); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.ellipse(-6.2 * wf, -4.6, 2.5, 3.1, 0.1, 0, Math.PI * 2); ctx.stroke();
    ellipse(ctx, -6.9 * wf, -5.6, 0.6, 1, rgba("#fff1c0", 0.55));
    ctx.strokeStyle = tone(P.rope); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(-6.2 * wf, -9.4); ctx.lineTo(-6.2 * wf, -8.9); ctx.stroke();
    ctx.strokeStyle = tone(P.ropeDark); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(6.6 * wf, -8); ctx.lineTo(6.4 * wf, -5.6); ctx.stroke();
    ellipse(ctx, 6.4 * wf, -4.9, 0.7, 1.5, tone(P.bone)); ellipse(ctx, 6.4 * wf, -3.4, 0.9, 0.55, tone(P.bone));
  }
}
