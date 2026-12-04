import { valueNoise } from "../random.ts";

/** Os lagos extras só nascem onde o Norte é forte (peso da região acima disto): na borda com o Centro o gelo não invade as florestas. */
export const NORTH_LAKE_MIN_NORTH = 0.6;
/** Os grandes lagos só nascem no coração do polo. */
export const GREAT_LAKE_MIN_NORTH = 0.78;
/** Abaixo deste valor do ruído de lagoas, o tile é uma lagoa congelada (muitas, pequenas). */
export const POND_THRESHOLD = 0.14;
/** Abaixo deste valor do ruído de bacias, o tile é parte de um grande lago congelado (poucos, enormes). */
export const GREAT_LAKE_THRESHOLD = 0.2;

/** Lagoas: manchas de 6 a 14 tiles, duas escalas para recortar a margem. Fonte única do terreno e dos testes. */
export function pondNoise(tx: number, ty: number, seed: number): number {
  return valueNoise(tx / 9 + 7.7, ty / 9 - 3.9, seed + 7101) * 0.75 + valueNoise(tx / 4 - 1.3, ty / 4 + 6.1, seed + 7103) * 0.25;
}

/** Bacias: o ruído de escala larga (dezenas de tiles) que desenha os grandes lagos, com a margem recortada por uma escala menor. */
export function greatLakeNoise(tx: number, ty: number, seed: number): number {
  return valueNoise(tx / 52 - 2.4, ty / 52 + 9.3, seed + 7111) * 0.85 + valueNoise(tx / 11 + 4.2, ty / 11 - 8.6, seed + 7117) * 0.15;
}

/** O tile é um lago extra do Norte (ADR 0202)? Quem chama garante que é o frio extremo e que não é centro nem terra limpa. */
export function isNorthLake(tx: number, ty: number, seed: number, northWeight: number): boolean {
  if (northWeight < NORTH_LAKE_MIN_NORTH) return false;
  if (pondNoise(tx, ty, seed) < POND_THRESHOLD) return true;
  return northWeight >= GREAT_LAKE_MIN_NORTH && greatLakeNoise(tx, ty, seed) < GREAT_LAKE_THRESHOLD;
}
