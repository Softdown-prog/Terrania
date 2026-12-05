import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/**
 * Foca-Leopardo (lote 1 do Norte, ADR 0193): caçadora comprida e veloz da costa dos lagos congelados. Investe em linha reta sobre o gelo fino e, ferida, volta
 * para a água. Como a morsa, o habitat é o lago, e ela nasce na margem (`northShoreSpawns`).
 */
export const leopardSeal = {
  name: "Foca-Leopardo", maxHp: 130, contactDamage: 22, experience: 85,
  nature: "physical", special: "none", speed: 92, range: 28, interval: 1.1,
  status: null, statusSeconds: 0, region: "north", caveThemes: [],
  biomes: ["frozen-lake"],
  loot: [{ item: "Pele Manchada", chance: .6 }, { item: "Dente de Foca", chance: .25 }],
} satisfies CreatureDefinition;

/** Desliza e investe: rápida em arrancadas, desvia pouco e recua com 25 % da vida ou menos. */
export const leopardSealBehavior = { gait: "slither", pursuit: "rush", cadence: 1.25, weave: .16, retreatAt: .25 } satisfies SpeciesBehavior;
