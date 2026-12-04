import { nearestNpc } from "../../world/npcs.ts";
import { conductorStation, legFare, type StationId } from "../../engine/travel/fastTravel/index.ts";
import { TRAVEL_REFUSED, TRAVEL_TOO_FAR, TRAVEL_UNAVAILABLE, travelDone } from "../messages/travel.ts";
import type { ShopContext, ShopResult } from "./shopContext.ts";

/**
 * Viajar com o condutor da cidade (ADR 0183): com a conversa aberta e ao lado dele, na superfície. O trecho é o da estação do condutor até `to`;
 * o motor (`OfflineSimulation.rideTo`) confere as ligações, o destino conhecido e as moedas. Só uma viagem feita muda o jogo (e salva).
 */
export function rideWithConductor({ sim, inInterior, menuOpen }: ShopContext, to: StationId): ShopResult {
  const from = inInterior || !menuOpen ? null : conductorStation(nearestNpc(sim.player.x, sim.player.y)?.id ?? "");
  if (!from) return { message: TRAVEL_TOO_FAR, changed: false };
  if (sim.awaitingRespawn || sim.player.hp <= 0) return { message: TRAVEL_UNAVAILABLE, changed: false };
  const fare = legFare(from, to);
  const result = sim.rideTo(from, to);
  return result === "traveled" ? { message: travelDone(to, fare), changed: true } : { message: TRAVEL_REFUSED[result], changed: false };
}
