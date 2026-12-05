import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { ICE_RUIN_NAMES, ICE_RUIN_PIECES, RUIN_CELL_TILES, getIceRuinForCell, iceRuinBlocks, iceRuinsInArea, type IceRuin, type IceRuinVariant } from "../../src/world/north/ruins.ts";
import { CAMP_CELL_TILES, getNorthCampForCell } from "../../src/world/north/camps.ts";
import { TRAVELER_SITES } from "../../src/world/north/travelerCamps.ts";
import { landmarkBlocks } from "../../src/world/landmarks.ts";
import { insideSiteFootprint, ICE_RUIN_AREA } from "../../src/world/siteFootprints.ts";
import { getRegionWeights } from "../../src/world/regions.ts";
import { getTile, TILE_SIZE } from "../../src/world/terrain.ts";
import { paintIceRuin, paintIceRuinPiece } from "../../src/render/north/ruins/index.ts";
import { regionPainterFor } from "../../src/render/props/registry.ts";
import { WorldRenderer } from "../../src/render/WorldRenderer.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Ruínas geladas (ADR 0220): peças, colocação só na neve profunda do Norte (sem dividir célula com acampamento), colisão pelas peças sólidas e arte registrada. */
const SEED = 842136;
const strongCells: Array<[number, number]> = [];
for (let cx = -120; cx <= 120; cx += 2) for (let cy = -245; cy <= -29; cy += 2) if (getRegionWeights(cx * 64 + 32, cy * 64 + 32).north >= 0.6) strongCells.push([cx, cy]);
const ruins: IceRuin[] = strongCells.map(([cx, cy]) => getIceRuinForCell(cx, cy, SEED)).filter((r): r is IceRuin => !!r);

test("as três plantas: nomes, peças e a regra de que tudo cabe na pegada de 112 × (−64, +48) px", () => {
  assert.deepEqual(ICE_RUIN_NAMES, { 0: "Capela Quebrada", 1: "Pátio dos Cavaleiros", 2: "Torre Caída" });
  const count = (v: IceRuinVariant, kind: string): number => ICE_RUIN_PIECES[v].filter(p => p.kind === kind).length;
  assert.deepEqual([count(0, "wall"), count(0, "pillar"), count(0, "statue"), count(0, "brazier"), count(0, "rubble")], [2, 3, 1, 2, 1]);
  assert.deepEqual([count(1, "wall"), count(1, "statue"), count(1, "brazier"), count(1, "rubble")], [2, 4, 1, 2]);
  assert.deepEqual([count(2, "wall"), count(2, "pillar"), count(2, "statue"), count(2, "brazier"), count(2, "rubble")], [2, 2, 1, 1, 2]);
  for (const v of [0, 1, 2] as const) for (const piece of ICE_RUIN_PIECES[v]) {
    assert.ok(piece.x - piece.w / 2 >= -112 && piece.x + piece.w / 2 <= 112, `${v}/${piece.kind} em x`);
    assert.ok(piece.y - piece.h / 2 >= -64 && piece.y + piece.h / 2 <= 48, `${v}/${piece.kind} em y`);
    assert.equal(piece.solid, piece.kind !== "rubble", `${v}/${piece.kind}: só o entulho é de passar por cima`);
  }
});

test("a célula é a mesma de 64 tiles dos acampamentos e cerca de 7 % das células do Norte forte ganham uma ruína", () => {
  assert.equal(RUIN_CELL_TILES, 64); assert.equal(RUIN_CELL_TILES, CAMP_CELL_TILES);
  assert.ok(strongCells.length > 3000, `${strongCells.length} células fortes na amostra`);
  const share = ruins.length / strongCells.length;
  assert.ok(share > 0.065 && share < 0.077, `${ruins.length} de ${strongCells.length} = ${(share * 100).toFixed(1)} %`);
});

