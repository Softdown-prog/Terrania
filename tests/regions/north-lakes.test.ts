import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { getTile } from "../../src/world/terrain.ts";
import { getTerrainProfile } from "../../src/world/terrainProfiles.ts";
import { valueNoise } from "../../src/world/random.ts";
import {
  GREAT_LAKE_MIN_NORTH, GREAT_LAKE_THRESHOLD, NORTH_LAKE_MIN_NORTH, POND_THRESHOLD,
  greatLakeNoise, isNorthLake, pondNoise,
} from "../../src/world/north/lakes.ts";

const SEED = 842136;
const north = (x: number, y: number): number => getTerrainProfile(x, y, SEED).weights.north;
const near = (a: number, b: number): void => assert.ok(Math.abs(a - b) < 1e-4, `${a} != ${b}`);

test("o arquivo dos lagos extras existe e as constantes estão fixas", () => {
  assert.ok(existsSync(new URL("../../src/world/north/lakes.ts", import.meta.url)));
  assert.equal(NORTH_LAKE_MIN_NORTH, 0.6);
  assert.equal(GREAT_LAKE_MIN_NORTH, 0.78);
  assert.equal(POND_THRESHOLD, 0.14);
  assert.equal(GREAT_LAKE_THRESHOLD, 0.2);
});

test("os ruídos têm valores fixos (referência na semente 842136)", () => {
  near(pondNoise(-78, -4577, SEED), 0.4585);
  near(greatLakeNoise(-78, -4577, SEED), 0.4921);
  near(pondNoise(300, -6000, SEED), 0.5270);
  near(greatLakeNoise(300, -6000, SEED), 0.4149);
  near(pondNoise(120, -6500, SEED), 0.4648);
  near(greatLakeNoise(120, -6500, SEED), 0.3819);
});

test("os ruídos ficam entre 0 e 1 e dependem da semente", () => {
  let differ = false;
  for (let i = 0; i < 400; i++) {
    const x = i * 37 - 5000, y = -6500 + i * 11;
    for (const v of [pondNoise(x, y, SEED), greatLakeNoise(x, y, SEED)]) assert.ok(v >= 0 && v <= 1);
    if (pondNoise(x, y, SEED) !== pondNoise(x, y, SEED + 1)) differ = true;
  }
  assert.ok(differ);
});

test("lagoa: abaixo do limiar do ruído vira lago congelado, em qualquer ponto do Norte forte", () => {
  assert.equal(isNorthLake(-116, -7000, SEED, 0.99), true);
  assert.ok(pondNoise(-116, -7000, SEED) < POND_THRESHOLD);
  const t = getTile(-116, -7000, SEED);
  assert.equal(t.ground, "water");
  assert.equal(t.biome, "frozen-lake");
});

test("grande lago: só no coração do polo (peso 0,78 ou mais)", () => {
  assert.ok(greatLakeNoise(-81, -7000, SEED) < GREAT_LAKE_THRESHOLD);
  assert.ok(pondNoise(-81, -7000, SEED) >= POND_THRESHOLD);
  assert.equal(isNorthLake(-81, -7000, SEED, 0.9), true);
  assert.equal(isNorthLake(-81, -7000, SEED, 0.7), false);
  assert.equal(isNorthLake(-81, -7000, SEED, 0.78), true);
  assert.equal(getTile(-81, -7000, SEED).biome, "frozen-lake");
});

test("fora do Norte forte não há lago extra (peso abaixo de 0,6)", () => {
  assert.equal(isNorthLake(-116, -7000, SEED, 0.59), false);
  assert.equal(isNorthLake(-116, -7000, SEED, 0.6), true);
  let leak = 0;
  for (let y = -400; y < 400; y += 3) for (let x = -400; x < 400; x += 3) if (isNorthLake(x, y, SEED, north(x, y))) leak++;
  assert.equal(leak, 0);
});

test("na faixa de transição (0,6 a 0,78) só há lagoas, nunca grandes lagos", () => {
  let ponds = 0;
  for (let y = -4900; y < -3000; y += 2) for (let x = -500; x < 500; x += 2) {
    const w = north(x, y);
    if (w < NORTH_LAKE_MIN_NORTH || w >= GREAT_LAKE_MIN_NORTH || !isNorthLake(x, y, SEED, w)) continue;
    ponds++;
    assert.ok(pondNoise(x, y, SEED) < POND_THRESHOLD);
  }
  assert.equal(ponds, 1171);
});

test("contagem exata numa faixa de 1000×100 tiles no polo", () => {
  let lake = 0, water = 0, glacierInWater = 0;
  for (let y = -7000; y < -6900; y++) for (let x = -500; x < 500; x++) {
    if (isNorthLake(x, y, SEED, north(x, y))) lake++;
    const t = getTile(x, y, SEED);
    if (t.ground === "water") water++;
    if (t.glacier && t.ground === "water") glacierInWater++;
  }
  assert.equal(lake, 10689);
  assert.equal(water, 25443);
  assert.equal(glacierInWater, 0);
});

test("a água do polo passa de 20%, bem acima do que o ruído antigo dava sozinho", () => {
  let water = 0, old = 0, total = 0;
  for (let y = -7000; y < -6900; y++) for (let x = -500; x < 500; x++) {
    total++;
    if (getTile(x, y, SEED).ground === "water") water++;
    if (valueNoise(x / 32, y / 32, SEED + 71) < 0.22) old++;
  }
  assert.ok(water / total > 0.2, `${water / total}`);
  assert.ok(old / total < 0.18, `${old / total}`);
  assert.ok(water > old * 1.4, `${water} vs ${old}`);
});

test("os lagos antigos continuam onde estavam", () => {
  for (let y = -7000; y < -6900; y += 2) for (let x = -500; x < 500; x += 2) {
    if (north(x, y) <= 0.4 || Math.hypot(x, y) < 7) continue;
    const t = getTile(x, y, SEED);
    const mainRoute = Math.abs(x) < 1.5;
    if (!mainRoute && valueNoise(x / 32, y / 32, SEED + 71) < 0.22 && getTerrainProfile(x, y, SEED).temperature < 0.27) assert.equal(t.ground, "water");
  }
});

test("a estrada principal continua livre de água e de lago extra", () => {
  for (let y = -7000; y < -4000; y += 7) {
    const t = getTile(0, y, SEED);
    assert.notEqual(t.ground, "water");
  }
});

test("o lago extra faz parte do bioma de lago gelado e bloqueia o passo", () => {
  let checked = 0;
  for (let y = -7000; y < -6950 && checked < 200; y++) for (let x = -500; x < 500 && checked < 200; x++) {
    const w = north(x, y);
    if (!isNorthLake(x, y, SEED, w)) continue;
    const t = getTile(x, y, SEED);
    if (t.ground !== "water") continue;
    assert.equal(t.biome, "frozen-lake");
    assert.equal(t.tree, false);
    checked++;
  }
  assert.equal(checked, 200);
});

test("terrain.ts usa o módulo e o centro nunca vira lago", () => {
  const src = readFileSync(new URL("../../src/world/terrain.ts", import.meta.url), "utf8");
  assert.ok(src.includes("isNorthLake(tx, ty, seed, p.weights.north)"));
  assert.ok(src.includes("!center &&"));
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) assert.notEqual(getTile(x, y, SEED).ground, "water");
});

test("o módulo dos lagos não importa de outras regiões", () => {
  const src = readFileSync(new URL("../../src/world/north/lakes.ts", import.meta.url), "utf8");
  assert.ok(!/from\s+["']\.\.\/(south|west|east|center)/.test(src));
});
