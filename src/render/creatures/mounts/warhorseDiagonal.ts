/**
 * O Cavalo de Batalha em três quartos (ADR 0165), para quando o herói anda na diagonal: para a direita e para baixo (o cavalo vem de frente e de lado) ou para a direita e para
 * cima (de costas e de lado). Sempre desenhado olhando para a direita; a cena o espelha quando o herói vai para a esquerda, como na vista de lado.
 * O eixo do corpo na tela é (.8, ±.35): cada ponto do chão (ao longo `u`, de lado `v`) vira um ponto da tela. As quatro pernas usam o kit de frente e de costas, cada uma
 * no seu ponto do chão; as do lado de longe são mais escuras e saem atrás do tronco. A sela é a do cavalo, mais estreita pela perspectiva.
 */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import { drawEquineHead } from "./equineHead.ts";
import { drawMane, drawNeck, type NeckSpec } from "./neck.ts";
import { drawSaddle } from "./saddle.ts";
import { WARHORSE_BODY } from "./warhorse.ts";
import { axialBlob as blob, axialLifts, axialMuscle as muscle, drawAxialLeg, type AxialLegSpec } from "../shared/anatomy/axial.ts";
import { GAIT_RATE } from "../shared/anatomy/quadruped.ts";
import { mountBob, type MountGaitState } from "../shared/anatomy/gait.ts";
import { rgba, shade } from "../../draw.ts";

const LIFT = 5.5;
const REAR_LEG = { hipY: -30, top: 10, knee: 5.4, ankle: 3.2, upper: 15.5, lower: 15, foot: "hoof", splay: .5 } as const;
const FRONT_LEG = { hipY: -30, top: 8, knee: 4.6, ankle: 3, upper: 15, lower: 15, foot: "hoof", splay: .35 } as const;
/** A distância dos pares de pernas ao centro do corpo (ao longo) e de cada lado (de lado). */
const REACH = 14.5, SPREAD = 5;
/** O quanto a sela encolhe na largura: ela é vista de viés. */
const SADDLE_SQUEEZE = .78;

/** Onde um ponto do chão cai na tela: `u` ao longo do corpo (positivo, para a cabeça), `v` de lado (positivo, para o lado de quem olha) e `s` +1 de frente, −1 de costas. */
const ground = (s: 1 | -1, u: number, v: number): readonly [number, number] => [u * .8 - s * v * .3, s * u * .35 + v * .55];

const gaitOf = (time: number, gait?: MountGaitState): { phase: number; moving: number } => ({ phase: gait ? gait.phase : time * GAIT_RATE, moving: gait ? gait.moving : 1 });

/** O cavalo vindo para a direita e para baixo da tela. */
export const drawWarhorseFrontQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => quarter(ctx, p, time, gait, 1);
/** O cavalo indo para a direita e para cima da tela. */
export const drawWarhorseRearQuarter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => quarter(ctx, p, time, gait, -1);

function leg(ctx: CanvasRenderingContext2D, p: Palette, base: typeof REAR_LEG | typeof FRONT_LEG, s: 1 | -1, u: number, v: number, lift: number): void {
  const [x, y] = ground(s, u, v);
  ctx.save(); ctx.translate(0, y);
  drawAxialLeg(ctx, p, { ...base, x, far: v < 0 } satisfies AxialLegSpec, lift);
  ctx.restore();
}

