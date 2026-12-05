import type { Biome } from "../../world/biomes.ts";
import type { RockStyle } from "./types.ts";

/** Biomas de deserto: a pedra é de arenito, sem musgo. Nos do Norte a pedra é de rocha com neve. Os demais mantêm a pedra de sempre. */
const SANDSTONE_BIOMES: ReadonlySet<Biome> = new Set<Biome>(["dunes", "ruins"]);

/** Biomas do Norte: a pedra tem neve em cima e no pé, sem musgo (ADR 0188). */
const FROST_BIOMES: ReadonlySet<Biome> = new Set<Biome>(["tundra", "snowfield", "frozen-lake"]);

/** Qual estilo de pedra o bioma pede. */
export function rockStyleFor(biome: Biome): RockStyle {
  return SANDSTONE_BIOMES.has(biome) ? "sandstone" : FROST_BIOMES.has(biome) ? "frost" : "moss";
}
