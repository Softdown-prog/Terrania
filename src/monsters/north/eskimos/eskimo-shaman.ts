import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";

/**
 * Esquimó Xamã (lote 2 do Norte, ADR 0206): o mago dos povos do gelo. Chama o frio do totem de osso a até seis tiles (`frost-totem`): o golpe congela o herói por um
 * instante. De tempos em tempos o totem também cura os aliados feridos que estiverem perto (`src/monsters/north/eskimos/eskimo-shaman.ts`). Mantém distância e, ferido, recua.
 */
export const eskimoShaman = {
  name: "Esquimó Xamã", maxHp: 95, contactDamage: 22, experience: 110,
  nature: "magical", special: "frost-totem", speed: 58, range: 192, interval: 2.4,
  status: "freeze", statusSeconds: 1.1, region: "north", caveThemes: [],
  biomes: ["snowfield"],
  loot: [{ item: "Totem de Osso", chance: .5 }, { item: "Pele de Foca", chance: .3 }, { item: "Cristal de Geada", chance: .1 }],
} satisfies CreatureDefinition;

/** Anda devagar e com cuidado, mantendo distância; recua com 35 % da vida ou menos. */
export const eskimoShamanBehavior = { gait: "stride", pursuit: "cautious", cadence: 1.2, weave: .16, retreatAt: .35 } satisfies SpeciesBehavior;

/** O totem do Esquimó Xamã (ADR 0206): a cada 4 s cura 24 de vida dos aliados feridos num raio de 5 tiles. Puro: o motor chama; nada aqui anda nem desenha. */
export const TOTEM_HEAL_EVERY = 4;
export const TOTEM_HEAL_RADIUS = 160;
export const TOTEM_HEAL_AMOUNT = 24;

export interface TotemPatient { readonly id: string; readonly x: number; readonly y: number; hp: number; }

/** Cura quem está ferido, vivo e perto (menos o próprio xamã); devolve os ids curados, sem passar da vida máxima. */
export function totemHeal(healer: Pick<TotemPatient, "id" | "x" | "y">, patients: Iterable<TotemPatient>, maxHpOf: (patient: TotemPatient) => number): string[] {
  const healed: string[] = [];
  for (const p of patients) {
    const max = maxHpOf(p);
    if (p.id === healer.id || p.hp <= 0 || p.hp >= max) continue;
    if (Math.hypot(p.x - healer.x, p.y - healer.y) > TOTEM_HEAL_RADIUS) continue;
    p.hp = Math.min(max, p.hp + TOTEM_HEAL_AMOUNT);
    healed.push(p.id);
  }
  return healed;
}

/** O relógio do totem: soma o tempo e avisa uma vez a cada 4 s (devolve o novo acumulado e se o pulso soou). */
export function totemClock(elapsed: number, dt: number): { elapsed: number; pulse: boolean } {
  const total = elapsed + dt;
  return total >= TOTEM_HEAL_EVERY ? { elapsed: total - TOTEM_HEAL_EVERY, pulse: true } : { elapsed: total, pulse: false };
}
