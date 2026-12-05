import { MAP_EDGE_TILES, REGION_BLEND_END_TILES, REGION_BLEND_START_TILES } from "./mapSize.ts";

/**
 * A escada de dificuldade (ADR 0185): quanto mais longe da Vila da Travessia, mais perigoso. A distância é a mesma medida que
 * organiza as regiões (a maior entre |x| e |y|, em tiles), então o nível sugerido acompanha o mapa sem número solto.
 * Só dados e contas: nenhuma criatura muda por causa disto (as fichas e o povoamento usarão o nível sugerido em fatias futuras).
 */
export type LevelBandId = "travessia" | "mistura" | "regiao" | "profundo" | "extremo";

export interface LevelBand {
  readonly id: LevelBandId;
  readonly name: string;
  /** Rótulo curto para o mapa e o diário. */
  readonly danger: "baixo" | "médio" | "alto" | "muito alto" | "extremo";
  /** Distância em tiles em que a faixa começa (inclusive) e acaba (exclusive, menos a última, que vai até a borda). */
  readonly from: number;
  readonly to: number;
  readonly minLevel: number;
  readonly maxLevel: number;
}

/** O fim do interior profundo e o começo dos extremos (proposta do dono, ajustável aqui). */
export const DEEP_START_TILES = 9_000;
export const EXTREME_START_TILES = 12_500;

export const LEVEL_BANDS: readonly LevelBand[] = [
  { id: "travessia", name: "Terras da Travessia", danger: "baixo", from: 0, to: REGION_BLEND_START_TILES, minLevel: 1, maxLevel: 20 },
  { id: "mistura", name: "Fronteira das regiões", danger: "médio", from: REGION_BLEND_START_TILES, to: REGION_BLEND_END_TILES, minLevel: 20, maxLevel: 40 },
  { id: "regiao", name: "Coração da região", danger: "alto", from: REGION_BLEND_END_TILES, to: DEEP_START_TILES, minLevel: 40, maxLevel: 70 },
  { id: "profundo", name: "Interior profundo", danger: "muito alto", from: DEEP_START_TILES, to: EXTREME_START_TILES, minLevel: 70, maxLevel: 90 },
  { id: "extremo", name: "Extremos", danger: "extremo", from: EXTREME_START_TILES, to: MAP_EDGE_TILES, minLevel: 90, maxLevel: 100 },
];

/** A distância do ponto (em tiles) à Vila, pela medida das regiões; inválido conta como 0. */
export function distanceFromVillage(tx: number, ty: number): number {
  if (!Number.isFinite(tx) || !Number.isFinite(ty)) return 0;
  return Math.max(Math.abs(tx), Math.abs(ty));
}

/** A faixa de dificuldade em (tx, ty), em tiles; além da borda vale a última. */
export function levelBandAt(tx: number, ty: number): LevelBand {
  const distance = distanceFromVillage(tx, ty);
  for (const band of LEVEL_BANDS) if (distance < band.to) return band;
  return LEVEL_BANDS[LEVEL_BANDS.length - 1]!;
}

/** O nível sugerido em (tx, ty): sobe em linha reta dentro da faixa, de 1 a 100. */
export function suggestedLevelAt(tx: number, ty: number): number {
  const band = levelBandAt(tx, ty);
  const progress = Math.min(1, Math.max(0, (distanceFromVillage(tx, ty) - band.from) / (band.to - band.from)));
  return Math.round(band.minLevel + (band.maxLevel - band.minLevel) * progress);
}
