/**
 * O Hipocampo das Marés visto de frente e de costas (ADR 0164). Não tem pernas: flutua, e no lugar das patas batem as **duas nadadeiras peitorais**, uma de cada lado e alternadas (a de um lado
 * sobe quando a do outro desce, como as patas das outras). O corpo é o do desenho de lado visto na ponta: o tronco escamado com a barriga clara e as guelras no peito. De frente: o pescoço sobe
 * até a cabeça de cavalo vista de frente, com o focinho arredondado vindo para quem olha, o olho de cada lado, as duas orelhas-nadadeira, a crista de cinco raios, o opérculo na bochecha e os
 * dois bigodes que balançam sob o queixo. De costas: a nuca com a fileira de espinhos, as três nadadeiras dorsais em fila e a **cauda de anéis** que desce enrolando, com o leque na ponta. O
 * cavaleiro senta onde sempre sentou (`mountRiderLift`, 19) e o lombo sobe e desce com a batida.
 */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import { GAIT_RATE } from "../shared/anatomy/quadruped.ts";
import { mountBob, type MountGaitState } from "../shared/anatomy/gait.ts";
import { ellipse, rgba, shade, TAU } from "../../draw.ts";

const gaitOf = (time: number, gait?: MountGaitState): { phase: number; moving: number } => ({ phase: gait ? gait.phase : time * GAIT_RATE, moving: gait ? gait.moving : 1 });
/** A batida das duas peitorais: cada uma tem a sua ondulação de parada e, andando, sobe e desce em oposição à do outro lado (`side` −1 esquerda da tela, 1 direita). */
const beatOf = (time: number, phase: number, moving: number, side: -1 | 1): number => Math.sin(time * 2.4 + (side < 0 ? 0 : 1.2)) * 2 - side * Math.cos(phase) * moving * 3;

/** O tronco escamado visto na ponta: o degradê claro no alto, as escamas em arcos, a barriga clara embaixo e o brilho no ombro. */
function trunk(ctx: CanvasRenderingContext2D, p: Palette, rx: number): void {
  const g = ctx.createLinearGradient(0, -43, 0, -9); g.addColorStop(0, p.light); g.addColorStop(.4, p.base); g.addColorStop(1, shade(p.dark, .05));
  ctx.beginPath(); ctx.ellipse(0, -26, rx, 17, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -26, rx, 17, 0, 0, TAU); ctx.clip();
  for (let row = 0; row < 7; row++) for (let col = 0; col < 9; col++) {
    ctx.strokeStyle = rgba(row < 3 ? p.light : p.dark, row < 3 ? .5 : .4); ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(-rx + 1.4 + col * (rx * 2 - 2) / 8 + (row % 2) * 1.6, -42 + row * 4.6, 2.3, 0, Math.PI); ctx.stroke();
  }
  const belly = ctx.createLinearGradient(0, -22, 0, -9); belly.addColorStop(0, rgba(p.accent, 0)); belly.addColorStop(1, rgba(p.accent, .6)); ctx.fillStyle = belly; ctx.fillRect(-rx, -22, rx * 2, 14);
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, -26, rx, 17, 0, 0, TAU); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .5); ctx.lineWidth = .9; ctx.beginPath(); ctx.arc(0, -26, rx - 2.4, Math.PI * 1.12, Math.PI * 1.5); ctx.stroke();
}

/** Uma nadadeira peitoral que bate para o lado e para baixo, com os raios; `beat` a abre e fecha. */
function pectoral(ctx: CanvasRenderingContext2D, p: Palette, x: number, side: -1 | 1, beat: number): void {
  ctx.save(); ctx.translate(x, -24); ctx.scale(side, 1); ctx.rotate(.35 + beat * .05);
  const pg = ctx.createLinearGradient(0, 0, 14, 10); pg.addColorStop(0, rgba(p.light, .95)); pg.addColorStop(1, rgba(p.accent, .7));
  ctx.fillStyle = pg; ctx.strokeStyle = EDGE; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -3, 17, 8 + beat); ctx.quadraticCurveTo(8, 11, 0, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .6); ctx.lineWidth = .55; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.moveTo(1, 1.4); ctx.lineTo(8 + j * 3, 1 + j * 2.5 + beat * .5); ctx.stroke(); }
  ctx.restore();
}

