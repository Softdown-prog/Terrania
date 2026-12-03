/** Grifo-Sombrio — corpo de leão, patas dianteiras de ave de rapina com garras, asas de penas articuladas, cabeça de águia e cauda felina (ADR 0091). */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import type { QuadrupedSpec } from "../shared/anatomy/quadruped.ts";
import { ellipse, rgba, shade, TAU } from "../../draw.ts";

export const DARK_GRIFFIN_BODY: QuadrupedSpec = {
  torso: { front: 23, rear: -26, withers: -40, back: -37, croup: -37, bellyFront: -20, bellyRear: -25, shoulderX: 13, haunchX: -15, muscle: 9 },
  frontLeg: { upper: 12, lower: 12, widthTop: 8.4, widthKnee: 5.2, widthAnkle: 3.8, foot: "paw" },
  rearLeg: { upper: 12, lower: 11.5, widthTop: 11, widthKnee: 6, widthAnkle: 4.4, foot: "paw" },
  frontHipX: 14, rearHipX: -17, hipY: -26, stride: 5, lift: 4.8,
};

/** Uma pena com ponta: a haste clara no meio, o vexilo mais largo em cima, o degradê da base ao fio da ponta. `len` e `w` são o comprimento e a largura. */
function feather(ctx: CanvasRenderingContext2D, p: Palette, k: number, len: number, w: number, tone: number): void {
  const g = ctx.createLinearGradient(0, 0, len, 0);
  g.addColorStop(0, shade(p.accent, k + tone)); g.addColorStop(.55, shade(p.base, k + tone)); g.addColorStop(1, shade(p.dark, k + tone * .5));
  ctx.beginPath(); ctx.moveTo(0, -w * .4); ctx.quadraticCurveTo(len * .55, -w * .62, len * .97, -w * .2); ctx.quadraticCurveTo(len * 1.05, w * .08, len * .88, w * .3); ctx.quadraticCurveTo(len * .5, w * .54, 0, w * .4); ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = .85; ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .42); ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(1.5, -.1); ctx.quadraticCurveTo(len * .55, -w * .08, len - 1.8, -w * .03); ctx.stroke();
}
/** Uma pena posta no ponto (x, y), virada para `ang` (radianos). */
function put(ctx: CanvasRenderingContext2D, p: Palette, k: number, x: number, y: number, ang: number, len: number, w: number, tone = 0): void {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); feather(ctx, p, k, len, w, tone); ctx.restore();
}

/**
 * Uma asa vista de lado, erguida e meio aberta (ADR 0152): o braço sobe do dorso ao pulso e as penas saem dele em três camadas, como numa ave de verdade. As **primárias**
 * (da mão) abrem em leque para cima e para trás, as mais de fora mais longas, cada uma com ponta; as **secundárias** (do antebraço) saem para trás mais curtas; duas fileiras de
 * **coberteiras** redondas se sobrepõem por cima da base e escondem a emenda; no pulso, a **álula** (três penas pequenas) aponta para a frente. A asa distante vem mais escura e deslocada.
 */
function wing(ctx: CanvasRenderingContext2D, p: Palette, flap: number, near: boolean): void {
  const k = near ? 0 : -.32, ox = near ? 0 : -9, oy = near ? 0 : -4;
  const root = [-6 + ox, -40 + oy] as const, wrist = [8 + ox, -60 + oy + flap * .5] as const, lerp = (t: number): [number, number] => [wrist[0] + (root[0] - wrist[0]) * t, wrist[1] + (root[1] - wrist[1]) * t];
  // secundárias: do antebraço para trás, em ordem do pulso à raiz, cada vez mais curtas e mais baixas
  for (let i = 0; i < 6; i++) { const t = i / 5, [bx, by] = lerp(.12 + t * .8); put(ctx, p, k, bx, by, -3.0 - t * .3 + flap * .01, 23 - t * 6, 8.6, -.04 * (i % 2)); }
  // primárias: da mão, em leque; a de fora (para cima) é a mais longa
  for (let i = 0; i < 7; i++) { const t = i / 6; put(ctx, p, k, wrist[0] - t * 2, wrist[1] + 1 + t * 3, -2.3 - t * .72 + flap * .012, 33 - t * 7 - Math.abs(t - .3) * 3, 8.4, .04 * (i % 2)); }
  // coberteiras: duas fileiras redondas que se sobrepõem na base das penas de voo
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6 - r; i++) {
    const t = i / (5 - r), [bx, by] = lerp(.06 + t * .86), len = 12 - r * 2.4 - t * 2.5;
    put(ctx, p, k, bx + 1 - r * 1.2, by + 1.4 - r * 3.2, -2.85 - t * .35 + r * .12, len, 7.6 - r * 1.2, .1 - r * .08 + .05 * (i % 2));
  }
  // o braço (a borda da frente), mais grosso na raiz, e o pulso
  ctx.lineCap = "round"; ctx.strokeStyle = EDGE; ctx.lineWidth = 5.2; ctx.beginPath(); ctx.moveTo(root[0], root[1]); ctx.quadraticCurveTo(root[0] + 9, root[1] - 10, wrist[0], wrist[1]); ctx.stroke();
  ctx.strokeStyle = shade(p.base, k); ctx.lineWidth = 3.2; ctx.stroke(); ctx.strokeStyle = rgba(GLINT, .3); ctx.lineWidth = .8; ctx.stroke(); ctx.lineCap = "butt";
  // álula: três penas pequenas que saem do pulso para a frente
  for (let i = 0; i < 3; i++) put(ctx, p, k, wrist[0] + .8, wrist[1] + 1.2 + i * 1.6, -.95 + i * .5, 8.5 - i * 1.4, 3.8, .12);
  ellipse(ctx, wrist[0], wrist[1], 3, 3, shade(p.light, k)); ctx.strokeStyle = EDGE; ctx.lineWidth = .9; ctx.beginPath(); ctx.arc(wrist[0], wrist[1], 3, 0, TAU); ctx.stroke();
}