function quarter(ctx: CanvasRenderingContext2D, p: Palette, time: number, gait: MountGaitState | undefined, s: 1 | -1): void {
  const { phase, moving } = gaitOf(time, gait), lifts = axialLifts(phase, moving, LIFT);
  // a cauda nasce no alto da garupa (atrás do tronco de frente; por cima dele de costas, onde a garupa está perto de quem olha)
  const tail = (): void => tailStrands(ctx, p, time, s);
  if (s > 0) tail();
  // as pernas do lado de longe, atrás do tronco
  leg(ctx, p, REAR_LEG, s, -REACH, -SPREAD, lifts[0]);
  leg(ctx, p, FRONT_LEG, s, REACH, -SPREAD, lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  if (s < 0) headAndNeck(ctx, p, time, s);
  body(ctx, p, s);
  if (s > 0) headAndNeck(ctx, p, time, s);
  saddle(ctx, p);
  ctx.restore();
  // as do lado de perto, por cima do tronco
  leg(ctx, p, REAR_LEG, s, -REACH, SPREAD, lifts[1]);
  leg(ctx, p, FRONT_LEG, s, REACH, SPREAD, lifts[0]);
  if (s < 0) tail();
}

/** O tronco: a garupa, o dorso e o peito como três volumes ligados, o do lado de quem olha maior (perspectiva). */
function body(ctx: CanvasRenderingContext2D, p: Palette, s: 1 | -1): void {
  const [rx, ry] = ground(s, -REACH * .8, 0), [fx, fy] = ground(s, REACH * .8, 0);
  const near = s > 0 ? 1 : 1.12, far = s > 0 ? 1.1 : .9;
  ctx.save(); ctx.translate(-1, -35); ctx.rotate(s * .3);
  blob(ctx, p, 0, 0, 19, 11.4, .05);                                       // o dorso, que liga a garupa ao peito
  ctx.restore();
  blob(ctx, p, rx - 1, ry - 36.5, 11.6 * near, 12 * near);                 // a garupa
  muscle(ctx, p, rx + 1, ry - 35, 6 * near, 8 * near);
  blob(ctx, p, fx + 1, fy - 35.5, 10 * far, 12.4 * far);                   // o peito
  muscle(ctx, p, fx + 2.4, fy - 34.5, 5.2 * far, 7.6 * far);
  // a linha do dorso e o brilho da luz de cima
  ctx.strokeStyle = rgba(GLINT, .4); ctx.lineWidth = .9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(rx + 1, ry - 46.4); ctx.quadraticCurveTo(0, -48.4 + s * 0, fx - 2, fy - 45.6); ctx.stroke();
  ctx.lineCap = "butt";
  // a barriga: sombra no lado de perto, onde o tronco vira para baixo
  const belly = ctx.createLinearGradient(0, -30, 0, -22);
  belly.addColorStop(0, rgba(p.dark, 0)); belly.addColorStop(1, rgba(p.dark, .4));
  ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(0, -31, 17.5, 8, s * .3, 0, Math.PI); ctx.fill();
}

/** O pescoço, a crina e a cabeça. De frente, a cabeça vira para quem olha (focinho para baixo e para a direita); de costas, só se vê a nuca e a orelha do lado de longe. */
function headAndNeck(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  const neck: NeckSpec = s > 0
    ? { baseX: 9, baseY: -36, baseWidth: 16, topX: 20, topY: -58, topWidth: 8, arch: 2.2 }
    : { baseX: 11, baseY: -41, baseWidth: 14, topX: 21, topY: -62, topWidth: 7.5, arch: 2 };
  if (s > 0) {
    drawNeck(ctx, p, neck);
    drawMane(ctx, p, neck, time, 15, 9);
    ctx.save(); ctx.translate(20.5, -57.5); ctx.rotate(.5); ctx.scale(.84, .96); ctx.translate(-20.5, 57.5);
    drawEquineHead(ctx, p, { x: 20.5, y: -57.5, time });
    ctx.restore();
  } else {
    ctx.save(); ctx.translate(21, -62); ctx.rotate(-.6); ctx.scale(.8, .86); ctx.translate(-21, 62);
    drawEquineHead(ctx, p, { x: 21, y: -62, time });
    ctx.restore();
    drawNeck(ctx, p, neck);
    drawMane(ctx, p, neck, time, 15, 9);
  }
}

/** A sela do cavalo no centro do tronco, encolhida na largura pela perspectiva. */
function saddle(ctx: CanvasRenderingContext2D, p: Palette): void {
  ctx.save(); ctx.scale(SADDLE_SQUEEZE, 1); ctx.translate(2, 0);
  drawSaddle(ctx, p, WARHORSE_BODY.torso);
  ctx.restore();
}

/** A cauda: mechas que nascem no alto da garupa e caem para trás, balançando. */
function tailStrands(ctx: CanvasRenderingContext2D, p: Palette, time: number, s: 1 | -1): void {
  const [bx, by] = ground(s, -REACH * 1.25, 0);
  for (let i = 0; i < 10; i++) {
    const sway = Math.sin(time * 2 + i * .35) * 1.8, ox = bx + (i % 4 - 1.5) * .7, oy = by - 44 + i * .45;
    for (const [color, width] of [[EDGE, 3.2], [i % 3 ? p.dark : shade(p.dark, .35), 1.9]] as const) {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.bezierCurveTo(ox - 5, oy + 4, ox - 9 + sway, oy + 14, ox - 8 - (i % 4) + sway * 1.3, oy + 26 + (i % 3) * 2); ctx.stroke();
    }
  }
  ctx.lineCap = "butt";
}
