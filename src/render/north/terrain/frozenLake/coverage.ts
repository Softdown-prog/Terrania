import { valueNoise } from "../../../../world/random.ts";

/** Pergunta se o tile local (lx, ly) de um chunk é gelo de lago congelado; vale de -2 a CHUNK_TILES + 1. */
export type LakeAt = (lx: number, ly: number) => boolean;

/** Quanto a borda pode se afastar da borda do tile (em fração de tile): cerca de 10 px, para a costa seguir a colisão. */
export const COAST_WOBBLE = 0.3;

/**
 * Cobertura de gelo (0 a 1) num ponto do chunk, em tiles locais com fração: interpola entre os centros dos tiles, então a
 * costa (cobertura 0,5) passa pela borda entre um tile de gelo e um de terra, onde fica a colisão.
 */
export function lakeCoverage(lakeAt: LakeAt, tx: number, ty: number): number {
  const u = tx - 0.5, v = ty - 0.5;
  const i = Math.floor(u), j = Math.floor(v), fx = u - i, fy = v - j;
  const m = (x: number, y: number): number => lakeAt(x, y) ? 1 : 0;
  return (m(i, j) * (1 - fx) + m(i + 1, j) * fx) * (1 - fy) + (m(i, j + 1) * (1 - fx) + m(i + 1, j + 1) * fx) * fy;
}

/** A mesma cobertura com a costa ondulada por ruído global, limitada por `COAST_WOBBLE`. */
export function wobbledCoverage(clean: number, gx: number, gy: number, seed: number): number {
  const wobble = (valueNoise(gx / 2.6, gy / 2.6, seed + 851) - 0.5) * COAST_WOBBLE * 2 +
    (valueNoise(gx / 0.8, gy / 0.8, seed + 853) - 0.5) * COAST_WOBBLE * 0.6;
  return clean + wobble;
}
