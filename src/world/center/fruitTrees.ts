import { getTile, TILE_SIZE } from "../terrain.ts";
import { getWorldRegion } from "../regions.ts";
import { hash2 } from "../random.ts";

/**
 * Macieiras da floresta do Centro (ADR 0184). Não é um objeto novo: algumas das árvores de folha larga que o mundo
 * já tem na mata do Centro dão maçã. Quem decide é o sorteio fixo do tile (a mesma semente dá as mesmas macieiras),
 * então nada precisa ir para o save além de "qual já foi colhida e quando volta".
 */
/** Fatia das árvores de folha larga da mata do Centro que dão maçã. */
export const FRUIT_TREE_SHARE = 0.3;
/** Dentro de quantos tiles de uma macieira (contando na diagonal) o herói alcança a fruta. */
export const FRUIT_REACH_TILES = 1;
/** As árvores acima desta "decoração" são pinheiros (sem fruta); ver `renderScenery`. */
export const PINE_DECORATION = 0.9;
/** Em quanto tempo uma macieira colhida volta a dar fruta, em segundos de jogo (1 h 30). */
export const FRUIT_RESPAWN_SECONDS = 5_400;

const FRUIT_ID = /^fruit:-?\d+:-?\d+$/;
export const isFruitId = (id: string): boolean => FRUIT_ID.test(id);
export const fruitTreeId = (tx: number, ty: number): string => `fruit:${tx}:${ty}`;

/** O id da macieira nesse tile, ou `null` se ali não há macieira. */
export function fruitTreeAt(tx: number, ty: number, seed: number): string | null {
  const tile = getTile(tx, ty, seed);
  if (!tile.tree || tile.ground !== "forest" || tile.decoration > PINE_DECORATION) return null;
  if (getWorldRegion(tx, ty) !== "center") return null;
  return hash2(tx, ty, seed ^ 0xa991e) < FRUIT_TREE_SHARE ? fruitTreeId(tx, ty) : null;
}

/** As macieiras ao alcance de quem está em (x, y), em pixels. */
export function fruitTreesNear(x: number, y: number, seed: number): string[] {
  const cx = Math.floor(x / TILE_SIZE), cy = Math.floor(y / TILE_SIZE), out: string[] = [];
  for (let ty = cy - FRUIT_REACH_TILES; ty <= cy + FRUIT_REACH_TILES; ty++)
    for (let tx = cx - FRUIT_REACH_TILES; tx <= cx + FRUIT_REACH_TILES; tx++) {
      const id = fruitTreeAt(tx, ty, seed);
      if (id) out.push(id);
    }
  return out;
}
