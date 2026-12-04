import assert from "node:assert/strict";
import test from "node:test";
import { slimeSpawns } from "../../src/actors/Slime.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { CHUNK_TILES, TILE_SIZE } from "../../src/world/terrain.ts";

const SEEDS = [1, 7, 20260101];
const tileOf = (px: number): number => Math.floor(px / TILE_SIZE);

test("o slime nasce só na região Central, em qualquer semente", () => {
  let total = 0;
  for (const seed of SEEDS) for (let cy = -40; cy <= 40; cy += 2) for (let cx = -40; cx <= 40; cx += 2) for (const s of slimeSpawns(cx, cy, seed)) {
    total++;
    assert.equal(getWorldRegion(tileOf(s.x), tileOf(s.y)), "center", `${seed}:${s.id}`);
  }
  assert.ok(total > 100, `${total} slimes no Centro`);
});

test("longe do Centro (norte, sul, leste, oeste) não nasce nenhum slime", () => {
  const far = 260;
  let checked = 0;
  for (const seed of SEEDS) for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]] as const) for (let i = 0; i < 25; i++) for (let j = -5; j <= 5; j++) {
    const cx = dx ? dx * (far + i) : j, cy = dy ? dy * (far + i) : j;
    const tx = cx * CHUNK_TILES + CHUNK_TILES / 2, ty = cy * CHUNK_TILES + CHUNK_TILES / 2;
    if (getWorldRegion(tx, ty) === "center") continue;
    checked++;
    assert.deepEqual(slimeSpawns(cx, cy, seed), [], `${seed} chunk ${cx},${cy}`);
  }
  assert.ok(checked > 400, `${checked} chunks de outras regiões conferidos`);
});

test("os slimes do Centro continuam com os mesmos nomes de antes (o save guarda quem foi derrotado)", () => {
  const ids = slimeSpawns(3, 2, 1).map(s => s.id);
  for (const id of ids) assert.match(id, /^3,2,[0-2]$/);
});
