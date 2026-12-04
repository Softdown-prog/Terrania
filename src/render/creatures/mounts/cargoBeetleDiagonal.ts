/**
 * O Besouro de Carga em três quartos (ADR 0173): para a direita e para baixo (vem de frente e de lado) ou para a direita e para cima (de costas e de lado). Não cabe no molde `quarter.ts`
 * (que tem quatro patas e um tronco de bicho de pelo), então é desenhado aqui com as peças do kit: **seis patas** no chão inclinado do molde (`quarterGround`), em tripés (três no ar,
 * três no chão), a cúpula do casco inclinada junto com o corpo (estrias, sutura, reflexo e a faixa de bronze rebitada), as duas cilhas de couro, a bolsa de perto, o rolo de coberta e a
 * cabeça do desenho de lado (com o chifre bifurcado e as antenas), girada e encurtada.
 */
import type { Palette } from "./geometry.ts";
import { axialLifts, drawAxialLeg, type AxialLegSpec } from "../shared/anatomy/axial.ts";
import { GAIT_RATE } from "../shared/anatomy/quadruped.ts";
import { quarterGround } from "../shared/anatomy/quarter.ts";
import { mountBob, type MountGaitState } from "../shared/anatomy/gait.ts";
import { C, PALETTE, drawCargoBeetleHead } from "./cargoBeetle.ts";
import { ellipse, rgba, TAU } from "../../draw.ts";

const LIFT = 4;
/** Distância entre as filas de patas ao longo do corpo e o quanto o quadril fica para cada lado. */
const REACH = 13, SPREAD = 6;
/** As três filas de patas, de trás para a frente: onde ficam ao longo do corpo e o quanto abrem para fora. A do meio é a que mais abre. */
const RANKS = [{ u: -REACH, splay: 8 }, { u: 0, splay: 10 }, { u: REACH, splay: 8 }] as const;
/** A cúpula: meia largura, altura do alto até a linha da borda, onde fica o centro e a inclinação com o corpo (positiva de frente, negativa de costas). */
const DOME = { rx: 25, ry: 28, drop: 8, x: -1, y: -24, tilt: .28 } as const;

const legSpec = (x: number, splay: number, far: boolean): AxialLegSpec => ({ x, hipY: -21, top: 5, knee: 3.6, ankle: 2.6, upper: 9, lower: 11, foot: "claw", splay, far });

/** Três patas de um lado (de trás para a frente), cada uma no seu ponto do chão; `lifts[0]` levanta a de trás e a da frente do lado de longe e a do meio do lado de perto, e `lifts[1]` o contrário (tripé). */
function legs(ctx: CanvasRenderingContext2D, s: 1 | -1, side: -1 | 1, lifts: readonly [number, number]): void {
  RANKS.forEach((rank, i) => {
    const [x, y] = quarterGround(s, rank.u, side * SPREAD), mid = i === 1, up = (side < 0) === mid ? lifts[1] : lifts[0];
    ctx.save(); ctx.translate(0, y);
    drawAxialLeg(ctx, PALETTE, legSpec(x, rank.splay, side < 0), up);
    ctx.restore();
  });
}

/** O contorno da cúpula, no sistema de coordenadas dela (inclinado): do alto de uma borda por cima até a outra e a curva da borda de baixo. */
function domePath(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath(); ctx.ellipse(0, 0, DOME.rx, DOME.ry, 0, Math.PI, TAU); ctx.quadraticCurveTo(0, DOME.drop * 2, -DOME.rx, 0); ctx.closePath();
}

