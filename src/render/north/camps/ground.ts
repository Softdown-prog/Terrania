import { ellipse, rgba } from "../../draw.ts";
import { CampBrush } from "./brush.ts";
import { BONE_DARK, SNOW, SOOT, WOOD, noise } from "./palette.ts";

/** Manchas do chão: fuligem, terra, lama, cinza, gelo sujo e neve amarelada. */
const PATCH = [SOOT, WOOD.base, "#8a7a62", "#6f8392", "#b9a98c", "#c9d6df", "#4a3a2c"] as const;

/** Chão do acampamento: neve pisada e suja em manchas, marcas de pés e de lâminas de trenó, um pouco de cinza em volta da fogueira. */
export function paintCampGround(c: CanvasRenderingContext2D, v: number): void {
  const brush = new CampBrush(c);
  c.save();
  const g = c.createRadialGradient(0, 4, 8, 0, 4, 118); g.addColorStop(0, rgba(WOOD.dark, 0.34)); g.addColorStop(0.62, rgba(BONE_DARK, 0.22)); g.addColorStop(1, rgba(SNOW.base, 0));
  c.beginPath(); c.ellipse(0, 4, 118, 50, 0, 0, Math.PI * 2); c.fillStyle = g; c.fill();
  for (let i = 0; i < 12; i++) {
    const a = noise(i, v, 71) * Math.PI * 2, d = 30 + noise(i, v, 73) * 70;
    ellipse(c, Math.cos(a) * d, 4 + Math.sin(a) * d * 0.42, 6 + noise(i, v, 75) * 9, 2 + noise(i, v, 77) * 2.4, rgba(PATCH[i % PATCH.length]!, 0.22));
  }
  for (let i = 0; i < 7; i++) brush.line([[-90 + i * 26, 38 + (i % 2) * 3], [-82 + i * 26, 36 + (i % 2) * 3]], rgba(SNOW.dark, 0.7), 1.3);
  brush.line([[40, 44], [96, 44]], rgba(SNOW.dark, 0.6), 1.2); brush.line([[40, 48], [96, 48]], rgba(SNOW.dark, 0.6), 1.2);
  c.restore();
}
