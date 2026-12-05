import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/**
 * Morsa Brutal (lote 1 do Norte, ADR 0192): bicho grande e lento da costa dos lagos congelados. Quem a provoca apanha de pancadas de presa; ela não foge.
 * O habitat é o lago (`frozen-lake`), mas ela anda na margem de tundra e de neve: o nascimento é o da margem (`northShoreSpawns`), não o povoamento comum.
 */
export const brutalWalrus = {
  name: "Morsa Brutal", maxHp: 180, contactDamage: 20, experience: 90,
  nature: "physical", special: "none", speed: 62, range: 30, interval: 1.35,
  status: null, statusSeconds: 0, region: "north", caveThemes: [],
  biomes: ["frozen-lake"],
  loot: [{ item: "Presa de Morsa", chance: .5 }, { item: "Gordura de Morsa", chance: .7 }],
} satisfies CreatureDefinition;

/** Lenta e pesada: arrasta o corpo e vai direto, sem recuar. */
export const brutalWalrusBehavior = { gait: "lumber", pursuit: "direct", cadence: .85, weave: .03 } satisfies SpeciesBehavior;
