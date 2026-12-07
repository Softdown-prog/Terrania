/** Ipês-amarelos: apenas árvores existentes na borda vegetada Centro–Norte.
 * O tile original permanece a fonte de colisão, frutificação e save.
 */
import { getRegionWeights } from "../regions.ts";
import { REGION_BLEND_END_TILES, REGION_BLEND_START_TILES } from "../mapSize.ts";
import { hash2 } from "../random.ts";
import type { Tile } from "../terrain.ts";

/** Decide uma variação de pintura, não a existência de uma árvore. */
export function isNorthTransitionIpe(tx: number, ty: number, seed: number,
  tile: Pick<Tile, "tree" | "ground" | "biome">): boolean {
  if (!tile.tree || tile.ground !== "forest" ||
      (tile.biome !== "woodland" && tile.biome !== "meadow")) return false;
  // Ao norte da Travessia, sem invadir o norte glacial nem o eixo leste/oeste.
  if (ty >= -REGION_BLEND_START_TILES || ty <= -REGION_BLEND_END_TILES ||
      Math.abs(tx) > 1250) return false;
  const weights = getRegionWeights(tx, ty);
  if (weights.north < 0.04 || weights.north > 0.3 || weights.center < 0.6) return false;
  return hash2(tx, ty, seed + 62019) < 0.38;
}
