import { ellipse, rgba } from "../../draw.ts";
import { GLOW, ICE, MOSSY, RUST, SNOW, SOOT, STONE, line, noise } from "./palette.ts";

/** Chão da ruína: lajes quebradas meio cobertas de neve, manchas de geada, musgo frio, fuligem e um brilho fraco azul onde guardam. */
export function paintIceRuinGround(c: CanvasRenderingContext2D, v: number): void {
  c.save();
  const g = c.createRadialGradient(0, 2, 8, 0, 2, 120); g.addColorStop(0, rgba(STONE.dark, 0.34)); g.addColorStop(0.6, rgba(STONE.base, 0.22)); g.addColorStop(1, rgba(SNOW.base, 0));
  c.beginPath(); c.ellipse(0, 2, 120, 52, 0, 0, Math.PI * 2); c.fillStyle = g; c.fill();
  // lajes
  for (let i = 0; i < 10; i++) {
    const x = -90 + noise(i, v, 61) * 180, y = -30 + noise(i, v, 63) * 64, w = 10 + noise(i, v, 65) * 10;
    ellipse(c, x, y, w, w * 0.34, rgba(STONE.base, 0.3)); line(c, [[x - w * 0.8, y + 1], [x + w * 0.8, y]], rgba(STONE.dark, 0.35), 0.8);
  }
  for (let i = 0; i < 6; i++) ellipse(c, -80 + noise(i, v, 67) * 160, -20 + noise(i, v, 69) * 56, 6 + noise(i, v, 71) * 8, 2.2, rgba(i % 2 ? SOOT : MOSSY.base, 0.2));
  for (let i = 0; i < 5; i++) ellipse(c, -70 + noise(i, v, 73) * 140, -14 + noise(i, v, 75) * 44, 5 + noise(i, v, 77) * 6, 1.8, rgba(ICE, 0.35));
  // cinza de brasa velha, ferrugem de ferragem e lascas de gelo sujo
  for (let i = 0; i < 4; i++) ellipse(c, -60 + noise(i, v, 79) * 120, -10 + noise(i, v, 81) * 40, 3 + noise(i, v, 83) * 4, 1.4, rgba(i % 2 ? RUST : "#c9d6df", 0.3));
  for (let i = 0; i < 3; i++) line(c, [[-50 + i * 40, -8 + i * 6], [-44 + i * 40, -6 + i * 6]], rgba("#6f8392", 0.5), 1);
  ellipse(c, 0, 6, 54, 16, rgba(GLOW, 0.06));
  c.restore();
}
