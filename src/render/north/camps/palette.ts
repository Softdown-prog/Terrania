import { hash2 } from "../../../world/random.ts";

/** Cores e sorteio dos acampamentos de gelo (ADR 0211). A luz vem da esquerda e de cima. */
export type Ramp = { readonly light: string; readonly base: string; readonly dark: string };
export const HIDE: Ramp = { light: "#dcc6a4", base: "#a98a66", dark: "#5e4730" };
export const SNOW: Ramp = { light: "#ffffff", base: "#e4eef4", dark: "#9db4c6" };
export const WOOD: Ramp = { light: "#b08a5a", base: "#76562f", dark: "#3d2a16" };
export const ICE = "#bfe8f7";
export const OUTLINE = "#101820";
export const BONE = "#efe4c6";
export const BONE_DARK = "#b3a27a";
export const EMBER = { core: "#ffe9a0", flame: "#f08a2c", deep: "#c2461c" } as const;
export const SOOT = "#2a2420";
export const PAINT = "#4f88c6";
/** Sorteio estável por peça (índice), variante e sal. */
export const noise = (i: number, v: number, salt: number): number => hash2(i + 23, v * 29 + 5, salt);
