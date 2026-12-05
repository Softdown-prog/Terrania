import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { RegionalMonster } from "../../src/actors/RegionalMonster.ts";
import { GUARD_MAX_TILES, GUARD_MIN_TILES, RUIN_GUARDS, northRuinSpawns } from "../../src/actors/northRuinSpawns.ts";
import { OfflineSimulation, type OfflineSave } from "../../src/engine/OfflineSimulation.ts";
import { MAX_EXPERIENCE } from "../../src/engine/character/Experience.ts";
import { NORTH_GHOST_KINDS, NORTH_KNIGHT_KINDS } from "../../src/monsters/catalog.ts";
import { canWalkOnSeed } from "../../src/world/collision.ts";
import { CHUNK_TILES, TILE_SIZE } from "../../src/world/terrain.ts";
import { iceRuinBlocks, iceRuinsInArea, type IceRuinVariant } from "../../src/world/north/ruins.ts";
import { protectedSurfaceTile } from "../../src/world/village.ts";

/** Guardas das ruínas geladas (ADR 0221): três por ruína, de acordo com a planta, em volta das peças. */
const SEED = 842136;
const tileOf = (m: RegionalMonster): [number, number] => [Math.floor(m.x / TILE_SIZE), Math.floor(m.y / TILE_SIZE)];
interface Found { cx: number; cy: number; ruin: ReturnType<typeof iceRuinsInArea>[number]; mobs: RegionalMonster[] }
const found: Found[] = [];
for (let cx = -330; cx <= 330; cx++) for (let cy = -330; cy <= -150; cy++) {
  const x0 = cx * CHUNK_TILES, y0 = cy * CHUNK_TILES;
  const ruins = iceRuinsInArea(x0, y0, x0 + CHUNK_TILES - 1, y0 + CHUNK_TILES - 1, SEED);
  if (!ruins.length) { assert.deepEqual(northRuinSpawns(cx, cy, SEED), []); continue; }
  const mobs = northRuinSpawns(cx, cy, SEED);
  for (const ruin of ruins) found.push({ cx, cy, ruin, mobs: mobs.filter(m => m.id.startsWith(`ice-ruin-guard:${SEED}:${ruin.id.split(":").slice(2).join(":")}:`)) });
}

test("o arquivo existe e a guarda de cada ruína está fixa, só com espécies que já existem", () => {
  assert.ok(existsSync(new URL("../../src/actors/northRuinSpawns.ts", import.meta.url)));
  assert.deepEqual(RUIN_GUARDS, {
    0: ["mountain-ghost", "mountain-ghost", "mist-specter"],
    1: ["frozen-knight", "frozen-knight", "mountain-ghost"],
    2: ["frozen-knight", "mist-specter", "mountain-ghost"],
  });
  assert.equal(GUARD_MIN_TILES, 2); assert.equal(GUARD_MAX_TILES, 6);
  const known = [...NORTH_GHOST_KINDS, ...NORTH_KNIGHT_KINDS] as readonly string[];
  for (const v of [0, 1, 2] as const) for (const kind of RUIN_GUARDS[v]) assert.ok(known.includes(kind), `${v}/${kind}`);
});

test("contagem exata numa faixa do Norte (semente 842136): 111 ruínas, 333 guardas, três em cada", () => {
  assert.equal(found.length, 111);
  assert.equal(found.reduce((n, f) => n + f.mobs.length, 0), 333);
  for (const f of found) assert.equal(f.mobs.length, 3, `${f.ruin.id}: ${f.mobs.length} guardas`);
  const kinds: Record<string, number> = {};
  for (const f of found) for (const m of f.mobs) kinds[m.kind] = (kinds[m.kind] ?? 0) + 1;
  assert.deepEqual(kinds, { "frozen-knight": 100, "mountain-ghost": 154, "mist-specter": 79 });
});

test("cada planta tem a sua guarda, na ordem, e o guarda n ganha o id estável da ruína", () => {
  const byVariant: Record<number, number> = {};
  for (const f of found) {
    byVariant[f.ruin.variant] = (byVariant[f.ruin.variant] ?? 0) + 1;
    assert.deepEqual(f.mobs.map(m => m.kind), RUIN_GUARDS[f.ruin.variant as IceRuinVariant], f.ruin.id);
    f.mobs.forEach((m, n) => assert.equal(m.id, `ice-ruin-guard:${SEED}:${f.ruin.id.split(":").slice(2).join(":")}:${n}`));
  }
  assert.deepEqual(byVariant, { 0: 43, 1: 32, 2: 36 });
});

test("ids únicos no mundo todo e o mesmo mundo para a mesma semente", () => {
  const ids = new Set<string>();
  for (const f of found) for (const m of f.mobs) { assert.ok(!ids.has(m.id)); ids.add(m.id); }
  assert.equal(ids.size, 333);
  const first = found[0]!;
  const again = northRuinSpawns(first.cx, first.cy, SEED);
  assert.deepEqual(again.map(m => [m.id, m.x, m.y]), first.mobs.map(m => [m.id, m.x, m.y]));
  assert.notDeepEqual(northRuinSpawns(first.cx, first.cy, SEED + 1).map(m => m.x), first.mobs.map(m => m.x));
});

