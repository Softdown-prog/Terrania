import { RABBIT_SET } from "./set.ts";

/** O cocar de pele de coelho, com as duas orelhas em pé (defesa 1): conjunto Coelho (ADR 0130), números propostos (o dono ajusta aqui). */
export const RABBIT_HEADDRESS = { slot: "head", name: "Cocar de Coelho", defense: 1, ...RABBIT_SET } as const;
