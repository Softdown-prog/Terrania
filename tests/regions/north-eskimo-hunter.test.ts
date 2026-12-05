import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_FOLK_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { eskimoHunter } from "../../src/monsters/north/eskimos/eskimo-hunter.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { CREATURE_PALETTE, drawEskimoHunter, stride, throwWind } from "../../src/render/creatures/north/eskimos/eskimoHunter.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING } from "../../src/render/creatures/shared/facing.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Esquimó Caçador (ADR 0204): o primeiro dos povos do gelo; arremessa uma lança de osso a seis tiles e recua ferido. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
type Pose = { moving?: number; wound?: number; bite?: number; phase?: number };
const sig = (m: Pose, time = 1): string => { const r = new Recorder(); drawEskimoHunter(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics().signature; };
const metrics = (m: Pose) => { const r = new Recorder(); drawEskimoHunter(r.ctx, CREATURE_PALETTE, 1, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics(); };

test("a ficha: 110 de vida, golpe de 20, 80 de experiência, lança de osso a 6 tiles, só na neve profunda", () => {
  assert.equal(eskimoHunter.name, "Esquimó Caçador");
  assert.equal(eskimoHunter.maxHp, 110); assert.equal(eskimoHunter.contactDamage, 20); assert.equal(eskimoHunter.experience, 80);
  assert.equal(eskimoHunter.region, "north"); assert.equal(eskimoHunter.special, "bone-spear"); assert.equal(eskimoHunter.nature, "physical");
  assert.equal(eskimoHunter.range, 192, "seis tiles de 32"); assert.equal(eskimoHunter.speed, 66); assert.equal(eskimoHunter.interval, 1.7);
  assert.equal(eskimoHunter.status, null); assert.deepEqual([...eskimoHunter.biomes], ["snowfield"]); assert.deepEqual(eskimoHunter.caveThemes, []);
  assert.equal(NORTH_MONSTERS["eskimo-hunter"], eskimoHunter); assert.equal(CREATURE_CATALOG["eskimo-hunter"], eskimoHunter);
  assert.deepEqual([...NORTH_FOLK_KINDS], ["eskimo-hunter", "eskimo-shaman", "snow-barbarian", "snow-berserker", "snow-archer"]); assert.ok(REGIONAL_CREATURE_KINDS.includes("eskimo-hunter"));
  for (const theme of ["basalt", "marsh", "desert", "glacial", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("eskimo-hunter"), theme);
});

test("o saque: lança de osso, pele de foca e, raramente, anzol de osso", () => {
  assert.deepEqual(eskimoHunter.loot, [{ item: "Lança de Osso", chance: .55 }, { item: "Pele de Foca", chance: .4 }, { item: "Anzol de Osso", chance: .12 }]);
  assert.deepEqual(rollCreatureLoot("eskimo-hunter", "h:1"), rollCreatureLoot("eskimo-hunter", "h:1"));
  let lanca = 0, pele = 0, anzol = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("eskimo-hunter", "h:" + i); if (loot.includes("Lança de Osso")) lanca++; if (loot.includes("Pele de Foca")) pele++; if (loot.includes("Anzol de Osso")) anzol++; }
  assert.ok(lanca > 400 && lanca < 480, `lança ${lanca}`); assert.ok(pele > 280 && pele < 360, `pele ${pele}`); assert.ok(anzol > 60 && anzol < 130, `anzol ${anzol}`);
});

test("o jeito de andar: caminha com cautela e recua com 40 % da vida ou menos", () => {
  const b = SPECIES_BEHAVIORS["eskimo-hunter"];
  assert.equal(b.gait, "stride"); assert.equal(b.pursuit, "cautious"); assert.equal(b.cadence, 1.45); assert.equal(b.weave, .24); assert.equal(b.retreatAt, .4);
  assert.equal(speciesRetreats("eskimo-hunter", 44, 110), true, "exatamente 40 %");
  assert.equal(speciesRetreats("eskimo-hunter", 45, 110), false, "40,9 %");
  assert.equal(speciesRetreats("eskimo-hunter", 0, 110), false, "morto não foge");
});

test("mantém a distância para arremessar; ferido, foge do herói", () => {
  const hero = new Player(); hero.x = 0; hero.y = 0;
  const near = new RegionalMonster("near", "eskimo-hunter", 150, 0);
  for (let i = 0; i < 60; i++) near.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(near.x > 60 && near.x < 150, `parou a distância de arremesso, em ${near.x}`);
  const flee = new RegionalMonster("flee", "eskimo-hunter", 100, 0); flee.hp = 20;
  for (let i = 0; i < 20; i++) flee.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(flee.x > 100 + 20, "afastou-se do herói");
});

test("arremessa a lança de longe, com 75 % do golpe (e só com a mira livre)", () => {
  const hero = new Player(); hero.x = 0; hero.y = 0; const hp0 = hero.hp;
  const h = new RegionalMonster("shoot", "eskimo-hunter", 150, 0);
  for (let i = 0; i < 40 && hero.hp === hp0; i++) h.update(1 / 20, hero, OPEN, 0, false);
  assert.equal(hp0 - hero.hp, 15, "75 % de 20");
  const far = new Player(); far.x = 0; far.y = 0; const g = new RegionalMonster("far", "eskimo-hunter", 230, 0);
  for (let i = 0; i < 3; i++) g.update(1 / 20, far, { canMove: () => true, speedAt: () => 1 }, 0, false);
  assert.equal(far.hp, hp0, "fora dos seis tiles a lança não alcança");
  const wall = new Player(); wall.x = 0; wall.y = 0; const w = new RegionalMonster("wall", "eskimo-hunter", 150, 0);
  const blocked = { canMove: (x: number) => x < 60 || x > 90, speedAt: () => 1 };
  for (let i = 0; i < 40; i++) w.update(1 / 20, wall, blocked, 0, false);
  assert.equal(wall.hp, hp0, "a parede segura a lança");
});

test("nasce só na neve profunda do Norte", () => {
  let seen = 0;
  for (let cx = -400; cx <= 400; cx += 2) for (let cy = -400; cy <= 400; cy += 2) for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
    if (mob.kind !== "eskimo-hunter") continue;
    seen++;
    const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
    assert.equal(getWorldRegion(tx, ty), "north"); assert.equal(getBiomeAt(tx, ty, SEED), "snowfield", `${cx},${cy}`);
  }
  assert.ok(seen >= 3, `viu ${seen} esquimós no mapa de amostra`);
});

test("o desenho é de frente (não está na tabela de perfil) e é registrado no desenho de criaturas", () => {
  assert.equal((NATURAL_FACING as Record<string, number>)["eskimo-hunter"], undefined);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "eskimo-hunter", hp: 110, id: "e", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 150);
});

