import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/**
 * Troll do Gelo (lote 3 do Norte, ADR 0214): o brutamontes que **se cura sozinho no frio**. Anda direto para o herói e bate com um cacete de gelo que o atordoa por um instante
 * (`status: "stun"` da ficha). Se ninguém o fere por `ICE_TROLL_REGEN_DELAY` segundos ele começa a fechar as feridas, `ICE_TROLL_REGEN_PER_SECOND` de vida por segundo: quem foge para
 * descansar volta e o encontra inteiro. **Fogo estanca a cura** enquanto a queimadura durar (espada de fogo ou magia de brasa). Mora no campo de neve e nas cavernas de gelo.
 */
export const iceTroll = {
  name: "Troll do Gelo", maxHp: 200, contactDamage: 27, experience: 125,
  nature: "physical", special: "ice-club", speed: 42, range: 34, interval: 1.6,
  status: "stun", statusSeconds: .5, region: "north", caveThemes: ["glacial"],
  biomes: ["snowfield"],
  loot: [{ item: "Dente Gelado", chance: .55 }, { item: "Pele Gelada de Troll", chance: .4 }, { item: "Cacete de Gelo", chance: .25 }],
} satisfies CreatureDefinition;

/** Passo pesado e direto, um pouco mais ligeiro que o do golem e com um leve balanço. */
export const iceTrollBehavior = { gait: "lumber", pursuit: "direct", cadence: .72, weave: .12 } satisfies SpeciesBehavior;

/** Segundos sem sofrer dano antes de a cura começar. */
export const ICE_TROLL_REGEN_DELAY = 3;
/** Vida curada por segundo depois disso (1 ponto a cada terço de segundo). */
export const ICE_TROLL_REGEN_PER_SECOND = 3;

/**
 * A cura do troll: depois de `ICE_TROLL_REGEN_DELAY` segundos sem dano e sem queimadura, `ICE_TROLL_REGEN_PER_SECOND` de vida por segundo, até a vida máxima. O relógio é
 * acumulado pelo motor (`accumulatedSeconds`), sem timers nem relógio real; devolve a vida nova e o relógio que sobrou.
 */
export function iceTrollRegeneration(hp: number, maxHp: number, quietSeconds: number, burning: boolean, accumulatedSeconds: number, dt: number): { hp: number; elapsed: number } {
  if (!(hp > 0 && hp < maxHp && quietSeconds > ICE_TROLL_REGEN_DELAY) || burning) return { hp, elapsed: 0 };
  const step = 1 / ICE_TROLL_REGEN_PER_SECOND;
  let elapsed = accumulatedSeconds + dt;
  while (elapsed >= step - 1e-9 && hp < maxHp) { hp += 1; elapsed -= step; }
  return { hp, elapsed: hp >= maxHp || elapsed < 1e-9 ? 0 : elapsed };
}
