import { hash2 } from "../../../world/random.ts";
import { ellipse, rgba } from "../../draw.ts";

/**
 * O bloco de geleira (ADR 0200): uma torre de gelo azul, mais alta que a pedra, com faces de gelo claro e escuro, veios
 * brancos dentro, uma capa de neve e lascas na ponta. Cabe na mesma folha de 64×44 da pedra (a colisão é a do tile).
 * `b` é o formato (0 a 5): balança os vértices, o lado da ponta mais alta e a posição dos veios.
 */
export const ICE_HEIGHT = 32;
export function drawIceBlock(c: CanvasRenderingContext2D, b: number): void {
  const j = (i: number, s = 3): number => (hash2(i, b, 83) - 0.5) * s;
  const lean = (b % 2 ? 1 : -1) * (2 + (b % 3));
  const P: Array<[number, number]> = [
    [-14 + j(1), 0], [-16 + j(2), -13 + j(3)], [-9 + j(4) + lean * 0.4, -26 + j(5)], [-1 + lean + j(6), -ICE_HEIGHT + j(7, 2)],
    [8 + j(8), -24 + j(9)], [16 + j(10), -12 + j(11)], [14 + j(12), 0],
  ];
  const ridge: [number, number] = [-1 + lean * 0.5, -10];
  ellipse(c, 2, 1, 21, 5.5, rgba("#16283a", 0.34));
  c.fillStyle = "#2f5d86";
  c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill();
  // Faces: a esquerda é a sombra fria, a da direita pega a luz, o topo é gelo claro.
  const left = c.createLinearGradient(-16, -ICE_HEIGHT, -2, 0);
  left.addColorStop(0, "#5f98c4"); left.addColorStop(1, "#244a72");
  c.fillStyle = left;
  c.beginPath(); c.moveTo(P[0]![0], 0); c.lineTo(P[1]![0], P[1]![1]); c.lineTo(P[2]![0], P[2]![1]); c.lineTo(P[3]![0], P[3]![1]); c.lineTo(ridge[0], ridge[1]); c.closePath(); c.fill();
  const right = c.createLinearGradient(P[3]![0], P[3]![1], P[5]![0], 0);
  right.addColorStop(0, "#d9f3ff"); right.addColorStop(0.55, "#8fcbe8"); right.addColorStop(1, "#5aa0c6");
  c.fillStyle = right;
  c.beginPath(); c.moveTo(ridge[0], ridge[1]); c.lineTo(P[3]![0], P[3]![1]); c.lineTo(P[4]![0], P[4]![1]); c.lineTo(P[5]![0], P[5]![1]); c.lineTo(P[6]![0], 0); c.closePath(); c.fill();
  // Veios brancos dentro do gelo (rachaduras fundas e bolhas de ar).
  c.strokeStyle = rgba("#f2fbff", 0.7); c.lineWidth = 1;
  c.beginPath();
  c.moveTo(-6 + j(13), -8); c.lineTo(-3 + j(14), -15); c.lineTo(-7 + j(15), -22);
  c.moveTo(6 + j(16), -6); c.lineTo(3 + j(17), -13); c.lineTo(8 + j(18), -19);
  c.stroke();
  c.strokeStyle = rgba("#173c60", 0.6);
  c.beginPath(); c.moveTo(ridge[0], ridge[1]); c.lineTo(P[3]![0], P[3]![1]); c.moveTo(ridge[0], ridge[1]); c.lineTo(P[0]![0] + 8, 0); c.stroke();
  c.strokeStyle = rgba("#10304f", 0.75);
  c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.stroke();
  // Neve na ponta e no pé; um brilho de gelo na quina de cima; bolhas de ar.
  ellipse(c, P[3]![0] + 1, P[3]![1] + 2.5, 5.5, 2.4, "#f7fcff"); ellipse(c, P[2]![0] + 2, P[2]![1] + 3, 3.4, 1.5, rgba("#eef8fd", 0.9));
  ellipse(c, -6, 0.2, 9 + Math.abs(j(19)), 2.8, "#e9f4fa"); ellipse(c, 10, 0.6, 5, 1.8, "#dcecf5"); ellipse(c, -18, 0.8, 2.4, 1.3, "#e3eef4");
  for (let i = 0; i < 4; i++) ellipse(c, -8 + hash2(i, b, 89) * 18, -6 - hash2(i, b, 97) * 16, 0.9, 0.9, rgba("#ffffff", 0.7));
  c.strokeStyle = rgba("#ffffff", 0.7);
  c.beginPath(); c.moveTo(P[2]![0] + 1.5, P[2]![1] + 1); c.lineTo(P[3]![0] - 0.5, P[3]![1] + 0.8); c.lineTo(P[4]![0] - 1, P[4]![1] + 1.5); c.stroke();
}