/** Uma nadadeira dorsal vista de frente ou de trás: leque de raios que ondula. `tilt` a abre para o lado. */
function dorsal(ctx: CanvasRenderingContext2D, p: Palette, x: number, y: number, scale: number, tilt: number, flutter: number): void {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(scale, scale);
  const g = ctx.createLinearGradient(0, -16, 0, 6); g.addColorStop(0, rgba(p.light, .9)); g.addColorStop(1, rgba(p.accent, .75));
  ctx.fillStyle = g; ctx.strokeStyle = EDGE; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(-7, 5); ctx.quadraticCurveTo(-7, -14 + flutter, 0, -16 + flutter); ctx.quadraticCurveTo(7, -14 + flutter, 7, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .6); ctx.lineWidth = .6; for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(-4.8 + j * 2.4, -11 + flutter + (j % 2)); ctx.stroke(); }
  ctx.restore();
}

/** As duas orelhas-nadadeira, abrindo para cima e para os lados da cabeça, e a crista de cinco raios entre elas: tudo ondula devagar. */
function topFins(ctx: CanvasRenderingContext2D, p: Palette, time: number): void {
  for (const s of [-1, 1]) {
    const w = Math.sin(time * 2 + s) * .9;
    ctx.beginPath(); ctx.moveTo(s * 3.4, -5); ctx.quadraticCurveTo(s * 11, -7 + w, s * 14.6, -16 + w); ctx.quadraticCurveTo(s * 8.6, -11.6, s * 5.6, -9.6); ctx.quadraticCurveTo(s * 4.4, -8, s * 3.4, -5); ctx.closePath();
    ctx.fillStyle = shade(p.accent, s < 0 ? -.2 : 0); ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.lineJoin = "round"; ctx.stroke();
    ctx.strokeStyle = rgba(GLINT, .55); ctx.lineWidth = .55; for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(s * 4, -6.4); ctx.lineTo(s * (9 + j * 2.2), -9.4 - j * 2.4 + w); ctx.stroke(); }
  }
  const tips: Array<[number, number]> = []; for (let i = 0; i < 5; i++) tips.push([-4.8 + i * 2.4 + Math.sin(time * 2.4 + i) * .6, -13 - (i % 2) * 1.8]);
  const web = ctx.createLinearGradient(0, -14, 0, -5); web.addColorStop(0, rgba(p.light, .88)); web.addColorStop(1, rgba(p.accent, .7));
  ctx.beginPath(); ctx.moveTo(-5.6, -5); tips.forEach(([x, y], i) => { const [px, py] = i ? tips[i - 1]! : [-5.6, -5]; ctx.quadraticCurveTo((px + x) / 2 - .4, (py + y) / 2 + 2.4, x, y); }); ctx.lineTo(5.6, -5); ctx.closePath();
  ctx.fillStyle = web; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = .8; ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .65); ctx.lineWidth = .6; tips.forEach(([x, y], i) => { ctx.beginPath(); ctx.moveTo(-4 + i * 2, -5.6); ctx.lineTo(x, y + 1); ctx.stroke(); });
}

