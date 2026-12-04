import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_FOLK_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { snowArcher } from "../../src/monsters/north/barbarians/snow-archer.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { CREATURE_PALETTE, drawSnowArcher, stride, drawPull } from "../../src/render/creatures/north/barbarians/snowArcher.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING } from "../../src/render/creatures/shared/facing.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Arqueiro Bárbaro (ADR 0210): o atirador dos povos do gelo; flecha de gelo a sete tiles que deixa o herói lento; mantém a distância e recua ferido. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
type Pose = { moving?: number; wound?: number; bite?: number; phase?: number };
const sig = (m: Pose, time = 1): string => { const r = new Recorder(); drawSnowArcher(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics().signature; };
const metrics = (m: Pose) => { const r = new Recorder(); drawSnowArcher(r.ctx, CREATURE_PALETTE, 1, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics(); };

test("a ficha: 105 de vida, golpe de 24, 95 de experiência, flecha de gelo a 7 tiles que deixa lento, só na neve profunda", () => {
  assert.equal(snowArcher.name, "Arqueiro Bárbaro");
  assert.equal(snowArcher.maxHp, 105); assert.equal(snowArcher.contactDamage, 24); assert.equal(snowArcher.experience, 95);
  assert.equal(snowArcher.region, "north"); assert.equal(snowArcher.special, "ice-arrow"); assert.equal(snowArcher.nature, "physical");
  assert.equal(snowArcher.range, 224, "sete tiles de 32 px"); assert.equal(snowArcher.speed, 64); assert.equal(snowArcher.interval, 1.8);
  assert.equal(snowArcher.status, "slow"); assert.equal(snowArcher.statusSeconds, 3); assert.deepEqual([...snowArcher.biomes], ["snowfield"]); assert.deepEqual(snowArcher.caveThemes, []);
  assert.equal(NORTH_MONSTERS["snow-archer"], snowArcher); assert.equal(CREATURE_CATALOG["snow-archer"], snowArcher);
  assert.deepEqual([...NORTH_FOLK_KINDS], ["eskimo-hunter", "eskimo-shaman", "snow-barbarian", "snow-berserker", "snow-archer"]); assert.ok(REGIONAL_CREATURE_KINDS.includes("snow-archer"));
  for (const theme of ["basalt", "marsh", "desert", "glacial", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("snow-archer"), theme);
});

test("o saque: flecha de gelo, pele de foca e, raramente, corda de tendão", () => {
  assert.deepEqual(snowArcher.loot, [{ item: "Flecha de Gelo", chance: .6 }, { item: "Pele de Foca", chance: .35 }, { item: "Corda de Tendão", chance: .15 }]);
  assert.deepEqual(rollCreatureLoot("snow-archer", "k:1"), rollCreatureLoot("snow-archer", "k:1"));
  let flecha = 0, pele = 0, corda = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("snow-archer", "k:" + i); if (loot.includes("Flecha de Gelo")) flecha++; if (loot.includes("Pele de Foca")) pele++; if (loot.includes("Corda de Tendão")) corda++; }
  assert.ok(flecha > 430 && flecha < 530, `flecha ${flecha}`); assert.ok(pele > 240 && pele < 320, `pele ${pele}`); assert.ok(corda > 85 && corda < 155, `corda ${corda}`);
});

test("o jeito de andar: caminha com cautela e recua com 35 % da vida ou menos", () => {
  const b = SPECIES_BEHAVIORS["snow-archer"];
  assert.equal(b.gait, "stride"); assert.equal(b.pursuit, "cautious"); assert.equal(b.cadence, 1.4); assert.equal(b.weave, .2); assert.equal(b.retreatAt, .35);
  assert.equal(speciesRetreats("snow-archer", 36, 105), true, "34,3 %");
  assert.equal(speciesRetreats("snow-archer", 37, 105), false, "35,2 %");
  assert.equal(speciesRetreats("snow-archer", 0, 105), false, "morto não foge");
});

test("mantém a distância para atirar; ferido, foge do herói", () => {
  const hero = new Player(); hero.x = 0; hero.y = 0;
  const near = new RegionalMonster("near", "snow-archer", 200, 0);
  for (let i = 0; i < 80; i++) near.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(near.x > 60 && near.x < 200, `parou a distância de tiro, em ${near.x}`);
  const flee = new RegionalMonster("flee", "snow-archer", 100, 0); flee.hp = 20;
  for (let i = 0; i < 20; i++) flee.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(flee.x > 100 + 20, "afastou-se do herói");
});

test("a flecha de gelo acerta de longe com 75 % do golpe (18), deixa o herói lento por 3 s e a parede segura a flecha", () => {
  const hero = new Player(); hero.x = 0; hero.y = 0; const hp0 = hero.hp;
  assert.equal(hero.movementMultiplier, 1);
  const a = new RegionalMonster("shoot", "snow-archer", 200, 0);
  for (let i = 0; i < 60 && hero.hp === hp0; i++) a.update(1 / 20, hero, OPEN, 0, false);
  assert.equal(hp0 - hero.hp, 18, "75 % de 24");
  assert.ok(Math.abs(hero.movementMultiplier - .58) < 1e-9, "lento");
  assert.ok(hero.debuffs.slow > 2.5 && hero.debuffs.slow <= 3, `lento por ${hero.debuffs.slow} s`);
  const far = new Player(); far.x = 0; far.y = 0; const g = new RegionalMonster("far", "snow-archer", 229, 0);
  for (let i = 0; i < 1; i++) g.update(1 / 20, far, OPEN, 0, false);
  assert.equal(far.hp, hp0, "fora dos sete tiles a flecha não alcança");
  const wall = new Player(); wall.x = 0; wall.y = 0; const w = new RegionalMonster("wall", "snow-archer", 200, 0);
  const blocked = { canMove: (x: number) => x < 60 || x > 90, speedAt: () => 1 };
  for (let i = 0; i < 40; i++) w.update(1 / 20, wall, blocked, 0, false);
  assert.equal(wall.hp, hp0, "a parede segura a flecha");
});

test("nasce só na neve profunda do Norte", () => {
  let seen = 0;
  for (let cx = -400; cx <= 400; cx += 2) for (let cy = -400; cy <= 400; cy += 2) for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
    if (mob.kind !== "snow-archer") continue;
    seen++;
    const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
    assert.equal(getWorldRegion(tx, ty), "north"); assert.equal(getBiomeAt(tx, ty, SEED), "snowfield", `${cx},${cy}`);
  }
  assert.ok(seen >= 3, `viu ${seen} arqueiros no mapa de amostra`);
});

test("o desenho é de frente (não está na tabela de perfil) e é registrado no desenho de criaturas", () => {
  assert.equal((NATURAL_FACING as Record<string, number>)["snow-archer"], undefined);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "snow-archer", hp: 105, id: "e", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 150);
});

