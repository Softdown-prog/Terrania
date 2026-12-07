import type { DungeonDefinition } from "../types.ts";

/** Primeira masmorra explorável do Leste: apenas usa criaturas e regras já implementadas. */
export const grutaDasMares = {
  id: "gruta-das-mares",
  name: "Gruta das Marés",
  region: "east",
  theme: "coastal",
  // Uma parte das cavernas costeiras continua simples: não converter a costa inteira em masmorra.
  share: 0.6,
  floors: [
    { name: "Recifes Submersos", encounters: 3,
      monsters: ["coral-crab", "abyssal-octopus"] },
    { name: "Galerias da Correnteza", encounters: 4,
      monsters: ["abyssal-octopus", "tide-hunter-triton", "coral-crab"] },
    { name: "Olho da Tempestade", encounters: 4, boss: "storm-serpent",
      monsters: ["tide-hunter-triton", "abyssal-octopus", "coral-crab"] },
  ],
} as const satisfies DungeonDefinition;
