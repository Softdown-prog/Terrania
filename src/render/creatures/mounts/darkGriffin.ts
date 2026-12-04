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
  drawDarkGriffinWings(ctx, p, time);
  drawDarkGriffinHead(ctx, p, time);
};

/** As duas asas de lado, a de longe primeiro (ADR 0171: separadas da cabeça para as diagonais, que as desenham antes do tronco). */
export const drawDarkGriffinWings = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  const flap = Math.sin(time * 2.8) * 3;
  wing(ctx, p, flap, false);
  wing(ctx, p, flap, true);
};

/** O pescoço de penas e a cabeça de águia de lado. */
export const drawDarkGriffinHead = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  // pescoço de penas e cabeça de águia
  for (let i = 0; i < 11; i++) { const t = i / 10, x = 15 + t * 11, y = -33 - t * 15 + Math.sin(i) * .6;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-.5); ctx.beginPath(); ctx.ellipse(0, 0, 5.4, 3.2, 0, 0, TAU); ctx.fillStyle = i % 2 ? p.light : shade(p.light, -.12); ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = .9; ctx.stroke(); ctx.restore(); }
  // cabeça de águia de perfil: penas da crista, crânio afilado, sobrancelha pesada, bico em gancho com cera e narina, olho dourado e a gola de penas na garganta
  const sway = Math.sin(time * 2.2) * .06;
  for (let i = 0; i < 5; i++) put(ctx, p, 0, 21.4 + i * 1.8, -57.4 + i * .25, -2.15 - i * .2 + sway * (i + 1) * .5, 9.4 - i * .9, 3.6, i % 2 ? -.12 : .06);
  const skull = (): void => { ctx.beginPath(); ctx.moveTo(17, -47); ctx.bezierCurveTo(16.6, -56, 23.6, -60.4, 30, -57.6); ctx.bezierCurveTo(32.6, -56.4, 33.8, -54.6, 33.8, -52.4); ctx.lineTo(33, -43.6);
    ctx.bezierCurveTo(28, -40.2, 20.6, -40.4, 18.4, -43.4); ctx.bezierCurveTo(16.8, -44.8, 16.6, -46, 17, -47); ctx.closePath(); };
  const head = ctx.createLinearGradient(18, -60, 32, -41); head.addColorStop(0, "#ffffff"); head.addColorStop(.5, shade(p.light, .1)); head.addColorStop(1, shade(p.light, -.04));
  skull(); ctx.fillStyle = head; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; ctx.lineJoin = "round"; ctx.stroke();
  ctx.save(); skull(); ctx.clip();
  // mancha da orelha e fileiras de penas pequenas em escama
  ctx.fillStyle = rgba(p.accent, .45); ctx.beginPath(); ctx.ellipse(21.6, -48, 4, 4.6, .2, 0, TAU); ctx.fill();
  ctx.strokeStyle = rgba(p.dark, .4); ctx.lineWidth = .7;
  for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) { const x = 19.4 + col * 3.4 + row % 2 * 1.7, y = -55 + row * 3.6 + col * .5; ctx.beginPath(); ctx.moveTo(x - 1.7, y); ctx.quadraticCurveTo(x, y + 2.4, x + 1.7, y); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 3.2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(24.2, -56.2); ctx.quadraticCurveTo(29.6, -58.4, 33.6, -54.2); ctx.stroke();
  ctx.strokeStyle = shade(p.accent, -.1); ctx.lineWidth = 1.6; ctx.stroke(); ctx.lineCap = "butt";
  // bico de baixo (abre e fecha), bico de cima em gancho e a cera com a narina
  const gape = (Math.sin(time * .9) + 1) * .45;
  ctx.fillStyle = shade(p.accent, -.1); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(33.4, -46.2 + gape); ctx.bezierCurveTo(38, -46.4 + gape, 41.8, -45 + gape, 42.8, -42.8 + gape); ctx.bezierCurveTo(41.4, -41 + gape, 37.6, -41.2 + gape, 33.2, -42.2 + gape); ctx.closePath(); ctx.fill(); ctx.stroke();
  const beak = ctx.createLinearGradient(33, -56, 46, -42); beak.addColorStop(0, "#ffe9a8"); beak.addColorStop(1, p.accent);
  ctx.fillStyle = beak; ctx.beginPath(); ctx.moveTo(33.4, -55.4); ctx.bezierCurveTo(38.2, -57.4, 44.4, -55.4, 46.6, -47.4); ctx.bezierCurveTo(47.2, -44.8, 46.2, -42.8, 44.4, -42.2); ctx.bezierCurveTo(43.8, -45, 40.8, -47, 35.6, -47.4); ctx.lineTo(33.4, -46.8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .7); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(35, -55.4); ctx.bezierCurveTo(39.4, -56.2, 43.6, -53.8, 45.4, -48.6); ctx.stroke();
  ctx.fillStyle = "#e3a93d"; ctx.beginPath(); ctx.ellipse(35.8, -53.4, 2.5, 1.2, .62, 0, TAU); ctx.fill(); ellipse(ctx, 36.4, -53.4, .8, .45, EDGE);
  ctx.strokeStyle = shade(p.dark, -.2); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(33.6, -46.7); ctx.bezierCurveTo(38.6, -46.8, 42.2, -45.8, 43.4, -43.6); ctx.stroke();
  // olho dourado de pupila redonda sob a sobrancelha
  ellipse(ctx, 28.2, -52, 3.1, 2.7, EDGE); ellipse(ctx, 28.2, -52, 2.3, 2, "#ffcf3a"); ellipse(ctx, 28.5, -52, 1.1, 1.3, EDGE); ellipse(ctx, 27.4, -52.8, .6, .5, GLINT);
  // gola: penas maiores na garganta, para trás e para baixo
  for (let i = 0; i < 4; i++) put(ctx, p, 0, 19.8 + i * 3.2, -43.2 + i * .15, 1.95 + i * .1 + sway * .5, 7.4 - i * .4, 4.4, .1 + (i % 2) * .08);
};

export const drawDarkGriffin = (ctx: CanvasRenderingContext2D, p: Palette, time: number): void => {
  // cauda felina com leque de penas
  ctx.strokeStyle = EDGE; ctx.lineWidth = 4.4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-26, -32); ctx.bezierCurveTo(-37, -38, -43, -22, -39, -12); ctx.stroke();
  ctx.strokeStyle = p.base; ctx.lineWidth = 2.6; ctx.stroke(); ctx.lineCap = "butt";
  for (let i = 0; i < 7; i++) { const a = -1.9 + i * .5 + Math.sin(time * 1.6) * .06; ctx.save(); ctx.translate(-39, -12); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 6.6, 2.4, 6.6, 0, 0, TAU); ctx.fillStyle = i % 2 ? p.dark : p.accent; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = .8; ctx.stroke(); ctx.restore(); }
};
