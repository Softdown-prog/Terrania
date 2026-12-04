import { hash2 } from "../../../world/random.ts";
import { ellipse, rgba } from "../../draw.ts";

/**
 * O bloco de geleira (ADR 0200, refeito no ADR 0201): um **aglomerado de cristais de gelo** em vez de uma torre só.
 * Cada cristal tem três faces (capa clara no alto, lado esquerdo em sombra fria, lado direito iluminado), degradê de
 * profundidade por dentro, rachaduras e bolhas de ar, um risco de brilho e a aresta iluminada. Em volta: cristais
 * menores atrás (mais escuros) e na frente (mais claros), gelo pendurado, neve irregular e um avental de gelo no chão
 * que emenda com os tiles vizinhos. `b` (0 a 5) escolhe quantos cristais, onde, e para que lado se inclinam.
 * A folha de desenho é de 96×80 com o pé em (48, 60): a ponta mais alta chega a 44 acima do chão.
 */
export const ICE_HEIGHT = 44;
export const ICE_SHEET = { width: 96, height: 80, anchorX: 48, anchorY: 60 } as const;

interface Tone { readonly top: string; readonly mid: string; readonly deep: string; readonly cap: string; readonly rim: string }
const BACK: Tone = { top: "#4a86b4", mid: "#2f6592", deep: "#173e66", cap: "#8cc3e0", rim: "#bfe6f7" };
const MAIN: Tone = { top: "#a9e1f6", mid: "#5fb0d8", deep: "#1f5c8e", cap: "#e4f8ff", rim: "#ffffff" };
const FRONT: Tone = { top: "#c4eefc", mid: "#7cc4e6", deep: "#2f78a8", cap: "#f1fcff", rim: "#ffffff" };

type Pt = readonly [number, number];
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function poly(c: CanvasRenderingContext2D, pts: readonly Pt[]): void {
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
}

/** Um cristal: base de largura `w` em `cx`, altura `h`, ponta deslocada `lean`. `k` varia as rachaduras. */
function crystal(c: CanvasRenderingContext2D, cx: number, base: number, w: number, h: number, lean: number, tone: Tone, k: number): void {
  const hw = w / 2;
  const bl: Pt = [cx - hw, base], br: Pt = [cx + hw, base], tip: Pt = [cx + lean, base - h];
  const sl: Pt = [cx - hw * 0.92 + lean * 0.25, base - h * 0.56], sr: Pt = [cx + hw * 0.88 + lean * 0.25, base - h * 0.5];
  const rb: Pt = [cx - hw * 0.08 + lean * 0.1, base];
  const cl = mix(sl, tip, 0.5), cr = mix(sr, tip, 0.52);
  // Face esquerda (sombra fria) e direita (luz): degradê do alto para o pé, mais escuro embaixo.
  const left = c.createLinearGradient(cx - hw, base - h, cx, base);
  left.addColorStop(0, tone.mid); left.addColorStop(1, tone.deep);
  c.fillStyle = left; poly(c, [bl, sl, tip, rb]); c.fill();
  const right = c.createLinearGradient(cx + lean, base - h, cx + hw, base);
  right.addColorStop(0, tone.top); right.addColorStop(0.5, tone.mid); right.addColorStop(1, tone.deep);
  c.fillStyle = right; poly(c, [rb, tip, sr, br]); c.fill();
  // Capa do alto: a faceta mais clara, onde a luz bate.
  c.fillStyle = tone.cap; poly(c, [cl, tip, cr, mix(cr, cl, 0.5)]); c.fill();
  // Luz que atravessa o gelo: um brilho ciano no miolo e uma mancha violeta de refração.
  ellipse(c, cx + hw * 0.25 + lean * 0.3, base - h * 0.34, hw * 0.42, h * 0.2, rgba("#9fe9ff", 0.22), -0.2);
  ellipse(c, cx - hw * 0.35 + lean * 0.2, base - h * 0.2, hw * 0.28, h * 0.1, rgba("#a9b4ff", 0.2), 0.3);
  // Risco de brilho na face direita (um paralelogramo fino) e outro menor na esquerda.
  c.fillStyle = rgba("#ffffff", 0.38); poly(c, [[cx + hw * 0.3, base - h * 0.62], [cx + hw * 0.42, base - h * 0.6], [cx + hw * 0.62, base - h * 0.12], [cx + hw * 0.52, base - h * 0.14]]); c.fill();
  c.fillStyle = rgba("#ffffff", 0.2); poly(c, [[cx - hw * 0.62, base - h * 0.42], [cx - hw * 0.55, base - h * 0.41], [cx - hw * 0.4, base - h * 0.12], [cx - hw * 0.47, base - h * 0.13]]); c.fill();
  // Rachaduras fundas (claras e escuras) e bolhas de ar.
  const j = (i: number): number => hash2(i, k, 211) - 0.5;
  c.lineWidth = 0.8;
  c.strokeStyle = rgba("#f4fdff", 0.75);
  c.beginPath(); c.moveTo(cx + hw * 0.3, base - h * 0.5); c.lineTo(cx + hw * 0.5 + j(1) * 3, base - h * 0.36); c.lineTo(cx + hw * 0.32 + j(2) * 3, base - h * 0.22); c.lineTo(cx + hw * 0.55, base - h * 0.08);
  c.moveTo(cx + hw * 0.5 + j(1) * 3, base - h * 0.36); c.lineTo(cx + hw * 0.78, base - h * 0.3); c.stroke();
  c.strokeStyle = rgba("#0f3153", 0.55);
  c.beginPath(); c.moveTo(cx - hw * 0.5, base - h * 0.46); c.lineTo(cx - hw * 0.28 + j(3) * 3, base - h * 0.3); c.lineTo(cx - hw * 0.5 + j(4) * 3, base - h * 0.15);
  c.moveTo(cx - hw * 0.28 + j(3) * 3, base - h * 0.3); c.lineTo(cx - hw * 0.05, base - h * 0.24); c.stroke();
  for (let i = 0; i < 4; i++) ellipse(c, cx - hw * 0.5 + hash2(i, k, 223) * w * 0.95, base - h * (0.12 + hash2(i, k, 227) * 0.4), 0.7 + hash2(i, k, 229) * 0.6, 0.7, rgba("#ffffff", 0.7));
  // Arestas: o contorno escuro, a quina de luz do alto e o fio do vinco.
  c.strokeStyle = rgba("#0b2744", 0.85); c.lineWidth = 1; poly(c, [bl, sl, tip, sr, br]); c.stroke();
  c.strokeStyle = rgba("#0b2744", 0.45); c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(rb[0], rb[1]); c.moveTo(cl[0], cl[1]); c.lineTo(cr[0], cr[1]); c.stroke();
  c.strokeStyle = rgba(tone.rim, 0.9); c.lineWidth = 1.1; c.beginPath(); c.moveTo(sl[0] + 0.6, sl[1]); c.lineTo(tip[0], tip[1] + 0.4); c.lineTo(sr[0] - 0.4, sr[1] + 0.3); c.stroke();
}

