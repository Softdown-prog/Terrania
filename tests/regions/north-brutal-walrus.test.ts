import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { OfflineSimulation } from "../../src/engine/OfflineSimulation.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { NORTH_SHORE_CHANCE, SHORE_LAKE_RADIUS, nearFrozenLake, northShoreSpawns } from "../../src/actors/northSpawns.ts";
import { CREATURE_CATALOG, NORTH_COAST_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { brutalWalrus } from "../../src/monsters/north/walruses/brutal-walrus.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { drawBrutalWalrus, flipperSwing, CREATURE_PALETTE } from "../../src/render/creatures/north/walruses/brutalWalrus.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING, mirrored } from "../../src/render/creatures/shared/facing.ts";
import { canWalkOnSeed } from "../../src/world/collision.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { CHUNK_TILES, TILE_SIZE, getTile } from "../../src/world/terrain.ts";
import { protectedSurfaceTile } from "../../src/world/village.ts";
import { hash2 } from "../../src/world/random.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Morsa Brutal (ADR 0192): bicho grande e lento da costa dos lagos congelados, que nasce na margem. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
const sig = (draw: (c: CanvasRenderingContext2D) => void): string => { const r = new Recorder(); draw(r.ctx); return r.metrics().signature; };
const pose = (m: { moving?: number; wound?: number; bite?: number; phase?: number }, time = 1): string =>
  sig(c => drawBrutalWalrus(c, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }));
const all: Array<{ cx: number; cy: number; mobs: RegionalMonster[] }> = [];
for (let cx = -330; cx <= 330; cx += 2) for (let cy = -330; cy <= 330; cy += 2) { const mobs = northShoreSpawns(cx, cy, SEED); if (mobs.length) all.push({ cx, cy, mobs }); }

test("a ficha: 180 de vida, golpe de 20, 90 de experiência, habitat de lago congelado e nunca em caverna", () => {
  assert.equal(brutalWalrus.name, "Morsa Brutal");
  assert.equal(brutalWalrus.maxHp, 180); assert.equal(brutalWalrus.contactDamage, 20); assert.equal(brutalWalrus.experience, 90);
  assert.equal(brutalWalrus.region, "north"); assert.equal(brutalWalrus.special, "none"); assert.equal(brutalWalrus.status, null);
  assert.deepEqual([...brutalWalrus.biomes], ["frozen-lake"]); assert.deepEqual(brutalWalrus.caveThemes, []);
  assert.equal(brutalWalrus.speed, 62); assert.equal(brutalWalrus.range, 30); assert.equal(brutalWalrus.interval, 1.35);
  assert.equal(NORTH_MONSTERS["brutal-walrus"], brutalWalrus); assert.equal(CREATURE_CATALOG["brutal-walrus"], brutalWalrus);
  assert.ok((NORTH_COAST_KINDS as readonly string[]).includes("brutal-walrus")); assert.ok(REGIONAL_CREATURE_KINDS.includes("brutal-walrus"));
  for (const theme of ["basalt", "marsh", "desert", "glacial", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("brutal-walrus"), theme);
});

test("o saque: presa de morsa e gordura de morsa", () => {
  assert.deepEqual(brutalWalrus.loot, [{ item: "Presa de Morsa", chance: .5 }, { item: "Gordura de Morsa", chance: .7 }]);
  assert.deepEqual(rollCreatureLoot("brutal-walrus", "w:1"), rollCreatureLoot("brutal-walrus", "w:1"));
  let presa = 0, gordura = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("brutal-walrus", "w:" + i); if (loot.includes("Presa de Morsa")) presa++; if (loot.includes("Gordura de Morsa")) gordura++; }
  assert.ok(presa > 340 && presa < 460, `presa ${presa}`); assert.ok(gordura > 500 && gordura < 620, `gordura ${gordura}`);
});

test("o jeito de andar: arrasta o corpo, vai direto e nunca foge", () => {
  const b = SPECIES_BEHAVIORS["brutal-walrus"];
  assert.equal(b.gait, "lumber"); assert.equal(b.pursuit, "direct"); assert.equal(b.cadence, .85); assert.equal(b.weave, .03);
  assert.equal(b.retreatAt, undefined);
  assert.equal(speciesRetreats("brutal-walrus", 1, 180), false);
  const hero = new Player(); hero.x = 0; hero.y = 0;
  const walrus = new RegionalMonster("w", "brutal-walrus", 200, 0);
  for (let i = 0; i < 20; i++) walrus.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(walrus.x < 200 - 20 && walrus.x > 200 - 90, `avançou devagar: ${walrus.x}`);
});

