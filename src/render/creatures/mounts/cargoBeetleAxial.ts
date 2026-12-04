/**
 * O Besouro de Carga visto de frente e de costas (ADR 0163). É um bicho de casco largo e baixo sobre **seis patas** abertas para fora: o casco (élitros) é a cúpula brilhante com as estrias e a
 * sutura, a cilha de couro dá a volta nele e as bolsas penduram dos dois lados. De frente: o escudo do tórax, a cabeça baixa com o **chifre vindo para quem olha** (a ponta bifurcada), os dois
 * olhos compostos, as mandíbulas em pinça e as antenas com clava. De costas: a cúpula inteira com a sutura no meio, o rolo de coberta visto pela ponta e as bolsas balançando. As patas andam em
 * **tripés** como no desenho de lado (três no ar, três no chão): cada lado tem uma perna que levanta e duas que apoiam. O cavaleiro senta onde sempre sentou (`mountRiderLift`, 19).
 */
import type { Palette } from "./geometry.ts";
import { axialLifts, drawAxialLeg, type AxialLegSpec } from "../shared/anatomy/axial.ts";
import { C, PALETTE } from "./cargoBeetle.ts";
import { GAIT_RATE } from "../shared/anatomy/quadruped.ts";
import { mountBob, type MountGaitState } from "../shared/anatomy/gait.ts";
import { ellipse, rgba, TAU } from "../../draw.ts";

const LIFT = 4;
const W = 15.5, TOP = -54;
/** As três filas de patas: x do quadril e quanto abrem. A do meio é a que mais abre, como num besouro de verdade. */
const RANKS = { front: { x: 8.4, splay: 9 }, mid: { x: 12.6, splay: 11 }, hind: { x: 9.6, splay: 8 } } as const;
type Rank = keyof typeof RANKS;
const gaitOf = (time: number, gait?: MountGaitState): { phase: number; moving: number } => ({ phase: gait ? gait.phase : time * GAIT_RATE, moving: gait ? gait.moving : 1 });
const leg = (rank: Rank, side: -1 | 1, far: boolean): AxialLegSpec => ({ x: side * RANKS[rank].x, hipY: -21, top: 5, knee: 3.6, ankle: 2.6, upper: 9, lower: 11, foot: "claw", splay: RANKS[rank].splay, far });

/** As seis patas, de trás para a frente da cena (`order`): em cada lado, a perna da frente e a de trás levantam juntas e a do meio vem com as do outro lado (tripé). */
function legs(ctx: CanvasRenderingContext2D, lifts: readonly [number, number], order: readonly Rank[]): void {
  for (const rank of order) for (const side of [-1, 1] as const) {
    const left = side < 0, up = rank === "mid" ? (left ? lifts[1] : lifts[0]) : (left ? lifts[0] : lifts[1]);
    drawAxialLeg(ctx, PALETTE, leg(rank, side, rank !== order[order.length - 1]), up);
  }
}

/** O contorno da cúpula do casco, de baixo de um lado por cima até o outro. */
function domePath(ctx: CanvasRenderingContext2D, bottom: number): void {
  ctx.beginPath(); ctx.moveTo(-W, bottom); ctx.bezierCurveTo(-W - .6, TOP + 12, -W * .55, TOP, 0, TOP); ctx.bezierCurveTo(W * .55, TOP, W + .6, TOP + 12, W, bottom); ctx.quadraticCurveTo(0, bottom + 3.4, -W, bottom); ctx.closePath();
}

