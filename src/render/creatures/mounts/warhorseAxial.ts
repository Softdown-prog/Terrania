/**
 * O Cavalo de Batalha visto de frente e de costas (ADR 0144), para quando o herói anda para baixo ou para cima da tela. De costas: a garupa larga com a divisão no meio, as duas
 * coxas, a manta da sela e a cauda caindo; de frente: o peito, o pescoço curto na perspectiva e a cabeça de frente (orelhas, olhos dos lados, focinho com as narinas e o freio).
 * O corpo sobe e desce com o lombo (como `drawQuadruped`); as pernas só levantam, uma de cada lado.
 */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import { axialBlob as blob, axialLifts, axialMuscle as muscle, drawAxialLeg, type AxialLegSpec } from "../shared/anatomy/axial.ts";
import { GAIT_RATE } from "../shared/anatomy/quadruped.ts";
import { mountBob, type MountGaitState } from "../shared/anatomy/gait.ts";
import { ellipse, rgba, shade } from "../../draw.ts";

const LIFT = 5.5;
const REAR_LEG = { hipY: -30, top: 10, knee: 5.4, ankle: 3.2, upper: 15.5, lower: 15, foot: "hoof", splay: .6 } as const;
const FRONT_LEG = { hipY: -30, top: 8, knee: 4.6, ankle: 3, upper: 15, lower: 15, foot: "hoof", splay: .4 } as const;

/** Variações do corpo de cavalo: a cor das crinas e da cauda, a escala (os mais esguios), o chifre e o freio. */
export interface EquineOptions {
  readonly hair?: { readonly dark: string; readonly light: string };
  readonly scale?: number;
  readonly horn?: boolean;
  readonly bridle?: boolean;
}

const gaitOf = (time: number, gait?: MountGaitState): { phase: number; moving: number } => ({ phase: gait ? gait.phase : time * GAIT_RATE, moving: gait ? gait.moving : 1 });
const leg = (base: typeof REAR_LEG | typeof FRONT_LEG, x: number, far: boolean): AxialLegSpec => ({ ...base, x, far });

/** O cavalo de costas: andando para cima da tela. */
export const drawWarhorseRear = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => equineRear(ctx, p, time, gait, {});

export function equineRear(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait: MountGaitState | undefined, o: EquineOptions): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT), hair = o.hair ?? { dark: p.dark, light: shade(p.dark, .35) };
  ctx.save(); ctx.scale(o.scale ?? 1, o.scale ?? 1);
  drawAxialLeg(ctx, p, leg(REAR_LEG, -6.4, false), lifts[0]);
  drawAxialLeg(ctx, p, leg(REAR_LEG, 6.4, false), lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  blob(ctx, p, 0, -34, 10.8, 11.6, .05);                       // o tronco, atrás da garupa
  blob(ctx, p, 0, -36.5, 12.6, 9.8);                           // a garupa
  muscle(ctx, p, -5.6, -35, 5.6, 7.8); muscle(ctx, p, 5.6, -35, 5.6, 7.8);
  ctx.strokeStyle = rgba(p.dark, .55); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -44.4); ctx.quadraticCurveTo(.6, -38, 0, -30.5); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .45); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-8.5, -42.8); ctx.quadraticCurveTo(0, -46.6, 8.5, -42.8); ctx.stroke();
  // a manta da sela aparece por cima da garupa, com a borda de couro
  const cloth = ctx.createLinearGradient(0, -48, 0, -40); cloth.addColorStop(0, shade(p.accent, -.1)); cloth.addColorStop(1, shade(p.accent, -.5));
  ctx.beginPath(); ctx.moveTo(-10.6, -43.2); ctx.quadraticCurveTo(0, -48.6, 10.6, -43.2); ctx.lineTo(10.2, -39.4); ctx.quadraticCurveTo(0, -43.6, -10.2, -39.4); ctx.closePath();
  ctx.fillStyle = cloth; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.strokeStyle = p.tack; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-9.6, -40); ctx.quadraticCurveTo(0, -44.1, 9.6, -40); ctx.stroke();
  // a cauda: mechas que nascem no alto da garupa e caem balançando
  for (let i = 0; i < 11; i++) {
    const sway = Math.sin(time * 2 + i * .35) * 1.6, ox = (i - 5) * .6;
    for (const [color, width] of [[EDGE, 3.2], [i % 3 ? hair.dark : hair.light, 1.9]] as const) {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(ox, -43.5); ctx.bezierCurveTo(ox * 1.6, -37, ox * 2.2 + sway, -25, ox * 2.4 + sway * 1.3, -12 - (i % 3) * 2); ctx.stroke();
    }
  }
  ctx.lineCap = "butt";
  ctx.restore();
  ctx.restore();
}