test("a passada e a puxada da corda vêm direto do movimento", () => {
  assert.equal(stride({ phase: 1.2, moving: 0 }), 0);
  assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: 1 }) - 1) < 1e-9);
  assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: .4 }) - .4) < 1e-9);
  assert.equal(drawPull({ bite: 0 }), 0); assert.equal(drawPull({ bite: .7 }), .7);
});

test("o desenho muda com a passada, a puxada da corda e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }), "as botas se alternam");
  assert.notEqual(sig({ phase: 1.2 }), sig({ phase: 2.5 }), "a fase da passada muda o desenho");
  assert.notEqual(sig({ bite: 0 }), sig({ bite: 1 }), "a mão da corda sobe ao queixo e o arco se curva");
  assert.notEqual(sig({ bite: .3 }), sig({ bite: .6 }), "a puxada é gradual");
  assert.equal(sig({ wound: 0 }), sig({ wound: .35 }));
  assert.notEqual(sig({ wound: .36 }), sig({ wound: 0 }));
  assert.notEqual(sig({ wound: .9 }), sig({ wound: .5 }));
  assert.notEqual(sig({ moving: 1 }, 1), sig({ moving: 1 }, 1.2), "o hálito e a respiração mudam com o tempo");
});

test("a contagem de operações do desenho está fixa (parado, andando e ferido)", () => {
  const row = (m: Pose): number[] => { const x = metrics(m); return [x.paintOps, x.fills, x.strokes, x.gradients, x.curves, x.colors]; };
  assert.deepEqual(row({ moving: 0, bite: 0, wound: 0 }), [153, 28, 125, 6, 93, 28]);
  assert.deepEqual(row({ moving: 1, bite: 0, wound: 0 }), [156, 31, 125, 6, 96, 29], "andando acrescenta o hálito");
  assert.deepEqual(row({ moving: 0, bite: 1, wound: 0 }), [153, 28, 125, 6, 93, 28], "puxar a corda move as peças mas não acrescenta traços");
  assert.deepEqual(row({ moving: 0, bite: 0, wound: .4 }), [156, 28, 128, 6, 93, 29], "ferido acrescenta cortes");
});

