import { hash2 } from "../../../world/random.ts";
import { ellipse, rgba } from "../../draw.ts";

/**
 * A pedra do Norte (ADR 0188): rocha azul-acinzentada com neve em cima e no pé, sem musgo. Mesmo tamanho e contorno
 * geral da pedra comum, para a colisão e a sombra continuarem valendo. `b` é o formato (0 a 5): balança os vértices
 * do contorno, a posição das placas de neve e o tamanho do monte do pé.
 */
export function drawFrostRock(c: CanvasRenderingContext2D, b: number): void {
  const j = (i: number): number => (hash2(i, b, 79) - 0.5) * 3;
  const P: Array<[number, number]> = [
    [-14 + j(1), 0], [-15 + j(2), -10 + j(3)], [-7 + j(4), -20 + j(5)], [6 + j(6), -19 + j(7)], [15 + j(8), -9 + j(9)], [13 + j(10), 0],
  ];
  ellipse(c, 2, 1, 19, 5, rgba("#1b2c3a", 0.32));
  c.fillStyle = "#3f4f5d";
  c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill();
  // Faces: topo claro (a neve pega mais ali), lado direito médio, lado esquerdo escuro.
  const top = c.createLinearGradient(-12, -20, 8, -6);
  top.addColorStop(0, "#e8f1f6"); top.addColorStop(1, "#b6c9d6");
  c.fillStyle = top;
  c.beginPath(); c.moveTo(P[1]![0], P[1]![1]); c.lineTo(P[2]![0], P[2]![1]); c.lineTo(P[3]![0], P[3]![1]); c.lineTo(1, -6); c.closePath(); c.fill();
  c.fillStyle = "#71879a";
  c.beginPath(); c.moveTo(1, -6); c.lineTo(P[3]![0], P[3]![1]); c.lineTo(P[4]![0], P[4]![1]); c.lineTo(P[5]![0], P[5]![1]); c.closePath(); c.fill();
  c.fillStyle = "#566a7b";
  c.beginPath(); c.moveTo(P[0]![0], P[0]![1]); c.lineTo(P[1]![0], P[1]![1]); c.lineTo(1, -6); c.lineTo(P[5]![0], P[5]![1]); c.closePath(); c.fill();
  c.strokeStyle = rgba("#1f2b36", 0.65); c.lineWidth = 1;
  c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.stroke();
  c.strokeStyle = rgba("#1f2b36", 0.5);
  c.beginPath(); c.moveTo(-3, -17); c.lineTo(-5, -10); c.lineTo(-2, -6); c.moveTo(8, -12); c.lineTo(5, -8); c.stroke();
  // Neve: capa no topo, placas nas faces e um monte no pé (nunca musgo).
  ellipse(c, -2 + j(11), -17, 9, 3.4, "#f6fbfd"); ellipse(c, 4 + j(12), -15.5, 5, 2, "#ffffff");
  ellipse(c, -10 + j(13), -9, 3.4, 1.6, rgba("#f1f8fb", 0.9)); ellipse(c, 10 + j(14), -7, 3, 1.4, rgba("#e4eff5", 0.85));
  ellipse(c, -6, 0.2, 9 + Math.abs(j(15)), 2.8, "#e9f2f7"); ellipse(c, -7, -0.6, 6, 1.6, "#fbfdfe");
  ellipse(c, 11, 0.6, 4, 1.7, "#dce9f1"); ellipse(c, 17, 0.6, 2.6, 1.5, "#edf5f9"); ellipse(c, -19, 0.8, 2.2, 1.3, "#e3eef4");
  // Gelo: um brilho claro na quina de cima.
  c.strokeStyle = rgba("#ffffff", 0.55);
  c.beginPath(); c.moveTo(P[1]![0] + 1.4, P[1]![1] - 0.6); c.lineTo(P[2]![0] + 0.6, P[2]![1] + 1); c.lineTo(P[3]![0] - 1, P[3]![1] + 0.6); c.stroke();
}