/** A cabeça de frente: crânio largo no alto e afinando até o focinho redondo, olhos de cada lado com sobrancelha e pálpebra, narinas, boca, opérculo na bochecha e os bigodes que balançam. */
function headFront(ctx: CanvasRenderingContext2D, p: Palette, time: number): void {
  ctx.save(); ctx.translate(0, -50);
  topFins(ctx, p, time);
  const skull = (): void => { ctx.beginPath(); ctx.moveTo(-7, -3); ctx.bezierCurveTo(-7, -9, -3, -10.4, 0, -10.4); ctx.bezierCurveTo(3, -10.4, 7, -9, 7, -3); ctx.bezierCurveTo(7.4, 2, 6, 6, 4.4, 9); ctx.bezierCurveTo(3.6, 12.6, -3.6, 12.6, -4.4, 9); ctx.bezierCurveTo(-6, 6, -7.4, 2, -7, -3); ctx.closePath(); };
  const g = ctx.createLinearGradient(-6, -10, 6, 12); g.addColorStop(0, p.light); g.addColorStop(.5, p.base); g.addColorStop(1, shade(p.dark, .1));
  skull(); ctx.fillStyle = g; ctx.fill();
  ctx.save(); skull(); ctx.clip();
  ctx.strokeStyle = rgba(p.dark, .4); ctx.lineWidth = .7; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { ctx.beginPath(); ctx.arc(-4.8 + c * 3.2 + r * 1.6, 1.4 + r * 2.4, 1.7, 0, Math.PI); ctx.stroke(); }
  ellipse(ctx, 0, 7.8, 4.4, 4, rgba(p.light, .45));
  ctx.restore();
  skull(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1.3; ctx.lineJoin = "round"; ctx.stroke();
  ctx.lineCap = "round";
  for (const s of [-1, 1]) {
    ctx.strokeStyle = rgba(p.dark, .65); ctx.lineWidth = .9; ctx.beginPath(); ctx.arc(s * 6.6, 3.4, 4.4, s < 0 ? Math.PI - .95 : -.95, s < 0 ? Math.PI + .95 : .95); ctx.stroke();
    ctx.strokeStyle = EDGE; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(s * 2.4, -7); ctx.quadraticCurveTo(s * 5.4, -8.6, s * 7.6, -5.4); ctx.stroke();
    ellipse(ctx, s * 5.2, -3.4, 2.6, 2.8, EDGE); ellipse(ctx, s * 5.1, -3.5, 1.9, 2.1, p.accent); ellipse(ctx, s * 5.2, -3.5, .8, 1.5, EDGE); ellipse(ctx, s * 4.6, -4.4, .6, .55, GLINT);
    ctx.strokeStyle = rgba(EDGE, .85); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(s * 2.8, -5.4); ctx.quadraticCurveTo(s * 5.2, -6.8, s * 7.4, -4.4); ctx.stroke();
    ellipse(ctx, s * 2.2, 8.6, 1.3, .9, shade(p.dark, -.4));
    const sway = Math.sin(time * 2.2 + s * 1.3) * 1.2; ctx.strokeStyle = s < 0 ? shade(p.dark, -.1) : p.accent; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(s * 2.6, 12); ctx.quadraticCurveTo(s * 3.6, 15.4, s * 3 + sway, 18.6); ctx.stroke();
  }
  ctx.strokeStyle = shade(p.dark, -.2); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-3.4, 10.6); ctx.quadraticCurveTo(0, 11.2, 3.4, 10.6); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .5); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, 2); ctx.stroke(); ctx.lineCap = "butt";
  ctx.restore();
}

/** As guelras no peito: quatro riscos de cada lado do pescoço, alternando escuro e dourado. */
function gills(ctx: CanvasRenderingContext2D, p: Palette): void {
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { ctx.strokeStyle = i % 2 ? p.dark : rgba(p.accent, .9); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(s * (9.4 + i * .6), -35 + i * 2.6); ctx.quadraticCurveTo(s * (7 + i * .6), -33.4 + i * 2.6, s * (4.6 + i * .6), -34.6 + i * 2.6); ctx.stroke(); }
}

/** As bolhas que sobem em volta do bicho (as do desenho de lado). */
function bubbles(ctx: CanvasRenderingContext2D, time: number): void {
  for (let i = 0; i < 10; i++) { const x = -27 + i * 6, y = -45 + (i % 4) * 8 + Math.sin(time * 1.5 + i) * 2; ctx.strokeStyle = rgba(GLINT, .2 + i % 3 * .2); ctx.lineWidth = .75; ctx.beginPath(); ctx.arc(x, y, 1 + i % 3 * .7, 0, TAU); ctx.stroke(); }
}