test("o hálito aparece com pouco movimento (a partir de 0,1) e o arqueiro calmo pisca de vez em quando", () => {
  const ops = (moving: number): number => metrics({ moving, bite: 0, wound: 0 }).paintOps;
  assert.equal(ops(.3), ops(1), "com 0,3 o hálito já sai"); assert.equal(ops(.05), ops(0), "quase parado, sem hálito"); assert.ok(ops(.3) > ops(.05));
  const at = (time: number): number => { const r = new Recorder(); drawSnowArcher(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: 0, moving: 0, bite: 0, wound: 0 }); return r.metrics().paintOps; };
  const blinkTime = (Math.PI / 2 - 2.1) / .8 + (2 * Math.PI) / .8;
  assert.ok(Math.sin(blinkTime * .8 + .3 * 7) > .985);
  assert.ok(at(blinkTime) < at(blinkTime + 1.5), "piscando, o olho é um traço só");
  assert.equal(at(blinkTime + .2), at(blinkTime), "0,2 s depois (seno 0,987) ainda pisca"); assert.equal(at(blinkTime + .24), at(blinkTime + 1.5), "0,24 s depois (seno 0,982) já abriu");
});

test("as assinaturas do desenho estão fixas (qualquer mudança no traço precisa de decisão e de olho)", () => {
  assert.equal(sig({ moving: 0, bite: 0, wound: 0 }), "93d2f784");
  assert.equal(sig({ moving: 1, bite: 0, wound: 0 }), "410dd755");
  assert.equal(sig({ moving: 0, bite: 0, wound: .4 }), "487d64cb");
  assert.equal(sig({ moving: 0, bite: 1, wound: 0 }), "1f22e738");
  assert.equal(sig({ moving: .6, bite: 1, wound: .8 }), "b98271f1");
});

test("o ferimento vem da vida da ficha (105): os cortes aparecem com 68 de vida e não com 69", () => {
  const ops = (hp: number): number => { const r = new Recorder(); renderRegionalCreature(r.ctx, { kind: "snow-archer", hp, id: "w", moving: 0, motionPhase: 0 }, 0, 0, 1); return r.metrics().paintOps; };
  assert.equal(ops(68) - ops(69), 3, "68 de 105 já passa de 35 % de ferimento: aparecem os três cortes; 69 ainda não");
});

test("o capuz é de pele escura com pelo branco, a flecha é de gelo azul e tudo cabe sob a barra de vida em repouso", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.accent) > 220, "pelo branco");
  assert.ok(lum(CREATURE_PALETTE.base) < 120 && lum(CREATURE_PALETTE.base) > 50, "couro cru");
  assert.ok(lum(CREATURE_PALETTE.dark) < lum(CREATURE_PALETTE.base) && lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base));
  const [r, , bl] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.extra.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(bl > r + 60, "gelo azul");
  const top = (bite: number): number => { let min = 0; const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { if ((name === "moveTo" || name === "lineTo") && typeof args[1] === "number") min = Math.min(min, args[1]); return undefined; }, set: () => true }); drawSnowArcher(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: 0, moving: 0, bite, wound: 0 }); return min; };
  assert.ok(top(0) > -66 && top(1) > -66, "as orelhas do capuz e o arco cabem sob a barra de vida");
});

test("a arte mora na pasta da região e da espécie, sem importar outra região", () => {
  for (const file of ["src/monsters/north/barbarians/snow-archer.ts", "src/render/creatures/north/barbarians/snowArcher.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/creatures\/(center|south|east|west)\//.test(readFileSync("src/render/creatures/north/barbarians/snowArcher.ts", "utf8")));
});
