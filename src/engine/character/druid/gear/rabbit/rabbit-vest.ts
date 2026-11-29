import { RABBIT_SET } from "./set.ts";

/** O peitoral de pele de coelho, macio e curto (defesa 1): conjunto Coelho (ADR 0130), números propostos (o dono ajusta aqui). */
export const RABBIT_VEST = { slot: "chest", name: "Peitoral de Pele de Coelho", defense: 1, ...RABBIT_SET } as const;
