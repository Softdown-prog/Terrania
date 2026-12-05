import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/**
 * Espectro do Nevoeiro (lote L4 do Norte, ADR 0218): a elite dos vales de névoa, uma nuvem com rosto que grita. Paira a distância (mantém 70 px, como toda criatura mágica de
 * alcance) e lança uma **nuvem de névoa** (alcance de 140 px, 75% do golpe, **cega o herói por 3,5 s**: `status: "blind"` da ficha). Quem o deixa chegar perto leva o **grito**: o toque
 * de 32 de dano também **atordoa por `MIST_SCREAM_STUN` s** quando ele está a menos de `MIST_SCREAM_RADIUS` px. Anda pelo campo de neve, na superfície.
 */
export const mistSpecter = {
  name: "Espectro do Nevoeiro", maxHp: 280, contactDamage: 32, experience: 260,
  nature: "magical", special: "mist-scream", speed: 48, range: 140, interval: 3,
  status: "blind", statusSeconds: 3.5, region: "north", caveThemes: [],
  biomes: ["snowfield"],
  loot: [{ item: "Essência de Nevoeiro", chance: .5 }, { item: "Véu Gelado", chance: .3 }],
} satisfies CreatureDefinition;

/** Paira com cuidado, sem pressa, dando a volta no herói. */
export const mistSpecterBehavior = { gait: "hover", pursuit: "cautious", cadence: .85, weave: .15 } satisfies SpeciesBehavior;

/** O grito atordoa quem está a menos de 54 px (o mesmo raio do pisão do Ent Ancião)... */
export const MIST_SCREAM_RADIUS = 54;
/** ...por este tempo, em segundos. */
export const MIST_SCREAM_STUN = .5;
