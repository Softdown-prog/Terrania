import { valueNoise } from "../random.ts";

/** Acima deste valor do ruído, a neve profunda do polo é geleira: um bloco de gelo que fecha o caminho (ADR 0200). */
export const GLACIER_THRESHOLD = 0.76;
/** A geleira só nasce onde o Norte é forte (peso da região acima disto): nas bordas da mistura com o Centro a neve segue livre. */
export const GLACIER_MIN_NORTH = 0.6;

/**
 * O ruído (0 a 1) que define as geleiras do Norte. Duas escalas: a grande desenha as manchas (dezenas de tiles) e a pequena
 * recorta a borda, para que o contorno não seja liso. É a fonte única: o terreno decide "é geleira" por ele e o desenho usa o mesmo valor.
 */
export function glacierNoise(tx: number, ty: number, seed: number): number {
  return valueNoise(tx / 18 + 3.1, ty / 18 - 1.7, seed + 7001) * 0.8 +
    valueNoise(tx / 6 - 5.3, ty / 6 + 2.2, seed + 7007) * 0.2;
}

/** O tile é de geleira? Só depende do lugar; quem chama garante o bioma (neve profunda) e o peso do Norte. */
export function isGlacier(tx: number, ty: number, seed: number): boolean {
  return glacierNoise(tx, ty, seed) > GLACIER_THRESHOLD;
}
