import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/**
 * Arqueiro Bárbaro (lote 2 do Norte, ADR 0210): o atirador dos povos do gelo. Atira de até sete tiles uma flecha de gelo (`ice-arrow`) que deixa o herói lento,
 * mantém a distância e, ferido, recua para atirar de novo. Mora na neve profunda; nunca em caverna.
 */
export const snowArcher = {
  name: "Arqueiro Bárbaro", maxHp: 105, contactDamage: 24, experience: 95,
  nature: "physical", special: "ice-arrow", speed: 64, range: 224, interval: 1.8,
  status: "slow", statusSeconds: 3, region: "north", caveThemes: [],
  biomes: ["snowfield"],
  loot: [{ item: "Flecha de Gelo", chance: .6 }, { item: "Pele de Foca", chance: .35 }, { item: "Corda de Tendão", chance: .15 }],
} satisfies CreatureDefinition;

/** Anda com cautela (mantém a distância para atirar) e recua com 35 % da vida ou menos. */
export const snowArcherBehavior = { gait: "stride", pursuit: "cautious", cadence: 1.4, weave: .2, retreatAt: .35 } satisfies SpeciesBehavior;
