import type { CrookDefinition } from "../../Crooks.ts";

/**
 * O Bordão de Hera (ADR 0131, lote D3a): o segundo do Druida, no nível 10, par do Cajado da Brisa. Uma vara de freixo pálido toda coberta de hera, com a gota de seiva cor de
 * esmeralda; a hera **segura as pernas do alvo** (lentidão, 70% da velocidade por 2 s, a da Rocha Viva). Números propostos (o dono ajusta aqui): dano e ritmo do Cajado da Brisa
 * (16 de dano, 1,2 s), mana a 80% do dele (14) e alcance de 5 tiles, como todo bordão.
 */
export const IVY_CROOK = {
  name: "Bordão de Hera",
  level: 10,
  damage: 16,
  interval: 1.2,
  windup: 0.14,
  manaCost: 14,
  range: 5,
  element: "nature",
  effect: { kind: "slow", factor: 0.7, seconds: 2 },
  visual: {
    shaft: { light: "#b3a57a", mid: "#7f7050", dark: "#4a4130" },
    leaf: "#3f9d4a",
    leafDark: "#1f6130",
    gem: { light: "#c9f5d6", mid: "#4fd08a", dark: "#1f7a4a", glow: "#7dffb0" },
    adorn: "ivy",
  },
} as const satisfies CrookDefinition;