test("todo guarda nasce de 2 a 6 tiles do centro, em chão livre, fora de vila e longe das peças sólidas", () => {
  for (const f of found) for (const m of f.mobs) {
    const [tx, ty] = tileOf(m);
    const dist = Math.hypot(tx - f.ruin.tileX, ty - f.ruin.tileY);
    assert.ok(dist >= GUARD_MIN_TILES - 1 && dist <= GUARD_MAX_TILES + 1, `${m.id}: a ${dist.toFixed(1)} tiles`);
    assert.ok(canWalkOnSeed(m.x, m.y, SEED), `${m.id}: nasceu em chão bloqueado`);
    assert.ok(!protectedSurfaceTile(tx, ty), `${m.id}: nasceu em zona protegida`);
    assert.equal(iceRuinBlocks(m.x, m.y, 0, SEED), false, `${m.id}: nasceu dentro de uma peça`);
  }
});

test("a distância ao centro varia de verdade: há quem guarde bem perto e quem guarde longe", () => {
  const dists = found.flatMap(f => f.mobs.map(m => Math.hypot(m.x - f.ruin.x, m.y - f.ruin.y) / TILE_SIZE));
  const near = dists.filter(d => d < 3.5).length, far = dists.filter(d => d > 4.5).length;
  assert.ok(near > 20 && far > 60, `perto ${near}, longe ${far}`);
});

test("dois guardas da mesma ruína nunca ficam no mesmo tile nem em tiles vizinhos", () => {
  for (const f of found) for (let i = 0; i < f.mobs.length; i++) for (let j = i + 1; j < f.mobs.length; j++) {
    const [ax, ay] = tileOf(f.mobs[i]!), [bx, by] = tileOf(f.mobs[j]!);
    assert.ok(Math.abs(ax - bx) >= 2 || Math.abs(ay - by) >= 2, `${f.ruin.id}: ${i} e ${j} colados`);
  }
});

test("sem ruína, entrada inválida ou fora do Norte: ninguém nasce", () => {
  assert.deepEqual(northRuinSpawns(0, 0, SEED), []);
  assert.deepEqual(northRuinSpawns(1.5, 2, SEED), []); assert.deepEqual(northRuinSpawns(0, 0, 1.5), []);
  const f = found[0]!;
  assert.equal(northRuinSpawns(f.cx, f.cy, SEED).length, 3);
  for (const g of found.slice(0, 30)) { assert.deepEqual(northRuinSpawns(g.cx + .5, g.cy, SEED), []); assert.deepEqual(northRuinSpawns(g.cx, g.cy + .5, SEED), []); }
  assert.deepEqual(northRuinSpawns(f.cx, f.cy, SEED + .5), []);
  assert.deepEqual(northRuinSpawns(Number.NaN, 0, SEED), []); assert.deepEqual(northRuinSpawns(0, Number.POSITIVE_INFINITY, SEED), []);
});

test("o motor liga os guardas ao povoamento por bloco, junto dos outros do Norte", () => {
  const src = readFileSync(new URL("../../src/engine/OfflineSimulation.ts", import.meta.url), "utf8");
  assert.ok(src.includes("...northRuinSpawns(cx,cy,this.seed)"));
  assert.ok(src.includes('import { northRuinSpawns } from "../actors/northRuinSpawns.ts"'));
});

const saveAt = (x: number, y: number): OfflineSave => ({ seed: SEED, x, y, hp: 100_000, kills: 0, defeated: [],
  experience: MAX_EXPERIENCE, inventory: { gel: 0, potion: 0, questRewardClaimed: false } });

test("no jogo de verdade: chegar perto da ruína faz os três guardas aparecerem, e o derrotado não volta na hora", () => {
  const f = found.find(c => c.ruin.variant === 1)!;
  const hero = ([[260, 0], [-260, 0], [0, 260], [0, -260]] as const).find(([dx, dy]) => canWalkOnSeed(f.ruin.x + dx, f.ruin.y + dy, SEED))!;
  const sim = new OfflineSimulation(SEED, saveAt(f.ruin.x + hero[0], f.ruin.y + hero[1]));
  sim.update(1 / 60, { x: 0, y: 0 } as never, false, null);
  for (const m of f.mobs) assert.ok(sim.slimes.has(m.id), `${m.id} não apareceu`);
  const victim = f.mobs[0]!;
  sim.slimes.delete(victim.id); sim.defeated.add(victim.id); sim.noteDefeat(victim.id, victim.kind);
  for (let i = 0; i < 300; i++) sim.update(1 / 60, { x: 0, y: 0 } as never, false, null);
  assert.equal(sim.defeated.has(victim.id), true);
  assert.equal(sim.slimes.has(victim.id), false);
});

test("a fatia fica em src/actors e só importa mundo e monstros", () => {
  const src = readFileSync(new URL("../../src/actors/northRuinSpawns.ts", import.meta.url), "utf8");
  for (const line of src.split("\n").filter(l => l.startsWith("import "))) assert.match(line, /from "\.\/|from "\.\.\/(world|monsters)\//, line);
});
