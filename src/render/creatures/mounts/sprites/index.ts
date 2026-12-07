import type { MountId } from "../../../../actors/MountCatalog.ts";
import type { MountSpriteSpec } from "../../../sprites/mountSpriteSpec.ts";
import { WARHORSE_SPRITE } from "./warhorse.ts";
import { MOUNTAIN_GOAT_SPRITE } from "./mountainGoat.ts";
import { IMPERIAL_ELK_SPRITE } from "./imperialElk.ts";

export const MOUNT_SPRITES: Readonly<Partial<Record<MountId, MountSpriteSpec>>> = {
  warhorse: WARHORSE_SPRITE,
  "mountain-goat": MOUNTAIN_GOAT_SPRITE,
  "imperial-elk": IMPERIAL_ELK_SPRITE,
};
