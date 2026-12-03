/**
 * Membros articulados das montarias de quatro patas (ADR 0091). Cada perna é uma cadeia de dois ossos resolvida por cinemática inversa: a pata vai para onde a
 * passada manda (balanço para a frente e para trás, levantando no meio do passo) e o joelho, ou o jarrete, dobra para o lado certo, em vez de um traço rígido que
 * só balança. A perna é uma silhueta só, afilada e sem emenda no joelho, com o contorno sumindo dentro do tronco (ADR 0151), e pé próprio de cada espécie. Pernas do lado distante
 * saem mais escuras e são desenhadas antes do corpo.
 */
import type { KitPalette } from "./palette.ts";
import { EDGE, GLINT } from "./palette.ts";
import { ellipse, rgba, shade } from "../../../draw.ts";

export type FootKind = "hoof" | "cloven" | "paw" | "claw";
export interface LegSpec {
  readonly hipX: number; readonly hipY: number;
  /** Comprimento do osso de cima (coxa ou braço) e do de baixo (canela até o casco). A soma é um pouco maior que a altura do quadril: a perna parada fica levemente dobrada. */
  readonly upper: number; readonly lower: number;
  readonly widthTop: number; readonly widthKnee: number; readonly widthAnkle: number;
  /** Membro anterior: o joelho dobra para a frente (+x). Posterior: o jarrete dobra para trás (−x). */
  readonly front: boolean;
  /** Lado distante: mais escuro, desenhado antes do corpo. */
  readonly far: boolean;
  readonly foot: FootKind;
  /** Para onde a pata balança (± em x) e quanto sobe no meio do passo. */
  readonly stride: number; readonly lift: number;
}
export interface LegPose { readonly knee: readonly [number, number]; readonly foot: readonly [number, number] }

/** A pose da perna na fase dada (radianos): balanço pelo seno, altura pelo cosseno positivo; o pé nunca passa do alcance dos dois ossos. */
export function legPose(spec: LegSpec, phase: number): LegPose {
  const swing = Math.sin(phase), up = Math.max(0, Math.cos(phase));
  return solveLeg(spec, spec.hipX + swing * spec.stride, -up * spec.lift);
}

/** A pose da perna com o pé no ponto dado (x, y do corpo): cinemática inversa de dois ossos, com o joelho para o lado de `front` e o pé grampeado ao alcance. */
export function solveLeg(spec: LegSpec, tx: number, ty: number): LegPose {
  const dx = tx - spec.hipX, dy = ty - spec.hipY, want = Math.hypot(dx, dy) || 1;
  const reach = spec.upper + spec.lower - .4, floor = Math.abs(spec.upper - spec.lower) + .4;
  const d = Math.min(reach, Math.max(floor, want)), ux = dx / want, uy = dy / want;
  const a = (spec.upper * spec.upper - spec.lower * spec.lower + d * d) / (2 * d), h = Math.sqrt(Math.max(0, spec.upper * spec.upper - a * a));
  const bend = spec.front ? 1 : -1;
  return {
    knee: [spec.hipX + ux * a + uy * h * bend, spec.hipY + uy * a - ux * h * bend],
    foot: [spec.hipX + ux * d, spec.hipY + uy * d],
  };
}

type Pt = readonly [number, number];
const add = (a: Pt, b: Pt, k: number): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
const normal = (a: Pt, b: Pt): Pt => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / len, (b[0] - a[0]) / len]; };
/** Que fração do osso de cima fica escondida dentro do tronco: ali o contorno da perna some aos poucos, para não riscar a barriga e o flanco (ADR 0151). */
export const LEG_OUTLINE_FADE = .45;

/**
 * A silhueta inteira da perna, numa peça só (ADR 0151): do quadril ao joelho e do joelho ao tornozelo, com a coxa e o antebraço um pouco cheios no meio e o
 * joelho sem emenda. Devolve os dois lados (para o contorno) e o caminho fechado (para o preenchimento).
 */
