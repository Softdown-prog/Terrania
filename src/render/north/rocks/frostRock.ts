import { hash2 } from "../../../world/random.ts";
import { ellipse, rgba } from "../../draw.ts";

/**
 * A pedra do Norte (ADR 0188, mais detalhada no ADR 0201): rocha azul-acinzentada em facetas (topo, face esquerda
 * em sombra, face direita na luz) com degradês, veios e rachaduras, camadas de neve com borda de tufos e sombra azulada,
 * brilho de gelo nas quinas e cristais de geada no pé. Mesmo tamanho e contorno geral da pedra comum, para a colisão e a
 * sombra continuarem valendo. `b` é o formato (0 a 5): balança os vértices, a neve e as rachaduras.
 */
export function drawFrostRock(c: CanvasRenderingContext2D, b: number): void {
  const j = (i: number): number => (hash2(i, b, 79) - 0.5) * 3;
  const P: Array<[number, number]> = [
    [-14 + j(1), 0], [-15 + j(2), -10 + j(3)], [-7 + j(4), -20 + j(5)], [6 + j(6), -19 + j(7)], [15 + j(8), -9 + j(9)], [13 + j(10), 0],
  ];
  const ridge: [number, number] = [1 + j(20) * 0.5, -6];
  const path = (pts: ReadonlyArray<readonly [number, number]>): void => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  // Sombra no chão: fria, com uma borda mais escura rente à pedra.
  ellipse(c, 2, 1.2, 20, 5.2, rgba("#1b2c3a", 0.3)); ellipse(c, 0, 0.6, 15, 3, rgba("#14222e", 0.35));
  c.fillStyle = "#3f4f5d"; path(P); c.fill();
  // Face esquerda (sombra fria), direita (luz de lado) e topo (mais claro): cada uma com degradê.
  const lf = c.createLinearGradient(-14, -14, 0, 0); lf.addColorStop(0, "#6f879a"); lf.addColorStop(1, "#2f4254");
  c.fillStyle = lf; path([P[0]!, P[1]!, ridge, P[5]!]); c.fill();
  const rf = c.createLinearGradient(2, -16, 14, 0); rf.addColorStop(0, "#a6bdcc"); rf.addColorStop(0.6, "#7691a5"); rf.addColorStop(1, "#4d6578");
  c.fillStyle = rf; path([ridge, P[3]!, P[4]!, P[5]!]); c.fill();
  const tp = c.createLinearGradient(-12, -20, 8, -6); tp.addColorStop(0, "#f3f9fc"); tp.addColorStop(1, "#bcd0de");
  c.fillStyle = tp; path([P[1]!, P[2]!, P[3]!, ridge]); c.fill();
  // Estratos e veios na rocha, e manchas de umidade escura.
  c.lineWidth = 0.8;
  c.strokeStyle = rgba("#1c2a37", 0.45); c.beginPath(); c.moveTo(P[0]![0] + 1, -4); c.lineTo(-5 + j(21), -5.5); c.lineTo(ridge[0], -7 + j(22) * 0.4);
  c.moveTo(ridge[0] + 1, -4); c.lineTo(8 + j(23), -5); c.lineTo(P[4]![0] - 1, -4.6); c.stroke();
  c.strokeStyle = rgba("#dbe9f2", 0.35); c.beginPath(); c.moveTo(P[0]![0] + 2, -6.2); c.lineTo(-6, -7.2); c.moveTo(ridge[0] + 2, -6); c.lineTo(10, -7.4); c.stroke();
  c.strokeStyle = rgba("#16222e", 0.7); c.lineWidth = 1;
  c.beginPath(); c.moveTo(-3 + j(24), -16); c.lineTo(-5 + j(25), -10); c.lineTo(-2.5, -6.5); c.lineTo(-4.5 + j(26), -2);
  c.moveTo(9 + j(27), -11); c.lineTo(6.5, -7.5); c.lineTo(8 + j(28), -3); c.stroke();
  ellipse(c, -9, -5, 3.2, 2, rgba("#1e2f3e", 0.3)); ellipse(c, 9, -3.6, 2.4, 1.5, rgba("#23384a", 0.3));
  // Contorno e arestas: escuro por fora, quina de luz entre o topo e a direita.
  c.strokeStyle = rgba("#1a2733", 0.8); c.lineWidth = 1; path(P); c.stroke();
  c.strokeStyle = rgba("#1a2733", 0.5); c.beginPath(); c.moveTo(P[1]![0], P[1]![1]); c.lineTo(ridge[0], ridge[1]); c.lineTo(P[5]![0], P[5]![1]); c.moveTo(ridge[0], ridge[1]); c.lineTo(P[3]![0], P[3]![1]); c.stroke();
  // Neve: capa grossa no topo com borda de tufos, placa na face direita, sombra azulada por baixo e um monte no pé.
  c.fillStyle = "#f8fcfe"; c.beginPath(); c.moveTo(P[1]![0] + 0.5, P[1]![1] + 1);
  c.quadraticCurveTo(P[1]![0] + 2, P[1]![1] - 8, P[2]![0] + 2, P[2]![1] - 1); c.lineTo(P[3]![0] - 2, P[3]![1] - 1);
  c.quadraticCurveTo(P[4]![0] - 1, P[4]![1] - 3, P[4]![0] - 0.5, P[4]![1] + 1);
  for (let k = 0; k < 5; k++) { const x = P[4]![0] - 0.5 - (k + 1) * ((P[4]![0] - P[1]![0] - 1) / 5); c.quadraticCurveTo(x + 3, -11.5 + hash2(k, b, 83) * 4 + 3, x, -12 + (k % 2) * 2.2 + j(30 + k) * 0.6); }
  c.closePath(); c.fill();
  c.strokeStyle = rgba("#8aa6bd", 0.55); c.lineWidth = 0.9; c.stroke();
  c.strokeStyle = rgba("#a9c2d6", 0.7); c.lineWidth = 1.6; c.beginPath(); c.moveTo(P[3]![0] - 1, P[3]![1] + 1.2); c.lineTo(P[4]![0] - 1.5, P[4]![1] + 2.4); c.stroke();
  ellipse(c, -2 + j(11), -16.5, 6, 2, "#ffffff"); ellipse(c, 5 + j(12), -15.3, 3.6, 1.4, "#ffffff");
  ellipse(c, -10 + j(13), -8.6, 3.6, 1.7, rgba("#f1f8fb", 0.95)); ellipse(c, 11.5 + j(14), -5.5, 3.2, 1.5, rgba("#e4eff5", 0.95)); ellipse(c, 3 + j(31), -2, 2.4, 1.1, rgba("#eef6fa", 0.9));
  ellipse(c, -6, 0.3, 10 + Math.abs(j(15)), 3, "#e9f2f7"); ellipse(c, -7, -0.7, 6.4, 1.7, "#fbfdfe"); ellipse(c, 10, 0.7, 5.2, 2, "#dce9f1"); ellipse(c, 17, 0.8, 2.8, 1.5, "#edf5f9"); ellipse(c, -19, 0.9, 2.4, 1.3, "#e3eef4");
  ellipse(c, 0, 1.6, 12, 1.2, rgba("#9bb5c9", 0.45));
  // Gelo: brilho nas quinas e cristais de geada no pé.
  c.strokeStyle = rgba("#ffffff", 0.7); c.lineWidth = 1;
  c.beginPath(); c.moveTo(P[1]![0] + 1.4, P[1]![1] - 0.6); c.lineTo(P[2]![0] + 0.6, P[2]![1] + 1); c.lineTo(P[3]![0] - 1, P[3]![1] + 0.6); c.stroke();
  c.strokeStyle = rgba("#cfeaf8", 0.9); c.lineWidth = 0.9;
  for (let k = 0; k < 3; k++) { const x = -17 + k * 3 + hash2(k, b, 89) * 4; c.beginPath(); c.moveTo(x, 0.8); c.lineTo(x + 0.6, -2.6 - hash2(k, b, 97) * 2); c.stroke(); }
  c.beginPath(); c.moveTo(14, 0.6); c.lineTo(14.6, -2.4); c.moveTo(16.4, 0.8); c.lineTo(16.8, -1.6); c.stroke();
  ellipse(c, -4 + j(32) * 2, -17.8, 0.9, 0.9, "#ffffff"); ellipse(c, 8.5, -10, 0.8, 0.8, rgba("#ffffff", 0.9));
}
