import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster } from "../../src/actors/RegionalMonster.ts";
import { northCampSpawns, CAMP_RESIDENTS } from "../../src/actors/northCampSpawns.ts";
import { northFlockSpawns } from "../../src/actors/northFlockSpawns.ts";
import { northShoreSpawns } from "../../src/actors/northSpawns.ts";
import { OfflineSimulation } from "../../src/engine/OfflineSimulation.ts";
import { CAMP_NAMES, CAMP_PIECES, getNorthCampForCell, northCampBlocks, northCampsInArea, CAMP_CELL_TILES } from "../../src/world/north/camps.ts";
import {
  nearTravelerCamp, restingByTravelerFire, TRAVELER_CLEAR_RADIUS, TRAVELER_FIRE, TRAVELER_REST_PER_SECOND, TRAVELER_REST_RADIUS, TRAVELER_SAFE_RADIUS,
  TRAVELER_SITES, travelerCampSafe, travelerRest,
} from "../../src/world/north/travelerCamps.ts";
import { getRegionWeights } from "../../src/world/regions.ts";
import { CHUNK_TILES, getTile, TILE_SIZE } from "../../src/world/terrain.ts";
import { protectedSurfaceTile } from "../../src/world/village.ts";
import { paintCampBench, paintCampPiece, paintNorthCamp } from "../../src/render/north/camps/index.ts";
import { WorldRenderer } from "../../src/render/WorldRenderer.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Pouso do Viajante (ADR 0216): acampamento seguro e fixo no Norte; zona protegida, terra limpa, fogueira que cura, sem moradores. */
const SEEDS = [842136, 7, 123456789];
const OPEN = { canMove: () => true, speedAt: () => 1 };
const [FIRST, SECOND] = TRAVELER_SITES as [typeof TRAVELER_SITES[number], typeof TRAVELER_SITES[number]];
const campOf = (site: typeof FIRST, seed = SEEDS[0]!) => getNorthCampForCell(Math.floor(site.tileX / CAMP_CELL_TILES), Math.floor(site.tileY / CAMP_CELL_TILES), seed)!;

test("dois pousos fixos, no Norte forte e na grade do desenho (a arte nunca cruza a borda do bloco)", () => {
  assert.equal(TRAVELER_SITES.length, 2);
  assert.deepEqual(TRAVELER_SITES.map(s => [s.tileX, s.tileY]), [[6, -5592], [6, -9000]], "as posições são promessa de mapa: mudar uma muda o mundo");
  assert.deepEqual(TRAVELER_FIRE, { x: 0, y: 6 });
  assert.deepEqual(TRAVELER_SITES.map(s => s.id), ["north-traveler-camp:0", "north-traveler-camp:1"]);
  for (const s of TRAVELER_SITES) {
    const mx = ((s.tileX % CHUNK_TILES) + CHUNK_TILES) % CHUNK_TILES, my = ((s.tileY % CHUNK_TILES) + CHUNK_TILES) % CHUNK_TILES;
    assert.ok(mx >= 4 && mx <= 11 && my >= 4 && my <= 11, `${s.id} fora da margem do bloco: ${mx},${my}`);
    assert.ok(getRegionWeights(s.tileX, s.tileY).north >= 0.9, `${s.id} não está no Norte forte`);
  }
  assert.ok(SECOND.tileY < FIRST.tileY, "o segundo fica mais ao fundo do Norte");
  assert.equal(TRAVELER_CLEAR_RADIUS, 9); assert.equal(TRAVELER_SAFE_RADIUS, 7); assert.ok(TRAVELER_SAFE_RADIUS < TRAVELER_CLEAR_RADIUS);
});

