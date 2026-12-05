import { hash2, valueNoise } from './random.ts';
import { BLACK_LAKE_THRESHOLD, blackLakeNoise } from "./south/blackLake.ts";
import { villageGround, starterCaveTrail } from './village.ts';
import { southCityGround, SOUTH_CITY } from './southCity.ts';
import { capitalGround, nearCapital } from './center/capital/index.ts';
import { nearTravelerCamp } from './north/travelerCamps.ts';
import { classifyBiome, type Biome } from './biomes.ts';
import { getTerrainProfile } from './terrainProfiles.ts';
import { GLACIER_MIN_NORTH, isGlacier } from './north/glacier.ts';
import { isNorthLake } from './north/lakes.ts';
export const TILE_SIZE = 32;
export const CHUNK_TILES = 16;
export const CHUNK_PIXELS = TILE_SIZE * CHUNK_TILES;
/**
 * Bosques de pinheiros do Norte (ADR 0186): onde o ruído de mata passa deste valor, a tundra ganha pinheiros em cerca de
 * 10% dos tiles de grama (`detail` acima do segundo valor, que já é a faixa dos pinheiros: a árvore com `decoration` > 0.9
 * é desenhada como pinheiro); fora dos bosques fica a tundra rala de sempre (1,3%).
 */
export const PINE_GROVE_NOISE = 0.56;
export const PINE_GROVE_DETAIL = 0.9;
export const SNOW_GROVE_DETAIL = 0.94;
export type Ground = 'grass' | 'forest' | 'path' | 'sand' | 'water';
/** `glacier` só aparece (como `true`) nos tiles de geleira do Norte (ADR 0200): bloqueiam como pedra, mas são desenhados como gelo. */
export interface Tile { ground: Ground; biome: Biome; tree: boolean; rock: boolean; decoration: number; glacier?: true; }
/** Lagos negros dos Ermos do Sul: manchas de água escura, só longe do centro (ADR 0017).
 * Ruído de duas escalas dá margem irregular; o limiar deixa ~2,6% do Sul alagado.
 */
