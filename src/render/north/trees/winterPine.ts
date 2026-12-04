import { hash2 } from "../../../world/random.ts";
import { ellipse, mix, rgba } from "../../draw.ts";

/**
 * O pinheiro do Norte (ADR 0201): seis camadas de galhos caídos, cada uma com degradê, uma faixa de sombra por baixo, agulhas
 * claras (lado da luz) e escuras (lado da sombra), pontas de galho recortadas e **neve** que cobre o alto de cada camada
 * em tufos, com sombra azulada e neve pendurada nas pontas. `b` (0 a 3) muda a inclinação, a largura e a quantidade de neve.
 * Mesma folha de 120×140 do pinheiro comum, com o pé em (60, 108).
 */
export const WINTER_PINE_VARIANTS = 4;
export const WINTER_PINE_TIERS = 6;

function tier(c: CanvasRenderingContext2D, i: number, b: number): void {
  const t = i / (WINTER_PINE_TIERS - 1);
  const j = (n: number): number => (hash2(n, i * 7 + b, 311) - 0.5) * 2;
  const w = 27 - i * 4 + j(1) * 1.4, th = 29 - i * 1.3, cy = -10 - i * 14.2, apexY = cy - th, sway = j(2) * 1.2 + (b - 1.5) * 0.5;
  const tips = 7 - Math.floor(i / 2);
  // O corpo da camada: lados levemente côncavos e a borda de baixo em pontas de galho com curva.
  const edge: Array<[number, number]> = [];
  for (let k = 0; k <= tips; k++) {
    const x = -w + (k * 2 * w) / tips, drop = 2 + (Math.abs(x) / w) * 3.4 + j(10 + k) * 0.9;
    edge.push([x + (k % 2 ? 0 : j(30 + k) * 0.8), cy + drop]);
  }
  const body = (): void => {
    c.beginPath(); c.moveTo(sway, apexY);
    c.quadraticCurveTo(-w * 0.32, apexY + th * 0.5, edge[0]![0], edge[0]![1]);
    for (let k = 1; k <= tips; k++) {
      const [px, py] = edge[k - 1]!, [qx, qy] = edge[k]!;
      c.quadraticCurveTo((px + qx) / 2, Math.min(py, qy) - 3.2, qx, qy);
    }
    c.quadraticCurveTo(w * 0.32, apexY + th * 0.5, sway, apexY);
    c.closePath();
  };
  const g = c.createLinearGradient(-w, 0, w, 0);
  g.addColorStop(0, mix("#3f8a68", "#62a584", t)); g.addColorStop(0.45, mix("#2a6652", "#44805f", t)); g.addColorStop(1, mix("#143a37", "#245347", t));
  c.fillStyle = g; body(); c.fill();
  // Sombra por baixo da camada e um fio escuro no contorno.
  c.strokeStyle = rgba("#0a2427", 0.4); c.lineWidth = 3.2; c.beginPath(); edge.forEach(([x, y], k) => k ? c.lineTo(x, y - 1.6) : c.moveTo(x, y - 1.6)); c.stroke();
  c.strokeStyle = rgba("#0a2427", 0.7); c.lineWidth = 0.9; body(); c.stroke();
  // Agulhas: traços curtos que descem para fora; claros do lado da luz e escuros do outro.
  for (let k = 0; k < 18; k++) {
    const x = (hash2(k, i + b * 5, 331) - 0.5) * 2 * w * 0.82, depth = 0.25 + hash2(k, i + b * 5, 337) * 0.7;
    const y = apexY + th * depth + (Math.abs(x) / w) * 2, len = 2.6 + hash2(k, i, 347) * 2.4, out = x < 0 ? -1 : 1;
    c.strokeStyle = x < w * 0.1 ? rgba("#a6dcb4", 0.38) : rgba("#0b2a2a", 0.5); c.lineWidth = 0.9;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + out * len * 0.7, y + len); c.stroke();
  }
  // Neve: cobre o alto da camada (mais nas de cima), borda de baixo em tufos redondos.
  const cover = Math.min(0.78, 0.46 + t * 0.2 + hash2(i, b, 353) * 0.16), fy = apexY + th * cover;
  const reach = (y: number): number => Math.max(0, ((y - apexY) / th) * w * 0.94);
  const bumps = 4 + (i < 3 ? 1 : 0);
  c.beginPath(); c.moveTo(sway, apexY + 0.5);
  c.quadraticCurveTo(-reach(fy) * 0.45, apexY + (fy - apexY) * 0.5, -reach(fy), fy);
  for (let k = 0; k < bumps; k++) {
    const x0 = -reach(fy) + (k * 2 * reach(fy)) / bumps, x1 = -reach(fy) + ((k + 1) * 2 * reach(fy)) / bumps;
    c.quadraticCurveTo((x0 + x1) / 2, fy + 3.4 + hash2(k, i + b, 359) * 2.6, x1, fy + (k === bumps - 1 ? 0 : 0.8));
  }
  c.quadraticCurveTo(reach(fy) * 0.45, apexY + (fy - apexY) * 0.5, sway, apexY + 0.5);
  c.closePath();
  const sg = c.createLinearGradient(-w, apexY, w * 0.6, fy + 5);
  sg.addColorStop(0, "#ffffff"); sg.addColorStop(0.6, "#eef6fb"); sg.addColorStop(1, "#c9dcea");
  c.fillStyle = sg; c.fill();
  c.strokeStyle = rgba("#7c9bb5", 0.55); c.lineWidth = 0.8; c.stroke();
  // Sombra azulada no lado direito da neve e brilho no esquerdo; tufos pendurados nas pontas dos galhos.
  c.strokeStyle = rgba("#9db6cf", 0.55); c.lineWidth = 1.6; c.beginPath(); c.moveTo(sway + 1, apexY + 3); c.quadraticCurveTo(reach(fy) * 0.3, apexY + (fy - apexY) * 0.5, reach(fy) * 0.8, fy - 1); c.stroke();
  c.strokeStyle = rgba("#ffffff", 0.9); c.lineWidth = 1.2; c.beginPath(); c.moveTo(sway - 1, apexY + 2.4); c.quadraticCurveTo(-reach(fy) * 0.34, apexY + (fy - apexY) * 0.5, -reach(fy) * 0.78, fy - 1.4); c.stroke();
  edge.forEach(([x, y], k) => {
    if (k % 2 === 0 || hash2(k, i + b, 367) > 0.35) ellipse(c, x, y - 0.4, 2.3 + hash2(k, i, 373) * 1.1, 1.4, rgba("#f4f9fc", 0.95));
  });
}

