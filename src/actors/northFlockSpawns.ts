import { RegionalMonster } from "./RegionalMonster.ts";
import { canWalkOnSeed } from "../world/collision.ts";
import { hash2 } from "../world/random.ts";
import { getWorldRegion } from "../world/regions.ts";
import { CHUNK_TILES, TILE_SIZE, getTile } from "../world/terrain.ts";
import { protectedSurfaceTile } from "../world/village.ts";

/**
 * O bando de corvos do Norte (ADR 0203): o Corvo da Nevasca anda sozinho pelo povoamento comum, mas de vez em quando um bando inteiro pousa na tundra ou na neve.
 * É um nascimento próprio, no molde da matilha de lobos do Centro: o bloco, a semente e o sorteio decidem tudo, sem relógio, e os ids são estáveis
 * (`north-flock:<semente>:<bloco>:<n>`), então o derrotado só volta pelo prazo normal da simulação.
 */
export const NORTH_FLOCK_CHANCE = .12;
/** O bando tem de três a cinco corvos: três sempre, mais um com 40 % de chance e mais outro com 15 %. */
export const FLOCK_MIN = 3;
export const FLOCK_MAX = 5;
/** Distância máxima, em tiles, de cada corvo até o primeiro do bando. */
export const FLOCK_MAX_SPREAD_TILES = 3;
const FLOCK_BIOMES: readonly string[] = ["tundra", "snowfield"];

export function flockSize(cx: number, cy: number, seed: number): number {
  return FLOCK_MIN + (hash2(cx, cy, seed + 33011) < .4 ? 1 : 0) + (hash2(cx, cy, seed + 33013) < .15 ? 1 : 0);
}

/** Um bando por bloco (no máximo) no Norte. Cada corvo procura (em até seis tentativas) um tile livre perto do primeiro, sempre dentro do mesmo bloco. */
export function northFlockSpawns(cx: number, cy: number, seed: number): RegionalMonster[] {
  if (![cx, cy, seed].every(Number.isSafeInteger)) return [];
  const minX = cx * CHUNK_TILES, minY = cy * CHUNK_TILES;
  if (getWorldRegion(minX + CHUNK_TILES / 2, minY + CHUNK_TILES / 2) !== "north" || hash2(cx, cy, seed + 33001) > NORTH_FLOCK_CHANCE) return [];
  const spot = (tx: number, ty: number): boolean => getWorldRegion(tx, ty) === "north" && !protectedSurfaceTile(tx, ty) &&
    FLOCK_BIOMES.includes(getTile(tx, ty, seed).biome) && canWalkOnSeed((tx + .5) * TILE_SIZE, (ty + .5) * TILE_SIZE, seed);
  const tx = minX + Math.floor(hash2(cx * 7, cy, seed + 33007) * CHUNK_TILES);
  const ty = minY + Math.floor(hash2(cx, cy * 7, seed + 33009) * CHUNK_TILES);
  if (!spot(tx, ty)) return [];
  const id = (n: number): string => `north-flock:${seed}:${cx}:${cy}:${n}`;
  const out = [new RegionalMonster(id(0), "blizzard-crow", (tx + .5) * TILE_SIZE, (ty + .5) * TILE_SIZE)];
  const clamp = (value: number, low: number): number => Math.max(low, Math.min(low + CHUNK_TILES - 1, value));
  for (let n = 1; n < flockSize(cx, cy, seed); n++) for (let attempt = 0; attempt < 6; attempt++) {
    const px = clamp(tx + Math.round((hash2(cx + n * 3 + attempt, cy, seed + 33017) * 2 - 1) * FLOCK_MAX_SPREAD_TILES), minX);
    const py = clamp(ty + Math.round((hash2(cx, cy + n * 3 + attempt, seed + 33019) * 2 - 1) * FLOCK_MAX_SPREAD_TILES), minY);
    if (!spot(px, py) || out.some(m => Math.floor(m.x / TILE_SIZE) === px && Math.floor(m.y / TILE_SIZE) === py)) continue;
    out.push(new RegionalMonster(id(n), "blizzard-crow", (px + .5) * TILE_SIZE, (py + .5) * TILE_SIZE));
    break;
  }
  return out;
}