/** Poço Negro e suas estradas ficam livres de lago e de ruína: 80 tiles de cada lado e do norte ao sul das estradas. */
export function nearSouthCity(tx: number, ty: number): boolean {
  return Math.abs(tx - SOUTH_CITY.centerX) < 80 && ty > SOUTH_CITY.centerY - 70 && ty < SOUTH_CITY.centerY + 60;
}
export function isBlackLake(tx: number, ty: number, seed: number, southWeight: number): boolean {
  if (southWeight < 0.62 || nearSouthCity(tx, ty)) return false;
  return blackLakeNoise(tx, ty, seed) > BLACK_LAKE_THRESHOLD;
}
/** Gerador compartilhado por servidor, colisão, render e atlas. Sem dependências gráficas. */
export function getTile(tx: number, ty: number, seed: number): Tile {
  const detail = hash2(tx, ty, seed + 31);
  const south = southCityGround(tx,ty);
  if (south) return { ground:south, biome:south==='path'?'trail':'ruins',
    tree:false,rock:false,decoration:detail };
  // Capital dos povos humanos (ADR 0055): dentro da muralha só rua e grama, sem árvore, pedra nem água.
  const capital = capitalGround(tx, ty);
  if (capital) return { ground: capital, biome: capital === 'path' ? 'trail' : 'meadow',
    tree: false, rock: false, decoration: detail };
  const village = villageGround(tx, ty) ?? (starterCaveTrail(tx, ty) ? 'path' : null);
  if (village) return { ground: village, biome: village === 'path' ? 'trail' : 'meadow',
    tree: false, rock: false, decoration: detail };
  const p = getTerrainProfile(tx, ty, seed);
  const biome = classifyBiome(p);
  const forest = valueNoise(tx / 15 + 13.7, ty / 15, seed + 9);
  const terrain = valueNoise(tx / 32, ty / 32, seed + 71);
  const center = Math.hypot(tx, ty) < 7;
  const river = Math.sin(tx * 0.04 + seed * 0.0001) * 7 + 15;
  // Duas vias principais de exploração atravessam os quadrantes. Sem árvore/rocha/água.
  // Preserve the starter area's tested collision and combat geometry.
  const starterArea = Math.hypot(tx, ty) < 64;
  const mainRoute = !starterArea && (Math.abs(tx) < 1.5 || Math.abs(ty) < 1.5 ||
    Math.abs(ty - Math.sin(tx / 1200) * 7) < 1.5 ||
    Math.abs(tx - Math.sin(ty / 1200) * 7) < 1.5);
  const villageTrail = Math.abs(ty - Math.sin(tx * 0.055) * 1.35) < 0.54;
  let ground: Ground = 'grass';
  if (mainRoute || villageTrail) ground = 'path';
  else if (biome === 'open-sea') {
    // Plataformas de terreno emergem em ilhas grandes, não como pixels isolados.
    ground = terrain > 0.62 && p.coast < 0.93 ? 'sand' : 'water';
  } else if (p.coast > 0.42 && terrain + p.coast * 0.32 > 0.82) ground = 'water';
  else if (p.coast > 0.27 || biome === 'beach' || biome === 'island') ground = 'sand';
  else if (p.weights.north > 0.4 && p.temperature < 0.27) {
    ground = !center && (terrain < 0.22 || isNorthLake(tx, ty, seed, p.weights.north)) ? 'water' :
      p.humidity > 0.48 || p.altitude > 0.45 ? 'sand' : 'grass';
  } else if (isBlackLake(tx, ty, seed, p.weights.south)) {
    ground = 'water';
  } else if (p.weights.south > 0.4 || biome === 'dunes' || biome === 'ruins') {
    ground = biome === 'oasis' && terrain > 0.67 ? 'grass' : 'sand';
  } else if (p.weights.west > 0.39) {
    ground = p.altitude > 0.48 ? 'sand' : 'grass';
  } else if (!center && p.weights.center > 0.3 &&
      (Math.abs(ty - river) < 2.1 || terrain < 0.275)) ground = 'water';
  else if (!center && p.weights.center > 0.3 &&
      (Math.abs(ty - river) < 3.25 || terrain < 0.322)) ground = 'sand';
  else if (!center && forest > 0.52 && (starterArea || p.humidity > 0.39)) ground = 'forest';
  // A terra em volta da capital é limpa: lago, margem de areia e mata viram campo, sem árvore nem pedra (ADR 0055).
  const cleared = nearCapital(tx, ty);
  if (cleared && (ground === 'water' || ground === 'forest' || ground === 'sand')) ground = 'grass';
  // A terra em volta de um Pouso do Viajante (ADR 0216) também é limpa, mas sem trocar a neve por grama: só some a água (vira neve), a árvore, a pedra e a geleira.
  const campClear = nearTravelerCamp(tx, ty);
  if (campClear && ground === 'water') ground = 'sand';
  // Geleiras do Norte (ADR 0200): manchas de blocos de gelo na neve profunda, só longe do centro e da capital.
  const glacier = !cleared && !campClear && !center && biome === 'snowfield' && ground === 'sand' && p.weights.north > GLACIER_MIN_NORTH && isGlacier(tx, ty, seed);
  const tree = !cleared && !campClear && !glacier && ((ground === 'forest' && detail > 0.80) ||
    (biome === 'tundra' && ground === 'grass' && detail > (forest > PINE_GROVE_NOISE ? PINE_GROVE_DETAIL : 0.987)) ||
    (biome === 'snowfield' && ground === 'sand' && forest > PINE_GROVE_NOISE && detail > SNOW_GROVE_DETAIL));
  const rock = glacier || !cleared && !campClear && ground !== 'water' && ground !== 'path' && !center &&
    detail < (p.weights.west > 0.4 ? 0.09 : 0.022);
  return { ground, biome: ground === 'path' ? 'trail' :
    ground === 'water' && isBlackLake(tx, ty, seed, p.weights.south) ? 'black-lake' :
    ground === 'water' && p.temperature < 0.28 ? 'frozen-lake' :
    ground !== 'water' && biome === 'open-sea' ? 'island' : biome,
    tree, rock, decoration: detail, ...(glacier ? { glacier: true as const } : {}) };
}
export function isWalkable(tx: number, ty: number, seed: number): boolean {
  const tile = getTile(tx, ty, seed);
  return tile.ground !== 'water' && !tile.tree && !tile.rock;
}
export function chunkOf(value: number): number { return Math.floor(value / CHUNK_PIXELS); }
