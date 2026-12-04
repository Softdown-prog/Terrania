import test from "node:test";
import assert from "node:assert/strict";
import { FRUIT_REACH_TILES, FRUIT_RESPAWN_SECONDS, FRUIT_TREE_SHARE, PINE_DECORATION, fruitTreeAt, fruitTreeId, fruitTreesNear, isFruitId } from "../../src/world/center/fruitTrees.ts";
import { getTile, TILE_SIZE } from "../../src/world/terrain.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { respawnSecondsForId } from "../../src/engine/combat/respawn.ts";
import { harvestFruitAt, type FruitHarvestHost } from "../../src/engine/gathering/fruitHarvest.ts";
import { OfflineSimulation } from "../../src/engine/OfflineSimulation.ts";
import { MAX_STACK } from "../../src/engine/Limits.ts";
import { applesNotice } from "../../src/game/messages/fruit.ts";

/** As macieiras da floresta do Centro (ADR 0184). */
const SEED = 842136;

function scan(): { forest: number; fruit: Array<{ tx: number; ty: number; id: string }> } {
  let forest = 0; const fruit: Array<{ tx: number; ty: number; id: string }> = [];
  for (let ty = -160; ty <= 160; ty++) for (let tx = -160; tx <= 160; tx++) {
    const tile = getTile(tx, ty, SEED);
    const id = fruitTreeAt(tx, ty, SEED);
    if (tile.tree && tile.ground === "forest" && tile.decoration <= PINE_DECORATION && getWorldRegion(tx, ty) === "center") forest++;
    if (id) fruit.push({ tx, ty, id });
  }
  return { forest, fruit };
}
const { forest, fruit } = scan();

test("há macieiras na mata do Centro, só em árvore de folha larga, e a fatia é a combinada", () => {
  assert.ok(fruit.length >= 15, `poucas macieiras: ${fruit.length}`);
  const share = fruit.length / forest;
  assert.ok(Math.abs(share - FRUIT_TREE_SHARE) < 0.06, `fatia ${share.toFixed(3)} longe de ${FRUIT_TREE_SHARE}`);
  for (const { tx, ty, id } of fruit) {
    const tile = getTile(tx, ty, SEED);
    assert.equal(tile.tree, true); assert.equal(tile.ground, "forest"); assert.ok(tile.decoration <= PINE_DECORATION, "pinheiro não dá maçã");
    assert.equal(getWorldRegion(tx, ty), "center"); assert.equal(id, fruitTreeId(tx, ty)); assert.equal(isFruitId(id), true);
  }
  assert.equal(new Set(fruit.map(f => f.id)).size, fruit.length);
});

test("as constantes combinadas: 30% das árvores de folha larga; pinheiro (acima de 0,9) nunca dá maçã", () => {
  assert.equal(FRUIT_TREE_SHARE, 0.3);
  assert.equal(PINE_DECORATION, 0.9, "o mesmo corte de `renderScenery` entre copa larga e pinheiro");
  for (let ty = -60; ty <= 60; ty++) for (let tx = -60; tx <= 60; tx++)
    if (getTile(tx, ty, SEED).decoration > 0.9) assert.equal(fruitTreeAt(tx, ty, SEED), null);
});

test("o sorteio é fixo para a mesma semente e muda com outra; tile sem árvore nunca dá maçã", () => {
  const first = fruit[0]!;
  assert.equal(fruitTreeAt(first.tx, first.ty, SEED), first.id);
  const other = fruit.filter(f => fruitTreeAt(f.tx, f.ty, SEED + 1) === f.id).length;
  assert.ok(other < fruit.length, "outra semente muda o mapa");
  assert.equal(fruitTreeAt(0, 0, SEED), null, "o centro da vila não é mata");
  assert.equal(isFruitId("fruit:12:-7"), true); assert.equal(isFruitId("fruit:a:b"), false); assert.equal(isFruitId("cave:1:herb:2"), false);
});

test("a macieira volta depois de 1 h 30 (5400 s), e as outras regras de volta seguem iguais", () => {
  assert.equal(FRUIT_RESPAWN_SECONDS, 5400);
  assert.equal(respawnSecondsForId("fruit:3:4"), 5400);
  assert.equal(respawnSecondsForId("cave:1:0:0:floor:1:herb:2"), 300);
  assert.equal(respawnSecondsForId("slime-1"), 600);
});

test("alcance: só as macieiras a 1 tile (contando a diagonal) entram na lista", () => {
  assert.equal(FRUIT_REACH_TILES, 1);
  const f = fruit[0]!, cx = f.tx * TILE_SIZE + 16, cy = f.ty * TILE_SIZE + 16;
  assert.ok(fruitTreesNear(cx, cy, SEED).includes(f.id), "no próprio tile da árvore");
  assert.ok(fruitTreesNear(cx + TILE_SIZE, cy + TILE_SIZE, SEED).includes(f.id), "na diagonal");
  assert.ok(!fruitTreesNear(cx + TILE_SIZE * 2, cy, SEED).includes(f.id), "dois tiles já é longe");
  assert.ok(!fruitTreesNear(cx, cy - TILE_SIZE * 2, SEED).includes(f.id), "dois tiles ao norte também");
});

