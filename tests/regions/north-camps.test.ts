import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { CAMP_CELL_TILES, CAMP_NAMES, CAMP_PIECES, getNorthCampForCell, northCampBlocks, northCampsInArea, type CampVariant } from "../../src/world/north/camps.ts";
import { landmarkBlocks } from "../../src/world/landmarks.ts";
import { insideSiteFootprint, CAMP_AREA } from "../../src/world/siteFootprints.ts";
import { getRegionWeights } from "../../src/world/regions.ts";
import { getTile, TILE_SIZE } from "../../src/world/terrain.ts";
import { paintNorthCamp, paintCampPiece } from "../../src/render/north/camps/index.ts";
import { regionPainterFor } from "../../src/render/props/registry.ts";
import { WorldRenderer } from "../../src/render/WorldRenderer.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Acampamentos de gelo (ADR 0211): peças, colocação só na neve profunda do Norte, colisão pelas peças sólidas e arte registrada. */
const SEED = 842136;
const camps = ((): ReturnType<typeof getNorthCampForCell>[] => {
  const out: ReturnType<typeof getNorthCampForCell>[] = [];
  for (let cx = -120; cx <= 120; cx += 2) for (let cy = -245; cy <= -29; cy += 2) { const c = getNorthCampForCell(cx, cy, SEED); if (c && c.kind === "ice-camp") out.push(c); }
  return out;
})();

test("as três plantas: nomes, peças e a regra de que tudo cabe na pegada de 112 × (−64, +48) px", () => {
  assert.deepEqual(CAMP_NAMES, { 0: "Acampamento de Caça", 1: "Aldeia do Totem", 2: "Posto Guerreiro", 3: "Pouso do Viajante" });
  const count = (v: CampVariant, kind: string): number => CAMP_PIECES[v].filter(p => p.kind === kind).length;
  assert.deepEqual([count(0, "tent"), count(0, "fire"), count(0, "rack"), count(0, "sled")], [3, 1, 1, 1]);
  assert.deepEqual([count(1, "tent"), count(1, "totem"), count(1, "fire"), count(1, "sled")], [3, 1, 1, 1]);
  assert.deepEqual([count(2, "stake"), count(2, "tent"), count(2, "fire"), count(2, "rack")], [9, 2, 1, 1]);
  for (const v of [0, 1, 2] as const) for (const piece of CAMP_PIECES[v]) {
    assert.ok(piece.x - piece.w / 2 >= -112 && piece.x + piece.w / 2 <= 112, `${v}/${piece.kind} em x`);
    assert.ok(piece.y - piece.h / 2 >= -64 && piece.y + piece.h / 2 <= 48, `${v}/${piece.kind} em y`);
  }
  for (const v of [0, 1, 2] as const) for (const piece of CAMP_PIECES[v]) assert.equal(piece.solid, piece.kind !== "sled", `${v}/${piece.kind}: só o trenó é de passar por cima`);
});

test("a célula é de 64 tiles e cerca de 12 % das células do Norte forte ganham um acampamento", () => {
  assert.equal(CAMP_CELL_TILES, 64);
  let cells = 0, found = 0;
  for (let cx = -120; cx <= 120; cx += 2) for (let cy = -245; cy <= -29; cy += 2) {
    if (getRegionWeights(cx * 64 + 32, cy * 64 + 32).north < 0.6) continue;
    cells++; if (getNorthCampForCell(cx, cy, SEED)) found++;
  }
  assert.ok(cells > 3000, `${cells} células fortes na amostra`);
  assert.ok(found / cells > 0.07 && found / cells < 0.17, `${found} de ${cells} = ${(found / cells * 100).toFixed(1)} %`);
});