export function legOutline(spec: LegSpec, pose: LegPose): { readonly front: readonly Pt[]; readonly back: readonly Pt[] } {
  const hip: Pt = [spec.hipX, spec.hipY], knee = pose.knee, ankle: Pt = [pose.foot[0], pose.foot[1] - 2.2];
  const n1 = normal(hip, knee), n2 = normal(knee, ankle), nk0: Pt = [n1[0] + n2[0], n1[1] + n2[1]], nl = Math.hypot(nk0[0], nk0[1]) || 1, nk: Pt = [nk0[0] / nl, nk0[1] / nl];
  const midUp: Pt = [(hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2], midLow: Pt = [(knee[0] + ankle[0]) / 2, (knee[1] + ankle[1]) / 2];
  const wU = (spec.widthTop + spec.widthKnee) / 4 * 1.12, wL = (spec.widthKnee * .86 + spec.widthAnkle) / 4 * 1.05;
  const side = (k: 1 | -1): Pt[] => [add(hip, n1, k * spec.widthTop / 2), add(midUp, n1, k * wU), add(knee, nk, k * spec.widthKnee / 2), add(midLow, n2, k * wL), add(ankle, n2, k * spec.widthAnkle / 2)];
  return { front: side(1), back: side(-1) };
}
/** Um lado da perna como curva suave: começa no quadril e passa pelo joelho (os pontos do meio são de controle). */
function traceSide(ctx: CanvasRenderingContext2D, s: readonly Pt[], reverse: boolean, move: boolean): void {
  const pts = reverse ? [...s].reverse() : s;
  if (move) ctx.moveTo(pts[0]![0], pts[0]![1]); else ctx.lineTo(pts[0]![0], pts[0]![1]);
  ctx.quadraticCurveTo(pts[1]![0], pts[1]![1], pts[2]![0], pts[2]![1]);
  ctx.quadraticCurveTo(pts[3]![0], pts[3]![1], pts[4]![0], pts[4]![1]);
}

/** O pé: casco inteiro ou fendido (com a coroa de pelo em cima e a sola embaixo) ou pata de felino/urso com dedos e garras. */
function foot(ctx: CanvasRenderingContext2D, p: KitPalette, kind: FootKind, x: number, y: number, w: number, far: boolean): void {
  const dark = far ? shade(p.dark, -.2) : p.dark;
  if (kind === "paw") {
    // a pata: calcanhar atrás, três dedos redondos na frente apoiados no chão, garras claras e curtas
    const g = ctx.createLinearGradient(x, y - 4, x, y + .6);
    g.addColorStop(0, shade(dark, .3)); g.addColorStop(1, shade(dark, -.15));
    ctx.fillStyle = g; ctx.strokeStyle = EDGE; ctx.lineWidth = .9;
    ctx.beginPath(); ctx.moveTo(x - w * .85, y + .3);
    ctx.quadraticCurveTo(x - w * 1.05, y - 2.6, x - w * .4, y - 3.6);
    ctx.quadraticCurveTo(x + w * .4, y - 4.2, x + w * .95, y - 2.4);
    const toe = w * .42;
    for (let k = 0; k < 3; k++) { const tx = x + w * 1.1 - k * toe; ctx.quadraticCurveTo(tx + toe * .35, y + .5, tx - toe * .5, y + .5); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = rgba(EDGE, .7); ctx.lineWidth = .6;
    for (let k = 1; k < 3; k++) { const tx = x + w * 1.1 - k * toe + toe * .05; ctx.beginPath(); ctx.moveTo(tx, y + .3); ctx.quadraticCurveTo(tx + .2, y - .8, tx - .1, y - 1.6); ctx.stroke(); }
    ctx.strokeStyle = far ? "#a89f88" : "#e8dfc6"; ctx.lineWidth = .7; ctx.lineCap = "round";
    for (let k = 0; k < 3; k++) { const tx = x + w * 1.1 - k * toe + toe * .3; ctx.beginPath(); ctx.moveTo(tx - .2, y - .3); ctx.quadraticCurveTo(tx + .6, y - .1, tx + .7, y + .7); ctx.stroke(); }
    ctx.lineCap = "butt";
    ctx.strokeStyle = rgba(GLINT, far ? .15 : .35); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(x - w * .5, y - 3); ctx.quadraticCurveTo(x, y - 3.6, x + w * .5, y - 3); ctx.stroke();
    return;
  }
  if (kind === "claw") {
    // pata de inseto: um tarso fino terminando em duas garras curvas
    ctx.strokeStyle = EDGE; ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y - 3); ctx.lineTo(x + w * .15, y + .4); ctx.stroke();
    ctx.strokeStyle = shade(dark, .3); ctx.lineWidth = 1.2; ctx.stroke();
    for (const d of [-1, 1]) { ctx.strokeStyle = EDGE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + w * .15, y); ctx.quadraticCurveTo(x + w * .15 + d * w * .5, y + .5, x + w * .15 + d * w * .55, y + 2.6); ctx.stroke();
      ctx.strokeStyle = rgba(p.light, .8); ctx.lineWidth = .7; ctx.stroke(); }
    ctx.lineCap = "butt";
    return;
  }
  const cloven = kind === "cloven", toes = cloven ? [-w * .26, w * .26] : [0], tw = cloven ? w * .62 : w;
  for (const t of toes) {
    const cx = x + t;
    // casco: parede reta atrás, pinça arredondada na frente (+x), apoiado no chão
    ctx.beginPath(); ctx.moveTo(cx - tw * .45, y - 4.2); ctx.lineTo(cx + tw * .32, y - 4.2);
    ctx.quadraticCurveTo(cx + tw * .72, y - 2.6, cx + tw * .7, y + .4); ctx.lineTo(cx - tw * .52, y + .4);
    ctx.quadraticCurveTo(cx - tw * .58, y - 2, cx - tw * .45, y - 4.2); ctx.closePath();
    const g = ctx.createLinearGradient(cx - tw * .5, y - 4, cx + tw * .7, y + .4);
    g.addColorStop(0, shade(dark, .3)); g.addColorStop(.6, dark); g.addColorStop(1, shade(dark, -.2));
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = .9; ctx.stroke();
    // sola escura no chão e o brilho da parede
    ctx.strokeStyle = shade(dark, -.45); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(cx - tw * .45, y); ctx.quadraticCurveTo(cx + tw * .1, y - .5, cx + tw * .64, y); ctx.stroke();
    ctx.strokeStyle = rgba(GLINT, far ? .2 : .45); ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(cx + tw * .05, y - 3.5); ctx.quadraticCurveTo(cx + tw * .4, y - 2.4, cx + tw * .4, y - .6); ctx.stroke();
  }
  // a coroa: a faixa de pelo onde a perna encontra o casco
  ctx.strokeStyle = shade(p.light, far ? -.35 : -.08); ctx.lineWidth = 1.3; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - w * .5, y - 4.1); ctx.quadraticCurveTo(x + w * .05, y - 4.9, x + w * .55, y - 4.1); ctx.stroke(); ctx.lineCap = "butt";
}

