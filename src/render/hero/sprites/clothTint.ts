import type { SpriteHero } from "./heroFrame.ts";

type RGB = readonly [number, number, number];
const BLUE_CLOTH: RGB = [83, 131, 180];

/** Cor de prova. Os IDs são discretos e cada vocação publica sua própria legenda. */
function clothColor(hero: SpriteHero, r: number, g: number, b: number): RGB | undefined {
  if (hero === "knight") return r === 0 && g === 255 && b === 0 ? BLUE_CLOTH : undefined;
  if (r === 255 && g === 0 && b === 0) return [158, 100, 141];
  if ((hero === "mage" || hero === "archer") && r === 0 && g === 255 && b === 0) return BLUE_CLOTH;
  if ((hero === "druid" || hero === "archer") && r === 0 && g === 0 && b === 255) return BLUE_CLOTH;
  return undefined;
}

export function tintHeroCloth(base: Uint8ClampedArray, mask: Uint8ClampedArray, hero: SpriteHero): void {
  if (mask.length !== base.length || mask.length % 4 !== 0) return;
  for (let i = 0; i < base.length; i += 4) {
    const alpha = mask[i + 3]! / 255;
    if (alpha === 0 || base[i + 3] === 0) continue;
    const color = clothColor(hero, mask[i]!, mask[i + 1]!, mask[i + 2]!);
    if (!color) continue;
    const light = base[i]! * 0.2126 + base[i + 1]! * 0.7152 + base[i + 2]! * 0.0722;
    const reference = color[0] * 0.2126 + color[1] * 0.7152 + color[2] * 0.0722;
    for (let c = 0; c < 3; c++) {
      const channel = base[i + c]!;
      base[i + c] = channel + (Math.min(255, color[c]! * light / reference) - channel) * alpha;
    }
  }
}