test("a colocação é determinística, depende da semente e usa as três plantas", () => {
  const first = ruins[0]!;
  assert.deepEqual(getIceRuinForCell(Math.floor(first.tileX / 64), Math.floor(first.tileY / 64), SEED), first);
  let different = 0;
  for (const r of ruins.slice(0, 40)) if (getIceRuinForCell(Math.floor(r.tileX / 64), Math.floor(r.tileY / 64), SEED + 1)?.id !== r.id.replace(String(SEED), String(SEED + 1))) different++;
  assert.ok(different >= 5, "outra semente muda onde há ruína");
  assert.equal(getIceRuinForCell(Number.NaN, 0, SEED), null);
  assert.deepEqual([...new Set(ruins.map(r => r.variant))].sort(), [0, 1, 2]);
});

test("toda ruína está no Norte forte, na neve profunda, com a pegada inteira livre e longe da borda do bloco", () => {
  for (const r of ruins) {
    assert.ok(getRegionWeights(r.tileX, r.tileY).north >= 0.6, r.id);
    for (let y = r.tileY - 2; y <= r.tileY + 2; y++) for (let x = r.tileX - 4; x <= r.tileX + 4; x++) {
      const tile = getTile(x, y, SEED);
      assert.equal(tile.biome, "snowfield", r.id); assert.ok(!tile.tree && !tile.rock && !tile.glacier && tile.ground !== "water" && tile.ground !== "path", `${r.id} ${x},${y}`);
    }
    assert.equal(r.x, (r.tileX + .5) * TILE_SIZE); assert.equal(r.name, ICE_RUIN_NAMES[r.variant]);
    const mx = ((r.tileX % 16) + 16) % 16, my = ((r.tileY % 16) + 16) % 16;
    assert.ok(mx >= 4 && mx <= 11 && my >= 4 && my <= 11, "longe da borda do bloco");
  }
});

test("a ruína nunca divide a célula com um acampamento nem encosta num pouso do viajante", () => {
  for (const r of ruins) {
    const cx = Math.floor(r.tileX / 64), cy = Math.floor(r.tileY / 64);
    assert.equal(getNorthCampForCell(cx, cy, SEED), null, `${r.id}: a célula tem acampamento`);
    for (const s of TRAVELER_SITES) assert.ok(Math.hypot(r.tileX - s.tileX, r.tileY - s.tileY) >= 12, `${r.id} perto do pouso ${s.id}`);
  }
  // E nas células vizinhas: nenhum acampamento chega a menos de 10 tiles (a pegada de cada um tem 4 de lado).
  for (const r of ruins.slice(0, 120)) {
    const cx = Math.floor(r.tileX / 64), cy = Math.floor(r.tileY / 64);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const camp = getNorthCampForCell(cx + dx, cy + dy, SEED);
      if (camp) assert.ok(Math.hypot(camp.tileX - r.tileX, camp.tileY - r.tileY) > 10, `${r.id} encosta em ${camp.id}`);
    }
  }
});

test("em célula de acampamento (onde a ruína não nasce) a colisão da ruína nunca bloqueia nada, e o pouso do viajante fica sempre a 12 ou mais tiles de qualquer ruína, em várias sementes", () => {
  const withCamp = strongCells.filter(([cx, cy]) => getNorthCampForCell(cx, cy, SEED)).slice(0, 30);
  for (const [cx, cy] of withCamp) for (let dy = 0; dy < 2048; dy += 96) for (let dx = 0; dx < 2048; dx += 96)
    assert.equal(iceRuinBlocks(cx * 2048 + dx, cy * 2048 + dy, 6, SEED), false, `célula ${cx}:${cy} em ${dx},${dy}`);
  let near = 0;
  for (let seed = 1; seed <= 60; seed++) for (const s of TRAVELER_SITES) {
    const sx = Math.floor(s.tileX / 64), sy = Math.floor(s.tileY / 64);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const r = getIceRuinForCell(sx + dx, sy + dy, seed);
      if (r) { near++; assert.ok(Math.hypot(r.tileX - s.tileX, r.tileY - s.tileY) >= 12, `semente ${seed}: ${r.id} perto de ${s.id}`); }
    }
  }
  assert.ok(near > 0, "alguma ruína nasce na vizinhança dos pousos (senão a regra não é posta à prova)");
});