test("o povoamento comum não a cria: o habitat é água, quem a coloca é o nascimento da margem", () => {
  for (let cx = -400; cx <= 400; cx += 3) for (let cy = -400; cy <= 400; cy += 3) for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) assert.notEqual(mob.kind, "brutal-walrus");
});

test("a margem: cada morsa nasce no Norte, em tundra ou neve que se pisa, a até três tiles do lago, dentro do próprio bloco", () => {
  assert.equal(NORTH_SHORE_CHANCE, .55); assert.equal(SHORE_LAKE_RADIUS, 3);
  assert.ok(all.length > 60, "há morsas de sobra para conferir: " + all.length);
  for (const { cx, cy, mobs } of all) {
    assert.equal(mobs.length, 1, "um encontro por bloco");
    for (const mob of mobs) {
      const tx = Math.floor(mob.x / TILE_SIZE), ty = Math.floor(mob.y / TILE_SIZE);
      assert.equal(Math.floor(tx / CHUNK_TILES), cx); assert.equal(Math.floor(ty / CHUNK_TILES), cy, "dentro do próprio bloco");
      assert.equal(getWorldRegion(tx, ty), "north"); assert.equal(protectedSurfaceTile(tx, ty), false);
      assert.equal(canWalkOnSeed(mob.x, mob.y, SEED), true, "em chão transitável");
      assert.ok(["tundra", "snowfield"].includes(getTile(tx, ty, SEED).biome), `${cx},${cy}`);
      assert.equal(nearFrozenLake(tx, ty, SEED), true, "perto da água");
      assert.ok((NORTH_COAST_KINDS as readonly string[]).includes(mob.kind));
    }
  }
});

test("nearFrozenLake mede em quadrado de três tiles em volta", () => {
  const { mobs } = all[0]!, tx = Math.floor(mobs[0]!.x / TILE_SIZE), ty = Math.floor(mobs[0]!.y / TILE_SIZE);
  let lake: [number, number] | null = null;
  for (let dy = -SHORE_LAKE_RADIUS; dy <= SHORE_LAKE_RADIUS && !lake; dy++) for (let dx = -SHORE_LAKE_RADIUS; dx <= SHORE_LAKE_RADIUS && !lake; dx++) if (getTile(tx + dx, ty + dy, SEED).biome === "frozen-lake") lake = [dx, dy];
  assert.ok(lake, "há mesmo lago no raio");
  // um lugar bem longe de qualquer lago não conta
  assert.equal(nearFrozenLake(0, 0, SEED), false, "a vila não tem lago");
  // a borda do raio conta, e um tile além dela só conta se houver outro lago mais perto
  let farFromAny = 0;
  for (let x = -60; x < 60; x += 5) for (let y = -60; y < 60; y += 5) if (!nearFrozenLake(x, y, SEED)) farFromAny++;
  assert.ok(farFromAny > 100);
});

test("ids estáveis e únicos; o mesmo bloco dá a mesma morsa; outra semente muda o mundo; entradas inválidas não geram nada", () => {
  const flat = all.flatMap(item => item.mobs), ids = flat.map(m => m.id);
  assert.equal(new Set(ids).size, ids.length, "ids únicos");
  for (const { cx, cy, mobs } of all) assert.equal(mobs[0]!.id, `north-shore:${SEED}:${cx}:${cy}:0`);
  const view = (cx: number, cy: number, seed: number) => northShoreSpawns(cx, cy, seed).map(m => [m.id, m.kind, m.x, m.y].join("|")).join(";");
  for (const { cx, cy } of all.slice(0, 100)) assert.equal(view(cx, cy, SEED), view(cx, cy, SEED));
  const other = all.slice(0, 100).filter(({ cx, cy }) => view(cx, cy, SEED) !== view(cx, cy, 7)).length;
  assert.ok(other > 60, "com outra semente o mundo muda: " + other);
  for (const bad of [[Number.NaN, 0, SEED], [0, Number.POSITIVE_INFINITY, SEED], [1.5, 2, SEED], [20, 20, Number.NaN]] as const) assert.deepEqual(northShoreSpawns(...bad), []);
});

