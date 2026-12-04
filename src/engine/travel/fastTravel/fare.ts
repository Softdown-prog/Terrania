import { TILE_SIZE } from "../../../world/terrain.ts";
import { STATIONS, type StationId } from "./stations.ts";

/** O preço de um trecho, em Terrania Gold, vai de 500 (perto) a 600 (a distância cheia ou mais), em passos de 10 (pedido do dono, 2026-12-04). */
export const FARE_MIN = 500;
export const FARE_MAX = 600;
/** A distância, em tiles, a partir da qual o trecho custa o máximo. */
export const FARE_FULL_DISTANCE_TILES = 8_000;
const FARE_STEP = 10;

/** A distância em linha reta entre duas estações, em tiles. */
export function legDistanceTiles(from: StationId, to: StationId): number {
  const a = STATIONS[from].at, b = STATIONS[to].at;
  return Math.hypot(a.x - b.x, a.y - b.y) / TILE_SIZE;
}
/** O preço de um trecho de `tiles` de distância: cresce com ela entre o mínimo e o máximo; distância inválida cobra o mínimo. */
export function fareForDistance(tiles: number): number {
  if (!Number.isFinite(tiles) || tiles <= 0) return FARE_MIN;
  const part = Math.min(1, tiles / FARE_FULL_DISTANCE_TILES);
  return Math.round((FARE_MIN + (FARE_MAX - FARE_MIN) * part) / FARE_STEP) * FARE_STEP;
}
/** O preço do trecho entre duas estações. */
export const legFare = (from: StationId, to: StationId): number => fareForDistance(legDistanceTiles(from, to));
