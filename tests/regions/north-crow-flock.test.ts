import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { RegionalMonster } from "../../src/actors/RegionalMonster.ts";
import {
  FLOCK_MAX, FLOCK_MAX_SPREAD_TILES, FLOCK_MIN, NORTH_FLOCK_CHANCE, flockSize, northFlockSpawns,
} from "../../src/actors/northFlockSpawns.ts";
import { getTile, CHUNK_TILES, TILE_SIZE } from "../../src/world/terrain.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { canWalkOnSeed } from "../../src/world/collision.ts";

/** Bando de corvos do Norte (ADR 0203). */
const SEED = 842136;
const tileOf = (m: RegionalMonster): [number, number] => [Math.floor(m.x / TILE_SIZE), Math.floor(m.y / TILE_SIZE)];
const flocks: Array<{ cx: number; cy: number; mobs: RegionalMonster[] }> = [];
let chunks = 0;
for (let cx = -330; cx <= 330; cx++) for (let cy = -330; cy <= -150; cy++) {
  chunks++;
  const mobs = northFlockSpawns(cx, cy, SEED);
  if (mobs.length) flocks.push({ cx, cy, mobs });
}

test("o arquivo existe e as constantes estão fixas", () => {
  assert.ok(existsSync(new URL("../../src/actors/northFlockSpawns.ts", import.meta.url)));
  assert.equal(NORTH_FLOCK_CHANCE, .12); assert.equal(FLOCK_MIN, 3); assert.equal(FLOCK_MAX, 5); assert.equal(FLOCK_MAX_SPREAD_TILES, 3);
});

test("contagem exata de bandos e de corvos numa faixa do Norte (semente 842136)", () => {
  assert.equal(chunks, 119641);
  assert.equal(flocks.length, 5527);
  const sizes: Record<number, number> = {};
  for (const f of flocks) sizes[f.mobs.length] = (sizes[f.mobs.length] ?? 0) + 1;
  assert.deepEqual(sizes, { 1: 1, 2: 7, 3: 2841, 4: 2331, 5: 347 });
  assert.equal(flocks.reduce((n, f) => n + f.mobs.length, 0), 19597);
});

test("a maioria dos bandos tem de 3 a 5 corvos e nenhum passa de 5", () => {
  let ok = 0;
  for (const f of flocks) { assert.ok(f.mobs.length <= FLOCK_MAX); if (f.mobs.length >= FLOCK_MIN) ok++; }
  assert.ok(ok / flocks.length > .99, `${ok}/${flocks.length}`);
});

test("o tamanho sorteado: sempre 3 a 5, e 4 ou mais em cerca de metade dos blocos", () => {
  let four = 0, five = 0;
  for (let cx = 0; cx < 4000; cx++) { const s = flockSize(cx, 7, SEED); assert.ok(s >= 3 && s <= 5); if (s >= 4) four++; if (s === 5) five++; }
  assert.ok(four / 4000 > .45 && four / 4000 < .53, `${four}`); assert.ok(five / 4000 > .04 && five / 4000 < .09, `${five}`);
  assert.equal(flockSize(-326, -330, SEED), 3);
});

test("só corvos da nevasca, com ids estáveis e únicos, e o mesmo mundo para a mesma semente", () => {
  const ids = new Set<string>();
  for (const { cx, cy, mobs } of flocks) mobs.forEach((m, i) => {
    assert.equal(m.kind, "blizzard-crow");
    const n = Number(m.id.slice(`north-flock:${SEED}:${cx}:${cy}:`.length));
    assert.ok(m.id.startsWith(`north-flock:${SEED}:${cx}:${cy}:`) && Number.isInteger(n) && n >= i && n < flockSize(cx, cy, SEED), m.id);
    assert.equal(i === 0, n === 0);
    assert.ok(!ids.has(m.id)); ids.add(m.id);
  });
  assert.equal(ids.size, 19597);
  const again = northFlockSpawns(-326, -330, SEED);
  assert.deepEqual(again.map(m => [m.id, m.x, m.y]), northFlockSpawns(-326, -330, SEED).map(m => [m.id, m.x, m.y]));
  assert.deepEqual(again.map(m => [m.x, m.y]), [[-166896, -168528], [-166800, -168528], [-166864, -168592]]);
  assert.notDeepEqual(again.map(m => m.x), northFlockSpawns(-326, -330, SEED + 1).map(m => m.x));
});

test("cada corvo fica em tundra ou neve, em terreno livre, no Norte e dentro do mesmo bloco", () => {
  for (const { cx, cy, mobs } of flocks) for (const m of mobs) {
    const [tx, ty] = tileOf(m);
    assert.ok(["tundra", "snowfield"].includes(getTile(tx, ty, SEED).biome));
    assert.equal(getWorldRegion(tx, ty), "north"); assert.ok(canWalkOnSeed(m.x, m.y, SEED));
    assert.equal(Math.floor(tx / CHUNK_TILES), cx); assert.equal(Math.floor(ty / CHUNK_TILES), cy);
  }
});

test("o bando fica junto (até 3 tiles do primeiro) e ninguém empilha no mesmo tile", () => {
  for (const { mobs } of flocks) {
    const [x0, y0] = tileOf(mobs[0]!); const seen = new Set<string>();
    for (const m of mobs) {
      const [tx, ty] = tileOf(m);
      assert.ok(Math.max(Math.abs(tx - x0), Math.abs(ty - y0)) <= FLOCK_MAX_SPREAD_TILES);
      assert.ok(!seen.has(tx + "," + ty)); seen.add(tx + "," + ty);
    }
  }
  assert.ok(flocks.some(f => f.mobs.some(m => { const [tx, ty] = tileOf(m), [x0, y0] = tileOf(f.mobs[0]!); return Math.max(Math.abs(tx - x0), Math.abs(ty - y0)) === 3; })), "o espalhamento máximo é usado");
});

test("os dois biomes aparecem (neve profunda e tundra)", () => {
  const seen = new Set<string>();
  for (const { mobs } of flocks) for (const m of mobs) { const [tx, ty] = tileOf(m); seen.add(getTile(tx, ty, SEED).biome); }
  assert.deepEqual([...seen].sort(), ["snowfield", "tundra"]);
});

test("fora do Norte, ou com valores que não são inteiros, não há bando", () => {
  let any = 0;
  for (let cx = -60; cx <= 60; cx += 2) for (let cy = -60; cy <= 60; cy += 2) any += northFlockSpawns(cx, cy, SEED).length;
  assert.equal(any, 0);
  assert.deepEqual(northFlockSpawns(1.5, 2, SEED), []); assert.deepEqual(northFlockSpawns(0, 0, 1.5), []);
  assert.deepEqual(northFlockSpawns(Number.NaN, 0, SEED), []);
});

test("ligado ao povoamento da simulação", () => {
  const src = readFileSync(new URL("../../src/engine/OfflineSimulation.ts", import.meta.url), "utf8");
  assert.ok(src.includes("...northFlockSpawns(cx,cy,this.seed)"));
  assert.ok(src.includes('import { northFlockSpawns } from "../actors/northFlockSpawns.ts"'));
});
