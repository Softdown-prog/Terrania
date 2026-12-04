import { hash2 } from "../random.ts";
import { getRegionWeights } from "../regions.ts";
import { CHUNK_TILES, getTile, TILE_SIZE } from "../terrain.ts";

/**
 * Acampamentos de gelo do Norte (ADR 0211): onde os povos do gelo (esquimós e bárbaros) montam tendas de pele, fogueira, totem, varais
 * e trenós. Sistema próprio, como as ruínas do Sul (ADR 0017): a colisão e a arte vêm das MESMAS peças (`CAMP_PIECES`), então o que se
 * vê é o que bloqueia. Só nasce na neve profunda do Norte forte, em chão livre (sem água, árvore, pedra, geleira ou via).
 */
export const CAMP_CELL_TILES = 64;
export type CampVariant = 0 | 1 | 2;
export const CAMP_NAMES: Readonly<Record<CampVariant, string>> = { 0: "Acampamento de Caça", 1: "Aldeia do Totem", 2: "Posto Guerreiro" };
export type CampPieceKind = "tent" | "fire" | "totem" | "rack" | "sled" | "stake";
/** Peça no chão. (x, y) é o centro da base em pixels a partir do ponto de contato do acampamento; y negativo fica ao fundo. `solid` decide se a colisão a respeita. */
export interface CampPiece { readonly kind: CampPieceKind; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly solid: boolean }
const p = (kind: CampPieceKind, x: number, y: number, w: number, h: number, solid = true): CampPiece => ({ kind, x, y, w, h, solid });

export const CAMP_PIECES: Readonly<Record<CampVariant, readonly CampPiece[]>> = {
  // Três tendas em arco em volta da fogueira, um varal de peixe e o trenó de carga.
  0: [p("tent", -74, -6, 40, 18), p("tent", 0, -30, 44, 20), p("tent", 74, -4, 40, 18), p("fire", 0, 4, 16, 12), p("rack", -34, 36, 46, 8), p("sled", 86, 34, 38, 10, false)],
  // O totem no centro, duas tendas largas e a fogueira ao sul, com um trenó parado.
  1: [p("totem", 0, -14, 14, 12), p("tent", -62, -22, 46, 20), p("tent", 62, -22, 46, 20), p("fire", 0, 20, 16, 12), p("tent", -66, 26, 38, 16), p("sled", 70, 30, 38, 10, false)],
  // Paliçada de estacas em arco ao norte, duas tendas e a fogueira ao centro, o varal ao lado.
  2: [p("stake", -96, -40, 8, 8), p("stake", -72, -48, 8, 8), p("stake", -48, -52, 8, 8), p("stake", -24, -54, 8, 8), p("stake", 0, -54, 8, 8),
    p("stake", 24, -54, 8, 8), p("stake", 48, -52, 8, 8), p("stake", 72, -48, 8, 8), p("stake", 96, -40, 8, 8),
    p("tent", -44, -14, 42, 18), p("tent", 44, -14, 42, 18), p("fire", 0, 14, 16, 12), p("rack", 64, 38, 46, 8)],
};

export interface NorthCamp {
  readonly id: string;
  readonly kind: "ice-camp";
  readonly name: string;
  readonly variant: CampVariant;
  readonly tileX: number; readonly tileY: number;
  readonly x: number; readonly y: number;
}

/** Pegada total em pixels a partir do contato: ±112 em x, de -64 a +48 em y (todas as peças cabem nela). */
const FOOT = { left: 112, right: 112, up: 64, down: 48 } as const;
const MARGIN_CELL = 12;
const NORTH_WEIGHT = 0.6;
const PROBES = 24;
const REACH = 6;
const mod = (n: number, m: number): number => ((n % m) + m) % m;

interface Base { readonly tx: number; readonly ty: number }
/** Ponto sorteado da célula; barato (só hash), usado para descartar colisões distantes. */
function base(cellX: number, cellY: number, seed: number): Base | null {
  if (![cellX, cellY, seed].every(Number.isSafeInteger)) return null;
  if (hash2(cellX, cellY, seed + 7301) >= 0.55) return null;
  const span = CAMP_CELL_TILES - MARGIN_CELL * 2;
  return {
    tx: cellX * CAMP_CELL_TILES + MARGIN_CELL + Math.floor(hash2(cellX, cellY, seed + 7307) * span),
    ty: cellY * CAMP_CELL_TILES + MARGIN_CELL + Math.floor(hash2(cellX, cellY, seed + 7311) * span),
  };
}

