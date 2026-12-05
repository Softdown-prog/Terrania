import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/** Raposa Ártica (lote 1 do Norte, ADR 0190): morde pelos lados e foge quando a briga vai mal. Mora na tundra e no campo de neve, nunca em caverna. */
export const arcticFox = {
  name: "Raposa Ártica", maxHp: 45, contactDamage: 9, experience: 20,
  nature: "physical", special: "none", speed: 116, range: 24, interval: .85,
  status: null, statusSeconds: 0, region: "north", caveThemes: [],
  biomes: ["tundra", "snowfield"],
  loot: [{ item: "Pele de Raposa", chance: .55 }, { item: "Cauda Felpuda", chance: .2 }],
} satisfies CreatureDefinition;

/** Corre de lado para morder (flanco) e, com 35 % da vida ou menos, dá as costas e foge. */
export const arcticFoxBehavior = { gait: "gallop", pursuit: "flank", cadence: 2.15, weave: .19, retreatAt: .35 } satisfies SpeciesBehavior;