test("o pouso é o mesmo em qualquer mapa: variante 3, nome, id e posição não dependem da semente", () => {
  assert.equal(CAMP_NAMES[3], "Pouso do Viajante");
  for (const s of TRAVELER_SITES) {
    const camps = SEEDS.map(seed => campOf(s, seed));
    for (const c of camps) {
      assert.equal(c.variant, 3); assert.equal(c.kind, "traveler-camp"); assert.equal(c.name, "Pouso do Viajante"); assert.equal(c.id, s.id);
      assert.equal(c.tileX, s.tileX); assert.equal(c.tileY, s.tileY); assert.equal(c.x, (s.tileX + .5) * TILE_SIZE); assert.equal(c.y, (s.tileY + .5) * TILE_SIZE);
    }
    assert.deepEqual(camps[0], camps[1]); assert.deepEqual(camps[1], camps[2]);
    assert.equal(northCampsInArea(s.tileX - 3, s.tileY - 3, s.tileX + 3, s.tileY + 3, SEEDS[1]!).filter(c => c.id === s.id).length, 1);
  }
});

test("a planta: seis peças, duas tendas, varal, fogueira na posição do descanso e um tronco de cada lado; só o desenho cabe na pegada", () => {
  const pieces = CAMP_PIECES[3];
  assert.deepEqual(pieces.map(p => p.kind), ["tent", "tent", "rack", "fire", "bench", "bench"]);
  const fire = pieces.find(p => p.kind === "fire")!;
  assert.equal(fire.x, TRAVELER_FIRE.x); assert.equal(fire.y, TRAVELER_FIRE.y);
  for (const p of pieces) {
    assert.ok(p.solid, p.kind);
    assert.ok(Math.abs(p.x) + p.w / 2 <= 112 && p.y - p.h / 2 >= -64 && p.y + p.h / 2 <= 48, `${p.kind} cabe na pegada de 112 × (−64, +48)`);
    assert.ok(Math.hypot(p.x, p.y) <= TRAVELER_SAFE_RADIUS * TILE_SIZE - 16, `${p.kind} dentro da zona segura`);
  }
  const benches = pieces.filter(p => p.kind === "bench"); assert.equal(benches[0]!.x, -benches[1]!.x);
});

test("a terra em volta é limpa em qualquer mapa: sem árvore, pedra, geleira nem água até 9 tiles", () => {
  for (const seed of SEEDS) for (const s of TRAVELER_SITES) for (let dy = -TRAVELER_CLEAR_RADIUS; dy <= TRAVELER_CLEAR_RADIUS; dy++) for (let dx = -TRAVELER_CLEAR_RADIUS; dx <= TRAVELER_CLEAR_RADIUS; dx++) {
    const t = getTile(s.tileX + dx, s.tileY + dy, seed);
    if (Math.hypot(dx, dy) > TRAVELER_CLEAR_RADIUS) continue;
    assert.ok(!t.tree && !t.rock && !t.glacier && t.ground !== "water", `${seed}/${s.id} ${dx},${dy}: ${JSON.stringify(t)}`);
  }
  assert.equal(nearTravelerCamp(FIRST.tileX + 9, FIRST.tileY), true); assert.equal(nearTravelerCamp(FIRST.tileX + 10, FIRST.tileY), false);
  assert.equal(nearTravelerCamp(FIRST.tileX + 7, FIRST.tileY + 7), false, "o raio é um círculo, não um quadrado");
  assert.equal(nearTravelerCamp(Number.NaN, 0), false);
});

test("a zona segura é um círculo de 7 tiles e entra no contrato das cidades", () => {
  for (const s of TRAVELER_SITES) {
    assert.equal(travelerCampSafe(s.tileX, s.tileY), true); assert.equal(protectedSurfaceTile(s.tileX, s.tileY), true);
    assert.equal(travelerCampSafe(s.tileX + 7, s.tileY), true); assert.equal(travelerCampSafe(s.tileX, s.tileY - 7), true);
    assert.equal(travelerCampSafe(s.tileX + 8, s.tileY), false); assert.equal(protectedSurfaceTile(s.tileX + 8, s.tileY), false);
    assert.equal(travelerCampSafe(s.tileX + 6, s.tileY + 6), false, "o raio é um círculo, não um quadrado");
  }
  assert.equal(travelerCampSafe(Number.NaN, 0), false); assert.equal(travelerCampSafe(0, 0), false, "a vila nem é do pouso");
});

