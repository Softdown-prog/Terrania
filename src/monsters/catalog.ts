import type { CreatureDefinition } from "./types.ts";
import { CENTER_MONSTERS } from "./center/index.ts";
import { NORTH_MONSTERS } from "./north/index.ts";
import { SOUTH_MONSTERS } from "./south/index.ts";
import { EAST_MONSTERS } from "./east/index.ts";
import { WEST_MONSTERS } from "./west/index.ts";

/** A sprite sheet é referência de silhueta, nunca uma textura carregada no jogo. */
export const SECOND_WAVE_KINDS = [
  "summit-griffin", "magma-salamander", "rotten-marsh-ent", "poison-scout-toad",
  "carrion-sandworm", "tundra-mammoth", "frost-banshee", "runic-polar-bear",
  "abyssal-octopus", "tide-hunter-triton",
] as const;
export type SecondWaveKind = typeof SECOND_WAVE_KINDS[number];
/** População numerosa dos ermos do Sul: tiers comuns 21–30. */
export const SOUTH_COMMON_KINDS = [
  "dune-rat", "sand-goblin", "desert-orc", "clay-troll", "dune-scout",
  "oasis-elf", "mirage-imp", "horned-viper", "carrion-vulture", "cactus-sprout",
] as const;
export type SouthCommonKind = typeof SOUTH_COMMON_KINDS[number];
/** Espécie exclusiva da superfície do Sul; não aparece em cavernas. */
export const SOUTH_SURFACE_KINDS = ["sand-beetle"] as const;
/** Povo do Centro (Gruta das Raízes): criaturas fracas do começo do jogo, em docs/BESTIARIO_CENTRO.md. O slime é anterior ao catálogo regional e fica de fora. */
export const CENTER_KINDS = ["giant-rat", "cave-bat", "root-spider", "moss-slime", "vine-snake", "root-beetle", "wild-boar", "gray-wolf", "walking-mushroom"] as const;
/** As do lote 3, que andam pela superfície do Centro, longe da vila (`centerSurfaceSpawns`); só o cogumelo também mora na caverna. */
export const CENTER_WILD_KINDS = ["wild-boar", "gray-wolf", "walking-mushroom"] as const;
export type CenterKind = typeof CENTER_KINDS[number];
/** As da Masmorra das Raízes (ADR 0094): a elite Raiz-Viva e o chefe Ent Ancião. Só moram nos andares da masmorra, nunca na superfície nem na Gruta comum. */
export const CENTER_DUNGEON_KINDS = ["living-root", "elder-cave-ent"] as const;
/** Povo comum do Norte (lote 1 do bestiário, ADR 0189): as presas e os bichos pequenos da neve, para quem chega ao Norte com pouco nível. Moram na superfície (tundra e campo de neve). */
export const NORTH_COMMON_KINDS = ["snow-hare", "arctic-fox", "blizzard-crow"] as const;
export type NorthCommonKind = typeof NORTH_COMMON_KINDS[number];
/** Bichos da costa dos lagos congelados (ADR 0192): o habitat é o lago, mas nascem na margem (`northShoreSpawns`), nunca pelo povoamento comum. */
export const NORTH_COAST_KINDS = ["brutal-walrus", "leopard-seal"] as const;
/** Os povos do Norte (lote 2, ADR 0204): esquimós e bárbaros. Moram na superfície; os acampamentos virão depois. */
export const NORTH_FOLK_KINDS = ["eskimo-hunter", "eskimo-shaman", "snow-barbarian", "snow-berserker", "snow-archer"] as const;
/** Os espíritos das montanhas (lote L4, ADR 0217): rondam o campo de neve e somem e reaparecem. O cavaleiro congelado entra no próximo. */
export const NORTH_GHOST_KINDS = ["mountain-ghost", "mist-specter"] as const;
/** O guerreiro de armadura (lote L4, ADR 0219): o cavaleiro congelado, de escudo e imune a lentidão. */
export const NORTH_KNIGHT_KINDS = ["frozen-knight"] as const;
/** Os gigantes do gelo (lote L5, ADR 0222): o Gigante de Gelo, de blocos e pisão. O Dragão Jovem entra no próximo. */
export const NORTH_GIANT_KINDS = ["ice-giant"] as const;
/** Os dragões do gelo (lote L5, ADR 0223): o Dragão de Gelo Jovem, de sopro em cone. */
export const NORTH_DRAGON_KINDS = ["ice-dragon"] as const;
/** Os brutamontes do gelo (lote 3, ADR 0213): lentos, de corpo duro. Moram na superfície; o troll e o elemental entram nos próximos. */
export const NORTH_BRUTE_KINDS = ["snow-golem", "ice-troll", "ice-elemental"] as const;
export const REGIONAL_CREATURE_KINDS = [
  "basalt-golem", "cliff-draconid", "mire-hydra", "dune-scorpion", "solar-scarab",
  "boreal-yeti", "glacial-wolf", "frost-spirit", "coral-crab", "storm-serpent",
  ...SECOND_WAVE_KINDS,
  ...SOUTH_COMMON_KINDS,
  ...SOUTH_SURFACE_KINDS,
  ...CENTER_KINDS,
  ...CENTER_DUNGEON_KINDS,
  ...NORTH_COMMON_KINDS,
  ...NORTH_COAST_KINDS,
  ...NORTH_FOLK_KINDS,
  ...NORTH_BRUTE_KINDS,
  ...NORTH_GHOST_KINDS,
  ...NORTH_KNIGHT_KINDS,
  ...NORTH_GIANT_KINDS,
  ...NORTH_DRAGON_KINDS,
] as const;
export type RegionalCreatureKind = typeof REGIONAL_CREATURE_KINDS[number];
export type CreatureKind = "slime" | RegionalCreatureKind;

/** Agregador tipado: cada ficha fica em sua região e espécie. */
export const CREATURE_CATALOG: Readonly<Record<CreatureKind, CreatureDefinition>> = Object.freeze({
  ...CENTER_MONSTERS,
  ...NORTH_MONSTERS,
  ...SOUTH_MONSTERS,
  ...EAST_MONSTERS,
  ...WEST_MONSTERS,
});

/** Defesa extra do besouro com HP estritamente abaixo de 20%. */
export function sandBeetleBuried(hp:number):boolean {
  return hp>0 && hp<CREATURE_CATALOG["sand-beetle"].maxHp*.2;
}

export interface CreatureView {
  readonly id: string;
  readonly kind: CreatureKind;
  readonly x: number;
  readonly y: number;
  readonly hp: number;
}

export type { CombatNature, SpecialAttack, DebuffKind, LootChance, CreatureDefinition } from "./types.ts";
