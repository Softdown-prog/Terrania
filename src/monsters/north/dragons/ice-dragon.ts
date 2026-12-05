import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/**
 * Dragão de Gelo Jovem (lote L5 do Norte, ADR 0223): a elite voadora do gelo. Paira a 70 px do herói e solta o **sopro gélido em cone**: depois de um preparo de 0,42 s, o sopro sai
 * na direção em que o herói estava quando o dragão começou a mirar e **só atinge quem está dentro do cone** (`BREATH_HALF_ANGLE_DEG` de cada lado dessa mira, até 180 px): quem sai de lado
 * durante o preparo escapa. O sopro bate com 75% do toque (30 de dano) e deixa o herói **lento por 3,5 s** (status da ficha). O toque de perto vale 40. Mora no campo de neve (a Torre
 * de Cristal e as montanhas do plano ainda não existem como lugar).
 */
export const iceDragon = {
  name: "Dragão de Gelo Jovem", maxHp: 440, contactDamage: 40, experience: 350,
  nature: "magical", special: "frost-breath", speed: 56, range: 180, interval: 2.4,
  status: "slow", statusSeconds: 3.5, region: "north", caveThemes: [],
  biomes: ["snowfield"],
  loot: [{ item: "Escama de Gelo", chance: .6 }, { item: "Presa de Dragão Jovem", chance: .25 }, { item: "Coração Gélido", chance: .08 }],
} satisfies CreatureDefinition;

/** Voo batido e cuidadoso, cadência e balanço próprios (diferente do corvo, do grifo e do morcego). */
export const iceDragonBehavior = { gait: "flap", pursuit: "cautious", cadence: 1.05, weave: .12 } satisfies SpeciesBehavior;

/** Meio ângulo do cone do sopro, em graus, de cada lado da mira. */
export const BREATH_HALF_ANGLE_DEG = 35;
const COS_HALF = Math.cos(BREATH_HALF_ANGLE_DEG * Math.PI / 180);

/**
 * O herói está dentro do cone? `aim` é a direção da mira (não precisa ser unitária) e `to` o vetor do dragão ao herói. Exatamente na borda do cone ainda conta como dentro; o herói
 * em cima do dragão (vetor nulo) conta como dentro; uma mira nula não acerta ninguém.
 */
export function inBreathCone(aimX: number, aimY: number, toX: number, toY: number): boolean {
  const a = Math.hypot(aimX, aimY), t = Math.hypot(toX, toY);
  if (!(a > 0)) return false;
  if (!(t > 0)) return true;
  return (aimX * toX + aimY * toY) / (a * t) >= COS_HALF - 1e-12;
}
