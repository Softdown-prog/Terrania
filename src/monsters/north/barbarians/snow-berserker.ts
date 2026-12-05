import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/**
 * Bárbaro Berserker (lote 2 do Norte, ADR 0208): o guerreiro que a fúria toma. De vida cheia é duro e firme (couraça de couro e peles); com **metade da vida ou
 * menos** enlouquece: bate 50 % mais forte e corre 30 % mais, mas perde toda a defesa. Nunca foge. Mora na neve profunda.
 */
export const snowBerserker = {
  name: "Bárbaro Berserker", maxHp: 150, contactDamage: 28, experience: 115,
  nature: "physical", special: "berserk", speed: 74, range: 30, interval: 1.2,
  status: null, statusSeconds: 0, region: "north", caveThemes: [],
  biomes: ["snowfield"],
  loot: [{ item: "Colar de Dentes", chance: .4 }, { item: "Pele de Foca", chance: .3 }, { item: "Carne Gorda", chance: .25 }],
} satisfies CreatureDefinition;

/** Corre direto e de lado a lado, sem pensar; nunca recua. */
export const snowBerserkerBehavior = { gait: "stomp", pursuit: "direct", cadence: 1.3, weave: .3 } satisfies SpeciesBehavior;

/** A fúria: com 50 % da vida ou menos (inclusive) o golpe sobe 50 %, a corrida 30 %, e a defesa cai de 5 para 0. */
export const RAGE_AT = .5;
export const RAGE_DAMAGE = 1.5;
export const RAGE_SPEED = 1.3;
export const CALM_DEFENSE = 5;
export function berserkRaging(hp: number, maxHp: number): boolean { return hp > 0 && hp <= maxHp * RAGE_AT; }
export function berserkDefense(hp: number, maxHp: number): number { return berserkRaging(hp, maxHp) ? 0 : CALM_DEFENSE; }
