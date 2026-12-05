/** Cor RGB 0..255. */
export type Rgb = readonly [number, number, number];

/**
 * Cores do lago congelado do Norte (ADR 0187): gelo claro e fosco nas partes grossas, azul limpo e fundo nas finas,
 * rachaduras brancas e azul-escuras, um monte de neve na margem e um fio branco na borda.
 */
export const ICE_CLEAR: Rgb = [0x5a, 0x9c, 0xbf];
export const ICE_DEEP: Rgb = [0x3b, 0x7d, 0xa6];
export const ICE_FROST: Rgb = [0xc6, 0xe4, 0xef];
export const CRACK_LIGHT: Rgb = [0xea, 0xf7, 0xfc];
export const CRACK_DARK: Rgb = [0x2b, 0x5a, 0x7a];
export const SNOW_BANK: Rgb = [0xd3, 0xe5, 0xf0];
export const RIM: Rgb = [0xf6, 0xfc, 0xff];

export const lerpColor = (a: Rgb, b: Rgb, t: number): Rgb => {
  const k = Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};
