import { hash2 } from "../random.ts";
import { getRegionWeights } from "../regions.ts";
import { CHUNK_TILES, getTile, TILE_SIZE } from "../terrain.ts";
import { getNorthCampForCell, CAMP_CELL_TILES } from "./camps.ts";

/**
 * Ruínas geladas do Norte (ADR 0220): o que sobrou de capelas, pátios e torres de um reino que o gelo engoliu. É onde os cavaleiros congelados e os fantasmas fazem guarda
 * (ADR 0221). Sistema próprio, no molde dos acampamentos de gelo (ADR 0211): a colisão e a arte vêm das MESMAS peças (`RUIN_PIECES`), então o que se vê é o que bloqueia.
 * Usa a mesma célula de 64 tiles e **nunca divide a célula com um acampamento** (nem com o Pouso do Viajante, que toma a célula inteira): onde há acampamento, não há ruína. Em célula vizinha, o ponto da ruína fica a 12 ou mais tiles da borda e a pegada tem 4 de cada lado, então a arte de uma nunca toca a de um acampamento ou pouso vizinho. Só nasce na neve profunda do Norte forte.
 */
export const RUIN_CELL_TILES = CAMP_CELL_TILES;
export type IceRuinVariant = 0 | 1 | 2;
export const ICE_RUIN_NAMES: Readonly<Record<IceRuinVariant, string>> = { 0: "Capela Quebrada", 1: "Pátio dos Cavaleiros", 2: "Torre Caída" };
export type IceRuinPieceKind = "wall" | "pillar" | "statue" | "brazier" | "rubble";
/** Peça no chão. (x, y) é o centro da base em pixels a partir do ponto de contato da ruína; y negativo fica ao fundo. `solid` decide se a colisão a respeita. */
export interface IceRuinPiece { readonly kind: IceRuinPieceKind; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly solid: boolean }
const p = (kind: IceRuinPieceKind, x: number, y: number, w: number, h: number, solid = true): IceRuinPiece => ({ kind, x, y, w, h, solid });

export const ICE_RUIN_PIECES: Readonly<Record<IceRuinVariant, readonly IceRuinPiece[]>> = {
  // Capela Quebrada: a parede do fundo partida ao meio, quatro colunas, uma estátua no altar e dois braseiros de chama azul.
  0: [p("wall", -52, -44, 64, 16), p("wall", 52, -44, 64, 16), p("pillar", -80, -8, 14, 12), p("pillar", 80, -8, 14, 12), p("pillar", -80, 26, 14, 12),
    p("statue", 0, -18, 18, 12), p("brazier", -28, 10, 14, 12), p("brazier", 28, 10, 14, 12), p("rubble", 0, 36, 60, 10, false)],
  // Pátio dos Cavaleiros: dois lanços de muro baixo, quatro estátuas de cavaleiro em guarda, um braseiro no meio e entulho nos cantos.
  1: [p("wall", -70, -40, 48, 14), p("wall", 70, -40, 48, 14), p("statue", -60, -8, 18, 12), p("statue", 60, -8, 18, 12), p("statue", -30, 24, 18, 12),
    p("statue", 30, 24, 18, 12), p("brazier", 0, -10, 14, 12), p("rubble", -92, 30, 32, 8, false), p("rubble", 92, 34, 32, 8, false)],
  // Torre Caída: o toco grosso da torre ao fundo, um lanço de muro, duas colunas tombadas, entulho no chão, um braseiro e uma estátua sem cabeça.
  2: [p("wall", 0, -30, 80, 30), p("wall", -72, -6, 40, 14), p("pillar", 70, -6, 14, 12), p("pillar", 96, 20, 14, 12), p("rubble", -30, 20, 70, 12, false),
    p("rubble", 40, 28, 50, 10, false), p("brazier", -60, 28, 14, 12), p("statue", 60, 28, 18, 12)],
};

export interface IceRuin {
  readonly id: string;
  readonly name: string;
  readonly variant: IceRuinVariant;
  readonly tileX: number; readonly tileY: number;
  readonly x: number; readonly y: number;
}

/** Pegada total em pixels a partir do contato: ±112 em x, de −64 a +48 em y (todas as peças cabem nela). */
const FOOT = { left: 112, right: 112, up: 64, down: 48 } as const;
const MARGIN_CELL = 12;
const NORTH_WEIGHT = 0.6;
const PROBES = 24;
const REACH = 6;
/** Fração das células que sorteiam uma ruína (antes de checar o chão e o acampamento). */
const CHANCE = 0.4;
const mod = (n: number, m: number): number => ((n % m) + m) % m;

interface Base { readonly tx: number; readonly ty: number }
/** Ponto sorteado da célula; barato (só hash), usado para descartar colisões distantes. */
function base(cellX: number, cellY: number, seed: number): Base | null {
  if (![cellX, cellY, seed].every(Number.isSafeInteger)) return null;
  if (hash2(cellX, cellY, seed + 7501) >= CHANCE) return null;
  const span = RUIN_CELL_TILES - MARGIN_CELL * 2;
  return {
    tx: cellX * RUIN_CELL_TILES + MARGIN_CELL + Math.floor(hash2(cellX, cellY, seed + 7507) * span),
    ty: cellY * RUIN_CELL_TILES + MARGIN_CELL + Math.floor(hash2(cellX, cellY, seed + 7511) * span),
  };
}

