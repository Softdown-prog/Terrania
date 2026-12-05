import { RegionalMonster } from "./RegionalMonster.ts";
import type { RegionalCreatureKind } from "../monsters/catalog.ts";
import { canWalkOnSeed } from "../world/collision.ts";
import { hash2 } from "../world/random.ts";
import { iceRuinsInArea, type IceRuinVariant } from "../world/north/ruins.ts";
import { CHUNK_TILES, TILE_SIZE } from "../world/terrain.ts";

/**
 * Guardas das ruínas geladas do Norte (ADR 0221): quem fez guarda em vida continua de pé. Cada planta tem a sua guarda, três por ruína, nascendo em volta das peças
 * (a Capela Quebrada é dos fantasmas e do espectro, o Pátio dos Cavaleiros dos cavaleiros congelados, a Torre Caída mistura os três). O sorteio vem só da ruína, da semente e do número do guarda:
 * sem relógio, e os ids são estáveis (`ice-ruin-guard:<semente>:<célula>:<n>`), então o derrotado só volta pelo prazo normal da simulação (ADR 0029).
 * São espécies que já existem e já passaram pela auditoria de caminhada; a ruína só dá o lugar.
 */
export const RUIN_GUARDS: Readonly<Record<IceRuinVariant, readonly RegionalCreatureKind[]>> = {
  0: ["mountain-ghost", "mountain-ghost", "mist-specter"],
  1: ["frozen-knight", "frozen-knight", "mountain-ghost"],
  2: ["frozen-knight", "mist-specter", "mountain-ghost"],
};
/** O guarda nasce de 2 a 6 tiles do centro da ruína; nunca sobre uma peça sólida (a colisão é a mesma da arte). Não há vila no Norte forte, então nenhuma checagem de zona protegida. */
export const GUARD_MIN_TILES = 2;
export const GUARD_MAX_TILES = 6;
const ATTEMPTS = 20;
/** Dois guardas nunca nascem no mesmo tile nem em tiles vizinhos. */
const APART_TILES = 2;

/** Todos os guardas das ruínas cujo centro está no bloco (cx, cy). */
export function northRuinSpawns(cx: number, cy: number, seed: number): RegionalMonster[] {
  if (![cx, cy, seed].every(Number.isSafeInteger)) return [];
  const x0 = cx * CHUNK_TILES, y0 = cy * CHUNK_TILES;
  const out: RegionalMonster[] = [];
  for (const ruin of iceRuinsInArea(x0, y0, x0 + CHUNK_TILES - 1, y0 + CHUNK_TILES - 1, seed)) {
    const placed: Array<[number, number]> = [];
    RUIN_GUARDS[ruin.variant].forEach((kind, n) => {
      for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
        const angle = hash2(n * 31 + attempt, ruin.tileX, seed + 7611) * Math.PI * 2;
        const radius = GUARD_MIN_TILES + hash2(ruin.tileY, n * 31 + attempt, seed + 7617) * (GUARD_MAX_TILES - GUARD_MIN_TILES);
        const tx = ruin.tileX + Math.round(Math.cos(angle) * radius), ty = ruin.tileY + Math.round(Math.sin(angle) * radius);
        if (!canWalkOnSeed((tx + .5) * TILE_SIZE, (ty + .5) * TILE_SIZE, seed)) continue;
        if (placed.some(([px, py]) => Math.abs(px - tx) < APART_TILES && Math.abs(py - ty) < APART_TILES)) continue;
        placed.push([tx, ty]);
        out.push(new RegionalMonster(`ice-ruin-guard:${seed}:${ruin.id.split(":").slice(2).join(":")}:${n}`, kind, (tx + .5) * TILE_SIZE, (ty + .5) * TILE_SIZE));
        return;
      }
    });
  }
  return out;
}