/** O casco em três quartos: o ventre escuro por baixo, e a cúpula inclinada com o corpo, a luz no alto à esquerda, as estrias que correm ao longo, a sutura, o reflexo e a faixa de bronze rebitada na borda. */
function shell(ctx: CanvasRenderingContext2D, s: 1 | -1): void {
  const belly = ctx.createLinearGradient(0, -22, 0, -10); belly.addColorStop(0, C.shellDark); belly.addColorStop(1, C.shadow);
  ctx.fillStyle = belly; ctx.strokeStyle = C.shadow; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(DOME.x, -17, 22, 6.4, s * DOME.tilt, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.translate(DOME.x, DOME.y); ctx.rotate(s * DOME.tilt);
  const g = ctx.createLinearGradient(-DOME.rx, -DOME.ry, DOME.rx * .8, DOME.drop);
  g.addColorStop(0, "#e3dca6"); g.addColorStop(.28, "#a8a164"); g.addColorStop(.64, "#625f3e"); g.addColorStop(1, C.shadow);
  ctx.fillStyle = g; ctx.strokeStyle = C.shadow; ctx.lineWidth = 2; domePath(ctx); ctx.fill(); ctx.stroke();
  ctx.save(); domePath(ctx); ctx.clip();
  for (let k = 1; k <= 4; k++) {
    const y = -DOME.ry + k * 6.2;
    ctx.strokeStyle = rgba(C.shadow, .78 - k * .06); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-DOME.rx + k, y + 9); ctx.bezierCurveTo(-14, y - 3, 8, y - 5, DOME.rx - k, y + 7); ctx.stroke();
    ctx.strokeStyle = rgba(C.glint, .3); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-DOME.rx + k, y + 8); ctx.bezierCurveTo(-14, y - 4, 8, y - 6, DOME.rx - k, y + 6); ctx.stroke();
  }
  ctx.strokeStyle = rgba(C.shadow, .85); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-DOME.rx + 1, -4); ctx.quadraticCurveTo(0, -DOME.ry + 2, DOME.rx - 1, -6); ctx.stroke();
  ctx.save(); ctx.translate(-6, -20); ctx.rotate(-.15);
  const sheen = ctx.createRadialGradient(0, 0, 1, 0, 0, 12); sheen.addColorStop(0, rgba(C.glint, .6)); sheen.addColorStop(1, rgba(C.glint, 0));
  ctx.fillStyle = sheen; ctx.beginPath(); ctx.ellipse(0, 0, 12, 5, 0, 0, TAU); ctx.fill(); ctx.restore();
  ctx.restore();
  // a faixa de bronze na borda de baixo, com cinco rebites
  const edge = (): void => { ctx.beginPath(); ctx.moveTo(-DOME.rx + 1.4, 0); ctx.quadraticCurveTo(0, DOME.drop * 2 - .6, DOME.rx - 1.4, 0); };
  ctx.lineCap = "round"; ctx.strokeStyle = C.shadow; ctx.lineWidth = 4.4; edge(); ctx.stroke(); ctx.strokeStyle = C.bronze; ctx.lineWidth = 2.8; edge(); ctx.stroke(); ctx.lineCap = "butt";
  for (let i = 0; i < 5; i++) {
    const t = .1 + i * .2, u = 1 - t, x = (t * t - u * u) * (DOME.rx - 1.4), y = 2 * u * t * (DOME.drop * 2 - .6);
    ellipse(ctx, x, y, .9, .9, C.gold); ellipse(ctx, x - .3, y - .3, .3, .3, C.glint);
  }
  // as duas cilhas de couro que dão a volta na cúpula, cada uma com a fivela de latão
  for (const [x, lean] of [[-10, -1.5], [9, 2.4]] as const) {
    ctx.lineCap = "round"; ctx.strokeStyle = C.shadow; ctx.lineWidth = 5.4; ctx.beginPath(); ctx.moveTo(x, -DOME.ry + 2); ctx.bezierCurveTo(x + lean, -14, x + lean * 1.4, -4, x + lean * .4, DOME.drop - .6); ctx.stroke();
    ctx.strokeStyle = C.leather; ctx.lineWidth = 3.4; ctx.stroke(); ctx.lineCap = "butt";
    const bx = x + lean * 1.1, by = -6; ctx.fillStyle = C.shadow; ctx.fillRect(bx - 3, by - 3.6, 6, 7.2); ctx.fillStyle = C.gold; ctx.fillRect(bx - 2.2, by - 2.8, 4.4, 5.6); ellipse(ctx, bx - .9, by - 2, .7, .5, C.glint);
  }
  // o rolo de coberta amarrado atrás: um cilindro verde com a ponta enrolada e duas cordas
  const rg = ctx.createLinearGradient(0, -4.4, 0, 4.4); rg.addColorStop(0, C.shellLight); rg.addColorStop(.5, C.green); rg.addColorStop(1, C.shellDark);
  ctx.save(); ctx.translate(-DOME.rx + 7, -9); ctx.rotate(-.5);
  ctx.fillStyle = rg; ctx.strokeStyle = C.shadow; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-8, -3.6); ctx.lineTo(8, -3.6); ctx.quadraticCurveTo(10.6, 0, 8, 3.6); ctx.lineTo(-8, 3.6); ctx.quadraticCurveTo(-10.6, 0, -8, -3.6); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const cx of [-3, 3.4]) { ctx.strokeStyle = C.shadow; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx, -3.8); ctx.lineTo(cx, 3.8); ctx.stroke(); ctx.strokeStyle = C.bronze; ctx.lineWidth = 1.2; ctx.stroke(); }
  ctx.restore();
  ctx.restore();
}