test("a passada e o preparo do arremesso vêm direto do movimento", () => {
  assert.equal(stride({ phase: 1.2, moving: 0 }), 0);
  assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: 1 }) - 1) < 1e-9);
  assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: .4 }) - .4) < 1e-9);
  assert.equal(throwWind({ bite: 0 }), 0); assert.equal(throwWind({ bite: .7 }), .7);
});

test("o desenho muda com a passada, o preparo do arremesso e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }), "as botas se alternam");
  assert.notEqual(sig({ phase: 1.2 }), sig({ phase: 2.5 }), "a fase da passada muda o desenho");
  assert.notEqual(sig({ bite: 0 }), sig({ bite: 1 }), "o braço recua e a lança se inclina");
  assert.equal(sig({ wound: 0 }), sig({ wound: .35 }));
  assert.notEqual(sig({ wound: .36 }), sig({ wound: 0 }));
  assert.notEqual(sig({ wound: .9 }), sig({ wound: .5 }));
  assert.notEqual(sig({ moving: 1 }, 1), sig({ moving: 1 }, 1.2), "o hálito e a respiração mudam com o tempo");
});

test("a contagem de operações do desenho está fixa (parado, andando e ferido)", () => {
  const row = (m: Pose): number[] => { const x = metrics(m); return [x.paintOps, x.fills, x.strokes, x.gradients, x.curves, x.colors]; };
  assert.deepEqual(row({ moving: 0, bite: 0, wound: 0 }), [145, 37, 108, 6, 99, 26]);
  assert.deepEqual(row({ moving: 1, bite: 0, wound: 0 }), [148, 40, 108, 6, 102, 26], "andando acrescenta o hálito");
  assert.deepEqual(row({ moving: 0, bite: 0, wound: 1 }), [149, 37, 112, 6, 99, 27], "ferido acrescenta cortes");
});

test("as assinaturas do desenho estão fixas (qualquer mudança no traço precisa de decisão e de olho)", () => {
  assert.equal(sig({ moving: 0, bite: 0, wound: 0 }), "edfd211f");
  assert.equal(sig({ moving: 1, bite: 0, wound: 0 }), "f82bd48c");
  assert.equal(sig({ moving: 0, bite: 0, wound: 1 }), "fb7eacad");
  assert.equal(sig({ moving: .6, bite: 1, wound: 0 }), "c1182fff");
});

test("a lança tem ponta de osso e é pintada acima da mão; a parca é de couro com pele branca", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.accent) > 220, "pele branca");
  assert.ok(lum(CREATURE_PALETTE.base) < 120 && lum(CREATURE_PALETTE.base) > 50, "couro");
  assert.ok(lum(CREATURE_PALETTE.dark) < lum(CREATURE_PALETTE.base) && lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base));
  const [r, , bl] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.extra.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(bl > r + 20, "remendo azul");
  const top = (bite: number): number => { let min = 0; const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { if ((name === "moveTo" || name === "lineTo") && typeof args[1] === "number") min = Math.min(min, args[1]); return undefined; }, set: () => true }); drawEskimoHunter(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: 0, moving: 0, bite, wound: 0 }); return min; };
  assert.ok(top(0) > -66, "a lança cabe sob a barra de vida");
});

test("a arte mora na pasta da região e da espécie, sem importar outra região", () => {
  for (const file of ["src/monsters/north/eskimos/eskimo-hunter.ts", "src/render/creatures/north/eskimos/eskimoHunter.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/creatures\/(center|south|east|west)\//.test(readFileSync("src/render/creatures/north/eskimos/eskimoHunter.ts", "utf8")));
});