/** O casco: a cúpula com a luz no alto à esquerda, as estrias que abrem do alto para os lados, a sutura no meio, o reflexo e as duas faixas de bronze rebitadas nas bordas de baixo. */
function shell(ctx: CanvasRenderingContext2D, bottom: number): void {
  const g = ctx.createLinearGradient(-W, TOP, W * .8, bottom);
  g.addColorStop(0, "#e3dca6"); g.addColorStop(.28, "#a8a164"); g.addColorStop(.64, "#625f3e"); g.addColorStop(1, C.shadow);
  ctx.fillStyle = g; ctx.strokeStyle = C.shadow; ctx.lineWidth = 2; domePath(ctx, bottom); ctx.fill(); ctx.stroke();
  ctx.save(); domePath(ctx, bottom); ctx.clip();
  for (const k of [-3, -2, -1, 1, 2, 3]) {
    ctx.strokeStyle = rgba(C.shadow, .78 - Math.abs(k) * .08); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(k * 2, TOP + 5); ctx.bezierCurveTo(k * W * .12, TOP + 14, k * W * .3, -34, k * W * .3, bottom); ctx.stroke();
    ctx.strokeStyle = rgba(C.glint, .3); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(k * 2 - .8, TOP + 5); ctx.bezierCurveTo(k * W * .12 - .8, TOP + 14, k * W * .3 - .8, -34, k * W * .3 - .8, bottom); ctx.stroke();
  }
  ctx.strokeStyle = rgba(C.shadow, .85); ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(0, TOP); ctx.lineTo(0, bottom); ctx.stroke();
  ctx.strokeStyle = rgba(C.glint, .4); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(1.3, TOP + 2); ctx.lineTo(1.3, bottom); ctx.stroke();
  ctx.save(); ctx.translate(-5, -46); ctx.rotate(-.15);
  const sheen = ctx.createRadialGradient(0, 0, 1, 0, 0, 12); sheen.addColorStop(0, rgba(C.glint, .6)); sheen.addColorStop(1, rgba(C.glint, 0));
  ctx.fillStyle = sheen; ctx.beginPath(); ctx.ellipse(0, 0, 12, 5, 0, 0, TAU); ctx.fill(); ctx.restore();
  ctx.restore();
  ctx.lineCap = "round";
  for (const s of [-1, 1]) {
    const edge = (): void => { ctx.beginPath(); ctx.moveTo(s * (W - .4), bottom - 11); ctx.quadraticCurveTo(s * (W + .6), bottom - 6, s * (W - 2.2), bottom - .6); };
    ctx.strokeStyle = C.shadow; ctx.lineWidth = 4.4; edge(); ctx.stroke(); ctx.strokeStyle = C.bronze; ctx.lineWidth = 2.8; edge(); ctx.stroke();
    for (let i = 0; i < 3; i++) { const t = .15 + i * .35, u = 1 - t, x = s * (u * u * (W - .4) + 2 * u * t * (W + .6) + t * t * (W - 2.2)), y = u * u * (bottom - 11) + 2 * u * t * (bottom - 6) + t * t * (bottom - .6); ellipse(ctx, x, y, .95, .95, C.gold); ellipse(ctx, x - .3, y - .3, .3, .3, C.glint); }
  }
  ctx.lineCap = "butt";
}

/** A cilha de couro, que de lado se vê como duas correias e de frente e de costas como um arco só por cima da cúpula, com a fivela de latão em cada lado. */
function girth(ctx: CanvasRenderingContext2D, bottom: number): void {
  const end = bottom - 6, arch = (dy: number): void => { ctx.beginPath(); ctx.moveTo(-W + .8, end + dy); ctx.bezierCurveTo(-W - .2, TOP + 13 + dy, -W * .5 - 1, TOP + 2.6 + dy, 0, TOP + 2.4 + dy); ctx.bezierCurveTo(W * .5 + 1, TOP + 2.6 + dy, W + .2, TOP + 13 + dy, W - .8, end + dy); };
  ctx.lineCap = "round"; ctx.strokeStyle = C.shadow; ctx.lineWidth = 5.4; arch(0); ctx.stroke(); ctx.strokeStyle = C.leather; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.strokeStyle = rgba(C.glint, .35); ctx.lineWidth = .7; arch(-.9); ctx.stroke();
  ctx.setLineDash([1.4, 1.4]); ctx.strokeStyle = rgba(C.bone, .4); ctx.lineWidth = .5; arch(.9); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = "butt";
  for (const s of [-1, 1]) { const bx = s * (W - 1.6), by = end - 8; ctx.fillStyle = C.shadow; ctx.fillRect(bx - 3, by - 3.6, 6, 7.2); ctx.fillStyle = C.gold; ctx.fillRect(bx - 2.2, by - 2.8, 4.4, 5.6); ctx.fillStyle = C.shadow; ctx.fillRect(bx - 1.1, by - 1.6, 2.2, 3.2); ellipse(ctx, bx - .9, by - 2, .7, .5, C.glint); }
}

