import { capitalPoint } from "../../world/center/capital/index.ts";
import { southPoint } from "../../world/southCity.ts";
import type { Npc, NpcAppearance } from "../types.ts";

/**
 * Os condutores da viagem rápida (ADR 0182): um em cada cidade, ao lado do ponto onde o herói chega (a estação da cidade). Os nomes são de trabalho: o dono
 * ajusta, só mudam estas linhas. Cada um oferece as ligações da sua estação (`STATIONS[...].links`); as falas só apresentam o serviço, a lista de destinos e o
 * preço aparecem na tela da conversa.
 */
export const VILLAGE_CONDUCTOR_ID = "travel-village";
export const CAPITAL_CONDUCTOR_ID = "travel-capital";
export const SOUTH_CONDUCTOR_ID = "travel-south";

export const CONDUCTORS: readonly Npc[] = [
  { id: VILLAGE_CONDUCTOR_ID, kind: "character", name: "Tobias, o Carroceiro", role: "Carroça da Travessia", x: 656, y: 64 },
  { id: CAPITAL_CONDUCTOR_ID, kind: "character", name: "Aurélio, Mestre das Estradas", role: "Estação de Concórdia", ...capitalPoint(-5, -1) },
  { id: SOUTH_CONDUCTOR_ID, kind: "character", name: "Zafira, Condutora dos Ermos", role: "Estação do Poço Negro", ...southPoint(-1, 4) },
];
export const CONDUCTOR_LOOKS: Readonly<Record<string, NpcAppearance>> = {
  [VILLAGE_CONDUCTOR_ID]: { robe: "#7a5a32", trim: "#d9c28a", accent: "#b8863a", skin: "#d9a97c", hair: "#5a3a22", hairStyle: "short", prop: "whip", width: 1.1 },
  [CAPITAL_CONDUCTOR_ID]: { robe: "#2f4a6e", trim: "#d8c47a", accent: "#9fb7d4", skin: "#e0b891", hair: "#8a8a92", hairStyle: "short", prop: "scroll", width: 1.04 },
  [SOUTH_CONDUCTOR_ID]: { robe: "#8a3b5c", trim: "#e0a24a", accent: "#cdd45b", skin: "#c99a6c", hair: "#2d1f1a", hairStyle: "long", prop: "lantern", width: .98 },
};
export const CONDUCTOR_DIALOGUES: Readonly<Record<string, readonly string[]>> = {
  [VILLAGE_CONDUCTOR_ID]: [
    "Carroça da Travessia! Eu levo viajantes de uma cidade a outra sem que precisem gastar as botas na estrada.",
    "Só sigo para lugares que o senhor já conhece: ande até lá uma vez, a pé, e o caminho fica anotado na minha carroça.",
    "Escolha o destino na lista. A viagem custa de 500 a 600 moedas, conforme a distância.",
  ],
  [CAPITAL_CONDUCTOR_ID]: [
    "Estação de Concórdia, sempre aberta. Eu cuido das rotas que ligam a capital às demais cidades.",
    "Daqui saem viagens para os lugares que o senhor já visitou. Para os mais distantes, às vezes é preciso trocar de condutor no caminho.",
    "O preço do trecho vai de 500 a 600 moedas, pela distância. Escolha o destino na lista.",
  ],
  [SOUTH_CONDUCTOR_ID]: [
    "Ermos do Sul, viajante. Eu conheço as rotas seguras para fora do deserto, as que a areia ainda não cobriu.",
    "Levo só a quem já pisou no destino. O deserto não perdoa quem viaja às cegas.",
    "O trecho custa de 500 a 600 moedas, pela distância. Escolha para onde ir.",
  ],
};