test("a colisão vem das peças sólidas: a parede, a coluna, a estátua e o braseiro bloqueiam; o entulho e o chão ao lado, não", () => {
  const ruin = ruins.find(r => r.variant === 0)!;
  const wall = ICE_RUIN_PIECES[0].find(p => p.kind === "wall")!, rubble = ICE_RUIN_PIECES[0].find(p => p.kind === "rubble")!;
  assert.equal(iceRuinBlocks(ruin.x + wall.x, ruin.y + wall.y, 6, SEED), true, "no centro da parede");
  assert.equal(landmarkBlocks(ruin.x + wall.x, ruin.y + wall.y, 6, SEED), true, "a colisão geral do mundo enxerga a parede");
  assert.equal(iceRuinBlocks(ruin.x + wall.x + wall.w / 2 + 7, ruin.y + wall.y, 6, SEED), false, "logo depois da borda da parede, mais o raio, passa");
  assert.equal(iceRuinBlocks(ruin.x + wall.x + wall.w / 2 + 5, ruin.y + wall.y, 6, SEED), true, "o raio do herói conta");
  assert.equal(iceRuinBlocks(ruin.x + wall.x, ruin.y + wall.y + wall.h / 2 + 5, 6, SEED), true, "o raio conta também para baixo");
  assert.equal(iceRuinBlocks(ruin.x + wall.x, ruin.y + wall.y + wall.h / 2 + 7, 6, SEED), false, "e acaba na hora");
  assert.equal(iceRuinBlocks(ruin.x + rubble.x, ruin.y + rubble.y, 6, SEED), false, "o entulho é de passar por cima");
  for (const kind of ["pillar", "statue", "brazier"] as const) {
    const piece = ICE_RUIN_PIECES[0].find(p => p.kind === kind)!;
    assert.equal(iceRuinBlocks(ruin.x + piece.x, ruin.y + piece.y, 6, SEED), true, kind + " bloqueia");
  }
  assert.equal(iceRuinBlocks(ruin.x + 400, ruin.y, 6, SEED), false, "longe da ruína");
  assert.equal(iceRuinBlocks(Number.NaN, 0, 6, SEED), false);
  const yard = ruins.find(r => r.variant === 1)!;
  // As duas estátuas da frente ficam a 60 px uma da outra: o herói passa entre elas.
  assert.equal(iceRuinBlocks(yard.x, yard.y + 24, 6, SEED), false, "no meio do pátio, entre as estátuas, passa");
});

test("a consulta por área devolve só as do retângulo e recusa área grande demais", () => {
  const r = ruins[0]!;
  assert.deepEqual(iceRuinsInArea(r.tileX - 1, r.tileY - 1, r.tileX + 1, r.tileY + 1, SEED).map(x => x.id), [r.id]);
  assert.deepEqual(iceRuinsInArea(r.tileX + 1, r.tileY + 1, r.tileX + 5, r.tileY + 5, SEED), []);
  assert.deepEqual(iceRuinsInArea(r.tileX + 1, r.tileY - 1, r.tileX + 5, r.tileY + 1, SEED), [], "fora só em x, à direita");
  assert.deepEqual(iceRuinsInArea(r.tileX - 5, r.tileY - 1, r.tileX - 1, r.tileY + 1, SEED), [], "fora só em x, à esquerda");
  assert.deepEqual(iceRuinsInArea(r.tileX - 1, r.tileY + 1, r.tileX + 1, r.tileY + 5, SEED), [], "fora só em y, abaixo");
  assert.deepEqual(iceRuinsInArea(r.tileX - 1, r.tileY - 5, r.tileX + 1, r.tileY - 1, SEED), [], "fora só em y, acima");
  assert.deepEqual(iceRuinsInArea(-100000, -100000, 100000, 100000, SEED), [], "mais de 64 células: recusa");
  const a = Math.floor(r.tileX / 64), b = Math.floor(r.tileY / 64);
  assert.ok(iceRuinsInArea(a * 64, b * 64, (a + 8) * 64 - 1, (b + 8) * 64 - 1, SEED).some(x => x.id === r.id), "8 × 8 = 64 células ainda vale");
  assert.deepEqual(iceRuinsInArea(a * 64, b * 64, (a + 9) * 64 - 1, (b + 8) * 64 - 1, SEED), [], "9 × 8 = 72 células: recusa");
  assert.deepEqual(iceRuinsInArea(Number.NaN, 0, 1, 1, SEED), []);
});