/** O cavalo de frente: andando para baixo da tela, vindo na direção de quem olha. */
export const drawWarhorseFront = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => equineFront(ctx, p, time, gait, {});

export function equineFront(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait: MountGaitState | undefined, o: EquineOptions): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT), hair = o.hair ?? { dark: p.dark, light: shade(p.dark, .3) };
  ctx.save(); ctx.scale(o.scale ?? 1, o.scale ?? 1);
  // as pernas de trás só aparecem nas laterais, mais escuras e levantando no passo oposto
  drawAxialLeg(ctx, p, leg(REAR_LEG, -8.2, true), lifts[1]);
  drawAxialLeg(ctx, p, leg(REAR_LEG, 8.2, true), lifts[0]);
  drawAxialLeg(ctx, p, leg(FRONT_LEG, -4.6, false), lifts[0]);
  drawAxialLeg(ctx, p, leg(FRONT_LEG, 4.6, false), lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  blob(ctx, p, 0, -35, 11.2, 11.8, .08);                       // o tronco, que se alarga atrás do peito
  // o pescoço: sobe da cernelha em dois ombros e afina até a nuca; a crina escapa pelos dois lados
  const neck = ctx.createLinearGradient(-10, 0, 10, 0); neck.addColorStop(0, shade(p.base, -.1)); neck.addColorStop(.42, p.light); neck.addColorStop(1, shade(p.dark, .15));
  ctx.beginPath(); ctx.moveTo(-10.4, -33); ctx.bezierCurveTo(-10.6, -42, -8, -50, -6.4, -58); ctx.lineTo(6.4, -58); ctx.bezierCurveTo(8, -50, 10.6, -42, 10.4, -33); ctx.closePath();
  ctx.fillStyle = neck; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; ctx.lineJoin = "round"; ctx.stroke();
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    const y = -56 + i * 4.2, sway = Math.sin(time * 2 + i * .8 + side) * .7;
    ctx.strokeStyle = i % 2 ? hair.dark : hair.light; ctx.lineWidth = 1.7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(side * (6.2 + i * .45), y); ctx.quadraticCurveTo(side * (9 + i * .4 + sway), y + 1.6, side * (9.8 + i * .45 + sway), y + 4.4); ctx.stroke();
  }
  ctx.lineCap = "butt";
  // o peito, mais estreito que o tronco, com a divisão no meio e a sombra de baixo
  blob(ctx, p, 0, -29.5, 9.4, 10.6);
  const under = ctx.createLinearGradient(0, -26, 0, -19); under.addColorStop(0, rgba(p.dark, 0)); under.addColorStop(1, rgba(p.dark, .45));
  ctx.fillStyle = under; ctx.beginPath(); ctx.ellipse(0, -29.5, 9.2, 10.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = rgba(p.dark, .5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(.5, -29, 0, -21); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .35); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-6, -35); ctx.quadraticCurveTo(-8, -30, -6.4, -24); ctx.stroke();
  drawHeadFront(ctx, p, time, o);
  ctx.restore();
  ctx.restore();
}