test("a colocação é determinística, depende da semente e cabe numa fração razoável das células do Norte forte", () => {
  assert.ok(camps.length > 600, `${camps.length} acampamentos na amostra`);
  const again = getNorthCampForCell(Math.floor(camps[0]!.tileX / CAMP_CELL_TILES), Math.floor(camps[0]!.tileY / CAMP_CELL_TILES), SEED);
  assert.deepEqual(again, camps[0]);
  let different = 0;
  for (const c of camps.slice(0, 40)) if (getNorthCampForCell(Math.floor(c!.tileX / CAMP_CELL_TILES), Math.floor(c!.tileY / CAMP_CELL_TILES), SEED + 1)?.id !== c!.id.replace(String(SEED), String(SEED + 1))) different++;
  assert.ok(different >= 5, "outra semente muda onde há acampamento");
  assert.equal(getNorthCampForCell(Number.NaN, 0, SEED), null);
  const kinds = new Set(camps.map(c => c!.variant)); assert.deepEqual([...kinds].sort(), [0, 1, 2]);
});

test("todo acampamento está no Norte forte, na neve profunda, com a pegada inteira livre (sem água, via, árvore, pedra nem geleira)", () => {
  for (const camp of camps) {
    const c = camp!;
    assert.ok(getRegionWeights(c.tileX, c.tileY).north >= 0.6, c.id);
    for (let y = c.tileY - 2; y <= c.tileY + 2; y++) for (let x = c.tileX - 4; x <= c.tileX + 4; x++) {
      const tile = getTile(x, y, SEED);
      assert.equal(tile.biome, "snowfield", c.id); assert.ok(!tile.tree && !tile.rock && !tile.glacier && tile.ground !== "water" && tile.ground !== "path", `${c.id} ${x},${y}`);
    }
    assert.equal(c.x, (c.tileX + .5) * TILE_SIZE); assert.equal(c.name, CAMP_NAMES[c.variant]);
    assert.equal(((c.tileX % 16) + 16) % 16 >= 4 && ((c.tileX % 16) + 16) % 16 <= 11, true, "longe da borda do bloco");
  }
});

test("a colisão vem das peças sólidas: a tenda bloqueia, o trenó e o chão ao lado, não", () => {
  const camp = camps.find(c => c!.variant === 0)!;
  const tent = CAMP_PIECES[0].find(p => p.kind === "tent")!, sled = CAMP_PIECES[0].find(p => p.kind === "sled")!;
  assert.equal(northCampBlocks(camp.x + tent.x, camp.y + tent.y, 6, SEED), true, "no centro da tenda");
  assert.equal(landmarkBlocks(camp.x + tent.x, camp.y + tent.y, 6, SEED), true, "a colisão geral do mundo enxerga a tenda");
  assert.equal(northCampBlocks(camp.x + tent.x + tent.w / 2 + 7, camp.y + tent.y, 6, SEED), false, "logo depois da borda da tenda, mais o raio, passa");
  assert.equal(northCampBlocks(camp.x + tent.x + tent.w / 2 + 5, camp.y + tent.y, 6, SEED), true, "o raio do herói conta");
  assert.equal(northCampBlocks(camp.x + tent.x, camp.y + tent.y + tent.h / 2 + 5, 6, SEED), true, "o raio conta também para baixo");
  assert.equal(northCampBlocks(camp.x + tent.x, camp.y + tent.y + tent.h / 2 + 7, 6, SEED), false, "e acaba na hora");
  assert.equal(northCampBlocks(camp.x + sled.x, camp.y + sled.y, 6, SEED), false, "o trenó é de passar por cima");
  assert.equal(northCampBlocks(camp.x + 400, camp.y, 6, SEED), false, "longe do acampamento");
  assert.equal(northCampBlocks(Number.NaN, 0, 6, SEED), false);
  const stakes = camps.find(c => c!.variant === 2)!, stake = CAMP_PIECES[2][4]!;
  assert.equal(northCampBlocks(stakes.x + stake.x, stakes.y + stake.y, 6, SEED), true, "a estaca bloqueia");
  assert.equal(northCampBlocks(stakes.x + stake.x + 12, stakes.y + stake.y, 3, SEED), false, "entre duas estacas (24 px) o herói passa");
});