/** Uma perna inteira na pose dada: o volume do ombro ou da coxa, a silhueta numa peça só com o contorno sumindo dentro do tronco, o brilho do joelho, o boleto e o pé. */
export function drawLeg(ctx: CanvasRenderingContext2D, p: KitPalette, spec: LegSpec, pose: LegPose): void {
  const k = spec.far ? -.28 : 0;
  const light = shade(p.light, k), mid = shade(p.base, k), dark = shade(p.dark, k);
  const [kx, ky] = pose.knee, [fx, fy] = pose.foot;
  // o ombro ou a coxa: um volume na cor do corpo onde o osso nasce, para a perna sair do tronco e não ser colada nele
  const mass = ctx.createRadialGradient(spec.hipX - spec.widthTop * .25, spec.hipY - spec.widthTop * .3, 1, spec.hipX, spec.hipY, spec.widthTop * 1.05);
  mass.addColorStop(0, light); mass.addColorStop(.7, mid); mass.addColorStop(1, dark);
  ctx.fillStyle = mass; ctx.beginPath(); ctx.ellipse(spec.hipX, spec.hipY + 1, spec.widthTop * .78, spec.widthTop * 1.05, 0, 0, Math.PI * 2); ctx.fill();
  const o = legOutline(spec, pose), n = normal([spec.hipX, spec.hipY], [fx, fy]), cx = (spec.hipX + fx) / 2, cy = (spec.hipY + fy) / 2, half = spec.widthTop * .6;
  const fill = ctx.createLinearGradient(cx + n[0] * half, cy + n[1] * half, cx - n[0] * half, cy - n[1] * half);
  fill.addColorStop(0, light); fill.addColorStop(.5, mid); fill.addColorStop(1, dark);
  ctx.fillStyle = fill; ctx.beginPath(); traceSide(ctx, o.front, false, true); traceSide(ctx, o.back, true, false); ctx.closePath(); ctx.fill();
  // contorno só nas laterais, transparente no alto (dentro do tronco) e firme do meio da coxa para baixo
  const fadeTo: Pt = [spec.hipX + (kx - spec.hipX) * LEG_OUTLINE_FADE, spec.hipY + (ky - spec.hipY) * LEG_OUTLINE_FADE];
  const edge = ctx.createLinearGradient(spec.hipX, spec.hipY, fadeTo[0], fadeTo[1]);
  edge.addColorStop(0, rgba(EDGE, 0)); edge.addColorStop(1, EDGE);
  ctx.strokeStyle = edge; ctx.lineWidth = 1.1; ctx.lineJoin = "round";
  for (const s of [o.front, o.back]) { ctx.beginPath(); traceSide(ctx, s, false, true); ctx.stroke(); }
  ctx.strokeStyle = rgba(GLINT, spec.far ? .15 : .35); ctx.lineWidth = .7; ctx.beginPath(); ctx.ellipse(kx - .4, ky - .5, spec.widthKnee * .4, spec.widthKnee * .34, 0, Math.PI * 1.1, Math.PI * 1.8); ctx.stroke();
  ellipse(ctx, fx, fy - 3, spec.widthAnkle * .72, spec.widthAnkle * .62, mid);
  foot(ctx, p, spec.foot, fx, fy, spec.widthAnkle * 1.25, spec.far);
}
