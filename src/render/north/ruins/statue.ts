import type { IceRuinPiece } from "../../../world/north/ruins.ts";
import { ellipse, rgba, softShadow } from "../../draw.ts";
import { GLOW, GLOW_CORE, ICE, IRON, MOSSY, OUTLINE, SNOW, STONE, crack, drift, line, noise, outline, poly, volume } from "./palette.ts";

/** Estátua de cavaleiro em guarda: pedestal rachado, corpo de armadura de pedra com ombreiras, escudo e espada de pedra cravada no chão, elmo com fenda que ainda brilha e geada por cima. Uma em cada três perdeu a cabeça. */
export function paintIceRuinStatue(c: CanvasRenderingContext2D, piece: IceRuinPiece, v: number, idx: number): void {
  const hw = piece.w / 2, headless = noise(idx, v, 31) > 0.66;
  c.save(); c.translate(piece.x, piece.y);
  softShadow(c, 3, 3, piece.w * 1.15, 3.4, 0.36);
  drift(c, 0, 3.2, hw + 5, 3);
  // pedestal
  poly(c, [[-hw - 2, 4], [-hw - 1, -4], [hw + 1, -4], [hw + 2, 4]]); c.fillStyle = volume(c, -hw - 2, hw + 2, STONE); c.fill(); outline(c, 1.1);
  line(c, [[-hw, -1], [hw, -1]], rgba(STONE.dark, 0.7), 0.8);
  crack(c, hw * 0.4, -4, 7, idx + v);
  // pernas e corpo
  poly(c, [[-hw * 0.7, -4], [-hw * 0.65, -20], [hw * 0.65, -20], [hw * 0.7, -4]]); c.fillStyle = volume(c, -hw, hw, STONE); c.fill(); outline(c, 1);
  poly(c, [[-hw * 0.95, -20], [-hw * 0.5, -32], [hw * 0.5, -32], [hw * 0.95, -20]]); c.fillStyle = volume(c, -hw, hw, STONE); c.fill(); outline(c, 1.1);
  line(c, [[0, -31], [0, -20]], rgba(STONE.dark, 0.7), 0.9);
  line(c, [[-hw * 0.6, -26], [hw * 0.6, -26]], rgba(STONE.dark, 0.6), 0.8);
  // ombreiras
  for (const s of [-1, 1]) { ellipse(c, s * hw * 0.88, -29, 4.2, 3, rgba(STONE.base, 0.95)); ellipse(c, s * hw * 0.88 - s * 0.6, -29.8, 2.4, 1.4, STONE.light); }
  // escudo à esquerda, espada cravada à direita
  c.beginPath(); c.ellipse(-hw - 2.4, -16, 4.4, 6.6, 0, 0, Math.PI * 2); c.fillStyle = volume(c, -hw - 7, -hw + 2, STONE); c.fill(); outline(c, 1);
  ellipse(c, -hw - 2.4, -16, 1.6, 1.8, rgba(IRON, 0.9)); line(c, [[-hw - 2.4, -21], [-hw - 2.4, -11]], rgba(STONE.dark, 0.7), 0.8);
  line(c, [[hw + 2.6, -4], [hw + 2.6, -30]], OUTLINE, 3); line(c, [[hw + 2.6, -4], [hw + 2.6, -30]], STONE.base, 1.6);
  line(c, [[hw - 0.6, -22], [hw + 5.8, -22]], OUTLINE, 2.4); line(c, [[hw - 0.4, -22], [hw + 5.6, -22]], IRON, 1.2);
  if (!headless) {
    // elmo com viseira, fenda azul e penacho de pedra
    c.beginPath(); c.ellipse(0, -37.5, 5.2, 6, 0, 0, Math.PI * 2); c.fillStyle = volume(c, -6, 6, STONE); c.fill(); outline(c, 1.1);
    line(c, [[-3.6, -38], [3.6, -38]], GLOW, 1.8); line(c, [[-2.4, -38], [2.4, -38]], GLOW_CORE, 0.8);
    line(c, [[0, -43], [1.6, -47], [3.6, -45.6]], rgba(STONE.light, 0.95), 1.4);
  } else {
    poly(c, [[-4, -32], [-3, -36], [-0.4, -34], [1.6, -37], [4, -33]]); c.fillStyle = volume(c, -4, 4, STONE); c.fill(); outline(c, 1);
    ellipse(c, hw * 0.5 + 7, 1, 4.4, 3.2, STONE.base); ellipse(c, hw * 0.5 + 6.4, 0.4, 2.2, 1.4, STONE.light);
  }
  // geada
  ellipse(c, 0, -32.6, hw * 0.7, 1.6, SNOW.light); ellipse(c, -hw * 0.6, -4.4, hw * 0.4, 1.2, SNOW.base);
  for (let i = 0; i < 3; i++) line(c, [[-hw * 0.5 + i * hw * 0.5, -22], [-hw * 0.5 + i * hw * 0.5 + 2, -21]], rgba(ICE, 0.9), 0.9);
  ellipse(c, -hw * 0.3, -12, hw * 0.4, 2.2, rgba(MOSSY.base, 0.45));
  c.restore();
}
