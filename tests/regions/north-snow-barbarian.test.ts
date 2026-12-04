import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_FOLK_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats, pursuitStep } from "../../src/monsters/behavior.ts";
import { snowBarbarian, snowBarbarianCharge, CHARGE_FROM, CHARGE_BOOST, AXE_PUSH } from "../../src/monsters/north/barbarians/snow-barbarian.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { CREATURE_PALETTE, drawSnowBarbarian, stride, swingWind } from "../../src/render/creatures/north/barbarians/snowBarbarian.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING } from "../../src/render/creatures/shared/facing.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Bárbaro da Neve (ADR 0207): corre contra o herói com a investida e racha com o machado de gelo, empurrando-o; nunca foge. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
type Pose = { moving?: number; wound?: number; bite?: number; phase?: number };
const sig = (m: Pose, time = 1): string => { const r = new Recorder(); drawSnowBarbarian(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics().signature; };
const metrics = (m: Pose) => { const r = new Recorder(); drawSnowBarbarian(r.ctx, CREATURE_PALETTE, 1, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics(); };

test("a ficha: 170 de vida, golpe de 24, 100 de experiência, machado de gelo corpo a corpo, só na neve profunda", () => {
  assert.equal(snowBarbarian.name, "Bárbaro da Neve");
  assert.equal(snowBarbarian.maxHp, 170); assert.equal(snowBarbarian.contactDamage, 24); assert.equal(snowBarbarian.experience, 100);
  assert.equal(snowBarbarian.region, "north"); assert.equal(snowBarbarian.special, "ice-axe"); assert.equal(snowBarbarian.nature, "physical");
  assert.equal(snowBarbarian.range, 30); assert.equal(snowBarbarian.speed, 70); assert.equal(snowBarbarian.interval, 1.3);
  assert.equal(snowBarbarian.status, null); assert.deepEqual([...snowBarbarian.biomes], ["snowfield"]); assert.deepEqual(snowBarbarian.caveThemes, []);
  assert.equal(NORTH_MONSTERS["snow-barbarian"], snowBarbarian); assert.equal(CREATURE_CATALOG["snow-barbarian"], snowBarbarian);
  assert.deepEqual([...NORTH_FOLK_KINDS], ["eskimo-hunter", "eskimo-shaman", "snow-barbarian", "snow-berserker", "snow-archer"]); assert.ok(REGIONAL_CREATURE_KINDS.includes("snow-barbarian"));
  for (const theme of ["basalt", "marsh", "desert", "glacial", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("snow-barbarian"), theme);
});

test("o saque: machado de gelo, pele de foca e carne gorda", () => {
  assert.deepEqual(snowBarbarian.loot, [{ item: "Machado de Gelo", chance: .45 }, { item: "Pele de Foca", chance: .35 }, { item: "Carne Gorda", chance: .3 }]);
  assert.deepEqual(rollCreatureLoot("snow-barbarian", "b:1"), rollCreatureLoot("snow-barbarian", "b:1"));
  let machado = 0, pele = 0, carne = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("snow-barbarian", "b:" + i); if (loot.includes("Machado de Gelo")) machado++; if (loot.includes("Pele de Foca")) pele++; if (loot.includes("Carne Gorda")) carne++; }
  assert.ok(machado > 310 && machado < 410, `machado ${machado}`); assert.ok(pele > 230 && pele < 330, `pele ${pele}`); assert.ok(carne > 190 && carne < 290, `carne ${carne}`);
});

test("o jeito de andar: pesado, de investida e sem recuo (luta até a morte)", () => {
  const b = SPECIES_BEHAVIORS["snow-barbarian"];
  assert.equal(b.gait, "stomp"); assert.equal(b.pursuit, "rush"); assert.equal(b.cadence, 1.1); assert.equal(b.weave, .1); assert.equal(b.retreatAt, undefined);
  assert.equal(speciesRetreats("snow-barbarian", 1, 170), false, "quase morto ainda não foge");
});

test("a investida: 30 % mais veloz acima de 70 px do herói, passo normal de perto; no jogo ele cobre mais chão que o mesmo passo sem investida", () => {
  assert.equal(CHARGE_FROM, 70); assert.equal(CHARGE_BOOST, 1.3);
  assert.equal(snowBarbarianCharge(70.01), 1.3); assert.equal(snowBarbarianCharge(70), 1); assert.equal(snowBarbarianCharge(10), 1);
  const hero = new Player(); hero.x = 0; hero.y = 0;
  const far = new RegionalMonster("far", "snow-barbarian", 200, 0);
  far.update(1 / 20, hero, OPEN, 0, false); const step = 200 - far.x;
  const expected = 70 * 1.3 * (1 / 20) * pursuitStep("snow-barbarian", 0, -200, 0, 200).pace;
  assert.ok(step > 70 * (1 / 20) * .9 && Math.abs(step - expected) < expected * .35, `passo ${step} perto de ${expected}`);
  const near = new RegionalMonster("near", "snow-barbarian", 60, 0);
  near.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(60 - near.x < step, "de perto o passo é menor que o da investida");
});

test("a machadada: 24 de dano e empurra o herói 22 px para trás", () => {
  assert.equal(AXE_PUSH, 22);
  const hero = new Player(); hero.x = 0; hero.y = 0; const hp0 = hero.hp;
  const b = new RegionalMonster("hit", "snow-barbarian", 20, 0);
  for (let i = 0; i < 60 && hero.hp === hp0; i++) b.update(1 / 20, hero, OPEN, 0, false);
  assert.equal(hp0 - hero.hp, 24, "golpe inteiro de perto");
  const control = new Player(); control.x = 0; control.y = 0; control.takeDamage(24, 20, 0); // o mesmo golpe, sem o empurrão do machado
  assert.ok(control.x - hero.x > 15, `o machado empurra além do tranco comum (${hero.x} contra ${control.x})`);
  const wall = new Player(); wall.x = 0; wall.y = 0; const w = new RegionalMonster("w", "snow-barbarian", 20, 0);
  const closed = { canMove: (px: number) => px >= -2, speedAt: () => 1 };
  for (let i = 0; i < 60 && wall.hp === hp0; i++) w.update(1 / 20, wall, closed, 0, false);
  assert.ok(wall.x >= -2.5, "a parede segura o empurrão");
});

test("nasce só na neve profunda do Norte", () => {
  let seen = 0;
  for (let cx = -400; cx <= 400; cx += 2) for (let cy = -400; cy <= 400; cy += 2) for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
    if (mob.kind !== "snow-barbarian") continue;
    seen++;
    const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
    assert.equal(getWorldRegion(tx, ty), "north"); assert.equal(getBiomeAt(tx, ty, SEED), "snowfield", `${cx},${cy}`);
  }
  assert.ok(seen >= 3, `viu ${seen} esquimós no mapa de amostra`);
});

test("o desenho é de frente (não está na tabela de perfil) e é registrado no desenho de criaturas", () => {
  assert.equal((NATURAL_FACING as Record<string, number>)["snow-barbarian"], undefined);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "snow-barbarian", hp: 110, id: "e", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 150);
});

