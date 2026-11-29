import { RABBIT_HEADDRESS } from "./rabbit-headdress.ts";
import { RABBIT_VEST } from "./rabbit-vest.ts";
import { RABBIT_TROUSERS } from "./rabbit-trousers.ts";
import { RABBIT_BOOTS } from "./rabbit-boots.ts";
import { RABBIT_PAW_TOTEM } from "./rabbit-paw-totem.ts";
import { BONE_RING } from "./bone-ring.ts";
import { RABBIT_FANG_NECKLACE } from "./rabbit-fang-necklace.ts";

/**
 * O conjunto Coelho (ADR 0130, lote D2b das roupas do Druida; lista em `docs/DRUIDA.md`): as sete peças com que todo Druida nasce, no nível 1. Uma peça por
 * arquivo (regra do dono); este arquivo só as reúne, na ordem do desenho (cocar, peitoral, calça, botas, totem, anel e colar).
 */
export const RABBIT_GEAR = {
  "rabbit-headdress": RABBIT_HEADDRESS,
  "rabbit-vest": RABBIT_VEST,
  "rabbit-trousers": RABBIT_TROUSERS,
  "rabbit-boots": RABBIT_BOOTS,
  "rabbit-paw-totem": RABBIT_PAW_TOTEM,
  "bone-ring": BONE_RING,
  "rabbit-fang-necklace": RABBIT_FANG_NECKLACE,
} as const;
