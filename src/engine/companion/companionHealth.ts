import { BASE_MAX_HP } from "../character/Experience.ts";
import { heroClassSheet, type HeroClassId } from "../character/classes/index.ts";

/** A vida do companheiro é esta porcentagem da de um herói da mesma vocação e nível (número proposto: o dono ajusta aqui); ele ajuda, mas é mais frágil que o herói. */
export const COMPANION_HP_PERCENT = 70;
/** A que distância (pixels) de um monstro o companheiro leva o golpe de contato (a mesma mordida que o herói leva: 29 px). */
export const COMPANION_CONTACT_RANGE = 28;
/** Segundos entre dois golpes que o companheiro leva (o intervalo mais comum das criaturas). */
export const COMPANION_HURT_INTERVAL = 1.2;
/** Segundos sem levar golpe para ele começar a se recuperar sozinho, e quanto recupera por segundo (porcentagem da vida máxima). */
export const COMPANION_REGEN_DELAY = 6;
export const COMPANION_REGEN_PERCENT_PER_SECOND = 3;
/** Caído, ele volta sozinho depois deste tempo com o herói num lugar seguro (a vila): foi descansar no Templo. */
export const COMPANION_REVIVE_SECONDS = 5;

/** A vida máxima do companheiro de uma vocação para o nível do herói: a do Cavaleiro (100 mais 10 por nível) ajustada pela vocação e por `COMPANION_HP_PERCENT`. */
export function companionMaxHp(heroClass: HeroClassId, level: number): number {
  const safeLevel = Number.isFinite(level) ? Math.max(1, Math.floor(level)) : 1;
  const knight = BASE_MAX_HP + (safeLevel - 1) * 10;
  return Math.max(1, Math.round(knight * heroClassSheet(heroClass).hpPercent / 100 * COMPANION_HP_PERCENT / 100));
}
