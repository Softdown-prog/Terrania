import { CROOKS, type CrookId } from "./Crooks.ts";
import { STAVES, type StaffEffect, type StaffElement, type StaffId, type StaffRamp } from "./Staves.ts";

/**
 * As armas de conjurar (ADR 0127): os cajados do Mago e os bordões do Druida lançam a magia pelo mesmo caminho (mana por magia, alcance, preparo, efeito, tiro e
 * estouro coloridos), então o combate e o desenho da magia leem esta tabela e não sabem de quem é a arma. Os ids não se repetem entre os dois catálogos.
 */
export type CasterId = StaffId | CrookId;
export interface CasterDefinition {
  readonly name: string;
  readonly level: number;
  readonly damage: number;
  readonly interval: number;
  readonly windup: number;
  readonly manaCost: number;
  readonly range: number;
  readonly element: StaffElement | null;
  readonly effect: StaffEffect | null;
  /** A cor da magia: o tiro e o estouro leem a gema (do cajado) ou a gota (do bordão). */
  readonly visual: { readonly gem: StaffRamp & { readonly glow: string } };
}
export const CASTERS: Readonly<Record<CasterId, CasterDefinition>> = { ...STAVES, ...CROOKS };
