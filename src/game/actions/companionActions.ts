import { heroClassSheet } from "../../engine/character/classes/index.ts";
import { describeCoins } from "../../engine/character/coins/index.ts";
import { COMPANION_RECRUIT_PRICE } from "../../engine/companion/recruit.ts";
import { companionGuildClass } from "../../npcs/center/capital/index.ts";
import { nearestNpc } from "../../world/npcs.ts";
import { COMPANION_MESSAGES, companionCannotAffordMessage, companionRecruitedMessage } from "../messages/companionMessages.ts";
import type { ShopContext, ShopResult } from "./shopContext.ts";

const refuse = (message: string): ShopResult => ({ message, changed: false });

/**
 * Recrutar o companheiro com o mestre de uma guilda da capital (ADR 0140): só com o diálogo aberto, fora de interior, vivo e ao lado de quem recruta; cada guilda entrega o companheiro
 * da sua vocação, seja qual for a do herói. Um por vez; o preço é único (`COMPANION_RECRUIT_PRICE`) e só é cobrado se o companheiro chega.
 */
export function recruitCompanion({ sim, inInterior, menuOpen }: ShopContext): ShopResult {
  if (inInterior || !menuOpen) return refuse(COMPANION_MESSAGES["too-far"]);
  if (sim.awaitingRespawn || sim.player.hp <= 0) return refuse(COMPANION_MESSAGES.unavailable);
  const npc = nearestNpc(sim.player.x, sim.player.y);
  const heroClass = npc ? companionGuildClass(npc.id) : undefined;
  if (!heroClass) return refuse(COMPANION_MESSAGES["too-far"]);
  if (sim.companion) return refuse(COMPANION_MESSAGES.already);
  if (sim.inventory.coins < COMPANION_RECRUIT_PRICE) return refuse(companionCannotAffordMessage(describeCoins(COMPANION_RECRUIT_PRICE - sim.inventory.coins)));
  if (sim.recruitCompanion(heroClass) !== "recruited") return refuse(COMPANION_MESSAGES.unavailable);
  sim.inventory.spendCoins(COMPANION_RECRUIT_PRICE);
  return { message: companionRecruitedMessage({ className: heroClassSheet(heroClass).name, paid: describeCoins(COMPANION_RECRUIT_PRICE), weapon: sim.companion!.profile.weapon }), changed: true };
}

/** Dispensar o companheiro: de graça, com o diálogo de qualquer guilda aberto (assim um toque distraído num botão da tela não faz o jogador pagar de novo). */
export function dismissCompanion({ sim, inInterior, menuOpen }: ShopContext): ShopResult {
  if (inInterior || !menuOpen) return refuse(COMPANION_MESSAGES["too-far"]);
  const npc = nearestNpc(sim.player.x, sim.player.y);
  if (!npc || !companionGuildClass(npc.id)) return refuse(COMPANION_MESSAGES["too-far"]);
  if (!sim.dismissCompanion()) return refuse(COMPANION_MESSAGES.none);
  return { message: COMPANION_MESSAGES.dismissed, changed: true };
}
