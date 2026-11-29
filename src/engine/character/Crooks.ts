import { BRANCH_CROOK } from "./weapons/crooks/branch.ts";
import { IVY_CROOK } from "./weapons/crooks/ivy.ts";
import { WILLOW_CROOK } from "./weapons/crooks/willow.ts";
import { MOSS_CROOK } from "./weapons/crooks/moss.ts";
import type { StaffEffect, StaffElement, StaffRamp } from "./Staves.ts";

/**
 * Catálogo dos bordões do Druida (ADR 0127; plano em `docs/DRUIDA.md`): onze, um por nível, como os cajados do Mago, com um efeito natural cada
 * (veneno, lentidão, raízes). O Galho é o primeiro; os outros dez entram em lotes (D3): o lote D3a traz a Hera, o Salgueiro e o Musgo (ADR 0131). Os bordões liberam sozinhos
 * no nível. Só dados, sem Canvas.
 */
export const CROOK_IDS = ["branch", "ivy", "willow", "moss"] as const;
export type CrookId = typeof CROOK_IDS[number];
export const DEFAULT_CROOK: CrookId = "branch";

/** A aparência do bordão, declarativa e independente do Canvas: a madeira, as folhas e a gota que dá a cor da magia (o tiro e o estouro leem `gem`). */
export interface CrookVisualProfile {
  readonly shaft: StaffRamp;
  readonly leaf: string;
  readonly leafDark: string;
  readonly gem: StaffRamp & { readonly glow: string };
  /** O que cresce no bordão além da forquilha (ADR 0131): nada (o Galho), a hera enrolada, os ramos caídos do salgueiro ou os tufos de musgo. */
  readonly adorn: "none" | "ivy" | "willow" | "moss";
}
export interface CrookDefinition {
  readonly name: string;
  readonly level: number;
  /** Dano da magia, antes da defesa do alvo. */
  readonly damage: number;
  /** Segundos entre uma magia e a próxima. */
  readonly interval: number;
  /** Segundos de preparo até a magia sair. */
  readonly windup: number;
  /** Mana gasta por magia. */
  readonly manaCost: number;
  /** Alcance da magia, em tiles (o do druida é menor que o do mago). */
  readonly range: number;
  readonly element: StaffElement | null;
  /** O efeito extra da magia; `null` é só dano. */
  readonly effect: StaffEffect | null;
  readonly visual: CrookVisualProfile;
}

export const CROOKS: Readonly<Record<CrookId, CrookDefinition>> = { branch: BRANCH_CROOK, ivy: IVY_CROOK, willow: WILLOW_CROOK, moss: MOSS_CROOK };

export function isCrookId(value: unknown): value is CrookId {
  return typeof value === "string" && CROOK_IDS.some(id => id === value);
}

/** O bordão já pode ser empunhado neste nível? Libera sozinho ao chegar no nível dele (o de Galho vale desde o começo). */
export function crookUnlocked(id: CrookId, level: number): boolean {
  return Number.isInteger(level) && level >= CROOKS[id].level;
}
