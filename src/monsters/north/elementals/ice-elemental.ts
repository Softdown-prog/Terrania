import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/**
 * Elemental de Gelo (lote 3 do Norte, ADR 0215): a elite do gelo, um espírito de cristal que flutua nas cavernas de gelo. Mantém distância e atira estilhaços (alcance de 150 px, 75% do
 * golpe, e o herói fica lento por 2,5 s). Ao ser derrotado **se estilhaça**: quem estiver a até `ICE_SHATTER_RADIUS` px leva `ICE_SHATTER_DAMAGE` de dano (antes da defesa). É
 * **imune a congelamento**: a lentidão das magias de cajado e a do golpe da espada de gelo não pegam nele (`Slime.freezeImmune`). Só mora nas cavernas de gelo.
 */
export const iceElemental = {
  name: "Elemental de Gelo", maxHp: 330, contactDamage: 33, experience: 270,
  nature: "magical", special: "shard-burst", speed: 50, range: 150, interval: 2.8,
  status: "slow", statusSeconds: 2.5, region: "north", caveThemes: ["glacial"],
  biomes: [],
  loot: [{ item: "Cristal Elemental", chance: .45 }, { item: "Estilhaço Eterno", chance: .7 }],
} satisfies CreatureDefinition;

/** Flutua devagar e com cuidado, sem correr em linha reta: dá a volta mantendo a distância. */
export const iceElementalBehavior = { gait: "float", pursuit: "cautious", cadence: .9, weave: .1 } satisfies SpeciesBehavior;

/** Raio, em pixels, dos estilhaços da morte do elemental. */
export const ICE_SHATTER_RADIUS = 80;
/** Dano dos estilhaços da morte (antes da defesa do herói). */
export const ICE_SHATTER_DAMAGE = 22;