/** O hipocampo de frente: vindo na direção de quem olha, com o pescoço subindo até a cabeça. */
export function drawHippocampusFront(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), flutter = Math.sin(time * 2.6) * 1.8;
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  pectoral(ctx, p, -11.6, -1, beatOf(time, phase, moving, -1)); pectoral(ctx, p, 11.6, 1, beatOf(time, phase, moving, 1));   // as peitorais nascem por trás do tronco
  dorsal(ctx, p, -10.6, -41, .7, -.5, flutter); dorsal(ctx, p, 10.6, -41, .7, .5, -flutter);   // as dorsais aparecem por trás dos ombros
  trunk(ctx, p, 14);
  // o pescoço sobe do peito até a cabeça, afinando
  const neck = ctx.createLinearGradient(-9, 0, 9, 0); neck.addColorStop(0, shade(p.dark, .1)); neck.addColorStop(.35, p.light); neck.addColorStop(1, p.base);
  ctx.fillStyle = neck; ctx.beginPath(); ctx.moveTo(-10, -30); ctx.bezierCurveTo(-9, -38, -6.6, -42, -6.2, -50); ctx.lineTo(6.2, -50); ctx.bezierCurveTo(6.6, -42, 9, -38, 10, -30); ctx.quadraticCurveTo(0, -24, -10, -30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 10, -30); ctx.bezierCurveTo(s * 9, -38, s * 6.6, -42, s * 6.2, -50); ctx.stroke(); }
  gills(ctx, p);
  headFront(ctx, p, time);
  ctx.restore();
  bubbles(ctx, time);
}

/** A cauda de anéis que desce do traseiro para a água, enrolando para o lado e balançando, com o leque de três lóbulos na ponta. */
function tail(ctx: CanvasRenderingContext2D, p: Palette, time: number): void {
  const curl = Math.sin(time * 1.8) * 2, pts: Array<readonly [number, number, number]> = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([Math.sin(t * Math.PI * 1.3) * 7 + curl * t, -14 + t * 14, 6.6 - t * 4.4]); }
  for (const [x, y, r] of pts) {
    const g = ctx.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r * 1.1); g.addColorStop(0, p.light); g.addColorStop(.6, p.base); g.addColorStop(1, p.dark);
    ctx.fillStyle = g; ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = rgba(p.accent, .6); ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(x, y, r * .6, Math.PI * .9, Math.PI * 1.9); ctx.stroke();
  }
  const [lx, ly] = pts[pts.length - 1]!;
  for (let k = -1; k <= 1; k++) { ctx.save(); ctx.translate(lx, ly); ctx.rotate(k * .55 + curl * .03); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-2.4, 4, 0, 8); ctx.quadraticCurveTo(2.4, 4, 0, 0); ctx.fillStyle = k ? p.accent : p.light; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = .7; ctx.stroke(); ctx.restore(); }
}

/** O hipocampo de costas: andando para cima da tela, com a cauda de anéis embaixo e a nuca em cima. */
export function drawHippocampusRear(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void {
  const { phase, moving } = gaitOf(time, gait), flutter = Math.sin(time * 2.6) * 1.8;
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  tail(ctx, p, time);
  // a nuca por trás do dorso: o pescoço, as orelhas-nadadeira, a crista e a fileira de espinhos da crina que desce até o dorso
  ctx.save(); ctx.translate(0, -54);
  topFins(ctx, p, time);
  const nape = ctx.createLinearGradient(0, -6, 0, 12); nape.addColorStop(0, p.light); nape.addColorStop(1, p.base);
  ctx.fillStyle = nape; ctx.strokeStyle = EDGE; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, 0, 6.8, 7.2, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = shade(p.accent, -.1); ctx.strokeStyle = EDGE; ctx.lineWidth = .8;
  for (let i = 0; i < 5; i++) { const y = 3 + i * 2.8, sway = Math.sin(time * 2.4 + i) * .5; ctx.beginPath(); ctx.moveTo(-2.4 + sway, y); ctx.lineTo(sway, y + 3.6); ctx.lineTo(2.4 + sway, y); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  pectoral(ctx, p, -12.4, -1, beatOf(time, phase, moving, -1)); pectoral(ctx, p, 12.4, 1, beatOf(time, phase, moving, 1));   // as peitorais nascem por trás do tronco
  dorsal(ctx, p, -4.4, -43, .8, -.3, flutter); dorsal(ctx, p, 4.4, -43, .8, .3, -flutter); dorsal(ctx, p, 0, -42, .9, 0, flutter);   // as três dorsais abertas em leque, vistas de trás, com a base escondida no dorso
  trunk(ctx, p, 14.5);
  ctx.restore();
  bubbles(ctx, time);
}
