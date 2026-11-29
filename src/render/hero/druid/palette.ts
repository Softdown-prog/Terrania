import type { ToneRamp } from "../look.ts";

/**
 * As cores do corpo do personagem Druida (ADR 0129, `docs/DRUIDA.md`): a pele é um pouco mais curtida de sol que a dos outros heróis, o cabelo é castanho-escuro e
 * comprido (trançado), os olhos são cor de âmbar, e o rosto leva a pintura de folhas em verde. A trança é presa por laços de fibra e uma folha, e uma coroa de
 * folhas e cipó cinge a testa.
 */
export const DRUID_BODY = {
  skin: { light: "#ecc9a0", mid: "#d6a878", dark: "#a67a52" } satisfies ToneRamp,
  hair: { light: "#6d4b30", mid: "#47301f", dark: "#271811" } satisfies ToneRamp,
  eyeWhite: "#f4eedd", iris: "#c58f2f", irisDark: "#8a5f1c", pupil: "#1d140a", glint: "#ffffff",
  blush: "#d98a66", mouth: "#6b4535", mouthOpen: "#5a2f2a", lash: "#1d130c",
  paint: "#5aa63f", paintDark: "#2f6a28", paintLight: "#a5dc72",
  tie: "#b9a06a", tieDark: "#7a6a40", vine: "#4f8a38", leaf: "#6fbf4a", leafDark: "#3b7a2c", leafLight: "#a8e07a",
} as const;

/** O que o Druida veste antes de ter o conjunto de pele: a túnica de couro curtido sem enfeite, o colar de cipó com folhas, a corda do cinto e a cabaça. */
export const DRUID_PAL = {
  hide: { light: "#a68258", mid: "#85633d", dark: "#553d24" } satisfies ToneRamp,
  sleeve: "#7a5a36", wrap: "#4f7a34", wrapDark: "#2f4d20",
  fur: { light: "#e6d9b8", mid: "#c8b78f", dark: "#8a7a58" } satisfies ToneRamp,
  rope: "#c9b27a", ropeDark: "#8a7440", gourd: "#a9893a", gourdDark: "#6e5522", cork: "#4a3220",
  bone: "#efe6cf", boneDark: "#a99a78", stitch: "#d8c79a",
} as const;