export function drawWinterPine(c: CanvasRenderingContext2D, b: number): void {
  for (let i = 0; i < WINTER_PINE_TIERS; i++) tier(c, i, b);
  // O pico: a ponta do eixo central, com uma pitada de neve.
  const topY = -10 - (WINTER_PINE_TIERS - 1) * 14.2 - (29 - (WINTER_PINE_TIERS - 1) * 1.3);
  c.strokeStyle = "#2d4a38"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, topY + 2); c.lineTo(0.4, topY - 5); c.stroke();
  ellipse(c, 0, topY + 1.6, 3.2, 2, "#ffffff"); ellipse(c, 0.4, topY - 3, 1.1, 1.7, "#f2f8fc");
}

/** O tronco do pinheiro nevado: casca escura com sulcos, um fio de neve no lado do vento e um monte de neve no pé (sem grama nem musgo). */
export function drawWinterTrunk(c: CanvasRenderingContext2D): void {
  const w = 4.6;
  ellipse(c, 2, 2.6, 15, 4, rgba("#27415a", 0.28));
  const g = c.createLinearGradient(-w, 0, w, 0);
  g.addColorStop(0, "#7d6446"); g.addColorStop(0.45, "#523d29"); g.addColorStop(1, "#2a2016");
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-w, -30); c.lineTo(w, -30);
  c.quadraticCurveTo(w - 0.5, -8, w + 4.2, 1.5); c.quadraticCurveTo(0, 3.2, -w - 4.2, 1.5); c.quadraticCurveTo(-w + 0.5, -8, -w, -30); c.closePath(); c.fill();
  c.strokeStyle = rgba("#1a130a", 0.6); c.lineWidth = 0.9;
  for (let i = 0; i < 7; i++) { const x = -w + 1.6 + (i % 3) * 3; c.beginPath(); c.moveTo(x, -27 + i * 3.6); c.lineTo(x + (i % 2 ? 1 : -1), -19 + i * 3.6); c.stroke(); }
  c.strokeStyle = rgba("#c7b08a", 0.4); c.lineWidth = 1.2; c.beginPath(); c.moveTo(-w + 1.4, -28); c.lineTo(-w + 2, -6); c.stroke();
  c.strokeStyle = rgba("#f4f9fc", 0.85); c.lineWidth = 1.4; c.beginPath(); c.moveTo(w - 0.6, -26); c.lineTo(w - 1.2, -17); c.moveTo(w - 0.8, -12); c.lineTo(w - 1.4, -7); c.stroke();
  c.strokeStyle = "#3a2c1c"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(-w - 3, 2.4); c.lineTo(-w + 0.5, -2); c.moveTo(w + 3, 2.2); c.lineTo(w - 0.5, -2); c.stroke(); c.lineCap = "butt";
  ellipse(c, -1, 2.2, 13, 3.6, "#e6f1f7"); ellipse(c, -3, 1.4, 8, 2.1, "#ffffff"); ellipse(c, 9, 2.8, 5, 1.8, "#d3e4ee"); ellipse(c, -11, 2.6, 3, 1.4, "#dcebf3");
}
