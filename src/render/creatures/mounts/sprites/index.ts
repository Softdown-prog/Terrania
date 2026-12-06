import type { MountId } from "../../../../actors/MountCatalog.ts";
import type { MountSpriteSpec } from "../../../sprites/mountSpriteSpec.ts";
import { WARHORSE_SPRITE } from "./warhorse.ts";

export const MOUNT_SPRITES: Readonly<Partial<Record<MountId, MountSpriteSpec>>> = {
  warhorse: WARHORSE_SPRITE,
};
