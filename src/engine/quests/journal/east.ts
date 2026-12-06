import type { EastExpeditionState } from "../east/expedition/index.ts";
import type { JournalEntry } from "./types.ts";

/** O primeiro roteiro de exploração do Leste, sem apontar para cidades/NPCs que não existem. */
export function eastExpeditionEntry(state: EastExpeditionState): JournalEntry {
  return {
    id: "east-expedition",
    title: "O Eco das Marés",
    giver: "Exploração · Costa das Ilhas",
    summary: "As correntes da Costa das Ilhas escondem galerias profundas. Encontre uma Gruta das Marés, desça até o Olho da Tempestade e vença a Serpente Abissal que guarda o fundo.",
    status: state.bossDefeated ? "completed" : state.entered ? "active" : "available",
    steps: [
      { text: "Descubra uma Gruta das Marés na costa e entre na masmorra.",
        short: "Entre na Gruta das Marés",
        state: state.entered ? "done" : "current" },
      { text: "Encontre as escadas e alcance o terceiro andar, o Olho da Tempestade.",
        short: "Alcance o terceiro andar",
        state: state.deepestFloor ? "done" : state.entered ? "current" : "todo" },
      { text: "Derrote a Serpente Abissal da Tempestade, chefe no fundo da gruta.",
        short: "Vença a Serpente Abissal",
        state: state.bossDefeated ? "done" : state.deepestFloor ? "current" : "todo" },
    ],
    percent: state.bossDefeated ? 100 : state.deepestFloor ? 75 : state.entered ? 25 : 0,
    reward: "Experiência e saques obtidos na expedição",
  };
}
