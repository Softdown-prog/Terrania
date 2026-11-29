import { CROOKS, DEFAULT_CROOK, crookUnlocked, isCrookId, type CrookId } from "./Crooks.ts";

/**
 * O bordão em mãos do Druida (ADR 0131), como o `BowLoadout` é dos arcos. Os bordões liberam sozinhos no nível (ainda não há loja de bordões), então só o bordão em uso
 * entra no save, e só quando difere do padrão.
 */
export interface CrookLoadout {
  readonly equipped: CrookId;
}
export const DEFAULT_CROOK_LOADOUT: CrookLoadout = { equipped: DEFAULT_CROOK };

export type CrookEquipResult = "crook-equipped" | "crook-already-equipped" | "crook-level-too-low" | "crook-unknown";

/** O formato do save, sem saber o nível: só um id que existe vale. */
export function sanitizeCrookLoadout(value: unknown): CrookLoadout {
  if (!value || typeof value !== "object") return DEFAULT_CROOK_LOADOUT;
  const raw = value as { equipped?: unknown };
  return isCrookId(raw.equipped) ? { equipped: raw.equipped } : DEFAULT_CROOK_LOADOUT;
}

/** O que a simulação aceita do save: o bordão em mãos precisa estar liberado para o nível do Druida. */
export function normalizeCrookLoadout(value: unknown, level: number): CrookLoadout {
  const clean = sanitizeCrookLoadout(value);
  return crookUnlocked(clean.equipped, level) ? clean : DEFAULT_CROOK_LOADOUT;
}

export const isDefaultCrookLoadout = (loadout: CrookLoadout): boolean => loadout.equipped === DEFAULT_CROOK;

/** Troca o bordão: precisa existir e o nível alcançar o dele. */
export function equipCrookResult(current: CrookLoadout, crook: unknown, level: number): { result: CrookEquipResult; loadout: CrookLoadout } {
  if (!isCrookId(crook)) return { result: "crook-unknown", loadout: current };
  if (crook === current.equipped) return { result: "crook-already-equipped", loadout: current };
  if (!Number.isInteger(level) || level < CROOKS[crook].level) return { result: "crook-level-too-low", loadout: current };
  return { result: "crook-equipped", loadout: { equipped: crook } };
}
