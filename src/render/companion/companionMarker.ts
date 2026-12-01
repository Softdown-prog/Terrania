/**
 * A marca do companheiro (ADR 0139): um anel de luz verde-água no chão e uma seta pequena que flutua sobre a cabeça, para o jogador nunca confundir o companheiro com o herói
 * nem com outro personagem. Duas camadas, como o brilho de cura: `ground` (por baixo dos pés) e `above` (por cima do desenho). Só desenho, sem regra; `time` vem de fora.
 */
import { clamp01, ellipse, rgba, TAU } from "../draw.ts";

export type CompanionMarkerLayer = "ground" | "above";

const TEAL = "#5fd6c2", DEEP = "#1f7f78", FOAM = "#e8fff8", INK = "#0f3b3a", MINT = "#a4f0e0";

export function renderCompanionMarker(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, layer: CompanionMarkerLayer, lift = 0): void {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(time) || !Number.isFinite(lift)) return;
  ctx.save(); ctx.translate(x, y);
  if (layer === "ground") {
    const breathe = .5 + .5 * Math.sin(time * 2.2);
    const pool = ctx.createRadialGradient(0, 3, 2, 0, 3, 19);
    pool.addColorStop(0, rgba(FOAM, .28)); pool.addColorStop(.6, rgba(TEAL, .22)); pool.addColorStop(1, rgba(DEEP, 0));
    ellipse(ctx, 0, 3, 19, 7.2, pool);
    for (let ring = 0; ring < 2; ring++) {
      const r = 11.5 + ring * 3.6 + breathe * (ring ? .8 : 1.4);
      ctx.strokeStyle = rgba(ring ? FOAM : TEAL, (ring ? .5 : .85) * (.7 + .3 * breathe)); ctx.lineWidth = ring ? 1 : 1.5;
      ctx.beginPath(); ctx.ellipse(0, 3, r, r * .36, 0, 0, TAU); ctx.stroke();
    }
    for (let k = 0; k < 3; k++) {
      const a = time * .8 + k * (TAU / 3), px = Math.cos(a) * 12.5, py = 3 + Math.sin(a) * 4.5;
      ellipse(ctx, px, py, 1.1, 1.1, rgba(FOAM, .75));
    }
  } else {
    // a seta: uma gota apontando para baixo, com contorno escuro e brilho no alto, flutuando devagar
    const bob = Math.sin(time * 3.1) * 1.6, cy = -57 - lift + bob, k = clamp01(.85 + Math.sin(time * 3.1) * .15);
    ctx.translate(0, cy);
    ctx.fillStyle = rgba("#000000", .22); ctx.beginPath(); ctx.ellipse(0, 7.6, 3.4, 1.1, 0, 0, TAU); ctx.fill();
    const body = ctx.createLinearGradient(0, -5, 0, 6);
    body.addColorStop(0, FOAM); body.addColorStop(.28, MINT); body.addColorStop(.62, TEAL); body.addColorStop(1, DEEP);
    ctx.fillStyle = body; ctx.strokeStyle = rgba(INK, .85); ctx.lineWidth = 1.3; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-4.6, -3.2); ctx.quadraticCurveTo(0, -5.6, 4.6, -3.2); ctx.lineTo(.9, 5.6); ctx.quadraticCurveTo(0, 6.6, -.9, 5.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = rgba(FOAM, .85 * k); ctx.lineWidth = .9;
    ctx.beginPath(); ctx.moveTo(-2.6, -2.8); ctx.quadraticCurveTo(0, -4, 2.6, -2.8); ctx.stroke();
    ellipse(ctx, 0, -1, 1.2, 1.2, rgba(FOAM, .9));
  }
  ctx.restore();
}