/** Asas atrás do tronco, no dorso, e a cabeça de águia no pescoço de penas. */
export const drawDarkGriffinBehind = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  const flap = Math.sin(time * 2.8) * 3;
  wing(ctx, p, flap, false);
  wing(ctx, p, flap, true);
  // pescoço de penas e cabeça de águia
  for (let i = 0; i < 11; i++) { const t = i / 10, x = 15 + t * 11, y = -33 - t * 15 + Math.sin(i) * .6;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-.5); ctx.beginPath(); ctx.ellipse(0, 0, 5.4, 3.2, 0, 0, TAU); ctx.fillStyle = i % 2 ? p.light : shade(p.light, -.12); ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = .9; ctx.stroke(); ctx.restore(); }
  const head = ctx.createRadialGradient(24, -52, 2, 27, -48, 12); head.addColorStop(0, "#ffffff"); head.addColorStop(.5, shade(p.light, .1)); head.addColorStop(1, p.base);
  ctx.fillStyle = head; ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(26, -49, 9, 9, 0, 0, TAU); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? p.dark : p.accent; ctx.beginPath(); ctx.moveTo(20 + i * 2, -56); ctx.lineTo(16 + i * 2.4 - 1, -63 - (i % 2) * 2); ctx.lineTo(23 + i * 2, -56.6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  const beak = ctx.createLinearGradient(30, -52, 44, -38); beak.addColorStop(0, "#ffe9a8"); beak.addColorStop(1, p.accent);
  ctx.fillStyle = beak; ctx.beginPath(); ctx.moveTo(30, -53); ctx.quadraticCurveTo(40, -55, 45, -44); ctx.quadraticCurveTo(46, -41, 43.6, -39.6); ctx.quadraticCurveTo(41, -43, 36, -44); ctx.lineTo(31, -42.4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = shade(p.dark, -.2); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(31, -45.4); ctx.quadraticCurveTo(38, -46.4, 42, -41.6); ctx.stroke(); ellipse(ctx, 35.6, -50, 1.1, .7, EDGE);
  ellipse(ctx, 28, -52, 3.1, 2.7, EDGE); ellipse(ctx, 28, -52, 2.3, 2, "#ffcf3a"); ellipse(ctx, 28.2, -52, .9, 1.6, EDGE); ellipse(ctx, 27.4, -52.8, .6, .5, GLINT);
  ctx.strokeStyle = EDGE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(24.4, -55.6); ctx.quadraticCurveTo(28, -57.6, 31.4, -55); ctx.stroke();
};

export const drawDarkGriffin = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  // cauda felina com leque de penas
  ctx.strokeStyle = EDGE; ctx.lineWidth = 4.4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-26, -32); ctx.bezierCurveTo(-37, -38, -43, -22, -39, -12); ctx.stroke();
  ctx.strokeStyle = p.base; ctx.lineWidth = 2.6; ctx.stroke(); ctx.lineCap = "butt";
  for (let i = 0; i < 7; i++) { const a = -1.9 + i * .5 + Math.sin(time * 1.6) * .06; ctx.save(); ctx.translate(-39, -12); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 6.6, 2.4, 6.6, 0, 0, TAU); ctx.fillStyle = i % 2 ? p.dark : p.accent; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = .8; ctx.stroke(); ctx.restore(); }
};
