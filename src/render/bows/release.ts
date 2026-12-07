import { ATTACK_DURATION } from "../../engine/combat/combat.ts";

/** A flecha encaixada some no mesmo limite em que Player.consumeStrike autoriza o tiro. */
export function bowBeforeRelease(attackTime: number, windup: number): boolean {
  return attackTime > ATTACK_DURATION - windup + 1e-9;
}