function host(over: Partial<FruitHarvestHost> & { room?: number } = {}): FruitHarvestHost & { apples: number; marked: string[] } {
  const taken = new Set<string>();
  const h = {
    apples: 0, marked: [] as string[], seed: SEED,
    taken: (id: string) => taken.has(id),
    hasRoom: () => h.apples < (over.room ?? 99),
    addApple: () => { h.apples++; },
    markTaken: (id: string) => { taken.add(id); h.marked.push(id); },
  };
  return h;
}

test("alcance nas oito direções: de qualquer tile vizinho o herói alcança a árvore", () => {
  const f = fruit[0]!, cx = f.tx * TILE_SIZE + 16, cy = f.ty * TILE_SIZE + 16;
  for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]] as const)
    assert.ok(fruitTreesNear(cx + dx * TILE_SIZE, cy + dy * TILE_SIZE, SEED).includes(f.id), `vizinho ${dx},${dy}`);
});

test("colher: uma maçã por macieira, uma única vez; bolsa cheia não gasta a árvore", () => {
  const f = fruit[0]!, x = f.tx * TILE_SIZE + 16, y = f.ty * TILE_SIZE + 16;
  const h = host();
  const near = fruitTreesNear(x, y, SEED).length;
  assert.equal(harvestFruitAt(h, x, y), near);
  assert.equal(h.apples, near); assert.equal(h.marked.length, near);
  assert.equal(harvestFruitAt(h, x, y), 0, "já colhidas");
  const full = host({ room: 0 });
  assert.equal(harvestFruitAt(full, x, y), 0); assert.deepEqual(full.marked, [], "a fruta fica na árvore");
  const one = host({ room: 1 });
  assert.equal(harvestFruitAt(one, x, y), 1, "só cabe uma");
  assert.equal(one.marked.length, 1);
});

function simAt(f: { tx: number; ty: number }): OfflineSimulation {
  const sim = new OfflineSimulation(SEED);
  sim.player.x = f.tx * TILE_SIZE + 16; sim.player.y = f.ty * TILE_SIZE + 16;
  return sim;
}
const still = { x: 0, y: 0 };

test("no jogo: chegar perto dá a maçã e o aviso; sair e voltar não repete; volta em 1 h 30", () => {
  const f = fruit[0]!, sim = simAt(f), apple0 = sim.inventory.food.apple;
  sim.update(1 / 60, still, false);
  const n = sim.drainApples();
  assert.ok(n >= 1); assert.equal(sim.inventory.food.apple, apple0 + n); assert.equal(sim.drainApples(), 0, "o aviso sai uma vez");
  assert.equal(sim.fruitTaken(f.id), true);
  sim.player.x += TILE_SIZE * 10;
  sim.update(1 / 60, still, false);
  sim.player.x = f.tx * TILE_SIZE + 16;
  sim.update(1 / 60, still, false);
  assert.equal(sim.drainApples(), 0, "ainda sem fruta");
  for (let t = 0; t < 5390; t += 0.1) sim.advanceClock(0.1);
  assert.equal(sim.fruitTaken(f.id), true, "falta pouco");
  for (let t = 0; t < 20; t += 0.1) sim.advanceClock(0.1);
  assert.equal(sim.fruitTaken(f.id), false, "passou de 1 h 30");
  sim.player.x += TILE_SIZE * 10; sim.update(1 / 60, still, false);
  assert.equal(sim.defeated.has(f.id), false, "a macieira pronta sai da lista dos colhidos");
  sim.player.x = f.tx * TILE_SIZE + 16; sim.update(1 / 60, still, false);
  assert.ok(sim.drainApples() >= 1, "deu fruta de novo");
});

test("a colheita sobrevive ao save: a macieira colhida continua colhida", () => {
  const f = fruit[0]!, sim = simAt(f);
  sim.update(1 / 60, still, false);
  const saved = JSON.parse(JSON.stringify(sim.snapshot()));
  const again = new OfflineSimulation(SEED, saved);
  assert.equal(again.fruitTaken(f.id), true);
  assert.equal(again.inventory.food.apple, sim.inventory.food.apple);
});

test("pilha cheia de maçã: o herói passa e a árvore fica com a fruta", () => {
  const f = fruit[0]!, sim = simAt(f);
  while (sim.inventory.addFood("apple")) { /* enche até 99 */ }
  assert.equal(sim.inventory.food.apple, MAX_STACK);
  sim.update(1 / 60, still, false);
  assert.equal(sim.drainApples(), 0); assert.equal(sim.fruitTaken(f.id), false);
});

test("o aviso na tela é curto e no singular ou plural", () => {
  assert.equal(applesNotice(1), "Você colheu uma maçã.");
  assert.equal(applesNotice(2), "Você colheu 2 maçãs.");
});