test("as cavernas desviam da pegada da ruína", () => {
  const r = ruins[0]!;
  assert.equal(ICE_RUIN_AREA.side, 4);
  assert.equal(insideSiteFootprint(r.tileX, r.tileY, SEED), true); assert.equal(insideSiteFootprint(r.tileX + ICE_RUIN_AREA.side, r.tileY - ICE_RUIN_AREA.up, SEED), true);
  assert.equal(insideSiteFootprint(r.tileX + ICE_RUIN_AREA.side + 1, r.tileY, SEED), false); assert.equal(insideSiteFootprint(r.tileX, r.tileY + ICE_RUIN_AREA.down + 1, SEED), false);
});

test("o desenho: a peça da ruína tem pintor registrado no Norte e cada peça pinta algo", () => {
  assert.ok(regionPainterFor("north-ruin"), "o pintor regional existe");
  for (const v of [0, 1, 2] as const) {
    const whole = new Recorder(); paintIceRuin(whole.ctx, v, 1);
    assert.ok(whole.metrics().paintOps > 150, `ruína ${v}`);
    ICE_RUIN_PIECES[v].forEach((piece, idx) => { const r = new Recorder(); paintIceRuinPiece(r.ctx, piece, v, idx, 1); assert.ok(r.metrics().paintOps >= 12, `${v}/${piece.kind}`); });
  }
  const brazier = (t: number): string => { const r = new Recorder(); paintIceRuinPiece(r.ctx, ICE_RUIN_PIECES[0][6]!, 0, 6, t); return r.metrics().signature; };
  assert.notEqual(brazier(0), brazier(.4), "a chama azul balança com o tempo");
  const statue = (i: number): string => { const r = new Recorder(); paintIceRuinPiece(r.ctx, ICE_RUIN_PIECES[1][2]!, 1, i, 0); return r.metrics().signature; };
  assert.notEqual(statue(2), statue(5), "as estátuas não saem todas iguais");
  const heads = [...Array(30).keys()].map(i => { const r = new Recorder(); paintIceRuinPiece(r.ctx, ICE_RUIN_PIECES[1][2]!, 1, i, 0); return r.metrics().paintOps; });
  assert.ok(new Set(heads).size >= 2, "algumas estátuas perderam a cabeça");
});

test("a arte mora na pasta do Norte e não importa outra região", () => {
  for (const file of ["src/world/north/ruins.ts", "src/render/north/ruins/paint.ts", "src/render/north/ruins/wall.ts", "src/render/north/sceneryPainters.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/(center|south|east|west)\//.test(readFileSync("src/render/north/ruins/paint.ts", "utf8")));
});

test("o WorldRenderer entrega ao desenho uma peça por vez, na posição da peça (frente da base), com o código variante × 100 + índice", () => {
  const recorder = new Recorder();
  (globalThis as Record<string, unknown>).document = { createElement: () => ({ width: 0, height: 0, getContext: () => recorder.ctx }) };
  try {
    const ruin = ruins[0]!, world = new WorldRenderer(SEED);
    const got = world.objects(ruin.x, ruin.y, 1280, 720).filter(o => o.kind === "north-ruin");
    const want = ICE_RUIN_PIECES[ruin.variant].map((piece, i) => [ruin.variant * 100 + i, ruin.x + piece.x, ruin.y + piece.y + piece.h / 2]);
    for (const w of want) assert.ok(got.some(o => o.variant === w[0] && o.x === w[1] && o.y === w[2]), `peça ${w[0]}`);
    assert.equal(got.length, want.length, "nenhuma peça a mais, de outra ruína ou repetida");
    assert.equal(world.objects(ruin.x + 3000, ruin.y, 640, 360).filter(o => o.kind === "north-ruin" && o.x === ruin.x).length, 0, "longe, não aparece");
  } finally { delete (globalThis as Record<string, unknown>).document; }
});
