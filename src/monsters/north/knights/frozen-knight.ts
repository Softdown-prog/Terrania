import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/**
 * Cavaleiro Congelado (lote L4 do Norte, ADR 0219): a elite de armadura, um cavaleiro preso no gelo que ainda guarda a rota. Anda direto para o herói, devagar e pesado, e bate
 * com a espada (toque de 35). Leva **escudo**: golpes que vêm **de frente** (do lado para onde ele olha) causam só metade do dano (`KNIGHT_SHIELD_FACTOR`); pelas costas o dano é inteiro,
 * então rodeá-lo compensa. É **imune a lentidão** (`Slime.freezeImmune`: a lentidão das magias de cajado e a do golpe da espada de gelo não pegam). Anda pelo campo de neve, na superfície;
 * as ruínas geladas, onde ele faz guarda, vieram nos ADR 0220 (cenário) e 0221 (guardas).
 */
export const frozenKnight = {
  name: "Cavaleiro Congelado", maxHp: 400, contactDamage: 35, experience: 300,
  nature: "physical", special: "frost-blade", speed: 40, range: 34, interval: 1.9,
  status: null, statusSeconds: 0, region: "north", caveThemes: [],
  biomes: ["snowfield"],
  loot: [{ item: "Elmo Congelado", chance: .5 }, { item: "Escudo de Gelo Rachado", chance: .25 }, { item: "Lâmina Gélida", chance: .15 }],
} satisfies CreatureDefinition;

/** Passo de armadura, direto e firme, um pouco mais lento que o do golem. */
export const frozenKnightBehavior = { gait: "stride", pursuit: "direct", cadence: .8, weave: .05 } satisfies SpeciesBehavior;

/** O que passa do golpe pelo escudo, de frente: metade. */
export const KNIGHT_SHIELD_FACTOR = .5;

/**
 * O dano que o cavaleiro leva depois do escudo. `facing` é o lado para onde ele olha (-1 esquerda, 1 direita); o golpe vem de frente quando a origem (`sourceX`) está desse lado
 * dele (`knightX`). De frente: metade do dano, arredondada, no mínimo 1; pelas costas (ou de cima, no mesmo x, que conta como de frente) o dano é inteiro. Dano que não é positivo
 * passa como está.
 */
export function knightShield(damage: number, facing: number, knightX: number, sourceX: number): number {
  if (!(damage > 0)) return damage;
  const front = facing < 0 ? sourceX <= knightX : sourceX >= knightX;
  return front ? Math.max(1, Math.round(damage * KNIGHT_SHIELD_FACTOR)) : damage;
}
