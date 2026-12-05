import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_COMMON_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { snowHare } from "../../src/monsters/north/hares/snow-hare.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { drawSnowHare, CREATURE_PALETTE, SNOW_HARE_BODY } from "../../src/render/creatures/north/hares/snowHare.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING, mirrored } from "../../src/render/creatures/shared/facing.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { CHUNK_TILES } from "../../src/world/terrain.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Lebre da Neve (ADR 0189): a presa mais fraca do Norte, que anda aos saltos e foge cedo. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
const sig = (draw: (c: CanvasRenderingContext2D) => void): string => { const r = new Recorder(); draw(r.ctx); return r.metrics().signature; };
const body = (m: { moving?: number; wound?: number; bite?: number; phase?: number }): string =>
  sig(c => drawSnowHare(c, CREATURE_PALETTE, 1, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }));

test("a ficha: 30 de vida, golpe de 5, 12 de experiência, só na neve do Norte e nunca em caverna", () => {
  assert.equal(snowHare.name, "Lebre da Neve");
  assert.equal(snowHare.maxHp, 30); assert.equal(snowHare.contactDamage, 5); assert.equal(snowHare.experience, 12);
  assert.equal(snowHare.region, "north"); assert.equal(snowHare.special, "none"); assert.equal(snowHare.status, null);
  assert.deepEqual([...snowHare.biomes].sort(), ["snowfield", "tundra"]);
  assert.deepEqual(snowHare.caveThemes, []);
  assert.equal(NORTH_MONSTERS["snow-hare"], snowHare);
  assert.equal(CREATURE_CATALOG["snow-hare"], snowHare);
  assert.deepEqual([...NORTH_COMMON_KINDS], ["snow-hare", "arctic-fox", "blizzard-crow"]);
  assert.ok(REGIONAL_CREATURE_KINDS.includes("snow-hare"));
  for (const theme of ["basalt", "marsh", "desert", "glacial", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("snow-hare"), theme);
});

test("o saque: pelo branco e carne de lebre, sorteados sempre do mesmo jeito para o mesmo bicho", () => {
  assert.deepEqual(snowHare.loot, [{ item: "Pelo Branco", chance: .6 }, { item: "Carne de Lebre", chance: .45 }]);
  assert.deepEqual(rollCreatureLoot("snow-hare", "hare:1"), rollCreatureLoot("snow-hare", "hare:1"));
  const drops = new Set<string>(); let any = 0;
  for (let i = 0; i < 400; i++) { const loot = rollCreatureLoot("snow-hare", "hare:" + i); loot.forEach(x => drops.add(x)); if (loot.length) any++; }
  assert.deepEqual([...drops].sort(), ["Carne de Lebre", "Pelo Branco"]);
  assert.ok(any > 200 && any < 400, "mais da metade deixa algo, mas nem todas");
});

test("o jeito de andar: saltos, cautela e fuga com 60 % da vida ou menos", () => {
  const b = SPECIES_BEHAVIORS["snow-hare"];
  assert.equal(b.gait, "hop"); assert.equal(b.pursuit, "cautious"); assert.equal(b.retreatAt, .6);
  assert.equal(speciesRetreats("snow-hare", 18, 30), true, "exatamente 60 %");
  assert.equal(speciesRetreats("snow-hare", 19, 30), false, "63 %");
  assert.equal(speciesRetreats("snow-hare", 0, 30), false, "morta não foge");
  assert.equal(speciesRetreats("snow-hare", 10, 0), false);
  assert.equal(speciesRetreats("snow-hare", NaN, 30), false);
});

test("ferida, ela foge do herói; inteira, ela se aproxima dele", () => {
  const hero = new Player(); hero.x = 0; hero.y = 0;
  const flee = new RegionalMonster("flee", "snow-hare", 100, 0); flee.hp = 10;
  for (let i = 0; i < 20; i++) flee.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(flee.x > 100 + 20, "afastou-se do herói");
  const chase = new RegionalMonster("chase", "snow-hare", 100, 0);
  for (let i = 0; i < 20; i++) chase.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(chase.x < 100 - 10, "chegou mais perto");
});

test("nasce na tundra e no campo de neve do Norte, e só ali", () => {
  let seen = 0;
  for (let cx = -400; cx <= 400; cx += 3) for (let cy = -400; cy <= 400; cy += 3) {
    for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
      if (mob.kind !== "snow-hare") continue;
      seen++;
      const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
      assert.equal(getWorldRegion(tx, ty), "north");
      assert.ok(["tundra", "snowfield"].includes(getBiomeAt(tx, ty, SEED)), `${cx},${cy}`);
    }
  }
  assert.ok(seen >= 3, `viu ${seen} lebres no mapa de amostra`);
  assert.ok(CHUNK_TILES > 0);
});

