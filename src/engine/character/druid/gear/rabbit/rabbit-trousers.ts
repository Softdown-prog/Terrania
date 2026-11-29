import { RABBIT_SET } from "./set.ts";

/** A calça de pele de coelho, presa por tiras de couro (defesa 1): conjunto Coelho (ADR 0130), números propostos (o dono ajusta aqui). */
export const RABBIT_TROUSERS = { slot: "legs", name: "Calça de Pele de Coelho", defense: 1, ...RABBIT_SET } as const;
