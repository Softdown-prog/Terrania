import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/**
 * Esquimó Caçador (lote 2 do Norte, ADR 0204): o primeiro dos povos do gelo, hostil a quem invade a neve. Arremessa uma lança de osso a até seis tiles (`bone-spear`) e
 * se mantém à distância; ferido, recua. Mora na neve profunda; os acampamentos (onde haverá mais deles) ainda não existem.
 */
export const eskimoHunter = {
  name: "Esquimó Caçador", maxHp: 110, contactDamage: 20, experience: 80,
  nature: "physical", special: "bone-spear", speed: 66, range: 192, interval: 1.7,
  status: null, statusSeconds: 0, region: "north", caveThemes: [],
  biomes: ["snowfield"],
  loot: [{ item: "Lança de Osso", chance: .55 }, { item: "Pele de Foca", chance: .4 }, { item: "Anzol de Osso", chance: .12 }],
} satisfies CreatureDefinition;

/** Anda com cautela (mantém a distância para arremessar) e recua com 40 % da vida ou menos. */
export const eskimoHunterBehavior = { gait: "stride", pursuit: "cautious", cadence: 1.45, weave: .24, retreatAt: .4 } satisfies SpeciesBehavior;
