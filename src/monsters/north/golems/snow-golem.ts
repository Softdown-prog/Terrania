import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/**
 * Golem de Neve (lote 3 do Norte, ADR 0213): bloco de neve e gelo que acordou na tundra, lento e duro de derrubar. Não corre nem foge: anda para o herói com passos
 * de pedra e acerta um soco pesado que o empurra para trás (`SNOW_FIST_PUSH`). Tem armadura de gelo compacto (defesa 10) e é **fraco a fogo**: espada ou magia de fogo
 * causam `FIRE_WEAKNESS` vezes o dano, e a queimadura queima o dobro do tempo certo (mesma regra, ver `Slime.fireWeakness`). Mora na tundra.
 */
export const snowGolem = {
  name: "Golem de Neve", maxHp: 210, contactDamage: 22, experience: 110,
  nature: "physical", special: "snow-fist", speed: 46, range: 32, interval: 1.9,
  status: null, statusSeconds: 0, region: "north", caveThemes: [],
  biomes: ["tundra"],
  loot: [{ item: "Núcleo de Neve", chance: .5 }, { item: "Neve Compactada", chance: .6 }],
} satisfies CreatureDefinition;

/** Passo de pedra, sempre direto e sem desvio: lento (46), mais que o yeti e o mamute, menos que a morsa. */
export const snowGolemBehavior = { gait: "lumber", pursuit: "direct", cadence: .6, weave: 0 } satisfies SpeciesBehavior;

/** Defesa do corpo de gelo compacto (a mesma regra de `Slime.defense`: tira esse tanto de cada golpe). */
export const SNOW_GOLEM_DEFENSE = 10;
/** Quanto o soco empurra o herói para trás (px): mais que o machado do bárbaro (22) e perto do máximo que o motor aceita (32). */
export const SNOW_FIST_PUSH = 30;
/** Multiplicador do dano de fogo (golpe direto e queimadura) sobre o golem. */
export const FIRE_WEAKNESS = 1.5;
