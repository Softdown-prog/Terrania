import test from "node:test";
import assert from "node:assert/strict";
import { valueNoise } from "../../src/world/random.ts";
import { PINE_GROVE_DETAIL, PINE_GROVE_NOISE, getTile, isWalkable } from "../../src/world/terrain.ts";

const SEED = 842136;

/** Bosques de pinheiros do Norte (ADR 0186). */
test("as duas constantes dos bosques estão fixas", () => {
  assert.equal(PINE_GROVE_NOISE, 0.56);
  assert.equal(PINE_GROVE_DETAIL, 0.9);
});

function amostraNorte(): { grass: number; trees: number; pines: number; treesOffTundra: number } {
  let grass = 0, trees = 0, pines = 0, treesOffTundra = 0;
  for (let ty = -9000; ty <= -5000; ty += 5) for (let tx = -3000; tx <= 3000; tx += 5) {
    const t = getTile(tx, ty, SEED);
    if (t.biome === "tundra" && t.ground === "grass") { grass++; if (t.tree) { trees++; if (t.decoration > 0.9) pines++; } }
    else if (t.tree && t.biome !== "tundra" && t.ground !== "forest") treesOffTundra++;
  }
  return { grass, trees, pines, treesOffTundra };
}

test("a tundra do Norte ganha pinheiros: de 3% a 8% da grama, todos desenhados como pinheiro", () => {
  const { grass, trees, pines } = amostraNorte();
  assert.ok(grass > 20000, `amostra grande (${grass})`);
  const share = trees / grass;
  assert.ok(share > 0.03 && share < 0.08, `fatia de árvores na tundra ${share.toFixed(4)}`);
  assert.equal(pines, trees, "toda árvore da tundra é pinheiro");
});

test("o bosque é um ponto conhecido: muito mais denso que a tundra rala ao redor", () => {
  let dentro = 0, tiles = 0;
  for (let ty = -6660; ty < -6620; ty++) for (let tx = 320; tx < 360; tx++) {
    const t = getTile(tx, ty, SEED); if (t.biome === "tundra" && t.ground === "grass") { tiles++; if (t.tree) dentro++; }
  }
  assert.ok(tiles > 800 && dentro / tiles > 0.07, `no bosque ${dentro}/${tiles}`);
});

test("nada muda fora do Norte: o Centro e a Vila têm as mesmas árvores de antes", () => {
  let floresta = 0, arvores = 0;
  for (let ty = -300; ty <= 300; ty += 3) for (let tx = -300; tx <= 300; tx += 3) {
    const t = getTile(tx, ty, SEED); if (t.ground === "forest") { floresta++; if (t.tree) arvores++; }
  }
  assert.ok(floresta > 500);
  assert.ok(Math.abs(arvores / floresta - 0.2) < 0.03, `${arvores}/${floresta}`);
});

test("as estradas principais seguem livres de árvore, no Norte e fora dele", () => {
  for (let ty = -9000; ty <= -70; ty += 37) assert.ok(isWalkable(0, ty, SEED), `estrada norte em ${ty}`);
  for (let tx = 70; tx <= 4000; tx += 37) assert.ok(isWalkable(tx, 0, SEED), `estrada leste em ${tx}`);
});

test("fora do bosque a tundra segue rala: só 1,3% (detail acima de 0,987) e só onde o ruído de mata é baixo", () => {
  let foraDoBosque = 0, comArvore = 0;
  for (let ty = -9000; ty <= -5000; ty += 5) for (let tx = -3000; tx <= 3000; tx += 5) {
    const t = getTile(tx, ty, SEED);
    if (t.biome !== "tundra" || t.ground !== "grass") continue;
    if (valueNoise(tx / 15 + 13.7, ty / 15, SEED + 9) > PINE_GROVE_NOISE) continue;
    foraDoBosque++;
    if (t.tree) { comArvore++; assert.ok(t.decoration > 0.987, `árvore rala em ${tx},${ty} com detail ${t.decoration}`); }
  }
  assert.ok(foraDoBosque > 10000);
  assert.ok(comArvore / foraDoBosque < 0.02, `${comArvore}/${foraDoBosque}`);
});

test("grama fora da tundra e fora da mata não ganha árvore (Centro e Oeste)", () => {
  for (let ty = -3000; ty <= 3000; ty += 7) for (let tx = -3000; tx <= 3000; tx += 7) {
    const t = getTile(tx, ty, SEED);
    if (t.tree && t.ground === "grass") assert.equal(t.biome, "tundra", `árvore solta em ${tx},${ty} (${t.biome})`);
  }
});
