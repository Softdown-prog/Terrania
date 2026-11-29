import { CROOKS, type CrookId, type CrookVisualProfile } from "../../engine/character/Crooks.ts";
import { ellipse, rgba } from "../draw.ts";

/**
 * O bordão do Druida na mão (ADR 0129), no referencial da mão como o cajado do Mago: a origem é a empunhadura e o topo fica em -y. Madeira viva, mais curta e grossa que a do cajado,
 * torta, com nós e um enrolado de cipó na empunhadura; no alto, uma forquilha com folhas segurando uma gota de seiva que brilha. As cores vêm da ficha (`CROOKS[id].visual`);
 * `tone` aplica o brilho de dano, `time` faz a gota pulsar e `charge` (0..1) é a magia sendo carregada: a gota acende e solta faíscas.
 */
export function drawCrook(ctx: CanvasRenderingContext2D, crook: CrookId, time = 0, tone: (color: string) => string = c => c, charge = 0): void {
  const v = CROOKS[crook].visual, base = 13, top = -22;
  // a haste: madeira torta e grossa, afunilada
  const wood = ctx.createLinearGradient(-2.6, 0, 2.6, 0);
  wood.addColorStop(0, tone(v.shaft.light)); wood.addColorStop(0.5, tone(v.shaft.mid)); wood.addColorStop(1, tone(v.shaft.dark));
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.moveTo(-2.3, base); ctx.quadraticCurveTo(-3.4, -4, -2.2, top + 4); ctx.lineTo(-1.6, top + 2);
  ctx.lineTo(1.6, top + 2); ctx.lineTo(2.2, top + 4); ctx.quadraticCurveTo(3.2, -4, 2.3, base); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba("#1c1208", 0.6); ctx.lineWidth = 0.8; ctx.stroke();
  // veios e nós
  ctx.strokeStyle = rgba(v.shaft.dark, 0.8); ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(-0.9, base - 1); ctx.quadraticCurveTo(-1.6, -6, -0.8, top + 5); ctx.moveTo(1, base - 2); ctx.quadraticCurveTo(1.7, -4, 1, top + 6); ctx.stroke();
  for (const [ky, kr] of [[-3, 1.3], [-12, 1.1]] as const) { ellipse(ctx, 1.2, ky, kr, kr * 0.8, tone(v.shaft.dark)); ellipse(ctx, 1.1, ky - 0.2, kr * 0.5, kr * 0.4, tone(v.shaft.light)); }
  // o cipó enrolado na empunhadura
  ctx.strokeStyle = tone(v.leafDark); ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) { const y = 3 - i * 1.9; ctx.beginPath(); ctx.moveTo(-2.4, y + 0.9); ctx.lineTo(2.4, y - 0.7); ctx.stroke(); }
  ellipse(ctx, 2.2, -2.6, 1.2, 0.6, tone(v.leaf));
  adornShaft(ctx, v, base, top, tone);
  // a forquilha: dois galhos que abrem no alto, com folhas
  for (const k of [-1, 1] as const) {
    ctx.strokeStyle = tone(v.shaft.dark); ctx.lineWidth = 2.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(k * 0.6, top + 3); ctx.quadraticCurveTo(k * 4.8, top + 1, k * 4.2, top - 5); ctx.stroke();
    ctx.strokeStyle = tone(v.shaft.mid); ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(k * 0.6, top + 3); ctx.quadraticCurveTo(k * 4.8, top + 1, k * 4.2, top - 5); ctx.stroke();
    ctx.lineCap = "butt";
    ctx.save(); ctx.translate(k * 4.4, top - 4.6); ctx.rotate(k * 0.7);
    ellipse(ctx, 0, -1.6, 1.4, 2.8, tone(v.leaf)); ellipse(ctx, 0, -2, 0.5, 1.8, tone(v.leafDark));
    ctx.restore();
    ctx.save(); ctx.translate(k * 3.2, top - 1.4); ctx.rotate(k * 1.5);
    ellipse(ctx, 0, -1.2, 1.1, 2.1, tone(v.leaf));
    ctx.restore();
  }
  // a gota de seiva entre os galhos, que pulsa e, com a magia carregada, acende e solta faíscas
  const pulse = 0.5 + 0.5 * Math.sin(time * 3.2), glow = 0.35 + pulse * 0.25 + charge * 0.7, gy = top - 3.6;
  const aura = ctx.createRadialGradient(0, gy, 0.5, 0, gy, 8 + charge * 5);
  aura.addColorStop(0, rgba(v.gem.glow, Math.min(0.9, glow))); aura.addColorStop(1, rgba(v.gem.glow, 0));
  ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, gy, 8 + charge * 5, 0, Math.PI * 2); ctx.fill();
  const drop = ctx.createRadialGradient(-0.7, gy - 0.9, 0.3, 0, gy, 3);
  drop.addColorStop(0, tone(v.gem.light)); drop.addColorStop(0.55, tone(v.gem.mid)); drop.addColorStop(1, tone(v.gem.dark));
  ctx.fillStyle = drop; ctx.beginPath(); ctx.moveTo(0, gy - 4); ctx.quadraticCurveTo(3.1, gy - 0.4, 0, gy + 2.6); ctx.quadraticCurveTo(-3.1, gy - 0.4, 0, gy - 4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba(v.gem.dark, 0.8); ctx.lineWidth = 0.5; ctx.stroke();
  ellipse(ctx, -0.9, gy - 1, 0.7, 1, rgba("#ffffff", 0.8));
  if (charge > 0.05) {
    for (let i = 0; i < 4; i++) {
      const a = time * 2.2 + i * 1.57, r = 4.4 + charge * 3.6 + (i % 2) * 1.2;
      ellipse(ctx, Math.cos(a) * r, gy + Math.sin(a) * r * 0.8, 0.7, 0.7, rgba(v.gem.light, 0.5 + charge * 0.5));
    }
  }
  // a ponteira de madeira escura na base
  ellipse(ctx, 0, base, 2.4, 1, tone(v.shaft.dark));
}

