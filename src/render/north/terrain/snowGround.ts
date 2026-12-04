import { ellipse } from "../../draw.ts";

/** O chão de neve e de tundra do Norte (ADR 0201) tem detalhe próprio: nada de grama verde, flor nem onda de areia. */
export const isSnowGround = (biome: string, ground: string): boolean => (biome === "tundra" || biome === "snowfield") && (ground === "grass" || ground === "sand");

/**
 * Detalhe de um tile de neve: ondulações de vento (uma sombra azulada com um fio de luz embaixo), brilhos de gelo, e, na tundra,
 * tufos de capim seco com a ponta cheia de geada e seixos com neve em cima; na neve profunda, placas de crosta de gelo.
 * `r(i)` é o sorteio estável do tile (0 a 1).
 */
export function paintSnowGround(ctx: CanvasRenderingContext2D, x: number, y: number, r: (i: number) => number, tundra: boolean): void {
  // Sastrugi: as cristas que o vento faz na neve.
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 2; i++) {
    const sx = x + 3 + r(270 + i) * 10, sy = y + 7 + r(272 + i) * 18, len = 11 + r(274 + i) * 8;
    ctx.strokeStyle = "rgba(142,170,196,.34)"; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + len / 2, sy - 2.6, sx + len, sy + 0.4); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.62)"; ctx.beginPath(); ctx.moveTo(sx + 1, sy + 1.6); ctx.quadraticCurveTo(sx + len / 2, sy - 1, sx + len - 1, sy + 2); ctx.stroke();
  }
  if (!tundra && r(290) > 0.72) {
    const px = x + 6 + r(291) * 18, py = y + 8 + r(292) * 16;
    ellipse(ctx, px, py, 5.5 + r(293) * 3, 2.4, "rgba(186,218,238,.38)", -0.15); ellipse(ctx, px - 1, py - 0.8, 3.2, 1.1, "rgba(255,255,255,.55)");
  }
  if (tundra && r(295) > 0.45) {
    // Capim seco e congelado: três fios em leque, cor de palha, com geada na ponta.
    const gx = x + 6 + r(296) * 20, gy = y + 14 + r(297) * 12;
    for (let k = 0; k < 4; k++) {
      const lean = (k - 1.5) * 2.4 + (r(298 + k) - 0.5) * 1.6, h = 5 + r(302 + k) * 3.4;
      ctx.strokeStyle = k % 2 ? "#a79d78" : "#7d8567"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx + k * 1.3 - 2, gy); ctx.quadraticCurveTo(gx + lean * 0.4 + k * 1.3 - 2, gy - h * 0.6, gx + lean + k * 1.3 - 2, gy - h); ctx.stroke();
      ellipse(ctx, gx + lean + k * 1.3 - 2, gy - h, 1, 0.9, "rgba(255,255,255,.9)");
    }
    ellipse(ctx, gx, gy + 0.6, 6, 1.5, "rgba(236,246,252,.85)");
  }
  if (tundra && r(310) > 0.88) {
    const px = x + 7 + r(311) * 17, py = y + 9 + r(312) * 15;
    ellipse(ctx, px + 0.8, py + 0.9, 2.4, 1.2, "rgba(40,60,80,.25)"); ellipse(ctx, px, py, 2, 1.4, "#8c99a3"); ellipse(ctx, px - 0.2, py - 0.8, 1.7, 0.8, "#f4f9fc");
  }
  // Brilhos de gelo: pontos brancos e alguns azulados.
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i < 3 ? "rgba(252,255,255,.7)" : "rgba(196,232,250,.75)"; ctx.fillRect(x + r(320 + i) * 28 + 2, y + r(330 + i) * 28 + 2, 1.5, 1.5); }
}
