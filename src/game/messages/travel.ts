import { STATIONS, type FastTravelResult, type StationId } from "../../engine/travel/fastTravel/index.ts";
import { describeCoins } from "../../engine/character/coins/index.ts";

/** As falas da viagem rápida (ADR 0183), em linguagem simples. */
export const TRAVEL_TOO_FAR = "O condutor precisa estar ao seu lado, com a conversa aberta, para a viagem.";
export const TRAVEL_UNAVAILABLE = "Agora não é possível viajar.";
export const travelDone = (to: StationId, fare: number): string => `Viagem feita: o senhor chegou a ${STATIONS[to].name}. A passagem custou ${describeCoins(fare)}.`;
export const TRAVEL_REFUSED: Readonly<Record<Exclude<FastTravelResult, "traveled">, string>> = {
  "not-linked": "Este condutor não leva até lá. Para chegar, troque de condutor numa cidade do caminho.",
  undiscovered: "O senhor ainda não conhece esse lugar. Chegue lá a pé uma vez e a viagem fica liberada.",
  "insufficient-coins": "Faltam moedas para esta passagem.",
  unavailable: TRAVEL_UNAVAILABLE,
};
