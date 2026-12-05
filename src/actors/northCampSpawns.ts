import { RegionalMonster } from "./RegionalMonster.ts";
import type { RegionalCreatureKind } from "../monsters/catalog.ts";
import { canWalkOnSeed } from "../world/collision.ts";
import { hash2 } from "../world/random.ts";
import { northCampsInArea, type CampVariant } from "../world/north/camps.ts";
import { CHUNK_TILES, TILE_SIZE } from "../world/terrain.ts";

/**
 * Moradores dos acampamentos de gelo do Norte (ADR 0212): quem monta a tenda também mora nela. Cada variante tem a sua gente
 * (esquimós na caça, esquimós e um bárbaro na aldeia do totem, só guerreiros no posto), três por acampamento, nascendo em volta das peças.
 * O sorteio vem só do acampamento, da semente e do número do morador: sem relógio, e os ids são estáveis
 * (`north-camp-folk:<semente>:<célula>:<n>`), então o derrotado só volta pelo prazo normal da simulação (ADR 0029).
 */
export const CAMP_RESIDENTS: Readonly<Record<CampVariant, readonly RegionalCreatureKind[]>> = {
  0: ["eskimo-hunter", "eskimo-hunter", "eskimo-shaman"],
  1: ["eskimo-shaman", "eskimo-hunter", "snow-barbarian"],
  2: ["snow-barbarian", "snow-berserker", "snow-archer"],
  // O Pouso do Viajante (ADR 0216) é seguro: ninguém mora nele.
  3: [],
};
/** O morador nasce de 2 a 6 tiles do centro do acampamento (para os lados e à frente); nunca sobre uma peça sólida (a colisão é a mesma da arte). Não há vila no Norte forte, então nenhuma checagem de zona protegida. */
export const RESIDENT_MIN_TILES = 2;
export const RESIDENT_MAX_TILES = 6;
const ATTEMPTS = 20;
/** Dois moradores nunca nascem no mesmo tile nem em tiles vizinhos. */
const APART_TILES = 2;

/** Todos os moradores dos acampamentos cujo centro está no bloco (cx, cy). */
export function northCampSpawns(cx: number, cy: number, seed: number): RegionalMonster[] {
  if (![cx, cy, seed].every(Number.isSafeInteger)) return [];
  const x0 = cx * CHUNK_TILES, y0 = cy * CHUNK_TILES;
  const out: RegionalMonster[] = [];
  for (const camp of northCampsInArea(x0, y0, x0 + CHUNK_TILES - 1, y0 + CHUNK_TILES - 1, seed)) {
    const placed: Array<[number, number]> = [];
    CAMP_RESIDENTS[camp.variant].forEach((kind, n) => {
      for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
        const angle = hash2(n * 31 + attempt, camp.tileX, seed + 7411) * Math.PI * 2;
        const radius = RESIDENT_MIN_TILES + hash2(camp.tileY, n * 31 + attempt, seed + 7417) * (RESIDENT_MAX_TILES - RESIDENT_MIN_TILES);
        const tx = camp.tileX + Math.round(Math.cos(angle) * radius), ty = camp.tileY + Math.round(Math.sin(angle) * radius);
        if (!canWalkOnSeed((tx + .5) * TILE_SIZE, (ty + .5) * TILE_SIZE, seed)) continue;
        if (placed.some(([px, py]) => Math.abs(px - tx) < APART_TILES && Math.abs(py - ty) < APART_TILES)) continue;
        placed.push([tx, ty]);
        out.push(new RegionalMonster(`north-camp-folk:${seed}:${camp.id.split(":").slice(2).join(":")}:${n}`, kind, (tx + .5) * TILE_SIZE, (ty + .5) * TILE_SIZE));
        return;
      }
    });
  }
  return out;
}
