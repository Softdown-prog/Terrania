import { isStarterCave, type CaveEntrance } from "../world/caves.ts";
import { hash2 } from "../world/random.ts";
import type { DungeonDefinition, DungeonFloorDefinition } from "./types.ts";
import { SOUTH_DUNGEONS } from "./south/index.ts";
import { CENTER_DUNGEONS } from "./center/index.ts";
import { EAST_DUNGEONS } from "./east/index.ts";

export type { DungeonDefinition, DungeonFloorDefinition } from "./types.ts";

/** Todas as masmorras, por região; novas regiões só agregam suas fichas. */
export const DUNGEONS: readonly DungeonDefinition[] = [...SOUTH_DUNGEONS, ...CENTER_DUNGEONS, ...EAST_DUNGEONS];

/** Esta caverna é desta masmorra? Sem `share`, toda do tema é; com `share`, só a fração sorteada pela posição da entrada (sempre a mesma para a mesma entrada). */
export function usesDungeon(dungeon: DungeonDefinition, entrance: CaveEntrance): boolean {
  return dungeon.share === undefined || hash2(entrance.tileX, entrance.tileY, entrance.seed + 7013) < dungeon.share;
}

/** A masmorra a que esta caverna (ou porta de torre) pertence, ou nada: cavernas sem masmorra têm um andar só. */
export function dungeonFor(entrance: CaveEntrance): DungeonDefinition | null {
  // Porta de torre: manda a ficha da torre. Caverna comum: manda o tema, ignorando as masmorras de torre.
  if (entrance.tower) return DUNGEONS.find(dungeon => dungeon.tower === entrance.tower) ?? null;
  if (isStarterCave(entrance)) return null;
  return DUNGEONS.find(dungeon => !dungeon.tower && dungeon.theme === entrance.theme && usesDungeon(dungeon, entrance)) ?? null;
}

/** Os andares desta caverna, na ordem. A versão curta é sorteada pela posição da entrada. */
export function dungeonFloors(entrance: CaveEntrance): readonly DungeonFloorDefinition[] {
  const dungeon = dungeonFor(entrance);
  if (!dungeon) return [];
  const short = dungeon.shortVariant && hash2(entrance.tileX, entrance.tileY, entrance.seed + 7001) < 0.45;
  return short ? dungeon.shortVariant!.map(index => dungeon.floors[index]!) : dungeon.floors;
}

/** Quantos andares a caverna tem (no mínimo 1). */
export function caveFloorCount(entrance: CaveEntrance): number {
  return Math.max(1, dungeonFloors(entrance).length);
}

/** O andar `floorIndex` (1 = o da entrada), ou nada se a caverna não tem masmorra. */
export function dungeonFloor(entrance: CaveEntrance, floorIndex: number): DungeonFloorDefinition | null {
  return dungeonFloors(entrance)[floorIndex - 1] ?? null;
}
