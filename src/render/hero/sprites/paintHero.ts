import type { HeroVisual } from "../../actors.ts";
import { heroSheetUrl, loadSpriteSheet, type SpriteImage } from "../../sprites/spriteSheet.ts";
import { selectHeroFrame, type SpriteHero } from "./heroFrame.ts";
import { paintMageV03 } from "./mageV03.ts";
import { tintHeroCloth } from "./clothTint.ts";

const CELL = 160;
// Alturas da silhueta sul em repouso, medidas nos metadados originais (2 px/unidade).
const IDLE_SOURCE_HEIGHT: Record<SpriteHero, number> = { knight: 86, mage: 105, druid: 78, archer: 72 };
export const HERO_VISIBLE_HEIGHT = 70;
export function heroDrawScale(hero: SpriteHero): number {
  return HERO_VISIBLE_HEIGHT / IDLE_SOURCE_HEIGHT[hero];
}
const FOOT_X = 80, FOOT_Y = 123;
const tintCache = new WeakMap<SpriteImage, Map<number, HTMLCanvasElement>>();
const CACHE_LIMIT = 12;

export const paintSheetHero = (ctx: CanvasRenderingContext2D, player: HeroVisual, moving: number, time: number): boolean => {
  if (paintMageV03(ctx, player, moving, time)) return true;
  const frame = selectHeroFrame(player, moving, time);
  if (!frame) return false;
  const image = loadSpriteSheet(heroSheetUrl(frame.sheet), true);
  const fits = (sheet: SpriteImage | null): sheet is SpriteImage =>
    !!sheet && sheet.width === frame.columns * CELL && sheet.height === 4 * CELL;
  if (!fits(image)) return false;
  const x = frame.col * CELL, y = frame.row * CELL;
  const scale = heroDrawScale(frame.hero);
  const edge = CELL * scale;
  const dx = -FOOT_X * scale, dy = -FOOT_Y * scale;
  if (player.experimentalClothTint) {
    const mask = loadSpriteSheet(heroSheetUrl(frame.sheet, true), true);
    if (!fits(mask)) return false;
    let cells = tintCache.get(image);
    if (!cells) { cells = new Map(); tintCache.set(image, cells); }
    const key = frame.row * frame.columns + frame.col;
    let cell = cells.get(key);
    if (!cell) {
      cell = ctx.canvas.ownerDocument.createElement("canvas");
      cell.width = cell.height = CELL;
      const buffer = cell.getContext("2d", { willReadFrequently: true });
      if (!buffer) return false;
      buffer.drawImage(mask as CanvasImageSource, x, y, CELL, CELL, 0, 0, CELL, CELL);
      const roles = buffer.getImageData(0, 0, CELL, CELL);
      buffer.clearRect(0, 0, CELL, CELL);
      buffer.drawImage(image as CanvasImageSource, x, y, CELL, CELL, 0, 0, CELL, CELL);
      const pixels = buffer.getImageData(0, 0, CELL, CELL);
      tintHeroCloth(pixels.data, roles.data, frame.hero);
      buffer.putImageData(pixels, 0, 0);
      if (cells.size >= CACHE_LIMIT) cells.delete(cells.keys().next().value!);
      cells.set(key, cell);
    }
    ctx.drawImage(cell, dx, dy, edge, edge);
    return true;
  }
  ctx.drawImage(image as CanvasImageSource, x, y, CELL, CELL, dx, dy, edge, edge);
  return true;
};