/** A pegada inteira precisa ser neve livre: só o bioma da neve profunda (água e via têm bioma próprio), sem árvore nem pedra (a geleira também é `rock`). */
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

const cache = new Map<string, NorthCamp | null>();
/** Em cache porque a colisão, o desenho e os nascimentos perguntam a mesma célula a cada quadro. */
export function getNorthCampForCell(cellX: number, cellY: number, seed: number): NorthCamp | null {
  const origin = base(cellX, cellY, seed);
  if (!origin) return null;
  const key = seed + ":" + cellX + ":" + cellY;
  const hit = cache.get(key);
  if (hit !== undefined) { cache.delete(key); cache.set(key, hit); return hit; }
  const found = locate(cellX, cellY, seed, origin);
  cache.set(key, found);
  if (cache.size > 128) cache.delete(cache.keys().next().value!);
  return found;
}

function locate(cellX: number, cellY: number, seed: number, origin: Base): NorthCamp | null {
  for (let i = 0; i < PROBES; i++) {
    const tx = origin.tx + (i === 0 ? 0 : ((i * 5) % (REACH * 2 + 1)) - REACH);
    const ty = origin.ty + (i === 0 ? 0 : ((i * 7) % (REACH * 2 - 1)) - (REACH - 1));
    // Margem de 4 tiles dentro do bloco de 16: a arte nunca atravessa a borda do bloco desenhado.
    if (mod(tx, CHUNK_TILES) < 4 || mod(tx, CHUNK_TILES) > 11 || mod(ty, CHUNK_TILES) < 4 || mod(ty, CHUNK_TILES) > 11) continue;
    if (Math.floor(tx / CAMP_CELL_TILES) !== cellX || Math.floor(ty / CAMP_CELL_TILES) !== cellY) continue;
    if (getRegionWeights(tx, ty).north < NORTH_WEIGHT || !footprintClear(tx, ty, seed)) continue;
    const variant = Math.min(2, Math.floor(hash2(cellX, cellY, seed + 7317) * 3)) as CampVariant;
    return { id: `north-camp:${seed}:${cellX}:${cellY}`, kind: "ice-camp", name: CAMP_NAMES[variant], variant, tileX: tx, tileY: ty, x: (tx + 0.5) * TILE_SIZE, y: (ty + 0.5) * TILE_SIZE };
  }
  return null;
}

/** Colisão pelas peças sólidas. Rejeita barato quando longe do ponto sorteado. */
export function northCampBlocks(x: number, y: number, radius: number, seed: number): boolean {
  const cellX = Math.floor(Math.floor(x / TILE_SIZE) / CAMP_CELL_TILES), cellY = Math.floor(Math.floor(y / TILE_SIZE) / CAMP_CELL_TILES);
  const origin = base(cellX, cellY, seed);
  if (!origin) return false;
  const reach = REACH * TILE_SIZE + FOOT.left + radius + 16;
  if (Math.abs(x - (origin.tx + 0.5) * TILE_SIZE) > reach || Math.abs(y - (origin.ty + 0.5) * TILE_SIZE) > reach) return false;
  const camp = getNorthCampForCell(cellX, cellY, seed);
  if (!camp) return false;
  return CAMP_PIECES[camp.variant].some(piece => piece.solid && Math.abs(x - camp.x - piece.x) < piece.w / 2 + radius && Math.abs(y - camp.y - piece.y) < piece.h / 2 + radius);
}

/** Acampamentos dentro de um retângulo de tiles (consulta limitada, nunca varre o mundo). */
export function northCampsInArea(minTileX: number, minTileY: number, maxTileX: number, maxTileY: number, seed: number): NorthCamp[] {
  if (![minTileX, minTileY, maxTileX, maxTileY, seed].every(Number.isFinite)) return [];
  const a = Math.floor(minTileX / CAMP_CELL_TILES), b = Math.floor(maxTileX / CAMP_CELL_TILES);
  const c = Math.floor(minTileY / CAMP_CELL_TILES), d = Math.floor(maxTileY / CAMP_CELL_TILES);
  if (b < a || d < c || (b - a + 1) * (d - c + 1) > 64) return [];
  const out: NorthCamp[] = [];
  for (let cy = c; cy <= d; cy++)
    for (let cx = a; cx <= b; cx++) {
      const camp = getNorthCampForCell(cx, cy, seed);
      if (camp && camp.tileX >= minTileX && camp.tileX <= maxTileX && camp.tileY >= minTileY && camp.tileY <= maxTileY) out.push(camp);
    }
  return out;
}