test("ninguém nasce lá: sem moradores, e nenhum bando, margem ou morador cai dentro do círculo seguro", () => {
  assert.deepEqual(CAMP_RESIDENTS[3], []);
  for (const seed of SEEDS) for (const s of TRAVELER_SITES) {
    const cx = Math.floor(s.tileX / CHUNK_TILES), cy = Math.floor(s.tileY / CHUNK_TILES);
    assert.deepEqual(northCampSpawns(cx, cy, seed), [], "o pouso não tem moradores");
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++)
      for (const m of [...northFlockSpawns(x, y, seed), ...northShoreSpawns(x, y, seed), ...northCampSpawns(x, y, seed)])
        assert.ok(!travelerCampSafe(Math.floor(m.x / TILE_SIZE), Math.floor(m.y / TILE_SIZE)), `${seed}: ${m.id} nasceu na zona segura`);
  }
});

test("nenhum acampamento de gelo nasce a menos de 17 tiles de um pouso (as artes não se tocam)", () => {
  for (const seed of SEEDS) for (const s of TRAVELER_SITES) {
    const near = northCampsInArea(s.tileX - 80, s.tileY - 80, s.tileX + 80, s.tileY + 80, seed).filter(c => c.kind === "ice-camp");
    for (const c of near) assert.ok(Math.hypot(c.tileX - s.tileX, c.tileY - s.tileY) >= 17, `${seed}: ${c.id} a ${Math.hypot(c.tileX - s.tileX, c.tileY - s.tileY).toFixed(1)} tiles`);
  }
});

test("a colisão é a da arte: tendas, varal, fogueira e troncos bloqueiam; a frente da fogueira e o caminho até ela ficam livres", () => {
  const seed = SEEDS[0]!, c = campOf(FIRST, seed);
  for (const p of CAMP_PIECES[3]) assert.equal(northCampBlocks(c.x + p.x, c.y + p.y, 4, seed), true, p.kind);
  assert.equal(northCampBlocks(c.x, c.y + 40, 4, seed), false, "a frente da fogueira");
  assert.equal(northCampBlocks(c.x, c.y + 70, 4, seed), false);
  assert.equal(northCampBlocks(c.x + 300, c.y, 4, seed), false, "longe");
  // do sul, em linha reta, o herói chega a 72 px da fogueira sem esbarrar em nada
  for (let y = c.y + 140; y > c.y + TRAVELER_FIRE.y + 40; y -= 4) assert.equal(northCampBlocks(c.x, y, 12, seed), false, `y=${y - c.y}`);
});

test("a fogueira cura: alcance de 72 px, nos dois pousos, e só ali", () => {
  assert.equal(TRAVELER_REST_RADIUS, 72);
  for (const s of TRAVELER_SITES) {
    const c = campOf(s), fx = c.x + TRAVELER_FIRE.x, fy = c.y + TRAVELER_FIRE.y;
    assert.equal(restingByTravelerFire(fx, fy), true); assert.equal(restingByTravelerFire(fx + 72, fy), true); assert.equal(restingByTravelerFire(fx, fy + 72), true);
    assert.equal(restingByTravelerFire(fx + 73, fy), false); assert.equal(restingByTravelerFire(fx + 60, fy + 60), false, "alcance circular");
  }
  assert.equal(restingByTravelerFire(Number.NaN, 0), false); assert.equal(restingByTravelerFire(0, 0), false);
});

