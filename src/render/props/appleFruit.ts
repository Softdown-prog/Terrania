import { hash2 } from "../../world/random.ts";

/**
 * As maçãs na copa de uma macieira que ainda não foi colhida (ADR 0184, refeitas no ADR 0240).
 *
 * Seis maçãs de uns 9 px, dentro da copa (nunca soltas no ar): sombra no folhagem, corpo vermelho de dois tons, brilho, cabinho e uma folhinha.
 * Cada árvore espalha as suas de um jeito (a posição é sorteada pelas coordenadas da árvore, sempre igual para a mesma árvore), então a mata não parece
 * carimbada. As posições base seguem a copa dos desenhos de árvore de folha larga, que vai de uns 28 px para cada lado e de ~10 a ~72 px de altura.
 */
const SPOTS: ReadonlyArray<readonly [number, number]> = [
  [-17, -30], [-4, -52], [12, -42], [21, -24], [-22, -50], [3, -23], [14, -62], [-12, -64], [-9, -14],
];
const APPLES_PER_TREE = 6;

/** O contorno de uma maçã de raio `r` com o centro em (x, y): dois lóbulos no alto e a base mais estreita. */
function applePath(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.7);
  ctx.bezierCurveTo(x - r * 0.5, y - r * 1.15, x - r * 1.25, y - r * 0.7, x - r * 1.1, y + r * 0.1);
  ctx.bezierCurveTo(x - r * 0.95, y + r * 0.95, x - r * 0.4, y + r * 1.1, x, y + r * 0.92);
  ctx.bezierCurveTo(x + r * 0.4, y + r * 1.1, x + r * 0.95, y + r * 0.95, x + r * 1.1, y + r * 0.1);
  ctx.bezierCurveTo(x + r * 1.25, y - r * 0.7, x + r * 0.5, y - r * 1.15, x, y - r * 0.7);
  ctx.closePath();
}

/** O desenho de uma maçã com o centro em (x, y); `r` é o raio do corpo (padrão 4,2 px). */
export function drawApple(ctx: CanvasRenderingContext2D, x: number, y: number, r = 4.2): void {
  // sombra projetada na folhagem, para a maçã não parecer colada
  ctx.fillStyle = "rgba(14, 38, 18, 0.38)";
  ctx.beginPath(); ctx.ellipse(x + 0.8, y + r * 0.85, r * 0.95, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  // corpo: dois lóbulos no alto (o "coração" da maçã) e a base mais estreita; o contorno escuro é o mesmo desenho um pouco maior
  ctx.fillStyle = "#6e1218"; applePath(ctx, x, y, r); ctx.fill();
  ctx.fillStyle = "#cf2e2c"; applePath(ctx, x, y, r * 0.8); ctx.fill();   // vermelho principal
  const volume = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r * 1.1);   // volume: luz suave de cima e sombra na borda
  volume.addColorStop(0, "rgba(255, 150, 120, 0.55)"); volume.addColorStop(1, "rgba(70, 8, 16, 0.35)");
  ctx.fillStyle = volume; applePath(ctx, x, y, r * 0.9); ctx.fill();
  ctx.strokeStyle = "#4a0c12"; ctx.lineWidth = 0.7; applePath(ctx, x, y, r); ctx.stroke();   // linha fina de contorno
  ctx.fillStyle = "#a31f26";                                          // sombra do lado de baixo e da direita
  ctx.beginPath(); ctx.ellipse(x + r * 0.35, y + r * 0.45, r * 0.62, r * 0.42, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f2573f";                                          // luz do lado de cima e da esquerda
  ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.2, r * 0.42, r * 0.5, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ff9a7a";                                          // reflexo macio ao lado do brilho
  ctx.beginPath(); ctx.ellipse(x - r * 0.15, y - r * 0.05, r * 0.2, r * 0.3, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5a0f14";                                          // covinha onde nasce o cabinho
  ctx.beginPath(); ctx.ellipse(x, y - r * 0.62, r * 0.28, r * 0.14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255, 238, 226, 0.95)";                        // brilho
  ctx.fillRect(Math.round(x - r * 0.62), Math.round(y - r * 0.55), 2, 1);
  ctx.fillRect(Math.round(x - r * 0.62), Math.round(y - r * 0.55) + 1, 1, 1);
  // cabinho marrom e uma folhinha verde
  ctx.strokeStyle = "#4a2d18"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(x, y - r * 0.7); ctx.lineTo(x + 0.4, y - r * 1.35); ctx.stroke();
  ctx.fillStyle = "#3f8a34";
  ctx.beginPath(); ctx.ellipse(x + 2.1, y - r * 1.05, 2.1, 1.1, -0.45, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#79c063"; ctx.fillRect(Math.round(x + 1.2), Math.round(y - r * 1.05) - 1, 1, 1);
}

/** Onde ficam as maçãs de uma macieira, em pixels a partir do pé da árvore: o espalhamento é sorteado pelas coordenadas dela, sempre igual para a mesma árvore. */
export function appleSpots(x: number, y: number, variant: number): ReadonlyArray<readonly [number, number]> {
  const scale = 0.86 + variant * 0.24;
  const wx = Math.floor(x), wy = Math.floor(y);
  const first = Math.floor(hash2(wx, wy, 41) * SPOTS.length);
  const out: Array<readonly [number, number]> = [];
  for (let i = 0; i < APPLES_PER_TREE; i++) {
    const [dx, dy] = SPOTS[(first + i) % SPOTS.length]!;
    out.push([Math.round(dx * scale + (hash2(wx, wy, 50 + i) - 0.5) * 6), Math.round(dy * scale + (hash2(wx, wy, 70 + i) - 0.5) * 6)]);
  }
  return out;
}

/** As maçãs de uma macieira: `sx`/`sy` é o pé da árvore na tela; `x`/`y` a posição dela no mundo (sorteia o espalhamento); `variant` 0..1 é o tamanho. */
export function drawAppleTreeFruit(ctx: CanvasRenderingContext2D, sx: number, sy: number, x: number, y: number, variant: number, faded: boolean): void {
  ctx.save();
  if (faded) ctx.globalAlpha = 0.36;
  for (const [dx, dy] of appleSpots(x, y, variant)) drawApple(ctx, Math.round(sx + dx), Math.round(sy + dy), 4.2);
  ctx.restore();
}
