import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/**
 * Bárbaro da Neve (lote 2 do Norte, ADR 0207): o guerreiro dos povos do gelo. Sem arma de longe: corre contra o herói e racha com o machado de gelo. De longe a
 * investida é mais veloz (`snowBarbarianCharge`) e cada machadada empurra o herói para trás. Nunca foge. Mora na neve profunda.
 */
export const snowBarbarian = {
  name: "Bárbaro da Neve", maxHp: 170, contactDamage: 24, experience: 100,
  nature: "physical", special: "ice-axe", speed: 70, range: 30, interval: 1.3,
  status: null, statusSeconds: 0, region: "north", caveThemes: [],
  biomes: ["snowfield"],
  loot: [{ item: "Machado de Gelo", chance: .45 }, { item: "Pele de Foca", chance: .35 }, { item: "Carne Gorda", chance: .3 }],
} satisfies CreatureDefinition;

/** Anda pesado e investe: sem recuo (combate até a morte). */
export const snowBarbarianBehavior = { gait: "stomp", pursuit: "rush", cadence: 1.1, weave: .1 } satisfies SpeciesBehavior;

/** Acima de 70 px do herói o bárbaro corre 30 % mais; perto, anda no passo normal. */
export const CHARGE_FROM = 70;
export const CHARGE_BOOST = 1.3;
/** Quanto a machadada empurra o herói para trás (px). */
export const AXE_PUSH = 22;
export function snowBarbarianCharge(distance: number): number { return distance > CHARGE_FROM ? CHARGE_BOOST : 1; }
