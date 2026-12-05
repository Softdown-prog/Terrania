import { CHUNK_PIXELS, CHUNK_TILES, TILE_SIZE } from "../../../../world/terrain.ts";
import { valueNoise } from "../../../../world/random.ts";
import { CRACK_DARK, CRACK_LIGHT, ICE_CLEAR, ICE_DEEP, ICE_FROST, RIM, SNOW_BANK, lerpColor } from "./palette.ts";
import { lakeCoverage, wobbledCoverage, type LakeAt } from "./coverage.ts";

/** Uma amostra a cada 4 px, ampliada com suavização (um chunk com lago custa poucos ms). */
export const LAKE_STEP = 4;
export const LAKE_SIZE = CHUNK_PIXELS / LAKE_STEP;
/** Largura (em ruído) das rachaduras: finas, como fios. */
export const CRACK_WIDTH = 0.02;

const smooth = (t: number): number => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

/** Compõe uma cor com alfa 0..1 sobre `dst` (rgb não premultiplicado e alfa). */
function over(dst: [number, number, number, number], r: number, g: number, b: number, a: number): void {
  const out = a + dst[3] * (1 - a);
  if (out <= 0) { dst[0] = dst[1] = dst[2] = dst[3] = 0; return; }
  dst[0] = (r * a + dst[0] * dst[3] * (1 - a)) / out;
  dst[1] = (g * a + dst[1] * dst[3] * (1 - a)) / out;
  dst[2] = (b * a + dst[2] * dst[3] * (1 - a)) / out;
  dst[3] = out;
}

/** Fio fino de ruído: 1 sobre a linha onde o ruído vale 0,5 e 0 a `width` dela. */
const ridge = (n: number, width: number): number => Math.max(0, 1 - Math.abs(n - 0.5) / width);

/**
 * Rachaduras num ponto do mundo (0 a 1, sem a trava da borda): fios quase retos (ruído esticado numa direção), a clara e a
 * escura em direções diferentes, quebrados em trechos por outro ruído. Pura e global, então vale igual em qualquer chunk.
 */
export function cracksAt(gx: number, gy: number, seed: number): { light: number; dark: number } {
  return {
    light: ridge(valueNoise(gx / 7 + gy / 1.4, gy / 7 - gx / 1.4, seed + 863), CRACK_WIDTH) *
      smooth((valueNoise(gx / 3.5, gy / 3.5, seed + 864) - 0.5) / 0.15),
    dark: ridge(valueNoise(gx / 6 - gy / 1.2, gy / 6 + gx / 1.2, seed + 865), CRACK_WIDTH) *
      smooth((valueNoise(gx / 3.5, gy / 3.5, seed + 866) - 0.5) / 0.15),
  };
}

/**
 * RGBA do lago congelado de um chunk (ADR 0187), `LAKE_SIZE` × `LAKE_SIZE`: monte de neve na margem, gelo com costa
 * orgânica (gelo grosso e fosco em manchas, gelo fino e azul no meio), rachaduras brancas e azul-escuras, brilhos e um fio
 * branco na borda. Pura (sem canvas): tudo sai de funções globais e de um mapa de tiles que cobre a margem do chunk,
 * então chunks vizinhos se encaixam e o mesmo chunk dá sempre os mesmos pixels.
 */
export function shadeFrozenLake(cx: number, cy: number, seed: number, lakeAt: LakeAt): Uint8ClampedArray {
  const out = new Uint8ClampedArray(LAKE_SIZE * LAKE_SIZE * 4);
  const originX = cx * CHUNK_TILES, originY = cy * CHUNK_TILES;
  for (let j = 0; j < LAKE_SIZE; j++) for (let i = 0; i < LAKE_SIZE; i++) {
    const tx = ((i + 0.5) * LAKE_STEP) / TILE_SIZE, ty = ((j + 0.5) * LAKE_STEP) / TILE_SIZE;
    const gx = originX + tx, gy = originY + ty;
    const clean = lakeCoverage(lakeAt, tx, ty), c = wobbledCoverage(clean, gx, gy, seed);
    const px: [number, number, number, number] = [0, 0, 0, 0];
    // 1. Monte de neve na margem: só perto do lago (portão pela cobertura limpa), mais denso junto do gelo.
    const gate = smooth(clean * 4);
    const bank = smooth((c - 0.1) / 0.4) * gate;
    if (bank > 0.002) over(px, SNOW_BANK[0], SNOW_BANK[1], SNOW_BANK[2], 0.8 * bank);
    // 2. Gelo: opaco de 0,5 para dentro, com a borda macia. Manchas de gelo grosso e fosco sobre gelo azul e fino.
    const ice = smooth((c - 0.46) / 0.08);
    if (ice > 0.001) {
      const frost = smooth((valueNoise(gx / 6 + 3, gy / 5, seed + 861) - 0.3) / 0.5);
      const inner = smooth((c - 0.5) / 0.5);
      let [r, g, b] = lerpColor(lerpColor(ICE_CLEAR, ICE_DEEP, inner * 0.7), ICE_FROST, frost * 0.5);
      // Rachaduras (`cracksAt`), só longe da borda.
      const crackGate = smooth((c - 0.62) / 0.2);
      const { light: lightRaw, dark: darkRaw } = cracksAt(gx, gy, seed);
      const light = lightRaw * crackGate, dark = darkRaw * crackGate;
      if (dark > 0) { r += (CRACK_DARK[0] - r) * 0.45 * dark; g += (CRACK_DARK[1] - g) * 0.45 * dark; b += (CRACK_DARK[2] - b) * 0.45 * dark; }
      if (light > 0) { r += (CRACK_LIGHT[0] - r) * 0.75 * light; g += (CRACK_LIGHT[1] - g) * 0.75 * light; b += (CRACK_LIGHT[2] - b) * 0.75 * light; }
      // Brilhos de geada: pontos claros, bem raros.
      const glint = valueNoise(gx * 2.3, gy * 2.3, seed + 867) > 0.965 ? 0.45 : 0;
      if (glint) { r += (255 - r) * glint; g += (255 - g) * glint; b += (255 - b) * glint; }
      over(px, r, g, b, ice);
    }
    // 3. Fio branco na linha d'água, fino e só do lado de dentro da costa.
    const rim = Math.max(0, 1 - Math.abs(c - 0.5) / 0.07) * smooth((c - 0.4) / 0.1);
    if (rim > 0.01) over(px, RIM[0], RIM[1], RIM[2], 0.75 * rim);
    const o = (j * LAKE_SIZE + i) * 4;
    out[o] = px[0]; out[o + 1] = px[1]; out[o + 2] = px[2]; out[o + 3] = Math.round(px[3] * 255);
  }
  return out;
}
