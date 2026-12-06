import { EAST_BEACONS_GOAL, emptyEastBeacons, isEastLandmarkId, normalizeEastBeacons } from "./normalize.ts";
import type { EastBeaconsState } from "./questState.ts";

/** A Luz do Farol: reconhecer três faróis distintos sem inventar NPC, coordenada ou asset. */
export class EastBeacons {
  private state: EastBeaconsState;
  constructor(saved?: unknown) {
    this.state = saved === undefined ? emptyEastBeacons() : normalizeEastBeacons(saved);
  }

  get view(): EastBeaconsState { return this.state; }
  snapshot(): EastBeaconsState { return this.state; }

  /** Só o detector do mundo deve chamar com o ID de um farol real e próximo. */
  discover(landmarkId: string): boolean {
    if (!isEastLandmarkId(landmarkId) || this.state.discovered.length >= EAST_BEACONS_GOAL ||
        this.state.discovered.includes(landmarkId)) return false;
    this.state = { discovered: [...this.state.discovered, landmarkId] };
    return true;
  }
}