/** A cabeça de frente: crânio que afina até o focinho, orelhas em pé, olhos nos lados, narinas e o freio de couro. */
function drawHeadFront(ctx: CanvasRenderingContext2D, p: Palette, time: number, o: EquineOptions): void {
  // orelhas: duas pontas voltadas para cima e um pouco para fora, mexendo com o tempo
  for (const side of [-1, 1]) {
    const flick = Math.sin(time * 2.1 + side) * .05;
    ctx.save(); ctx.translate(side * 3.5, -56.6); ctx.rotate(side * (.2 + flick));
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.quadraticCurveTo(-2.4, -6.6, 0, -9.6); ctx.quadraticCurveTo(2.4, -6.6, 2, 0); ctx.closePath();
    ctx.fillStyle = shade(p.base, side < 0 ? -.2 : -.05); ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = rgba(p.accent, .55); ctx.beginPath(); ctx.moveTo(-.9, -1.2); ctx.quadraticCurveTo(-1, -5.4, 0, -7.4); ctx.quadraticCurveTo(1, -5.4, .9, -1.2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const head = ctx.createLinearGradient(-5, -55, 5, -37);
  head.addColorStop(0, p.light); head.addColorStop(.5, p.base); head.addColorStop(1, shade(p.dark, .12));
  ctx.beginPath(); ctx.moveTo(-5.2, -55); ctx.bezierCurveTo(-5.6, -50, -4.6, -46, -4.2, -42); ctx.bezierCurveTo(-4.4, -38.6, -3, -36.8, 0, -36.6);
  ctx.bezierCurveTo(3, -36.8, 4.4, -38.6, 4.2, -42); ctx.bezierCurveTo(4.6, -46, 5.6, -50, 5.2, -55); ctx.bezierCurveTo(2.6, -56.4, -2.6, -56.4, -5.2, -55); ctx.closePath();
  ctx.fillStyle = head; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; ctx.lineJoin = "round"; ctx.stroke();
  // o brilho do alto do nariz (a faixa clara no meio da face) e a sombra das bochechas
  const blaze = ctx.createLinearGradient(0, -55, 0, -40); blaze.addColorStop(0, rgba(GLINT, .5)); blaze.addColorStop(1, rgba(GLINT, 0));
  ctx.fillStyle = blaze; ctx.beginPath(); ctx.ellipse(0, -48, 1.5, 7, 0, 0, Math.PI * 2); ctx.fill();
  for (const side of [-1, 1]) { ctx.fillStyle = rgba(p.dark, .28); ctx.beginPath(); ctx.ellipse(side * 4, -47, 1.6, 6, side * .12, 0, Math.PI * 2); ctx.fill(); }
  // focinho mais claro, narinas e a linha da boca
  ellipse(ctx, 0, -39.4, 3.7, 2.7, shade(p.light, -.05));
  ellipse(ctx, -1.7, -40.2, .9, 1.3, shade(p.dark, -.4)); ellipse(ctx, 1.7, -40.2, .9, 1.3, shade(p.dark, -.4));
  ctx.strokeStyle = shade(p.dark, -.2); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-2.4, -37.4); ctx.quadraticCurveTo(0, -36.6, 2.4, -37.4); ctx.stroke();
  // olhos nos lados da testa, com pálpebra, íris e brilho
  const blink = Math.sin(time * .7) > .985;
  for (const side of [-1, 1]) {
    const ex = side * 4.5, ey = -51.6;
    if (blink) { ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(ex - 1.6, ey); ctx.lineTo(ex + 1.6, ey); ctx.stroke(); continue; }
    ellipse(ctx, ex, ey, 1.9, 1.6, EDGE); ellipse(ctx, ex, ey, 1.35, 1.1, p.accent); ellipse(ctx, ex, ey, .6, .85, EDGE); ellipse(ctx, ex - .4, ey - .5, .4, .35, GLINT);
  }
  if (o.bridle !== false) {
    // o freio: testeira, focinheira, as correias das bochechas e a argola do bocal
    ctx.strokeStyle = EDGE; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(-5, -53.6); ctx.quadraticCurveTo(0, -52.2, 5, -53.6); ctx.moveTo(-3.8, -42.6); ctx.quadraticCurveTo(0, -41.6, 3.8, -42.6); ctx.stroke();
    ctx.strokeStyle = p.tack; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = EDGE; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-4.8, -53.4); ctx.lineTo(-4, -42.6); ctx.moveTo(4.8, -53.4); ctx.lineTo(4, -42.6); ctx.stroke();
    ctx.strokeStyle = p.tack; ctx.lineWidth = 1.1; ctx.stroke();
    ellipse(ctx, -4, -42.4, 1.3, 1.3, "#d6bb82"); ellipse(ctx, 4, -42.4, 1.3, 1.3, "#d6bb82"); ellipse(ctx, -4.3, -42.9, .4, .4, GLINT);
  }
  if (o.horn) drawHornFront(ctx, p);
}

/** O chifre de frente: ele aponta para quem olha, então na tela desce da testa sobre o rosto, afinando até a ponta, com o espiral em faixas. */
function drawHornFront(ctx: CanvasRenderingContext2D, p: Palette): void {
  const tip = [0, -41.4] as const;
  ctx.beginPath(); ctx.moveTo(-3.4, -56); ctx.lineTo(tip[0], tip[1]); ctx.lineTo(3.4, -56); ctx.closePath();
  ctx.strokeStyle = rgba("#cfe0ff", .55); ctx.lineWidth = 3.4; ctx.lineJoin = "round"; ctx.stroke();      // o brilho em volta
  const horn = ctx.createLinearGradient(-2, -56, 2, -41); horn.addColorStop(0, "#f4f0ff"); horn.addColorStop(.5, "#ffffff"); horn.addColorStop(1, "#cfe0ff");
  ctx.fillStyle = horn; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.strokeStyle = rgba(p.dark, .55); ctx.lineWidth = .8;
  for (let i = 0; i < 5; i++) { const y = -54 + i * 2.7, w = 3 - i * .55; ctx.beginPath(); ctx.moveTo(-w, y - 1); ctx.lineTo(w, y + 1); ctx.stroke(); }
}
