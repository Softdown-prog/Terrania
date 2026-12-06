import type { EastBeaconsState } from "./questState.ts";

export const EAST_BEACONS_GOAL = 3;
const REAL_LANDMARK_ID = /^regional:-?(?:0|[1-9]\d*):-?(?:0|[1-9]\d*)$/;

export const emptyEastBeacons = (): EastBeaconsState => ({ discovered: [] });

/** Somente IDs de marcos determinísticos, sem repetição ou progresso acima da meta. */
export function normalizeEastBeacons(raw: unknown): EastBeaconsState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return emptyEastBeacons();
  const discovered = (raw as Record<string, unknown>).discovered;
  if (!Array.isArray(discovered)) return emptyEastBeacons();
  const ids: string[] = [];
  for (const id of discovered) {
    if (typeof id !== "string" || !REAL_LANDMARK_ID.test(id) || ids.includes(id)) continue;
    ids.push(id);
    if (ids.length === EAST_BEACONS_GOAL) break;
  }
  return { discovered: ids };
}

export const eastBeaconsStarted = (state: EastBeaconsState): boolean => state.discovered.length > 0;
export const isEastLandmarkId = (value: string): boolean => REAL_LANDMARK_ID.test(value);