/** A pegada inteira precisa ser neve livre: só o bioma da neve profunda, sem árvore nem pedra (a geleira também é `rock`). */
function footprintClear(tx: number, ty: number, seed: number): boolean {
  const x0 = tx - Math.ceil(FOOT.left / TILE_SIZE), x1 = tx + Math.ceil(FOOT.right / TILE_SIZE);
  const y0 = ty - Math.ceil(FOOT.up / TILE_SIZE), y1 = ty + Math.ceil(FOOT.down / TILE_SIZE);
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const tile = getTile(x, y, seed);
      if (tile.tree || tile.rock || tile.biome !== "snowfield") return false;
    }
  return true;
}

const cache = new Map<string, IceRuin | null>();
/** Em cache porque a colisão, o desenho e os nascimentos perguntam a mesma célula a cada quadro. */
export function getIceRuinForCell(cellX: number, cellY: number, seed: number): IceRuin | null {
  const origin = base(cellX, cellY, seed);
  if (!origin) return null;
  const key = seed + ":" + cellX + ":" + cellY;
  const hit = cache.get(key);
  if (hit !== undefined) { cache.delete(key); cache.set(key, hit); return hit; }
  const found = getNorthCampForCell(cellX, cellY, seed) ? null : locate(cellX, cellY, seed, origin);
  cache.set(key, found);
  if (cache.size > 128) cache.delete(cache.keys().next().value!);
  return found;
}

/** Os palpites andam no máximo ±6 tiles do ponto sorteado, que fica a 12 ou mais da borda da célula: nunca saem dela. */
function locate(cellX: number, cellY: number, seed: number, origin: Base): IceRuin | null {
  for (let i = 0; i < PROBES; i++) {
    const tx = origin.tx + (i === 0 ? 0 : ((i * 5) % (REACH * 2 + 1)) - REACH);
    const ty = origin.ty + (i === 0 ? 0 : ((i * 7) % (REACH * 2 - 1)) - (REACH - 1));
    // Margem de 4 tiles dentro do bloco de 16: a arte nunca atravessa a borda do bloco desenhado.
    if (mod(tx, CHUNK_TILES) < 4 || mod(tx, CHUNK_TILES) > 11 || mod(ty, CHUNK_TILES) < 4 || mod(ty, CHUNK_TILES) > 11) continue;
    if (getRegionWeights(tx, ty).north < NORTH_WEIGHT || !footprintClear(tx, ty, seed)) continue;
    const variant = Math.min(2, Math.floor(hash2(cellX, cellY, seed + 7517) * 3)) as IceRuinVariant;
    return { id: `ice-ruin:${seed}:${cellX}:${cellY}`, name: ICE_RUIN_NAMES[variant], variant, tileX: tx, tileY: ty, x: (tx + 0.5) * TILE_SIZE, y: (ty + 0.5) * TILE_SIZE };
  }
  return null;
}

/** Colisão pelas peças sólidas. Rejeita barato quando longe do ponto sorteado. */
export function iceRuinBlocks(x: number, y: number, radius: number, seed: number): boolean {
  const cellX = Math.floor(Math.floor(x / TILE_SIZE) / RUIN_CELL_TILES), cellY = Math.floor(Math.floor(y / TILE_SIZE) / RUIN_CELL_TILES);
  const origin = base(cellX, cellY, seed);
  if (!origin) return false;
  const reach = REACH * TILE_SIZE + FOOT.left + radius + 16;
  if (Math.abs(x - (origin.tx + 0.5) * TILE_SIZE) > reach || Math.abs(y - (origin.ty + 0.5) * TILE_SIZE) > reach) return false;
  const ruin = getIceRuinForCell(cellX, cellY, seed);
  if (!ruin) return false;
  return ICE_RUIN_PIECES[ruin.variant].some(piece => piece.solid && Math.abs(x - ruin.x - piece.x) < piece.w / 2 + radius && Math.abs(y - ruin.y - piece.y) < piece.h / 2 + radius);
}

/** Ruínas dentro de um retângulo de tiles (consulta limitada, nunca varre o mundo). */
export function iceRuinsInArea(minTileX: number, minTileY: number, maxTileX: number, maxTileY: number, seed: number): IceRuin[] {
  if (![minTileX, minTileY, maxTileX, maxTileY, seed].every(Number.isFinite)) return [];
  const a = Math.floor(minTileX / RUIN_CELL_TILES), b = Math.floor(maxTileX / RUIN_CELL_TILES);
  const c = Math.floor(minTileY / RUIN_CELL_TILES), d = Math.floor(maxTileY / RUIN_CELL_TILES);
  if (b < a || d < c || (b - a + 1) * (d - c + 1) > 64) return [];
  const out: IceRuin[] = [];
  for (let cy = c; cy <= d; cy++)
    for (let cx = a; cx <= b; cx++) {
      const ruin = getIceRuinForCell(cx, cy, seed);
      if (ruin && ruin.tileX >= minTileX && ruin.tileX <= maxTileX && ruin.tileY >= minTileY && ruin.tileY <= maxTileY) out.push(ruin);
    }
  return out;
}
