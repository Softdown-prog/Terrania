import type { Inventory } from "../../character/Inventory.ts";
import { legFare } from "./fare.ts";
import { STATIONS, type StationId } from "./stations.ts";

export type FastTravelResult = "traveled" | "not-linked" | "undiscovered" | "insufficient-coins" | "unavailable";
export interface Destination { readonly id: StationId; readonly name: string; readonly fare: number; readonly known: boolean }

/** Os destinos que o condutor de `from` oferece (as ligações diretas), com o preço e se o herói já conhece o lugar. */
export function destinationsFrom(from: StationId, known: ReadonlySet<StationId>): Destination[] {
  return STATIONS[from].links.map(id => ({ id, name: STATIONS[id].name, fare: legFare(from, id), known: known.has(id) }));
}

/** O que o herói leva consigo na viagem: posição, bolsa e a lista de estações conhecidas (a simulação passa o que tem). */
export interface Traveler {
  readonly player: { x: number; y: number; hp: number };
  readonly inventory: Pick<Inventory, "coins" | "spendCoins">;
  readonly stations: Set<StationId>;
}
/**
 * Leva o herói de `from` até `to`. Só vale entre estações ligadas, só para quem o herói já conhece (esteve lá a pé uma vez), com herói vivo e moedas
 * para o trecho. Atômico: qualquer recusa não muda nada. Ao chegar, o herói aparece na estação de destino e ela fica conhecida.
 */
export function fastTravel(traveler: Traveler, from: StationId, to: StationId): FastTravelResult {
  if (!(traveler.player.hp > 0)) return "unavailable";
  if (!STATIONS[from]?.links.includes(to)) return "not-linked";
  if (!traveler.stations.has(to)) return "undiscovered";
  if (!traveler.inventory.spendCoins(legFare(from, to))) return "insufficient-coins";
  const arrival = STATIONS[to].at;
  traveler.player.x = arrival.x; traveler.player.y = arrival.y;
  traveler.stations.add(to);
  return "traveled";
}