test("o descanso: 6 pontos de vida por segundo, inteiros, sem passar do máximo e sem levantar quem caiu", () => {
  assert.equal(TRAVELER_REST_PER_SECOND, 6);
  const r = (hp: number, max: number, resting: boolean, acc: number, dt: number) => travelerRest(hp, max, resting, acc, dt);
  assert.deepEqual(r(50, 100, true, 0, 1), { hp: 56, elapsed: 0 });
  assert.deepEqual(r(50, 100, true, 0, 2), { hp: 62, elapsed: 0 });
  assert.equal(r(50, 100, true, 0, .1).hp, 50, "0,1 s ainda não completa 1/6 de segundo");
  assert.ok(Math.abs(r(50, 100, true, 0, .1).elapsed - .1) < 1e-9, "o resto fica guardado");
  assert.equal(r(50, 100, true, .1, .1).hp, 51, "o resto guardado completa o ponto");
  assert.deepEqual(r(99, 100, true, 0, 5), { hp: 100, elapsed: 0 }, "nunca passa do máximo");
  assert.deepEqual(r(100, 100, true, .1, 1), { hp: 100, elapsed: 0 });
  assert.deepEqual(r(0, 100, true, 0, 3), { hp: 0, elapsed: 0 }, "quem caiu não se levanta");
  assert.deepEqual(r(-4, 100, true, 0, 3), { hp: -4, elapsed: 0 });
  assert.deepEqual(r(50, 100, false, .12, 3), { hp: 50, elapsed: 0 }, "longe da fogueira nada muda e o resto zera");
  assert.deepEqual(r(50, 100, true, 0, 0), { hp: 50, elapsed: 0 }); assert.deepEqual(r(50, 100, true, 0, -1), { hp: 50, elapsed: 0 });
  assert.deepEqual(r(50, 100, true, 0, Number.NaN), { hp: 50, elapsed: 0 }); assert.deepEqual(r(50, 100, true, 0, Number.POSITIVE_INFINITY), { hp: 50, elapsed: 0 });
  let hp = 10, acc = 0; for (let i = 0; i < 600; i++) { const n = r(hp, 90, true, acc, 1 / 60); hp = n.hp; acc = n.elapsed; assert.ok(Number.isInteger(hp)); }
  assert.equal(hp, 70, "10 s em 60 quadros por segundo dão 60 pontos a mais");
});

test("no jogo: o herói ferido junto da fogueira recupera vida (e o brilho de cura acende); longe dela, não", () => {
  const seed = SEEDS[0]!, c = campOf(FIRST, seed), STILL = { x: 0, y: 0 };
  const sim = new OfflineSimulation(seed, { seed, x: c.x, y: c.y + 40, hp: 30, kills: 0, defeated: [] });
  assert.ok(restingByTravelerFire(sim.player.x, sim.player.y), "o herói nasceu ao alcance da fogueira");
  for (let i = 0; i < 120; i++) sim.update(1 / 60, STILL, false);
  assert.equal(sim.player.hp, 42, "2 s a 6 por segundo");
  assert.ok(sim.player.healGlow > 0, "o brilho de cura acende");
  const away = new OfflineSimulation(seed, { seed, x: c.x + 600, y: c.y + 40, hp: 30, kills: 0, defeated: [] });
  for (let i = 0; i < 120; i++) away.update(1 / 60, STILL, false);
  assert.equal(away.player.hp, 30);
  const full = new OfflineSimulation(seed, { seed, x: c.x, y: c.y + 40, hp: 1000, kills: 0, defeated: [] });
  for (let i = 0; i < 60; i++) full.update(1 / 60, STILL, false);
  assert.equal(full.player.hp, full.player.maxHp); assert.equal(full.player.healGlow, 0, "sem ferida não brilha");
});

