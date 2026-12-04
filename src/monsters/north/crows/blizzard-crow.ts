import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/** Corvo da Nevasca (lote 1 do Norte, ADR 0191): ave negra que mergulha sobre o herói. Mora na tundra e no campo de neve, nunca em caverna. */
export const blizzardCrow = {
  name: "Corvo da Nevasca", maxHp: 35, contactDamage: 8, experience: 16,
  nature: "physical", special: "none", speed: 126, range: 22, interval: .8,
  status: null, statusSeconds: 0, region: "north", caveThemes: [],
  biomes: ["tundra", "snowfield"],
  loot: [{ item: "Pena Negra", chance: .65 }, { item: "Olho de Corvo", chance: .1 }],
} satisfies CreatureDefinition;

/** Bate as asas e mergulha direto (`rush`); com 30 % da vida ou menos, foge. */
export const blizzardCrowBehavior = { gait: "flap", pursuit: "rush", cadence: 2.6, weave: .31, retreatAt: .3 } satisfies SpeciesBehavior;
