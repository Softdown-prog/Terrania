import { RABBIT_SET } from "./set.ts";

/** O colar de dentinhos de coelho num fio de tripa, só enfeite (defesa 0): conjunto Coelho (ADR 0130), números propostos (o dono ajusta aqui). */
export const RABBIT_FANG_NECKLACE = { slot: "neck", name: "Colar de Dente de Coelho", defense: 0, ...RABBIT_SET } as const;
