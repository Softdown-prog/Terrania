import { getWorldRegion } from "../regions.ts";
import { TILE_SIZE } from "../terrain.ts";
import { LANDMARK_CELL_TILES, getRegionalLandmarkForCell, type RegionalLandmark } from "../regionalLandmarks.ts";

/** Detector puro: faróis existentes no mapa, perto o suficiente para serem visitados a pé. */
export function nearEastBeacon(x: number, y: number, seed: number): RegionalLandmark | null {
  if (![x, y, seed].every(Number.isFinite) || !Number.isSafeInteger(seed) || seed < 0) return null;
  const tileX = Math.floor(x / TILE_SIZE), tileY = Math.floor(y / TILE_SIZE);
  if (getWorldRegion(tileX, tileY) !== "east") return null;
  const cellX = Math.floor(tileX / LANDMARK_CELL_TILES);
  const cellY = Math.floor(tileY / LANDMARK_CELL_TILES);
  const mark = getRegionalLandmarkForCell(cellX, cellY, seed);
  if (!mark || mark.kind !== "coast-beacon" || mark.region !== "east") return null;
  // O corpo central do farol bloqueia colisão; três tiles permitem alcançar pela borda.
  return Math.hypot(x - mark.x, y - mark.y) <= 3 * TILE_SIZE ? mark : null;
}