test("a passada e o preparo do arremesso vêm direto do movimento", () => {
  assert.equal(stride({ phase: 1.2, moving: 0 }), 0);
  assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: 1 }) - 1) < 1e-9);
  assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: .4 }) - .4) < 1e-9);
  assert.equal(swingWind({ bite: 0 }), 0); assert.equal(swingWind({ bite: .7 }), .7);
});

test("o desenho muda com a passada, o preparo do arremesso e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }), "as botas se alternam");
  assert.notEqual(sig({ phase: 1.2 }), sig({ phase: 2.5 }), "a fase da passada muda o desenho");
  assert.notEqual(sig({ bite: 0 }), sig({ bite: 1 }), "o machado sobe acima da cabeça");
  assert.equal(sig({ wound: 0 }), sig({ wound: .35 }));
  assert.notEqual(sig({ wound: .36 }), sig({ wound: 0 }));
  assert.notEqual(sig({ wound: .9 }), sig({ wound: .5 }));
  assert.notEqual(sig({ moving: 1 }, 1), sig({ moving: 1 }, 1.2), "o hálito e a respiração mudam com o tempo");
});

test("a contagem de operações do desenho está fixa (parado, andando e ferido)", () => {
  const row = (m: Pose): number[] => { const x = metrics(m); return [x.paintOps, x.fills, x.strokes, x.gradients, x.curves, x.colors]; };
  assert.deepEqual(row({ moving: 0, bite: 0, wound: 0 }), [176, 30, 146, 7, 112, 30]);
  assert.deepEqual(row({ moving: 1, bite: 0, wound: 0 }), [179, 33, 146, 7, 115, 30], "andando acrescenta o hálito");
  assert.deepEqual(row({ moving: 0, bite: 0, wound: 1 }), [180, 30, 150, 7, 112, 31], "ferido acrescenta cortes");
  assert.deepEqual(row({ moving: 0, bite: 1, wound: 0 }), [176, 30, 146, 7, 112, 30], "o preparo move o machado mas não acrescenta traços");
});

