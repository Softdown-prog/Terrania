import { RIDE_PHASE_STEPS, stepRide, type MountRide } from "../creatures/shared/anatomy/gait.ts";
import type { SpriteCell } from "./spriteCell.ts";

/** Montarias preservam as diagonais e as doze fases do cavaleiro. Não usam o atlas 8×4 dos monstros. */
export const MOUNT_WALK_FRAMES = RIDE_PHASE_STEPS;
export const MOUNT_SPRITE_VIEWS = [
  { name: "front", yawDegrees: 0 }, { name: "back", yawDegrees: 180 },
  { name: "side", yawDegrees: 90 }, { name: "west", yawDegrees: -90 },
  { name: "frontSide", yawDegrees: 45 }, { name: "frontWest", yawDegrees: -45 },
  { name: "backSide", yawDegrees: 135 }, { name: "backWest", yawDegrees: -135 },
] as const;

/** Coluna zero é repouso; 1–12 são a passada. Nenhuma direção espelha o corpo. */
export function mountSpriteCell(ride: MountRide): SpriteCell {
  const state = stepRide(ride);
  const row = state.view === "front" ? 0 : state.view === "back" ? 1
    : state.view === "frontSide" ? (state.facing > 0 ? 4 : 5)
      : state.view === "backSide" ? (state.facing > 0 ? 6 : 7) : state.facing > 0 ? 2 : 3;
  const frame = Math.round(state.phase / (Math.PI * 2) * MOUNT_WALK_FRAMES) % MOUNT_WALK_FRAMES;
  return { row, col: state.moving > .05 ? frame + 1 : 0, mirror: false };
}
