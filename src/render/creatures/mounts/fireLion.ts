/** Leão do Fogo — felino baixo e musculoso, juba em chamas em camadas, focinho largo e cauda de fogo (ADR 0091). */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import type { QuadrupedSpec } from "../shared/anatomy/quadruped.ts";
import { ellipse, rgba, shade, TAU } from "../../draw.ts";

export const FIRE_LION_BODY: QuadrupedSpec = {
  torso: { front: 24, rear: -27, withers: -36, back: -33, croup: -35, bellyFront: -19, bellyRear: -25, shoulderX: 14, haunchX: -16, muscle: 9.5 },
  frontLeg: { upper: 11, lower: 11.5, widthTop: 9, widthKnee: 6.4, widthAnkle: 4.8, foot: "paw" },
  rearLeg: { upper: 11.5, lower: 11.5, widthTop: 11.5, widthKnee: 6.6, widthAnkle: 4.8, foot: "paw" },
  frontHipX: 15, rearHipX: -17, hipY: -24, stride: 5.2, lift: 4.6,
};

/** A juba e a cabeça ficam atrás do tronco: nascem nos ombros. */
export const drawFireLionBehind = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  const flame = (cx: number, cy: number, ring: number): void => {
    for (let i = 0; i < 22; i++) {
      const a = i * TAU / 22 + ring * .12, s = ring ? 12 : 17, rx = cx + Math.cos(a) * s, ry = cy + Math.sin(a) * s * .95, sway = Math.sin(time * 4 + i * 1.1 + ring) * 1.6, len = 8 + ring * 3 + sway;
      const g = ctx.createLinearGradient(rx, ry, rx + Math.cos(a) * len, ry + Math.sin(a) * len); g.addColorStop(0, ring ? p.accent : p.dark); g.addColorStop(1, ring ? p.light : p.accent);
      ctx.save(); ctx.translate(rx, ry); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -3.4 + ring); ctx.quadraticCurveTo(len * .55, -3.2, len, sway * .6 + 1.2); ctx.quadraticCurveTo(len * .5, 1.6, 0, 3.4 - ring); ctx.closePath();
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = ring ? rgba(EDGE, .5) : EDGE; ctx.lineWidth = .9; ctx.stroke(); ctx.restore();
    }
  };
  flame(20, -41, 0); flame(21, -41, 1);
  const core = ctx.createRadialGradient(18, -41, 2, 18, -41, 14); core.addColorStop(0, p.accent); core.addColorStop(1, shade(p.dark, .05));
  ctx.fillStyle = core; ctx.beginPath(); ctx.ellipse(18, -41, 13, 13.4, 0, 0, TAU); ctx.fill();
  // cabeça de perfil, olhando para a frente: orelha redonda, testa, focinho que desce até o nariz, queixo
  const skull = (): void => { ctx.beginPath(); ctx.moveTo(13, -47); ctx.bezierCurveTo(16, -53.4, 25, -54.4, 30, -50); ctx.bezierCurveTo(33, -48.4, 37, -46.6, 40, -43.6); ctx.bezierCurveTo(42.4, -41.4, 42, -38.2, 39.4, -37.6);
    ctx.bezierCurveTo(36.4, -37, 33.6, -36.2, 31, -35.6); ctx.bezierCurveTo(30.4, -32, 27, -30.2, 22, -30.2); ctx.bezierCurveTo(16.4, -30.2, 12.4, -34, 12.4, -40); ctx.bezierCurveTo(12.4, -43, 12.6, -45, 13, -47); ctx.closePath(); };
  for (const [x, k] of [[15.5, -.2], [20.5, 0]] as const) { // as duas orelhas: a de trás mais escura
    ctx.fillStyle = shade(p.base, k - .08); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, -52.6, 3.7, 4.1, -.3 + k, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rgba(p.accent, .85); ctx.beginPath(); ctx.ellipse(x + .2, -52.4, 1.7, 2.3, -.3 + k, 0, TAU); ctx.fill();
  }
  const face = ctx.createLinearGradient(14, -54, 36, -31); face.addColorStop(0, p.light); face.addColorStop(.5, p.base); face.addColorStop(1, shade(p.dark, .1));
  skull(); ctx.fillStyle = face; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.5; ctx.lineJoin = "round"; ctx.stroke();
  ctx.save(); skull(); ctx.clip();
  const muzzle = ctx.createRadialGradient(34, -39.6, 1, 34, -38.6, 9.5); muzzle.addColorStop(0, shade(p.light, .25)); muzzle.addColorStop(1, rgba(p.light, 0));
  ctx.fillStyle = muzzle; ctx.fillRect(22, -48, 22, 16);
  const jowl = ctx.createLinearGradient(0, -38, 0, -30); jowl.addColorStop(0, rgba(p.dark, 0)); jowl.addColorStop(1, rgba(p.dark, .5)); ctx.fillStyle = jowl; ctx.fillRect(10, -38, 36, 9);
  ctx.strokeStyle = rgba(p.dark, .55); ctx.lineWidth = .8; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(19 + i * 2.6, -49.6 + i * .3); ctx.quadraticCurveTo(21 + i * 2.6, -47, 19.6 + i * 2.6, -44.4 + i * .2); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = rgba(GLINT, .55); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(17, -51.6); ctx.bezierCurveTo(24, -53.4, 31, -49.6, 39.4, -43.4); ctx.stroke();
  // nariz, boca fechada com uma presa à mostra, queixo
  ctx.fillStyle = EDGE; ctx.beginPath(); ctx.moveTo(38, -44.4); ctx.quadraticCurveTo(42.4, -44, 42.2, -41); ctx.quadraticCurveTo(41, -38.8, 39, -39.4); ctx.quadraticCurveTo(37.6, -41.6, 38, -44.4); ctx.closePath(); ctx.fill();
  ellipse(ctx, 40.6, -42, .9, .6, rgba(GLINT, .5));
  ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(39.2, -39.2); ctx.quadraticCurveTo(38.6, -36.4, 34.6, -36.2); ctx.quadraticCurveTo(29.6, -36, 26.6, -35.2); ctx.quadraticCurveTo(24.6, -34.8, 24, -36.4); ctx.stroke();
  ctx.fillStyle = "#fff6dc"; ctx.strokeStyle = EDGE; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(32.6, -36.1); ctx.lineTo(33.7, -32.6); ctx.lineTo(35.2, -36.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let k = 0; k < 3; k++) { ctx.strokeStyle = rgba(GLINT, .75); ctx.lineWidth = .55; ctx.beginPath(); ctx.moveTo(35, -39.2 + k * .8); ctx.quadraticCurveTo(41, -39.6 + k * 1.8, 47.4, -41.6 + k * 3.2); ctx.stroke(); }
  for (const [x, y] of [[34.6, -39.4], [36.6, -38.4], [33.4, -37.6]] as const) ellipse(ctx, x, y, .45, .45, rgba(p.dark, .7));
  // olho de brasa com sobrancelha brava
  ctx.strokeStyle = EDGE; ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(22.4, -49.4); ctx.quadraticCurveTo(27, -50.8, 32.4, -46.8); ctx.stroke(); ctx.lineCap = "butt";
  ctx.save(); ctx.translate(27.6, -45.8); ctx.rotate(.3); ellipse(ctx, 0, 0, 3.7, 2.3, EDGE); ellipse(ctx, 0, 0, 2.9, 1.7, "#ffd24a"); ellipse(ctx, .5, 0, .65, 1.6, EDGE); ellipse(ctx, -1, -.8, .7, .5, GLINT); ctx.restore();
  // tufos de fogo na bochecha e no queixo
  for (let i = 0; i < 6; i++) { const x = 15 + i * 3.1, sway = Math.sin(time * 4 + i * 1.3) * 1.2, len = 5 + (i % 3) * 1.8 + sway; ctx.fillStyle = i % 2 ? p.accent : p.light; ctx.strokeStyle = rgba(EDGE, .8); ctx.lineWidth = .7;
    ctx.beginPath(); ctx.moveTo(x - 2, -32.6); ctx.quadraticCurveTo(x - 1 + sway * .3, -32.6 + len * .55, x - 2.4 + sway * .4, -32.2 + len); ctx.quadraticCurveTo(x + 1.4, -32.6 + len * .5, x + 1.8, -32.8); ctx.closePath(); ctx.fill(); ctx.stroke(); }
};

export const drawFireLion = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  const flicker = Math.sin(time * 4.7) * .8;
  // cauda: corda de pelo que termina num tufo de fogo
  ctx.strokeStyle = EDGE; ctx.lineWidth = 5.2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-26, -29); ctx.bezierCurveTo(-39, -36, -45, -22, -38, -12); ctx.stroke();
  ctx.strokeStyle = p.base; ctx.lineWidth = 3.4; ctx.stroke(); ctx.lineCap = "butt";
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = 4 + (i % 3) * 1.5, x = -38 + Math.cos(a) * r, y = -12 + Math.sin(a) * r + flicker;
    const g = ctx.createLinearGradient(x, y - 5, x, y + 5); g.addColorStop(0, p.light); g.addColorStop(1, p.accent);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 3, 5.4, 0, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgba(EDGE, .6); ctx.lineWidth = .7; ctx.stroke(); ctx.restore(); }
  for (let i = 0; i < 7; i++) { const x = -40 + i * 5, y = -19 - Math.sin(time * 2 + i) * 5; ellipse(ctx, x, y, 1.2, .7, rgba(p.accent, .5)); }
};
