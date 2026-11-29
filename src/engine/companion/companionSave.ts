import { HERO_CLASS_IDS, type HeroClassId } from "../character/classes/index.ts";

/** O que o save guarda do companheiro (ADR 0133): só a vocação. O nível acompanha o herói e a posição é a de perto dele ao carregar. */
export interface CompanionSave { readonly heroClass: HeroClassId }

export const isCompanionClass = (value: unknown): value is HeroClassId => typeof value === "string" && (HERO_CLASS_IDS as readonly string[]).includes(value);

/** O registro do save, se for de um companheiro válido; qualquer outra coisa (campo ausente, vocação que não existe) é "sem companheiro". */
export function normalizeCompanion(value: unknown): CompanionSave | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const raw = value as { heroClass?: unknown };
  return isCompanionClass(raw.heroClass) ? { heroClass: raw.heroClass } : undefined;
}