test("monstros não atacam nem andam lá dentro: o herói na zona segura sai ileso e quem tenta entrar fica do lado de fora", () => {
  const c = campOf(FIRST), hero = new Player(); hero.x = c.x; hero.y = c.y + 40; const hp0 = hero.hp;
  for (const kind of ["snow-golem", "ice-troll", "boreal-yeti"] as const) {
    const m = new RegionalMonster("guest-" + kind, kind, c.x + 60, c.y + 40);
    for (let i = 0; i < 200; i++) m.update(1 / 20, hero, OPEN, 0);
    assert.equal(hero.hp, hp0, `${kind} não machuca quem está no pouso`);
  }
  // o herói fora do círculo, o monstro ao lado: ele vem, mas a zona segura o barra
  const outside = new Player(); outside.x = c.x; outside.y = c.y + 7 * TILE_SIZE + 140;
  const m = new RegionalMonster("outsider", "snow-golem", c.x, c.y + 7 * TILE_SIZE + 150);
  for (let i = 0; i < 100; i++) m.update(1 / 20, outside, OPEN, 0);
  assert.ok(Math.hypot(m.x - outside.x, m.y - outside.y) < 60, "ele persegue quem está fora");
  const inside = new Player(); inside.x = c.x; inside.y = c.y;
  const hunter = new RegionalMonster("hunter", "snow-golem", c.x, c.y + 7 * TILE_SIZE + 90);
  for (let i = 0; i < 400; i++) hunter.update(1 / 20, inside, OPEN, 0);
  assert.ok(!travelerCampSafe(Math.floor(hunter.x / TILE_SIZE), Math.floor(hunter.y / TILE_SIZE)), "o monstro nunca entra no círculo");
});

test("o desenho: o tronco-banco pinta, as peças do pouso pintam e o acampamento inteiro sai pela variante 3", () => {
  const whole = new Recorder(); paintNorthCamp(whole.ctx, 3, 1);
  assert.ok(whole.metrics().paintOps > 150, "acampamento inteiro");
  const iceSignature = (v: number): string => { const r = new Recorder(); paintNorthCamp(r.ctx, v, 1); return r.metrics().signature; };
  assert.notEqual(iceSignature(3), iceSignature(2), "o pouso não sai igual ao posto guerreiro");
  CAMP_PIECES[3].forEach((piece, idx) => { const r = new Recorder(); paintCampPiece(r.ctx, piece, 3, idx, 1); assert.ok(r.metrics().paintOps >= 12, piece.kind); });
  const bench = (idx: number): string => { const r = new Recorder(); paintCampBench(r.ctx, CAMP_PIECES[3][4]!, 3, idx); return r.metrics().signature; };
  assert.notEqual(bench(4), bench(5), "os dois troncos não saem iguais");
  const viaPiece = new Recorder(); paintCampPiece(viaPiece.ctx, CAMP_PIECES[3][4]!, 3, 4); const direct = new Recorder(); paintCampBench(direct.ctx, { ...CAMP_PIECES[3][4]!, x: 0, y: 0 }, 3, 4);
  assert.equal(viaPiece.metrics().signature, direct.metrics().signature, "paintCampPiece escolhe o pintor do tronco");
});

test("o WorldRenderer entrega as seis peças do pouso, uma por vez, com o código 3 × 100 + índice", () => {
  const recorder = new Recorder();
  (globalThis as Record<string, unknown>).document = { createElement: () => ({ width: 0, height: 0, getContext: () => recorder.ctx }) };
  try {
    const seed = SEEDS[0]!, c = campOf(FIRST, seed), world = new WorldRenderer(seed);
    const got = world.objects(c.x, c.y, 1280, 720).filter(o => o.kind === "north-camp");
    CAMP_PIECES[3].forEach((p, i) => assert.ok(got.some(o => o.variant === 300 + i && o.x === c.x + p.x && o.y === c.y + p.y + p.h / 2), `peça ${i}`));
    assert.equal(got.length, CAMP_PIECES[3].length);
  } finally { delete (globalThis as Record<string, unknown>).document; }
});

test("a arte e o descanso moram no Norte e não importam outra região", () => {
  for (const f of ["src/world/north/travelerCamps.ts", "src/render/north/camps/bench.ts"]) {
    assert.ok(existsSync(f), f);
    assert.ok(!/(center|south|east|west)\//.test(readFileSync(f, "utf8")), f);
  }
});