/** Uma bolsa de couro pendurada de lado na cilha, vista de frente ou de trás (de perfil): a barriga que incha, a aba de cima, a correia com fivela e o pesponto. `s` é o lado da tela. */
function pouch(ctx: CanvasRenderingContext2D, x: number, y: number, s: -1 | 1, sway: number): void {
  ctx.save(); ctx.translate(x, y + sway); ctx.rotate(s * .09); ctx.scale(.9, .84);
  const g = ctx.createLinearGradient(-5, 0, 5, 0); g.addColorStop(0, s < 0 ? C.leather : C.shadow); g.addColorStop(.5, C.leather); g.addColorStop(1, s < 0 ? C.shadow : C.leather);
  ctx.fillStyle = g; ctx.strokeStyle = C.shadow; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(-3.4, -10); ctx.lineTo(3.4, -10); ctx.bezierCurveTo(6, -4, 6, 5, 3.2, 10); ctx.quadraticCurveTo(0, 12, -3.2, 10); ctx.bezierCurveTo(-6, 5, -6, -4, -3.4, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.shellDark; ctx.beginPath(); ctx.moveTo(-3.4, -10); ctx.lineTo(3.4, -10); ctx.bezierCurveTo(4.8, -7, 4.8, -4.6, 3.6, -3); ctx.quadraticCurveTo(0, -1.6, -3.6, -3); ctx.bezierCurveTo(-4.8, -4.6, -4.8, -7, -3.4, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgba(C.bone, .55); ctx.lineWidth = .6; ctx.setLineDash([1.2, 1.1]); ctx.beginPath(); ctx.moveTo(-2.8, -8.6); ctx.lineTo(2.8, -8.6); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = rgba(C.glint, .32); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(3.4 * -s, 1); ctx.quadraticCurveTo(3.8 * -s, 4, 2.4 * -s, 7.6); ctx.stroke();
  ctx.fillStyle = C.shadow; ctx.fillRect(-2.6, 1.6, 5.2, 4.4); ctx.fillStyle = C.gold; ctx.fillRect(-1.9, 2.3, 3.8, 3); ctx.fillStyle = C.shadow; ctx.fillRect(-.8, 3.2, 1.6, 1.2);
  ctx.restore();
}

function dust(ctx: CanvasRenderingContext2D, time: number): void {
  for (let i = 0; i < 9; i++) ellipse(ctx, -24 + i * 6, 3 + Math.sin(time * 1.1 + i) * 1.6, 1 + i % 3 * .6, .7, rgba(i % 2 ? C.bronze : C.shellLight, (1 - Math.abs(i - 4) / 5) * .24));
}

/** O besouro de costas: andando para cima da tela. */
export function drawBeetleRear(ctx: CanvasRenderingContext2D, _p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT), sway = (side: number): number => Math.sin(time * 1.4 + side) * .35;
  legs(ctx, lifts, ["front", "mid", "hind"]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  // a ponta do abdômen, escura, aparecendo por baixo do casco entre as patas de trás
  const belly = ctx.createLinearGradient(0, -20, 0, -10); belly.addColorStop(0, C.shellDark); belly.addColorStop(1, C.shadow);
  ctx.fillStyle = belly; ctx.strokeStyle = C.shadow; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, -14.4, 9.4, 3.8, 0, 0, TAU); ctx.fill(); ctx.stroke();
  shell(ctx, -15);
  girth(ctx, -15);
  pouch(ctx, -W - 2.6, -24, -1, sway(-1)); pouch(ctx, W + 2.6, -24, 1, sway(1));
  // o rolo de coberta amarrado em cima, visto pela ponta: o cilindro enrolado em espiral, com a corda em volta
  const roll = ctx.createRadialGradient(-1.2, -51.4, 1, 0, -50, 6); roll.addColorStop(0, C.shellLight); roll.addColorStop(.6, C.green); roll.addColorStop(1, C.shellDark);
  ctx.fillStyle = roll; ctx.strokeStyle = C.shadow; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(0, -50, 5.4, 4.8, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgba(C.bone, .75); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(1.2, -50); ctx.bezierCurveTo(1.2, -52.6, -2.6, -52.4, -2.8, -49.6); ctx.bezierCurveTo(-3, -46.8, 2.4, -46.6, 3.2, -49.6); ctx.stroke();
  ctx.strokeStyle = C.bronze; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(0, -50, 4.4, 3.9, 0, 0, TAU); ctx.stroke();
  ctx.restore();
  dust(ctx, time);
}

/** A cabeça de frente: o escudo do tórax largo, a cabeça baixa com os olhos dos lados, o chifre que sobe vindo para quem olha com a ponta bifurcada, as mandíbulas em pinça e as antenas com clava. */
function headFront(ctx: CanvasRenderingContext2D, time: number): void {
  const shield = ctx.createLinearGradient(0, -48, 0, -20); shield.addColorStop(0, C.shellLight); shield.addColorStop(.5, C.shell); shield.addColorStop(1, C.shellDark);
  ctx.fillStyle = shield; ctx.strokeStyle = C.shadow; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-14, -30); ctx.bezierCurveTo(-15, -42, -8, -47, 0, -47); ctx.bezierCurveTo(8, -47, 15, -42, 14, -30); ctx.bezierCurveTo(13, -23, 7, -21, 0, -21); ctx.bezierCurveTo(-7, -21, -13, -23, -14, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgba(C.glint, .4); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(-11, -38); ctx.quadraticCurveTo(-6, -44.4, 0, -44.4); ctx.quadraticCurveTo(6, -44.4, 11, -38); ctx.stroke();
  ctx.strokeStyle = rgba(C.shadow, .55); ctx.lineWidth = 1; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 4, -45); ctx.quadraticCurveTo(s * 9.4, -36, s * 8, -24); ctx.stroke(); }
  // as correias do peito, em V, com argolas de latão
  ctx.lineCap = "round";
  for (const s of [-1, 1]) {
    ctx.strokeStyle = C.shadow; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s * 11.4, -41); ctx.quadraticCurveTo(s * 10.4, -32, s * 6.8, -25); ctx.stroke(); ctx.strokeStyle = C.leather; ctx.lineWidth = 2.4; ctx.stroke();
    ellipse(ctx, s * 6.6, -25.4, 1.9, 1.9, C.gold); ellipse(ctx, s * 6.2, -25.9, .6, .5, C.glint);
  }
  ctx.lineCap = "butt";
  // antenas com a clava de três lâminas, abrindo para os lados
  const sway = Math.sin(time * 1.8) * .8;
  for (const s of [-1, 1]) {
    ctx.lineCap = "round"; ctx.strokeStyle = C.shadow; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(s * 6.4, -29); ctx.quadraticCurveTo(s * 10.6, -33 + sway, s * 14.4, -30.6 + sway); ctx.stroke(); ctx.strokeStyle = C.gold; ctx.lineWidth = 1.1; ctx.stroke(); ctx.lineCap = "butt";
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(s * 14.4, -30.6 + sway); ctx.rotate(s < 0 ? Math.PI + .7 - i * .55 : -.7 + i * .55); ctx.beginPath(); ctx.ellipse(2.8, 0, 3.2, 1.2, 0, 0, TAU); ctx.fillStyle = i % 2 ? C.gold : C.bronze; ctx.fill(); ctx.strokeStyle = C.shadow; ctx.lineWidth = .7; ctx.stroke(); ctx.restore(); }
  }
  // a cabeça baixa
  const g = ctx.createLinearGradient(0, -38, 0, -19); g.addColorStop(0, C.shellLight); g.addColorStop(.55, C.shell); g.addColorStop(1, C.shellDark);
  ctx.fillStyle = g; ctx.strokeStyle = C.shadow; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-8, -31); ctx.bezierCurveTo(-8.6, -36, -4, -38, 0, -38); ctx.bezierCurveTo(4, -38, 8.6, -36, 8, -31); ctx.bezierCurveTo(8, -23, 4, -19, 0, -19); ctx.bezierCurveTo(-4, -19, -8, -23, -8, -31); ctx.closePath(); ctx.fill(); ctx.stroke();
  ellipse(ctx, 0, -22.4, 4.6, 2.4, C.shellLight); ctx.strokeStyle = rgba(C.shadow, .6); ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(0, -22.4, 4.6, 2.4, 0, 0, TAU); ctx.stroke();
  // os olhos compostos, escuros e brilhantes, com as facetas
  for (const s of [-1, 1]) {
    ellipse(ctx, s * 6.6, -29.4, 3.4, 3.9, C.shadow); ellipse(ctx, s * 6.8, -29.6, 2.5, 3, C.green); ellipse(ctx, s * 6.2, -31, 1.1, 1.3, C.glint);
    ctx.strokeStyle = rgba(C.shadow, .45); ctx.lineWidth = .5; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(s * (5.6 + i * 1.1), -32); ctx.lineTo(s * (5.8 + i * 1.3), -27.4); ctx.stroke(); }
  }
  // as mandíbulas em pinça, abrindo e fechando para baixo do focinho
  ctx.lineCap = "round";
  for (const s of [-1, 1]) { ctx.strokeStyle = C.shadow; ctx.lineWidth = 3.8; ctx.beginPath(); ctx.moveTo(s * 3, -20); ctx.quadraticCurveTo(s * 8, -17.4, s * 4.6, -12.4); ctx.stroke(); ctx.strokeStyle = C.bone; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.lineCap = "butt";
  // o chifre sobe da testa vindo para cima de quem olha: grosso na base e bifurcado na ponta
  const horn = ctx.createLinearGradient(-3, 0, 3, 0); horn.addColorStop(0, C.shellLight); horn.addColorStop(.5, C.shell); horn.addColorStop(1, C.shellDark);
  ctx.fillStyle = horn; ctx.strokeStyle = C.shadow; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-3.6, -33); ctx.bezierCurveTo(-3.4, -37, -2.6, -41, -2.6, -43.4); ctx.lineTo(-5.8, -48.4); ctx.lineTo(-1, -45.4); ctx.lineTo(1, -45.4); ctx.lineTo(5.8, -48.4); ctx.lineTo(2.6, -43.4); ctx.bezierCurveTo(2.6, -41, 3.4, -37, 3.6, -33); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgba(C.glint, .5); ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(-1.8, -34); ctx.quadraticCurveTo(-1.4, -38, -1.4, -42.6); ctx.stroke();
}

/** O besouro de frente: andando para baixo da tela, vindo na direção de quem olha. */
export function drawBeetleFront(ctx: CanvasRenderingContext2D, _p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT), sway = (side: number): number => Math.sin(time * 1.4 + side) * .35;
  legs(ctx, lifts, ["hind", "mid", "front"]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  shell(ctx, -26);
  girth(ctx, -26);
  pouch(ctx, -W - 2.6, -26, -1, sway(-1)); pouch(ctx, W + 2.6, -26, 1, sway(1));
  headFront(ctx, time);
  ctx.restore();
  dust(ctx, time);
}