/** Uma faísca de gelo de quatro pontas. */
function sparkle(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  c.strokeStyle = rgba("#ffffff", 0.95); c.lineWidth = 0.9;
  c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r * 1.3); c.lineTo(x, y + r * 1.3); c.stroke();
  ellipse(c, x, y, r * 0.45, r * 0.45, "#ffffff");
}

export function drawIceBlock(c: CanvasRenderingContext2D, b: number): void {
  const j = (i: number, s = 1): number => (hash2(i, b, 83) - 0.5) * 2 * s;
  const dir = b % 2 ? 1 : -1;
  // Chão: sombra fria e o avental de gelo claro que emenda com o tile do lado.
  ellipse(c, 3, 2, 29, 7, rgba("#16385a", 0.3));
  ellipse(c, 0, 1, 30, 7.5, rgba("#a8d8ee", 0.5)); ellipse(c, -3, 0.5, 21, 4.6, rgba("#e2f5fb", 0.7)); ellipse(c, 8 * dir, 1.4, 12, 2.6, rgba("#c9ecf7", 0.7));
  // Cristais de trás (mais escuros), o principal e os da frente (mais claros): cada um com a sua altura e inclinação.
  crystal(c, -13 + j(1, 2), -3, 17 + j(2, 2), 29 + j(3, 3), -4 * dir + j(4), BACK, b);
  crystal(c, 14 + j(5, 2), -3, 15 + j(6, 2), 25 + j(7, 3), 3 * dir + j(8), BACK, b + 7);
  crystal(c, j(9, 2), 0, 25 + j(10, 2), ICE_HEIGHT - 4 + j(11, 2), dir * (2 + (b % 3)) + j(12), MAIN, b + 13);
  crystal(c, -15 + j(13, 2), 2, 12 + j(14), 17 + j(15, 2), -3 * dir + j(16), FRONT, b + 19);
  if (b % 3) crystal(c, 15 + j(17, 2), 2, 11 + j(18), 14 + j(19, 2), 2 * dir + j(20), FRONT, b + 23);
  // Gelo pendurado e neve irregular nos ombros e no pé.
  c.fillStyle = rgba("#dff6ff", 0.88);
  for (let i = 0; i < 3; i++) {
    const x = -9 + i * 9 + j(30 + i, 2), y = -19 + (i % 2) * 4 + j(33 + i, 2), len = 4 + hash2(i, b, 239) * 4;
    poly(c, [[x - 1.1, y], [x + 1.1, y], [x + 0.1, y + len]]); c.fill();
  }
  ellipse(c, -2 + j(40, 2), -ICE_HEIGHT + 8, 6, 2.2, rgba("#f7fdff", 0.95)); ellipse(c, 2 + j(41, 2), -ICE_HEIGHT + 9.5, 3.4, 1.4, "#ffffff");
  ellipse(c, -13, -24, 4.4, 1.7, rgba("#eef9fd", 0.9)); ellipse(c, 14, -21, 3.8, 1.5, rgba("#eef9fd", 0.9));
  ellipse(c, -8, 1.2, 12 + Math.abs(j(42, 2)), 3, "#eaf6fb"); ellipse(c, -9, 0.4, 7, 1.7, "#ffffff"); ellipse(c, 13, 1.8, 7, 2.2, "#dcedf6"); ellipse(c, 22, 1.4, 3.2, 1.5, "#e8f4f9"); ellipse(c, -24, 1.4, 3, 1.4, "#e1eff6");
  sparkle(c, -6 + j(44, 3), -26 + j(45, 4), 2.4); sparkle(c, 10 + j(46, 3), -14 + j(47, 3), 1.8); sparkle(c, -17 + j(48, 2), -9, 1.5);
}
