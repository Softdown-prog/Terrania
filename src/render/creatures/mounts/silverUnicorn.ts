/** Unicórnio de Prata — porte esguio de cavalo, crina de seda clara, chifre espiralado e brilhos de luz (ADR 0091). */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import { drawEquineHead } from "./equineHead.ts";
import { drawMane, drawNeck, type NeckSpec } from "./neck.ts";
import type { QuadrupedSpec } from "../shared/anatomy/quadruped.ts";
import { ellipse, rgba, shade } from "../../draw.ts";

export const SILVER_UNICORN_BODY: QuadrupedSpec = {
  torso: { front: 21, rear: -24, withers: -43, back: -41, croup: -43, bellyFront: -23, bellyRear: -28, shoulderX: 11, haunchX: -13, muscle: 8 },
  frontLeg: { upper: 14.5, lower: 14.5, widthTop: 6.6, widthKnee: 4, widthAnkle: 2.6, foot: "hoof" },
  rearLeg: { upper: 15, lower: 14.5, widthTop: 8.6, widthKnee: 4.2, widthAnkle: 2.6, foot: "hoof" },
  frontHipX: 12, rearHipX: -15, hipY: -28.5, stride: 5.6, lift: 5.4,
};
const NECK: NeckSpec = { baseX: 13, baseY: -33, baseWidth: 15, topX: 26, topY: -55, topWidth: 8, arch: 3 };
const SILK: (p: Palette) => Palette = p => ({ ...p, base: shade(p.light, .1), dark: p.accent, light: "#ffffff" });

export const drawSilverUnicornBehind = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  drawNeck(ctx, p, NECK);
  drawEquineHead(ctx, p, { x: 25, y: -56, time, bridle: false });
  horn(ctx, p, time);
  lashes(ctx, p, time);
  drawMane(ctx, SILK(p), NECK, time, 18, 12);
};

/** Chifre espiralado: afina de 2,9 de meia largura na base até a ponta, entorta de leve para trás, tem oito sulcos em diagonal (a espiral), um aro dourado na raiz e um brilho que pulsa na ponta. */
const HORN_LEN = 23;
const hornAt = (t: number): { x: number; y: number; w: number } => ({ x: -t * t * 1.6, y: -t * HORN_LEN, w: 2.9 * (1 - t) + .25 });
const horn = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  ctx.save(); ctx.translate(30, -62); ctx.rotate(-.35);
  const body = ctx.createLinearGradient(-3, 0, 3, -HORN_LEN); body.addColorStop(0, "#f4f0ff"); body.addColorStop(.5, "#ffffff"); body.addColorStop(1, "#cfe0ff");
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) { const h = hornAt(i / 10); if (i) ctx.lineTo(h.x - h.w, h.y); else ctx.moveTo(h.x - h.w, h.y); }
  for (let i = 10; i >= 0; i--) { const h = hornAt(i / 10); ctx.lineTo(h.x + h.w, h.y); }
  ctx.closePath(); ctx.fillStyle = body; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.lineJoin = "round"; ctx.stroke();
  // espiral: cada sulco sobe da esquerda para a direita, curvado como o corpo do chifre
  ctx.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const t = .1 + i * .105, a = hornAt(t), m = hornAt(t + .04), c = hornAt(t + .085);
    ctx.strokeStyle = rgba(p.dark, .6); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(a.x - a.w, a.y + .6); ctx.quadraticCurveTo(m.x, m.y + .6, c.x + c.w, c.y); ctx.stroke();
    ctx.strokeStyle = rgba("#ffffff", .85); ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(a.x - a.w, a.y - .2); ctx.quadraticCurveTo(m.x, m.y - .2, c.x + c.w, c.y - .8); ctx.stroke();
  }
  ctx.lineCap = "butt";
  // aro dourado na raiz
  ctx.fillStyle = "#d8b658"; ctx.strokeStyle = EDGE; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-3.6, 1.2); ctx.lineTo(3.6, 1.2); ctx.lineTo(3.1, -2.4); ctx.lineTo(-3.1, -2.4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgba("#ffffff", .7); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-2.4, -1.4); ctx.lineTo(2.2, -1.4); ctx.stroke();
  // brilho da ponta
  const tip = hornAt(1), glow = .3 + (Math.sin(time * 2.4) + 1) * .15, halo = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 6);
  halo.addColorStop(0, rgba("#ffffff", glow + .3)); halo.addColorStop(1, rgba("#ffffff", 0));
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(tip.x, tip.y, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

/** Cílios: três fios curtos no canto de cima do olho (a pálpebra do cavalo fica em 0,8-6,4 da cabeça, em 25,-56); somem quando o olho pisca, no mesmo instante do cavalo. */
const lashes = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  if (Math.sin(time * .7) > .985) return;
  ctx.strokeStyle = shade(p.dark, -.3); ctx.lineWidth = .7; ctx.lineCap = "round";
  for (const [t, len] of [[.55, 2.2], [.72, 2.6], [.88, 2.2]] as const) {
    const u = 1 - t, x = u * u * .8 + 2 * t * u * 3.6 + t * t * 6.4, y = u * u * 2.4 + 2 * t * u * 1.1 + t * t * 2.6;
    ctx.beginPath(); ctx.moveTo(25 + x, -56 + y); ctx.lineTo(25 + x + len * .55, -56 + y - len * .8); ctx.stroke();
  }
  ctx.lineCap = "butt";
};

export const drawSilverUnicorn = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  const silk = SILK(p);
  for (let i = 0; i < 12; i++) { const sway = Math.sin(time * 1.8 + i * .4) * 2.4, sx = -24 - (i % 3) * .5, sy = -41 + i * .5;
    for (const [color, width] of [[EDGE, 3.2], [i % 3 ? silk.dark : "#ffffff", 1.8]] as const) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(sx - 9, sy + 3, sx - 16 + sway, sy + 13, sx - 12 - (i % 4) + sway * 1.3, sy + 26 + (i % 3) * 2); ctx.stroke(); } }
  ctx.lineCap = "butt";
  for (let i = 0; i < 9; i++) { const a = time * .8 + i * 1.4, x = 6 + Math.cos(a) * 34, y = -42 + Math.sin(a * 1.3) * 16, tw = (Math.sin(time * 3 + i) + 1) / 2;
    ellipse(ctx, x, y, 1.4 + tw, .6 + tw * .6, rgba("#ffffff", .5 + tw * .4)); ctx.strokeStyle = rgba("#ffffff", .3 + tw * .4); ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(x - 2.4 - tw, y); ctx.lineTo(x + 2.4 + tw, y); ctx.moveTo(x, y - 2.4 - tw); ctx.lineTo(x, y + 2.4 + tw); ctx.stroke(); }
  void GLINT;
};
