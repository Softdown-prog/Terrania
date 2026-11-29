import { RABBIT_SET } from "./set.ts";

/** As botas forradas de pele de coelho, quentes e silenciosas (defesa 0): conjunto Coelho (ADR 0130), números propostos (o dono ajusta aqui). */
export const RABBIT_BOOTS = { slot: "feet", name: "Botas de Pele de Coelho", defense: 0, ...RABBIT_SET } as const;
