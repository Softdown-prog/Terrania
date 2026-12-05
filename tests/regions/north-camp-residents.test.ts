import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { RegionalMonster } from "../../src/actors/RegionalMonster.ts";
import { CAMP_RESIDENTS, RESIDENT_MAX_TILES, RESIDENT_MIN_TILES, northCampSpawns } from "../../src/actors/northCampSpawns.ts";
import { OfflineSimulation, type OfflineSave } from "../../src/engine/OfflineSimulation.ts";
import { MAX_EXPERIENCE } from "../../src/engine/character/Experience.ts";
import { NORTH_FOLK_KINDS } from "../../src/monsters/catalog.ts";
import { canWalkOnSeed } from "../../src/world/collision.ts";
import { CHUNK_TILES, TILE_SIZE } from "../../src/world/terrain.ts";
import { northCampBlocks, northCampsInArea, type CampVariant } from "../../src/world/north/camps.ts";
import { protectedSurfaceTile } from "../../src/world/village.ts";

/** Moradores dos acampamentos de gelo (ADR 0212): três esquimós/bárbaros por acampamento, em volta das peças. */
const SEED = 842136;
const tileOf = (m: RegionalMonster): [number, number] => [Math.floor(m.x / TILE_SIZE), Math.floor(m.y / TILE_SIZE)];
interface Found { cx: number; cy: number; camp: ReturnType<typeof northCampsInArea>[number]; mobs: RegionalMonster[] }
const found: Found[] = [];
for (let cx = -330; cx <= 330; cx++) for (let cy = -330; cy <= -150; cy++) {
  const x0 = cx * CHUNK_TILES, y0 = cy * CHUNK_TILES;
  const camps = northCampsInArea(x0, y0, x0 + CHUNK_TILES - 1, y0 + CHUNK_TILES - 1, SEED);
  if (!camps.length) { assert.deepEqual(northCampSpawns(cx, cy, SEED), []); continue; }
  const mobs = northCampSpawns(cx, cy, SEED);
  for (const camp of camps) found.push({ cx, cy, camp, mobs: mobs.filter(m => m.id.startsWith(`north-camp-folk:${SEED}:${camp.id.split(":").slice(2).join(":")}:`)) });
}

test("o arquivo existe e a gente de cada acampamento está fixa", () => {
  assert.ok(existsSync(new URL("../../src/actors/northCampSpawns.ts", import.meta.url)));
  assert.deepEqual(CAMP_RESIDENTS, {
    0: ["eskimo-hunter", "eskimo-hunter", "eskimo-shaman"],
    1: ["eskimo-shaman", "eskimo-hunter", "snow-barbarian"],
    2: ["snow-barbarian", "snow-berserker", "snow-archer"],
    3: [],
  });
  assert.equal(RESIDENT_MIN_TILES, 2); assert.equal(RESIDENT_MAX_TILES, 6);
  for (const v of [0, 1, 2] as const) for (const kind of CAMP_RESIDENTS[v]) assert.ok((NORTH_FOLK_KINDS as readonly string[]).includes(kind), `${v}/${kind}`);
});

test("contagem exata numa faixa do Norte (semente 842136): 197 acampamentos, 591 moradores, três em cada", () => {
  assert.equal(found.length, 197);
  assert.equal(found.reduce((n, f) => n + f.mobs.length, 0), 591);
  for (const f of found) assert.equal(f.mobs.length, 3, `${f.camp.id}: ${f.mobs.length} moradores`);
  const kinds: Record<string, number> = {};
  for (const f of found) for (const m of f.mobs) kinds[m.kind] = (kinds[m.kind] ?? 0) + 1;
  assert.deepEqual(kinds, { "eskimo-hunter": 218, "eskimo-shaman": 142, "snow-barbarian": 121, "snow-berserker": 55, "snow-archer": 55 });
});

test("cada planta tem a sua gente, na ordem, e o morador n ganha o id estável do acampamento", () => {
  const byVariant: Record<number, number> = {};
  for (const f of found) {
    byVariant[f.camp.variant] = (byVariant[f.camp.variant] ?? 0) + 1;
    assert.deepEqual(f.mobs.map(m => m.kind), CAMP_RESIDENTS[f.camp.variant as CampVariant], f.camp.id);
    f.mobs.forEach((m, n) => assert.equal(m.id, `north-camp-folk:${SEED}:${f.camp.id.split(":").slice(2).join(":")}:${n}`));
  }
  assert.deepEqual(byVariant, { 0: 76, 1: 66, 2: 55 });
});

test("ids únicos no mundo todo e o mesmo mundo para a mesma semente", () => {
  const ids = new Set<string>();
  for (const f of found) for (const m of f.mobs) { assert.ok(!ids.has(m.id)); ids.add(m.id); }
  assert.equal(ids.size, 591);
  const first = found[0]!;
  const again = northCampSpawns(first.cx, first.cy, SEED);
  assert.deepEqual(again.map(m => [m.id, m.x, m.y]), first.mobs.map(m => [m.id, m.x, m.y]));
  assert.notDeepEqual(northCampSpawns(first.cx, first.cy, SEED + 1).map(m => m.x), first.mobs.map(m => m.x));
});

