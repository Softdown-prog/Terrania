import { RABBIT_SET } from "./set.ts";

/** O anel liso de osso polido, só enfeite (defesa 0): conjunto Coelho (ADR 0130), números propostos (o dono ajusta aqui). */
export const BONE_RING = { slot: "ring", name: "Anel de Osso", defense: 0, ...RABBIT_SET } as const;