test("só o Norte tem morsa: nas outras regiões o gerador não cria nada, e a chance sorteada é respeitada", () => {
  let north = 0, elsewhere = 0, withLake = 0;
  for (let cx = -330; cx <= 330; cx += 3) for (let cy = -330; cy <= 330; cy += 3) {
    const mobs = northShoreSpawns(cx, cy, SEED), region = getWorldRegion(cx * 16 + 8, cy * 16 + 8);
    if (region === "north") north++; else { elsewhere++; assert.deepEqual(mobs, [], `bloco ${cx},${cy} fora do Norte`); }
    if (mobs.length) withLake++;
  }
  assert.ok(north > 500 && elsewhere > 3000, `varreu o Norte (${north}) e o resto (${elsewhere})`);
  assert.ok(withLake / north < NORTH_SHORE_CHANCE, `fração ${(withLake / north).toFixed(2)} abaixo do sorteio`);
  assert.ok(withLake > 20, "e há morsas de verdade: " + withLake);
});

test("o jogo usa: perto de um lago do Norte a simulação povoa a margem com a morsa", () => {
  const spot = all.find(item => item.mobs[0]!.kind === "brutal-walrus")!;
  const sim = new OfflineSimulation(SEED);
  sim.player.x = (spot.cx * CHUNK_TILES + 8) * TILE_SIZE; sim.player.y = (spot.cy * CHUNK_TILES + 8) * TILE_SIZE;
  sim.update(0.016, { x: 0, y: 0 }, false);
  assert.ok(spot.mobs.every(m => sim.slimes.has(m.id)), "a simulação criou a morsa do bloco do herói");
  assert.match(readFileSync("src/engine/OfflineSimulation.ts", "utf8"), /\.\.\.northShoreSpawns\(cx,cy,this\.seed\)/);
});

test("o desenho: olha para a esquerda e é registrado no desenho de criaturas", () => {
  assert.equal(NATURAL_FACING["brutal-walrus"], -1);
  assert.equal(mirrored({ kind: "brutal-walrus", hp: 1, facing: 1 }), true);
  assert.equal(mirrored({ kind: "brutal-walrus", hp: 1, facing: -1 }), false);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "brutal-walrus", hp: 180, id: "w", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 50);
  assert.ok(existsSync("src/render/creatures/north/walruses/brutalWalrus.ts"));
});

test("a passada das nadadeiras: parada fica no meio, andando as duas vão em sentidos opostos", () => {
  assert.ok(flipperSwing(1.3, 0, false) === 0 || Object.is(flipperSwing(1.3, 0, false), -0)); assert.ok(Math.abs(flipperSwing(1.3, 0, true)) === 0);
  for (const p of [.4, 1.3, 2.2]) { const near = flipperSwing(p, 1, false), far = flipperSwing(p, 1, true); assert.ok(Math.abs(near + far) < 1e-9, "opostas"); assert.ok(Math.abs(near - Math.sin(p)) < 1e-9); }
  assert.ok(Math.abs(flipperSwing(Math.PI / 2, .5, false) - .5) < 1e-9, "proporcional ao quanto anda");
});

test("o desenho muda com a passada, a investida das presas e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(pose({ moving: 0 }), pose({ moving: 1 }), "andando as nadadeiras se mexem");
  assert.notEqual(pose({ moving: 1 }, 1), pose({ moving: 1 }, 1.4), "o corpo sobe e desce");
  assert.notEqual(pose({ bite: 0 }), pose({ bite: 1 }), "a cabeça avança e as presas descem");
  assert.equal(pose({ wound: 0 }), pose({ wound: .35 }));
  assert.notEqual(pose({ wound: .36 }), pose({ wound: 0 }));
  assert.notEqual(pose({ wound: .9 }), pose({ wound: .5 }));
});