test("todo morador nasce de 2 a 6 tiles do centro, em chão livre, fora de vila e longe das peças sólidas", () => {
  for (const f of found) for (const m of f.mobs) {
    const [tx, ty] = tileOf(m);
    const dist = Math.hypot(tx - f.camp.tileX, ty - f.camp.tileY);
    assert.ok(dist >= RESIDENT_MIN_TILES - 1 && dist <= RESIDENT_MAX_TILES + 1, `${m.id}: a ${dist.toFixed(1)} tiles`);
    assert.ok(canWalkOnSeed(m.x, m.y, SEED), `${m.id}: nasceu em chão bloqueado`);
    assert.ok(!protectedSurfaceTile(tx, ty), `${m.id}: nasceu em zona protegida`);
    assert.equal(northCampBlocks(m.x, m.y, 0, SEED), false, `${m.id}: nasceu dentro de uma peça`);
  }
});

test("a distância ao centro varia de verdade: há quem more bem perto e quem more longe", () => {
  const dists = found.flatMap(f => f.mobs.map(m => Math.hypot(m.x - f.camp.x, m.y - f.camp.y) / TILE_SIZE));
  const near = dists.filter(d => d < 3.5).length, far = dists.filter(d => d > 4.5).length;
  assert.ok(near > 40 && far > 120, `perto ${near}, longe ${far}`);
});

test("dois moradores do mesmo acampamento nunca ficam no mesmo tile nem em tiles vizinhos", () => {
  for (const f of found) for (let i = 0; i < f.mobs.length; i++) for (let j = i + 1; j < f.mobs.length; j++) {
    const [ax, ay] = tileOf(f.mobs[i]!), [bx, by] = tileOf(f.mobs[j]!);
    assert.ok(Math.abs(ax - bx) >= 2 || Math.abs(ay - by) >= 2, `${f.camp.id}: ${i} e ${j} colados`);
  }
});

test("sem acampamento, entrada inválida ou fora do Norte: ninguém nasce", () => {
  assert.deepEqual(northCampSpawns(0, 0, SEED), []);
  assert.deepEqual(northCampSpawns(1.5, 2, SEED), []); assert.deepEqual(northCampSpawns(0, 0, 1.5), []);
  const f = found[0]!;
  assert.equal(northCampSpawns(f.cx, f.cy, SEED).length, 3);
  for (const g of found.slice(0, 30)) { assert.deepEqual(northCampSpawns(g.cx + .5, g.cy, SEED), []); assert.deepEqual(northCampSpawns(g.cx, g.cy + .5, SEED), []); }
  assert.deepEqual(northCampSpawns(f.cx, f.cy, SEED + .5), []);
  assert.deepEqual(northCampSpawns(Number.NaN, 0, SEED), []); assert.deepEqual(northCampSpawns(0, Number.POSITIVE_INFINITY, SEED), []);
});

test("o motor liga os moradores ao povoamento por bloco, junto dos outros do Norte", () => {
  const src = readFileSync(new URL("../../src/engine/OfflineSimulation.ts", import.meta.url), "utf8");
  assert.ok(src.includes("...northCampSpawns(cx,cy,this.seed)"));
  assert.ok(src.includes('import { northCampSpawns } from "../actors/northCampSpawns.ts"'));
});

const saveAt = (x: number, y: number): OfflineSave => ({ seed: SEED, x, y, hp: 100_000, kills: 0, defeated: [],
  experience: MAX_EXPERIENCE, inventory: { gel: 0, potion: 0, questRewardClaimed: false } });

test("no jogo de verdade: chegar perto do acampamento faz os três moradores aparecerem, e o derrotado não volta na hora", () => {
  const f = found.find(c => c.camp.variant === 2)!;
  const hero = ([[260, 0], [-260, 0], [0, 260], [0, -260]] as const).find(([dx, dy]) => canWalkOnSeed(f.camp.x + dx, f.camp.y + dy, SEED))!;
  const sim = new OfflineSimulation(SEED, saveAt(f.camp.x + hero[0], f.camp.y + hero[1]));
  sim.update(1 / 60, { x: 0, y: 0 } as never, false, null);
  for (const m of f.mobs) assert.ok(sim.slimes.has(m.id), `${m.id} não apareceu`);
  const victim = f.mobs[0]!;
  sim.slimes.delete(victim.id); sim.defeated.add(victim.id); sim.noteDefeat(victim.id, victim.kind);
  for (let i = 0; i < 300; i++) sim.update(1 / 60, { x: 0, y: 0 } as never, false, null);
  assert.equal(sim.defeated.has(victim.id), true);
  assert.equal(sim.slimes.has(victim.id), false);
});

test("a pasta da fatia fica em src/actors e só importa mundo e monstros", () => {
  const src = readFileSync(new URL("../../src/actors/northCampSpawns.ts", import.meta.url), "utf8");
  for (const line of src.split("\n").filter(l => l.startsWith("import "))) assert.match(line, /from "\.\/|from "\.\.\/(world|monsters)\//, line);
});
