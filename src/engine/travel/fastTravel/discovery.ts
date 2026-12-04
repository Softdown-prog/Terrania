import { DEFAULT_STATION, STATIONS, STATION_IDS, isStationId, type StationId } from "./stations.ts";

/** A distância (em pixels) a que o herói "conhece" uma estação: andar até a cidade basta, sem precisar chegar ao condutor. */
export const DISCOVERY_RADIUS = 480;

/** Estações conhecidas vindas do save (ou de qualquer lugar): só ids de estações que existem, sem repetir, sempre com a Vila, na ordem fixa das estações. */
export function normalizeStations(value: unknown): StationId[] {
  const seen = new Set<StationId>([DEFAULT_STATION]);
  if (Array.isArray(value)) for (const id of value) if (isStationId(id)) seen.add(id);
  return STATION_IDS.filter(id => seen.has(id));
}
/** O save só guarda a lista quando o herói conhece mais do que a Vila. */
export const worthSaving = (known: readonly StationId[]): boolean => known.some(id => id !== DEFAULT_STATION);

/** Anota as estações que ficam ao alcance do herói; devolve as novas (para avisar e salvar). */
export function discoverNear(known: Set<StationId>, x: number, y: number): StationId[] {
  const found: StationId[] = [];
  for (const id of STATION_IDS) {
    if (known.has(id) || !(Math.hypot(STATIONS[id].at.x - x, STATIONS[id].at.y - y) <= DISCOVERY_RADIUS)) continue;
    known.add(id); found.push(id);
  }
  return found;
}