test("o ferimento vem da vida da ficha (170): passa de 35 % com 110 de vida", () => {
  const ops = (hp: number): number => { const r = new Recorder(); renderRegionalCreature(r.ctx, { kind: "snow-barbarian", hp, id: "w", moving: 0, motionPhase: 0 }, 0, 0, 1); return r.metrics().paintOps; };
  assert.equal(ops(110) - ops(111), 4, "110 de 170 já passa de 35 % de ferimento: aparecem os quatro cortes; 111 ainda não");
});

test("o Bárbaro pisca de vez em quando (o olho vira um traço)", () => {
  const at = (time: number): number => { const r = new Recorder(); drawSnowBarbarian(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: 0, moving: 0, bite: 0, wound: 0 }); return r.metrics().paintOps; };
  const blinkTime = (Math.PI / 2 - 2.1) / .7 + (2 * Math.PI) / .7;
  assert.ok(Math.sin(blinkTime * .7 + .3 * 7) > .985);
  assert.ok(at(blinkTime) < at(blinkTime + 1.5), "piscando, o olho é um traço só");
});

test("as assinaturas do desenho estão fixas (qualquer mudança no traço precisa de decisão e de olho)", () => {
  assert.equal(sig({ moving: 0, bite: 0, wound: 0 }), "106aa741");
  assert.equal(sig({ moving: 1, bite: 0, wound: 0 }), "ca59b944");
  assert.equal(sig({ moving: 0, bite: 0, wound: 1 }), "142fac3");
  assert.equal(sig({ moving: 0, bite: 1, wound: 0 }), "dc83bf77");
  assert.equal(sig({ moving: .6, bite: 1, wound: 0 }), "19bdc2ab");
});

test("o couro é marrom, a pele é branca, o gelo do machado é azul e o machado cabe sob a barra de vida em repouso", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.accent) > 220, "pele branca");
  assert.ok(lum(CREATURE_PALETTE.base) < 120 && lum(CREATURE_PALETTE.base) > 50, "couro");
  assert.ok(lum(CREATURE_PALETTE.dark) < lum(CREATURE_PALETTE.base) && lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base));
  const [r, , bl] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.extra.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(bl > r + 60, "gelo azul");
  const top = (bite: number): number => { let min = 0; const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { if ((name === "moveTo" || name === "lineTo") && typeof args[1] === "number") min = Math.min(min, args[1]); return undefined; }, set: () => true }); drawSnowBarbarian(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: 0, moving: 0, bite, wound: 0 }); return min; };
  assert.ok(top(0) > -66, "o machado e os chifres cabem sob a barra de vida");
});

test("a arte mora na pasta da região e da espécie, sem importar outra região", () => {
  for (const file of ["src/monsters/north/barbarians/snow-barbarian.ts", "src/render/creatures/north/barbarians/snowBarbarian.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/creatures\/(center|south|east|west)\//.test(readFileSync("src/render/creatures/north/barbarians/snowBarbarian.ts", "utf8")));
});