/** O que distingue cada bordão na haste e na forquilha (ADR 0131): a hera que sobe enrolada, os ramos finos do salgueiro que caem e os tufos de musgo. O Galho não leva nada. */
function adornShaft(ctx: CanvasRenderingContext2D, v: CrookVisualProfile, base: number, top: number, tone: (color: string) => string): void {
  if (v.adorn === "ivy") {
    ctx.strokeStyle = tone(v.leafDark); ctx.lineWidth = 0.9; ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const y = base - 2 - i * 2.4, x = Math.sin(i * 1.3) * 2.9; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
    for (const [lx, ly, a] of [[-2.9, -2, -0.6], [2.8, -9, 0.6], [-2.6, -15, -0.5]] as const) { ctx.save(); ctx.translate(lx, ly); ctx.rotate(a); ellipse(ctx, 0, -1.2, 1.2, 2.1, tone(v.leaf)); ellipse(ctx, 0, -1.4, 0.4, 1.4, tone(v.leafDark)); ctx.restore(); }
  } else if (v.adorn === "willow") {
    ctx.strokeStyle = tone(v.leafDark); ctx.lineWidth = 0.7; ctx.lineCap = "round";
    for (const [sx, ex] of [[-4.2, -6.6], [-3.4, -4.8], [4.2, 6.6], [3.4, 4.8]] as const) { ctx.beginPath(); ctx.moveTo(sx, top - 4); ctx.quadraticCurveTo(ex * 1.15, top + 2, ex, top + 11); ctx.stroke(); ellipse(ctx, ex, top + 11.6, 0.7, 1.3, tone(v.leaf)); }
    ctx.lineCap = "butt";
  } else if (v.adorn === "moss") {
    for (const [mx, my, mr] of [[-2.4, 8, 1.9], [2.3, 0, 1.6], [-2.2, -7, 1.7], [2.2, -14, 1.5], [-1.2, 11, 1.3]] as const) { ellipse(ctx, mx, my, mr, mr * 0.7, tone(v.leaf)); ellipse(ctx, mx + 0.4, my - 0.4, mr * 0.55, mr * 0.4, tone(v.leafDark)); }
  }
}