test("as presas descem no golpe: o ponto mais baixo do marfim passa mais fundo", () => {
  const lowestIvory = (bite: number): number => {
    let fill = "", max = -Infinity, current: number[] = [];
    const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => {
      if (name === "beginPath") current = [];
      if (name === "moveTo" || name === "lineTo") current.push(args[1] as number);
      if (name === "quadraticCurveTo") current.push(args[3] as number);
      if (name === "fill" && fill === CREATURE_PALETTE.accent) for (const y of current) max = Math.max(max, y);
      return undefined;
    }, set: (_t, name: string, value: string) => { if (name === "fillStyle") fill = value; return true; } });
    drawBrutalWalrus(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: 0, moving: 0, bite, wound: 0 });
    return max;
  };
  assert.ok(lowestIvory(1) >= lowestIvory(0) + 2.9 && lowestIvory(1) <= lowestIvory(0) + 3.1, `${lowestIvory(0)} -> ${lowestIvory(1)}`);
  assert.ok(lowestIvory(0) > -1 && lowestIvory(0) < 1, "as presas chegam quase ao nível do chão");
});

test("a pele é marrom-acinzentada com marfim claro, e o marfim é o ponto mais claro", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  const [r, g, b] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.base.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(r > g && g > b, "tom marrom");
  assert.ok(lum(CREATURE_PALETTE.accent) > 220, "marfim claro");
  assert.ok(lum(CREATURE_PALETTE.accent) > lum(CREATURE_PALETTE.light) + 25);
  assert.ok(lum(CREATURE_PALETTE.dark) < lum(CREATURE_PALETTE.base) - 40 && lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base) + 30);
});

test("o corpo é montado olhando para a direita e espelhado logo no começo", () => {
  const calls: Array<{ name: string; args: unknown[] }> = [];
  const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { calls.push({ name, args }); return undefined; }, set: () => true });
  drawBrutalWalrus(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: 0, moving: 0, bite: 0, wound: 0 });
  assert.equal(calls[0]!.name, "save");
  assert.deepEqual(calls[1], { name: "scale", args: [-1, 1] });
  assert.equal(calls.at(-1)!.name, "restore");
});

test("só nasce no bloco que passou no sorteio de 55 %", () => {
  for (const { cx, cy } of all) assert.ok(hash2(cx, cy, SEED + 32001) <= NORTH_SHORE_CHANCE, `${cx},${cy}`);
});

const record = (m: { moving?: number; wound?: number; bite?: number; phase?: number }): Array<{ name: string; args: unknown[] }> => {
  const calls: Array<{ name: string; args: unknown[] }> = [];
  const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { calls.push({ name, args }); return undefined; }, set: () => true });
  drawBrutalWalrus(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: m.phase ?? 0, moving: m.moving ?? 0, bite: m.bite ?? 0, wound: m.wound ?? 0 });
  return calls;
};

test("no golpe a cabeça avança quatro unidades; ao andar o corpo sobe e desce com a passada", () => {
  const headShift = (bite: number): number => (record({ bite }).filter(c => c.name === "translate")[1]!.args[0] as number);
  assert.equal(headShift(0), 0); assert.equal(headShift(1), 4); assert.equal(headShift(.5), 2);
  const bodyBob = (phase: number, moving: number): number => (record({ phase, moving }).filter(c => c.name === "translate")[0]!.args[1] as number);
  assert.ok(bodyBob(Math.PI, 1) < bodyBob(0, 1) - 1, "no auge da passada o corpo sobe mais de uma unidade");
  assert.ok(Math.abs(bodyBob(Math.PI, 0) - bodyBob(0, 0)) < 1e-9, "parada, a passada não mexe o corpo");
});

test("as cicatrizes crescem: três riscos acima de 35 % de ferimento, cinco acima de 60 %", () => {
  const strokes = (wound: number): number => record({ wound }).filter(c => c.name === "stroke").length;
  assert.equal(strokes(.36) - strokes(.3), 3); assert.equal(strokes(.61) - strokes(.6), 2);
});

test("a vida cheia da espécie é 180: com 110 ela já aparece ferida, com 180 não", () => {
  const draw = (hp: number): string => { const r = new Recorder(); renderRegionalCreature(r.ctx, { kind: "brutal-walrus", hp, id: "w", moving: 0, motionPhase: 0 }, 0, 0, 1); return r.metrics().signature; };
  assert.notEqual(draw(110), draw(180)); assert.equal(draw(180), draw(179.9 + .1));
});

test("o desenho usa a mesma vida cheia da ficha para medir o ferimento", () => {
  const src = readFileSync("src/render/creatures/north/walruses/brutalWalrus.ts", "utf8");
  assert.match(src, new RegExp(`const MAX_HP = ${brutalWalrus.maxHp};`));
  assert.match(src, /creatureMotion\(actor, "brutal-walrus", MAX_HP\)/);
});
