import type { HeroVisual } from "../../actors.ts";
import { TAU, clamp01 } from "../../draw.ts";
import { ATTACK_DURATION } from "../../../engine/combat/combat.ts";
import { DEFAULT_STAFF } from "../../../engine/character/Staves.ts";
import { DEFAULT_CROOK } from "../../../engine/character/Crooks.ts";
import { ARCHER_STARTING_GEAR, DRUID_STARTING_GEAR, type GearState } from "../../../engine/character/Equipment.ts";
import { CASTERS } from "../../../engine/character/Casters.ts";
import { BOWS, DEFAULT_BOW } from "../../../engine/character/Bows.ts";
import { bowBeforeRelease } from "../../bows/release.ts";
import { WEAPONS } from "../../../engine/character/Weapons.ts";

const KNIGHT_SUIT: GearState = {
  head: "trail-helm", chest: "quilted-vest", shield: "willow-shield",
  feet: "trail-boots", legs: "travel-trousers",
};
const MAGE_SUIT: GearState = {
  head: "apprentice-hat", chest: "apprentice-robe", feet: "apprentice-boots", legs: "apprentice-trousers",
};

function matchesSuit(gear: GearState | undefined, suit: GearState): boolean {
  return !!gear && Object.keys(gear).length === Object.keys(suit).length &&
    Object.entries(suit).every(([slot, item]) => gear[slot as keyof GearState] === item);
}

export type SpriteHero = "archer" | "mage" | "druid" | "knight";
type HeroSheet = "mage_locomotion" | "mage_casting" | "druid_locomotion" |
  "druid_nature_magic" | "druid_reactions" | "knight_locomotion" | "knight_combat" |
  "archer_locomotion" | "archer_shooting";
interface HeroFrame {
  hero: SpriteHero;
  sheet: HeroSheet;
  row: number;
  col: number;
  columns: number;
}

export function selectHeroFrame(player: HeroVisual, moving: number, time: number): HeroFrame | null {
  const hero = player.heroClass ?? "knight";
  if (player.ride) return null;
  const attack = player.attackTime > 0;
  if (hero === "archer") {
    if (!matchesSuit(player.gear, ARCHER_STARTING_GEAR) ||
        (player.equippedBow ?? DEFAULT_BOW) !== DEFAULT_BOW ||
        (attack && player.attackBow !== DEFAULT_BOW)) return null;
  } else if (hero === "knight") {
    if (!matchesSuit(player.gear, KNIGHT_SUIT) || (player.equippedWeapon ?? player.attackWeapon ?? "starter") !== "starter" ||
        (attack && (player.attackWeapon ?? "starter") !== "starter")) return null;
  } else {
    const caster = hero === "mage" ? DEFAULT_STAFF : DEFAULT_CROOK;
    const equipped = hero === "mage" ? player.equippedStaff : player.equippedCrook;
    if ((equipped ?? caster) !== caster || (attack && player.attackStaff !== caster) ||
        !matchesSuit(player.gear, hero === "mage" ? MAGE_SUIT : DRUID_STARTING_GEAR)) return null;
  }

  const row = Math.abs(player.faceX) > Math.abs(player.faceY) ? (player.faceX < 0 ? 3 : 2) : (player.faceY < 0 ? 1 : 0);
  const hurt = player.hurtTime ?? 0;
  const defeated = player.hp !== undefined && player.hp <= 0;
  if (hurt > 0 || defeated) {
    if (hero === "archer" && !defeated && !attack) return { hero, sheet: "archer_shooting", col: 7, row, columns: 8 };
    if (hero !== "druid") return null;
    const col = defeated ? (hurt > 0.15 ? 2 : 3) : (hurt > 0.08 ? 0 : 1);
    return { hero, sheet: "druid_reactions", col, row, columns: 4 };
  }
  if (attack) {
    if (hero === "archer") {
      const windup = player.attackWindup ?? BOWS[DEFAULT_BOW].windup;
      if (!(windup > 0 && windup < ATTACK_DURATION) || player.attackTime > ATTACK_DURATION) return null;
      const elapsed = ATTACK_DURATION - player.attackTime;
      const col = bowBeforeRelease(player.attackTime, windup)
        ? Math.min(3, Math.floor(4 * elapsed / windup))
        : 4 + Math.min(2, Math.floor(3 * clamp01((elapsed - windup) / (ATTACK_DURATION - windup))));
      return { hero, sheet: "archer_shooting", col, row, columns: 8 };
    }
    const windup = player.attackWindup ?? (hero === "knight" ? WEAPONS.starter.windup :
      CASTERS[hero === "mage" ? DEFAULT_STAFF : DEFAULT_CROOK].windup);
    if (!(windup > 0 && windup < ATTACK_DURATION)) return null;
    const elapsed = ATTACK_DURATION - player.attackTime;
    const prep = clamp01(elapsed / windup);
    const follow = clamp01((elapsed - windup) / (ATTACK_DURATION - windup));
    const before = elapsed + 1e-9 < windup;
    if (hero === "knight") {
      const col = before ? Math.min(1, Math.floor(prep * 2)) : 2 + Math.min(2, Math.floor(follow * 3));
      return { hero, sheet: "knight_combat", col, row, columns: 8 };
    }
    if (hero === "mage") {
      const col = before ? Math.min(2, Math.floor(prep * 3)) : 3 + Math.min(4, Math.floor(follow * 5));
      return { hero, sheet: "mage_casting", col, row, columns: 8 };
    }
    const col = before ? (prep < 0.5 ? 0 : 3) : (follow < 0.6 ? 4 : 7);
    return { hero, sheet: "druid_nature_magic", col, row, columns: 8 };
  }
  const phase = ((player.walkTime % TAU) + TAU) % TAU;
  const col = moving > 0.05 ? 2 + Math.floor(phase / TAU * 6) : (Math.sin(time * 2.3) > 0 ? 1 : 0);
  return { hero, sheet: `${hero}_locomotion`, col, row, columns: 8 };
}
