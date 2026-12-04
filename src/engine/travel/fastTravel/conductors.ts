import { CAPITAL_CONDUCTOR_ID, SOUTH_CONDUCTOR_ID, VILLAGE_CONDUCTOR_ID } from "../../../npcs/travel/index.ts";
import type { StationId } from "./stations.ts";

/** Em que estação cada condutor trabalha (ADR 0182); `null` para quem não é condutor. */
const STATION_OF: Readonly<Record<string, StationId>> = {
  [VILLAGE_CONDUCTOR_ID]: "village", [CAPITAL_CONDUCTOR_ID]: "capital", [SOUTH_CONDUCTOR_ID]: "south-city",
};
export const conductorStation = (npcId: string): StationId | null => Object.hasOwn(STATION_OF, npcId) ? STATION_OF[npcId]! : null;