test("a consulta por área devolve só os do retângulo e recusa área grande demais", () => {
  const c = camps[0]!;
  assert.deepEqual(northCampsInArea(c.tileX - 1, c.tileY - 1, c.tileX + 1, c.tileY + 1, SEED).map(x => x.id), [c.id]);
  assert.deepEqual(northCampsInArea(c.tileX + 1, c.tileY + 1, c.tileX + 5, c.tileY + 5, SEED), []);
  assert.deepEqual(northCampsInArea(-100000, -100000, 100000, 100000, SEED), [], "mais de 64 células: recusa");
  const a = Math.floor(c.tileX / CAMP_CELL_TILES), b = Math.floor(c.tileY / CAMP_CELL_TILES);
  assert.ok(northCampsInArea(a * 64, b * 64, (a + 8) * 64 - 1, (b + 8) * 64 - 1, SEED).some(x => x.id === c.id), "8 × 8 = 64 células ainda vale");
  assert.deepEqual(northCampsInArea(a * 64, b * 64, (a + 9) * 64 - 1, (b + 8) * 64 - 1, SEED), [], "9 × 8 = 72 células: recusa");
  assert.deepEqual(northCampsInArea(Number.NaN, 0, 1, 1, SEED), []);
});

test("as cavernas desviam da pegada do acampamento", () => {
  const c = camps[0]!;
  assert.equal(CAMP_AREA.side, 4);
  assert.equal(insideSiteFootprint(c.tileX, c.tileY, SEED), true); assert.equal(insideSiteFootprint(c.tileX + CAMP_AREA.side, c.tileY - CAMP_AREA.up, SEED), true);
  assert.equal(insideSiteFootprint(c.tileX + CAMP_AREA.side + 1, c.tileY, SEED), false); assert.equal(insideSiteFootprint(c.tileX, c.tileY + CAMP_AREA.down + 1, SEED), false);
});

test("o desenho: a peça do acampamento tem pintor registrado no Norte e cada peça pinta algo", () => {
  assert.ok(regionPainterFor("north-camp"), "o pintor regional existe");
  for (const v of [0, 1, 2] as const) {
    const whole = new Recorder(); paintNorthCamp(whole.ctx, v, 1);
    assert.ok(whole.metrics().paintOps > 150, `acampamento ${v}`);
    CAMP_PIECES[v].forEach((piece, idx) => { const r = new Recorder(); paintCampPiece(r.ctx, piece, v, idx, 1); assert.ok(r.metrics().paintOps >= 12, `${v}/${piece.kind}`); });
  }
  const fire = (t: number): string => { const r = new Recorder(); paintCampPiece(r.ctx, CAMP_PIECES[0][3]!, 0, 3, t); return r.metrics().signature; };
  assert.notEqual(fire(0), fire(.4), "a chama balança com o tempo");
  const tent = (v: number): string => { const r = new Recorder(); paintCampPiece(r.ctx, CAMP_PIECES[0][0]!, v, 0, 0); return r.metrics().signature; };
  assert.notEqual(tent(0), tent(1), "as tendas não saem todas iguais");
});

test("a arte mora na pasta do Norte e não importa outra região", () => {
  for (const file of ["src/world/north/camps.ts", "src/render/north/camps/paint.ts", "src/render/north/camps/tent.ts", "src/render/north/sceneryPainters.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/(center|south|east|west)\//.test(readFileSync("src/render/north/camps/paint.ts", "utf8")));
});

test("o WorldRenderer entrega ao desenho uma peça por vez, na posição da peça (frente da base), com o código variante × 100 + índice", () => {
  const recorder = new Recorder();
  (globalThis as Record<string, unknown>).document = { createElement: () => ({ width: 0, height: 0, getContext: () => recorder.ctx }) };
  try {
    const camp = camps[0]!, world = new WorldRenderer(SEED);
    const got = world.objects(camp.x, camp.y, 1280, 720).filter(o => o.kind === "north-camp");
    const want = CAMP_PIECES[camp.variant].map((piece, i) => [camp.variant * 100 + i, camp.x + piece.x, camp.y + piece.y + piece.h / 2]);
    for (const w of want) assert.ok(got.some(o => o.variant === w[0] && o.x === w[1] && o.y === w[2]), `peça ${w[0]}`);
    assert.equal(got.length, want.length, "nenhuma peça a mais, de outro acampamento ou repetida");
    assert.equal(world.objects(camp.x + 3000, camp.y, 640, 360).filter(o => o.kind === "north-camp" && o.variant >= 0 && o.x === camp.x).length, 0, "longe, não aparece");
  } finally { delete (globalThis as Record<string, unknown>).document; }
});
