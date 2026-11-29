import { RABBIT_SET } from "./set.ts";

/** O totem de mão: uma patinha de coelho amarrada num galho, ocupa o lugar do escudo (defesa 0): conjunto Coelho (ADR 0130), números propostos (o dono ajusta aqui). */
export const RABBIT_PAW_TOTEM = { slot: "shield", name: "Totem de Pata de Coelho", defense: 0, ...RABBIT_SET } as const;