test("o desenho: olha para a esquerda como as outras de perfil, e é registrado no desenho de criaturas", () => {
  assert.equal(NATURAL_FACING["snow-hare"], -1);
  assert.equal(mirrored({ kind: "snow-hare", hp: 1, facing: 1 }), true);
  assert.equal(mirrored({ kind: "snow-hare", hp: 1, facing: -1 }), false);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "snow-hare", hp: 30, id: "h", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 50);
});

test("o desenho muda com a passada, a mordida e o ferimento, mas o ferimento leve não aparece", () => {
  const still = body({ moving: 0 }), run = body({ moving: 1 });
  assert.notEqual(still, run, "correndo, as orelhas deitam e as patas se esticam");
  assert.notEqual(body({ phase: 0 }), body({ phase: 2 }), "a fase da passada mexe as patas");
  assert.notEqual(body({ bite: 0 }), body({ bite: 1 }), "a boca abre");
  assert.equal(body({ wound: 0 }), body({ wound: .35 }), "até 35 % de ferida não aparece");
  assert.notEqual(body({ wound: .36 }), body({ wound: 0 }), "arranhões a partir daí");
  assert.notEqual(body({ wound: .9 }), body({ wound: .5 }), "e mais fundos conforme piora");
});

/** Grava cada chamada do desenho com seus números, para olhar a geometria (a mais alta ponta e a ordem dos giros). */
function trace(m: { moving: number }, time = 1): Array<{ name: string; args: number[] }> {
  const out: Array<{ name: string; args: number[] }> = [];
  const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { out.push({ name, args: args.filter((a): a is number => typeof a === "number") }); return undefined; }, set: () => true });
  drawSnowHare(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, time, { seed: .3, phase: 1.4, moving: m.moving, bite: 0, wound: 0 });
  return out;
}
const topmost = (calls: Array<{ name: string; args: number[] }>): number => Math.min(...calls.filter(c => ["moveTo", "lineTo", "quadraticCurveTo", "bezierCurveTo"].includes(c.name)).flatMap(c => c.args.filter((_, i) => i % 2 === 1)));

test("as orelhas se deitam para trás quando ela corre, e o corpo é espelhado primeiro", () => {
  const calls = trace({ moving: 0 });
  assert.deepEqual(calls.find(c => c.name === "scale")?.args, [-1, 1], "montada olhando para a direita e espelhada");
  assert.ok(topmost(trace({ moving: 0 })) < topmost(trace({ moving: 1 })) - 4, "parada, a ponta da orelha fica bem mais alta");
  assert.ok(topmost(trace({ moving: 0 })) < -34, "a orelha é comprida: passa de 34 acima do chão");
});

test("a lebre respira e mexe as orelhas com o tempo, mesmo parada", () => {
  const at = (t: number): string => sig(c => drawSnowHare(c, CREATURE_PALETTE, t, { seed: .3, phase: 0, moving: 0, bite: 0, wound: 0 }));
  assert.notEqual(at(1), at(1.6));
  assert.equal(at(1), at(1), "e o mesmo instante sai sempre igual");
});

test("a pelagem é de inverno: branca e clara, com sombra azulada e orelha rosada", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114); };
  assert.ok(lum(CREATURE_PALETTE.base) > 215 && lum(CREATURE_PALETTE.light) > 245);
  assert.ok(lum(CREATURE_PALETTE.dark) < 190 && lum(CREATURE_PALETTE.dark) < lum(CREATURE_PALETTE.base) - 40, "há sombra para dar volume");
  const [r, , b] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.dark.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(b > r, "a sombra é azulada");
  const [ar, ag] = [1, 3].map(i => parseInt(CREATURE_PALETTE.accent.slice(i, i + 2), 16)) as [number, number];
  assert.ok(ar > ag + 40, "o rosa da orelha e do nariz");
});

test("o corpo é de dorso alto, com pernas de trás maiores que as da frente", () => {
  const t = SNOW_HARE_BODY.torso;
  assert.ok(t.back < t.withers, "o dorso (mais negativo = mais alto) passa da cernelha");
  assert.ok(SNOW_HARE_BODY.rearLeg.upper + SNOW_HARE_BODY.rearLeg.lower > SNOW_HARE_BODY.frontLeg.upper + SNOW_HARE_BODY.frontLeg.lower + 4);
  assert.ok(t.front - t.rear < 30, "é um bicho pequeno");
});

test("a arte mora na pasta da região e da espécie", () => {
  for (const file of ["src/monsters/north/hares/snow-hare.ts", "src/render/creatures/north/hares/snowHare.ts"]) assert.ok(existsSync(file), file);
  const painter = readFileSync("src/render/creatures/north/hares/snowHare.ts", "utf8");
  assert.ok(!/from "\.\.\/\.\.\/\.\.\/\.\.\/(center|south|east|west)/.test(painter) && !/creatures\/(center|south|east|west)\//.test(painter), "o desenho do Norte não importa o de outra região");
});
