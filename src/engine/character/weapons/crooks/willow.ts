import type { CrookDefinition } from "../../Crooks.ts";

/**
 * O Bordão de Salgueiro (ADR 0131, lote D3a): o terceiro do Druida, no nível 15, par do Cajado da Rocha Viva. Madeira clara de salgueiro, com ramos finos e folhas caídas, e uma gota
 * de água do rio; a água **devolve ao Druida 10% do dano em vida** (o apoio e a cura da vocação). Números propostos (o dono ajusta aqui): dano e ritmo do cajado de mesmo nível
 * (21 de dano, 1,18 s), mana a 80% do dele (18) e alcance de 5 tiles.
 */
export const WILLOW_CROOK = {
  name: "Bordão de Salgueiro",
  level: 15,
  damage: 21,
  interval: 1.18,
  windup: 0.14,
  manaCost: 18,
  range: 5,
  element: "water",
  effect: { kind: "heal", percent: 10 },
  visual: {
    shaft: { light: "#c9c08a", mid: "#968c55", dark: "#5c5530" },
    leaf: "#a5cf6a",
    leafDark: "#6b8f3a",
    gem: { light: "#d6f3ff", mid: "#5fb8e8", dark: "#1f6a99", glow: "#8fd8ff" },
    adorn: "willow",
  },
} as const satisfies CrookDefinition;
