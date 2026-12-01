import { ARCHER_MASTER_ID } from "./archerMaster.ts";
import { KNIGHT_MASTER_ID } from "./knightMaster.ts";
import { MAGE_MASTER_ID } from "./mageMaster.ts";

/** As vocações que uma guilda da capital entrega como companheiro (um subconjunto de `HeroClassId`; a camada de NPCs não importa o motor). */
export type CompanionGuildClass = "knight" | "mage" | "archer";

/**
 * Qual guilda da capital entrega o companheiro de qual vocação (ADR 0140): quem fala com o mestre da guilda pode recrutar o companheiro daquela vocação, seja qual for a vocação do herói.
 * O Druida ainda não tem guilda (nem NPC): o companheiro Druida fica para quando o Círculo dos Druidas existir (`docs/LOJAS_POR_VOCACAO.md`).
 */
export const COMPANION_GUILDS: Readonly<Record<string, CompanionGuildClass>> = {
  [KNIGHT_MASTER_ID]: "knight",
  [MAGE_MASTER_ID]: "mage",
  [ARCHER_MASTER_ID]: "archer",
};

/** A vocação do companheiro que este NPC recruta, ou nada (a maioria dos NPCs não recruta). */
export function companionGuildClass(npcId: string): CompanionGuildClass | undefined {
  return Object.hasOwn(COMPANION_GUILDS, npcId) ? COMPANION_GUILDS[npcId] : undefined;
}