/** Uma bolsa de couro de perto, pendurada na cilha: a barriga redonda com a aba de cima mais escura, a correia com a fivela de latão; inclinada um pouco para fora e balançando de leve. */
function pouch(ctx: CanvasRenderingContext2D, x: number, y: number, sway: number): void {
  ctx.save(); ctx.translate(x, y + sway); ctx.rotate(.09); ctx.scale(.9, .84);
  const g = ctx.createLinearGradient(-5, 0, 5, 0); g.addColorStop(0, C.shadow); g.addColorStop(1, C.leather);
  ctx.fillStyle = g; ctx.strokeStyle = C.shadow; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(0, 0, 5.4, 10.4, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.shellDark; ctx.beginPath(); ctx.ellipse(0, -5, 5, 4.6, 0, Math.PI, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.shadow; ctx.fillRect(-2.6, 1.6, 5.2, 4.4); ctx.fillStyle = C.gold; ctx.fillRect(-1.9, 2.3, 3.8, 3);
  ctx.restore();
}

/** A cabeça e o escudo do tórax do desenho de lado, girados e encurtados em volta do pescoço: de frente o chifre vem para quem olha; de costas se afastam, menores, por trás da cúpula. */
function head(ctx: CanvasRenderingContext2D, time: number, s: 1 | -1): void {
  ctx.save();
  if (s > 0) { ctx.translate(20, -27); ctx.rotate(.4); ctx.scale(.84, .94); }
  else { ctx.translate(21, -33); ctx.rotate(-.4); ctx.scale(.78, .86); }
  ctx.translate(-24, 31);
  drawCargoBeetleHead(ctx, time);
  ctx.restore();
}

/** O besouro em três quartos, olhando para a direita: `s` é +1 vindo para baixo (de frente) e −1 indo para cima (de costas). */
function drawBeetleQuarter(ctx: CanvasRenderingContext2D, time: number, gait: MountGaitState | undefined, s: 1 | -1): void {
  const phase = gait ? gait.phase : time * GAIT_RATE, moving = gait ? gait.moving : 1, lifts = axialLifts(phase, moving, LIFT);
  legs(ctx, s, -1, lifts);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  if (s < 0) head(ctx, time, s);
  shell(ctx, s);
  if (s > 0) head(ctx, time, s);
  const sway = Math.sin(time * 1.4) * .35;
  for (const u of [-9, 9]) { const [x, y] = quarterGround(s, u, 11); pouch(ctx, x, y - 13, sway); }
  ctx.restore();
  legs(ctx, s, 1, lifts);
}

/** O besouro vindo para a direita e para baixo da tela. */
export const drawBeetleFrontQuarter = (ctx: CanvasRenderingContext2D, _p: Palette, time: number, gait?: MountGaitState): void => drawBeetleQuarter(ctx, time, gait, 1);
/** O besouro indo para a direita e para cima da tela. */
export const drawBeetleRearQuarter = (ctx: CanvasRenderingContext2D, _p: Palette, time: number, gait?: MountGaitState): void => drawBeetleQuarter(ctx, time, gait, -1);
