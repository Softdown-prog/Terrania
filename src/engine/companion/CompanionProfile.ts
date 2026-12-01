import type { HeroClassId } from "../character/classes/index.ts";
import { BOWS, BOW_IDS } from "../character/Bows.ts";
import { CROOKS, CROOK_IDS } from "../character/Crooks.ts";
import { STAVES, STAFF_IDS } from "../character/Staves.ts";
import { WEAPONS, WEAPON_IDS } from "../character/Weapons.ts";
import { ATTACK_REACH } from "../combat/combat.ts";
import { TILE_SIZE } from "../../world/terrain.ts";

/**
 * Como o companheiro luta (ADR 0133, lote C1a de `docs/COMPANHEIROS.md`). O dono decidiu que o companheiro sobe junto com o herói e veste equipamento simples e automático: aqui
 * o "equipamento" é a melhor arma do catálogo da vocação dele que o nível do herói já libera (espada, cajado, arco ou bordão). O dano é uma fração do dano do herói com a mesma arma
 * (`COMPANION_DAMAGE_PERCENT`, número proposto: o dono ajusta aqui), para o herói continuar sendo o personagem principal.
 */
export const COMPANION_DAMAGE_PERCENT = 60;

export interface CompanionProfile {
  /** O nome da arma que ele empunha, para a tela. */
  readonly weapon: string;
  /** O id da arma no catálogo da vocação (espada, cajado, arco ou bordão): o desenho usa para pôr a arma certa na mão dele (ADR 0139). */
  readonly weaponId: string;
  /** Dano de cada golpe, antes da defesa do alvo. */
  readonly damage: number;
  /** Segundos entre um golpe e o seguinte. */
  readonly interval: number;
  /** Alcance em pixels. */
  readonly reach: number;
  /** Ataca de longe (arco, cajado, bordão) ou de perto (espada). */
  readonly ranged: boolean;
}

/** A última entrada da lista (em ordem de nível) que o nível já libera, com o id dela. */
function best<T extends { readonly level: number }>(ids: readonly string[], table: Readonly<Record<string, T>>, level: number): { readonly id: string; readonly def: T } {
  let pick = ids[0]!;
  for (const id of ids) if (table[id]!.level <= level) pick = id;
  return { id: pick, def: table[pick]! };
}
const scaled = (damage: number): number => Math.max(1, Math.round(damage * COMPANION_DAMAGE_PERCENT / 100));

/** O perfil de combate do companheiro de uma vocação, para o nível do herói. */
export function companionProfile(heroClass: HeroClassId, level: number): CompanionProfile {
  const safe = Number.isFinite(level) ? Math.max(1, Math.floor(level)) : 1;
  switch (heroClass) {
    case "mage": { const { id, def: w } = best(STAFF_IDS, STAVES, safe); return { weapon: w.name, weaponId: id, damage: scaled(w.damage), interval: w.interval, reach: w.range * TILE_SIZE, ranged: true }; }
    case "archer": { const { id, def: w } = best(BOW_IDS, BOWS, safe); return { weapon: w.name, weaponId: id, damage: scaled(w.damage), interval: w.interval, reach: w.range * TILE_SIZE, ranged: true }; }
    case "druid": { const { id, def: w } = best(CROOK_IDS, CROOKS, safe); return { weapon: w.name, weaponId: id, damage: scaled(w.damage), interval: w.interval, reach: w.range * TILE_SIZE, ranged: true }; }
    default: { const { id, def: w } = best(WEAPON_IDS, WEAPONS, safe); return { weapon: w.name, weaponId: id, damage: scaled(w.damage), interval: w.interval, reach: ATTACK_REACH, ranged: false }; }
  }
}
