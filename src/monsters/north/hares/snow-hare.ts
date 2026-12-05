import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/** Lebre da Neve: a presa mais fraca do Norte (lote 1, ADR 0189). Anda aos saltos, só se defende e foge cedo; mora na neve aberta, nunca em caverna. */
export const snowHare = {
  name: "Lebre da Neve", maxHp: 30, contactDamage: 5, experience: 12,
  nature: "physical", special: "none", speed: 112, range: 20, interval: 1,
  status: null, statusSeconds: 0, region: "north", caveThemes: [],
  biomes: ["tundra", "snowfield"],
  loot: [{ item: "Pelo Branco", chance: .6 }, { item: "Carne de Lebre", chance: .45 }],
} satisfies CreatureDefinition;

/** Aos saltos, com cautela; com 60 % da vida ou menos ela dá as costas e foge. */
export const snowHareBehavior = { gait: "hop", pursuit: "cautious", cadence: 1.7, weave: .26, retreatAt: .6 } satisfies SpeciesBehavior;
