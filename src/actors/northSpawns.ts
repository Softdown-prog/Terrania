import { RegionalMonster } from "./RegionalMonster.ts";
import { NORTH_COAST_KINDS } from "../monsters/catalog.ts";
import { canWalkOnSeed } from "../world/collision.ts";
import { hash2 } from "../world/random.ts";
import { getWorldRegion } from "../world/regions.ts";
import { CHUNK_TILES, TILE_SIZE, getTile } from "../world/terrain.ts";
import { protectedSurfaceTile } from "../world/village.ts";

/**
 * Os bichos da costa gelada (morsa, foca; ADR 0192) moram nos lagos congelados, mas o lago é água e ninguém pisa nele: eles nascem na **margem**, num tile de tundra ou de
 * neve a até `SHORE_LAKE_RADIUS` tiles de um tile de lago. O mundo é o mesmo para a mesma semente: o bloco, a semente e o sorteio decidem tudo, sem relógio.
 */
export const NORTH_SHORE_CHANCE = .55;
/** Distância máxima, em tiles, entre o bicho e a água do lago. */
export const SHORE_LAKE_RADIUS = 3;
/** Passo da grade grossa que procura o lago dentro do bloco (um lago menor que isso passa batido, e tudo bem). */
const LAKE_PROBE_STEP = 4;
const SHORE_BIOMES: readonly string[] = ["tundra", "snowfield"];
const isLake = (tx: number, ty: number, seed: number): boolean => getTile(tx, ty, seed).biome === "frozen-lake";
/** Há água de lago congelado dentro do raio da margem em volta deste tile? */
export function nearFrozenLake(tx: number, ty: number, seed: number): boolean {
  for (let dy = -SHORE_LAKE_RADIUS; dy <= SHORE_LAKE_RADIUS; dy++) for (let dx = -SHORE_LAKE_RADIUS; dx <= SHORE_LAKE_RADIUS; dx++)
    if (Math.max(Math.abs(dx), Math.abs(dy)) <= SHORE_LAKE_RADIUS && isLake(tx + dx, ty + dy, seed)) return true;
  return false;
}

/** Um encontro por bloco (no máximo), na margem de um lago congelado do Norte. Ids estáveis: `north-shore:<semente>:<bloco>:<n>`. */
export function northShoreSpawns(cx: number, cy: number, seed: number): RegionalMonster[] {
  if (![cx, cy, seed].every(Number.isSafeInteger)) return [];
  const minX = cx * CHUNK_TILES, minY = cy * CHUNK_TILES;
  if (getWorldRegion(minX + CHUNK_TILES / 2, minY + CHUNK_TILES / 2) !== "north" || hash2(cx, cy, seed + 32001) > NORTH_SHORE_CHANCE) return [];
  let lake: [number, number] | null = null;
  for (let py = 0; py < CHUNK_TILES && !lake; py += LAKE_PROBE_STEP) for (let px = 0; px < CHUNK_TILES && !lake; px += LAKE_PROBE_STEP)
    if (isLake(minX + px, minY + py, seed)) lake = [minX + px, minY + py];
  if (!lake) return [];
  // procura, a partir de um ponto sorteado, o primeiro tile de margem dentro do bloco, perto do lago achado
  const side = SHORE_LAKE_RADIUS * 2 + 3, total = side * side, start = Math.floor(hash2(cx, cy, seed + 32007) * total);
  for (let k = 0; k < total; k++) {
    const n = (start + k) % total, tx = lake[0] - SHORE_LAKE_RADIUS - 1 + (n % side), ty = lake[1] - SHORE_LAKE_RADIUS - 1 + Math.floor(n / side);
    if (tx < minX || tx >= minX + CHUNK_TILES || ty < minY || ty >= minY + CHUNK_TILES) continue;
    if (getWorldRegion(tx, ty) !== "north" || protectedSurfaceTile(tx, ty) || !canWalkOnSeed((tx + .5) * TILE_SIZE, (ty + .5) * TILE_SIZE, seed)) continue;
    if (!SHORE_BIOMES.includes(getTile(tx, ty, seed).biome) || !nearFrozenLake(tx, ty, seed)) continue;
    const kind = NORTH_COAST_KINDS[Math.floor(hash2(cx, cy * 11, seed + 32013) * NORTH_COAST_KINDS.length)]!;
    return [new RegionalMonster(`north-shore:${seed}:${cx}:${cy}:0`, kind, (tx + .5) * TILE_SIZE, (ty + .5) * TILE_SIZE)];
  }
  return [];
}
