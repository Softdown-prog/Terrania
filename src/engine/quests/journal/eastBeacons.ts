import { EAST_BEACONS_GOAL, type EastBeaconsState } from "../east/beacons/index.ts";
import type { JournalEntry, JournalStep } from "./types.ts";

/** Roteiro de cartografia que se apoia em faróis já presentes na superfície do Leste. */
export function eastBeaconsEntry(state: EastBeaconsState): JournalEntry {
  const count = Math.min(state.discovered.length, EAST_BEACONS_GOAL);
  const steps: JournalStep[] = Array.from({ length: EAST_BEACONS_GOAL }, (_, i) => ({
    text: `Visite o ${i + 1}º Farol Abandonado da Costa das Ilhas, diferente dos anteriores. Aproxime-se da estrutura para registrar sua localização (${Math.min(count, i + 1)}/${i + 1}).`,
    short: `Descubra o ${i + 1}º farol (${count}/${EAST_BEACONS_GOAL})`,
    state: i < count ? "done" : i === count ? "current" : "todo",
  }));
  return {
    id: "east-beacons",
    title: "A Luz dos Três Faróis",
    giver: "Exploração · Costa das Ilhas",
    summary: "Três faróis esquecidos ainda guardam uma rota antiga pela costa. Encontre três faróis diferentes; suas posições serão registradas ao chegar perto de cada um.",
    status: count >= EAST_BEACONS_GOAL ? "completed" : count > 0 ? "active" : "available",
    steps,
    percent: Math.round(count / EAST_BEACONS_GOAL * 100),
    reward: "Descoberta da rota costeira (sem prêmio monetário até existir um porto)",
  };
}
