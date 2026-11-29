import type { CrookDefinition } from "../../Crooks.ts";

/**
 * O Bordão de Galho (ADR 0127): o primeiro do druida, como o Cajado de Aprendiz é o do mago. Um galho de carvalho vivo, torto e grosso, com a
 * ponta em forquilha, folhas novas e uma gota de seiva verde que brilha de leve; a magia é um tiro de seiva e espinhos. Números propostos
 * (o dono ajusta aqui): 8 de dano e 1 s entre magias como o cajado de Aprendiz, mas **mais perto (5 tiles, o do mago tem 6) e mais barato
 * (4 de mana por magia, o do mago 5)**: o druida luta de perto e médio alcance e gasta menos para segurar o apoio. Sem efeito extra; os
 * efeitos naturais (veneno, lentidão, raízes) vêm nos bordões seguintes.
 */
export const BRANCH_CROOK = {
  name: "Bordão de Galho",
  level: 0,
  damage: 8,
  interval: 1,
  windup: 0.12,
  manaCost: 4,
  range: 5,
  element: "nature",
  effect: null,
  visual: {
    shaft: { light: "#a47a46", mid: "#765328", dark: "#43301a" },
    leaf: "#6fbf4a",
    leafDark: "#3b7a2c",
    gem: { light: "#d9f7b4", mid: "#7ccf58", dark: "#2f7a2c", glow: "#9be873" },
    adorn: "none",
  },
} as const satisfies CrookDefinition;
