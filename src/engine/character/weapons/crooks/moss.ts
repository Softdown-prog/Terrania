import type { CrookDefinition } from "../../Crooks.ts";

/**
 * O Bordão de Musgo (ADR 0131, lote D3a): o quarto do Druida, no nível 20, par do Cajado das Marés. Um tronco escuro e úmido forrado de musgo, com uma gota de âmbar da terra;
 * as **raízes prendem o alvo** (lentidão forte, 55% da velocidade por 3 s). Números propostos (o dono ajusta aqui): dano e ritmo do cajado de mesmo nível (26 de dano, 1,15 s),
 * mana a 80% do dele (22) e alcance de 5 tiles.
 */
export const MOSS_CROOK = {
  name: "Bordão de Musgo",
  level: 20,
  damage: 26,
  interval: 1.15,
  windup: 0.14,
  manaCost: 22,
  range: 5,
  element: "earth",
  effect: { kind: "slow", factor: 0.55, seconds: 3 },
  visual: {
    shaft: { light: "#8a7a64", mid: "#5e5040", dark: "#352c22" },
    leaf: "#5f8f3a",
    leafDark: "#2f5a22",
    gem: { light: "#f0d9a0", mid: "#c99a4a", dark: "#7a5420", glow: "#e8c070" },
    adorn: "moss",
  },
} as const satisfies CrookDefinition;
