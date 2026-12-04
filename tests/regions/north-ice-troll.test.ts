import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { Slime } from "../../src/actors/Slime.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_BRUTE_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { ICE_TROLL_REGEN_DELAY, ICE_TROLL_REGEN_PER_SECOND, iceTroll, iceTrollRegeneration } from "../../src/monsters/north/trolls/ice-troll.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { CREATURE_PALETTE, drawIceTroll, stride, clubRaise } from "../../src/render/creatures/north/trolls/iceTroll.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING } from "../../src/render/creatures/shared/facing.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Troll do Gelo (ADR 0214): o brutamontes que se cura sozinho no frio; cacete que atordoa, e o fogo estanca a cura. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
const far = (): Player => { const p = new Player(); p.x = 5000; p.y = 5000; return p; };
const run = (m: RegionalMonster, hero: Player, seconds: number): void => { for (let i = 0; i < seconds * 20; i++) m.update(1 / 20, hero, OPEN, 0, false); };
type Pose = { moving?: number; wound?: number; bite?: number; phase?: number };
const metrics = (m: Pose, time = 1) => { const r = new Recorder(); drawIceTroll(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics(); };
const sig = (m: Pose, time = 1): string => metrics(m, time).signature;

test("a ficha: 200 de vida, cacete de 27 que atordoa 0,5 s, 125 de experiência, campo de neve e cavernas de gelo", () => {
  assert.equal(iceTroll.name, "Troll do Gelo");
  assert.equal(iceTroll.maxHp, 200); assert.equal(iceTroll.contactDamage, 27); assert.equal(iceTroll.experience, 125);
  assert.equal(iceTroll.region, "north"); assert.equal(iceTroll.special, "ice-club"); assert.equal(iceTroll.nature, "physical");
  assert.equal(iceTroll.speed, 42); assert.equal(iceTroll.range, 34); assert.equal(iceTroll.interval, 1.6);
  assert.equal(iceTroll.status, "stun"); assert.equal(iceTroll.statusSeconds, .5);
  assert.deepEqual([...iceTroll.biomes], ["snowfield"]); assert.deepEqual([...iceTroll.caveThemes], ["glacial"]);
  assert.equal(NORTH_MONSTERS["ice-troll"], iceTroll); assert.equal(CREATURE_CATALOG["ice-troll"], iceTroll);
  assert.deepEqual([...NORTH_BRUTE_KINDS], ["snow-golem", "ice-troll", "ice-elemental"]); assert.ok(REGIONAL_CREATURE_KINDS.includes("ice-troll"));
  assert.ok(caveMonsterKinds("glacial").includes("ice-troll")); assert.ok(!caveMonsterKinds("basalt").includes("ice-troll"));
  assert.ok(iceTroll.speed > CREATURE_CATALOG["boreal-yeti"].speed && iceTroll.speed < CREATURE_CATALOG["snow-golem"].speed, "entre o yeti (34) e o golem (46)");
});

test("o saque: dente gelado (a maioria), pele gelada (quase metade) e o cacete (raro)", () => {
  assert.deepEqual(iceTroll.loot, [{ item: "Dente Gelado", chance: .55 }, { item: "Pele Gelada de Troll", chance: .4 }, { item: "Cacete de Gelo", chance: .25 }]);
  assert.deepEqual(rollCreatureLoot("ice-troll", "k:1"), rollCreatureLoot("ice-troll", "k:1"));
  let dente = 0, pele = 0, cacete = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("ice-troll", "k:" + i); if (loot.includes("Dente Gelado")) dente++; if (loot.includes("Pele Gelada de Troll")) pele++; if (loot.includes("Cacete de Gelo")) cacete++; }
  assert.ok(dente > 400 && dente < 480, `dente ${dente}`); assert.ok(pele > 290 && pele < 350, `pele ${pele}`); assert.ok(cacete > 170 && cacete < 230, `cacete ${cacete}`);
});

test("o jeito de andar: passo pesado e direto, sem recuo", () => {
  const b = SPECIES_BEHAVIORS["ice-troll"];
  assert.equal(b.gait, "lumber"); assert.equal(b.pursuit, "direct"); assert.equal(b.cadence, .72); assert.equal(b.weave, .12);
  assert.equal(speciesRetreats("ice-troll", 1, 200), false);
});

test("o cacete: 27 de dano, atordoa o herói por 0,5 s e não empurra", () => {
  const hero = new Player(); hero.x = 0; hero.y = 0; const hp0 = hero.hp;
  const troll = new RegionalMonster("club", "ice-troll", 26, 0);
  for (let i = 0; i < 40 && hero.hp === hp0; i++) troll.update(1 / 20, hero, OPEN, 0, false);
  assert.equal(hp0 - hero.hp, 27);
  assert.equal(hero.stunned, true, "atordoado pelo cacete");
  assert.ok(Math.abs(hero.x) < 1.5, `não empurra (x=${hero.x})`);
  const long = new Player(); long.x = 200; long.y = 0; const t2 = new RegionalMonster("far", "ice-troll", 0, 0);
  run(t2, long, 1);
  assert.equal(long.hp, long.maxHp, "de longe o troll só anda"); assert.equal(long.stunned, false);
});

test("o troll anda para o herói em linha quase reta, no passo de 42", () => {
  const hero = new Player(); hero.x = 200; hero.y = 0;
  const troll = new RegionalMonster("walk", "ice-troll", 0, 0);
  run(troll, hero, 2);
  assert.ok(troll.x > 30 && troll.x < 90, `em 2 s andou ${troll.x.toFixed(0)} px (42 de velocidade: no máximo uns 84)`);
  assert.ok(Math.abs(troll.y) < 14, "balança um pouco, mas vai ao herói");
});

test("a cura: regras da função (atraso de 3 s, 3 de vida por segundo, parada no teto, estancada pelo fogo)", () => {
  assert.equal(ICE_TROLL_REGEN_DELAY, 3); assert.equal(ICE_TROLL_REGEN_PER_SECOND, 3);
  const r = (hp: number, quiet: number, burning: boolean, acc: number, dt: number) => iceTrollRegeneration(hp, 200, quiet, burning, acc, dt);
  assert.deepEqual(r(100, 3, false, 0, 1), { hp: 100, elapsed: 0 }, "com exatamente 3 s ainda não cura (precisa passar de 3)");
  assert.deepEqual(r(100, 3.01, false, 0, 1), { hp: 103, elapsed: 0 }, "passou de 3 s: 3 por segundo");
  assert.equal(r(100, 3.01, false, 0, .3).hp, 100, "0,3 s ainda não fecha um ponto");
  assert.equal(r(100, 3.01, false, .3, .1).hp, 101, "o relógio acumula entre quadros: 0,4 s dá 1 ponto");
  assert.equal(r(100, 9, true, 0, 1).hp, 100, "queimando não cura");
  assert.equal(r(100, 9, true, .3, 1).elapsed, 0, "queimando zera o relógio");
  assert.deepEqual(r(199, 9, false, 0, 5), { hp: 200, elapsed: 0 }, "não passa da vida máxima e o relógio sobrando é jogado fora");
  assert.equal(r(200, 9, false, .2, 1).hp, 200); assert.equal(r(200, 9, false, .2, 1).elapsed, 0, "inteiro não acumula");
  assert.deepEqual(r(0, 9, false, 0, 1), { hp: 0, elapsed: 0 }, "morto não se cura");
});

test("a cura no jogo: ferido e sem ser tocado, o troll volta a 3 de vida por segundo depois de 3 s", () => {
  const troll = new RegionalMonster("regen", "ice-troll", 0, 0); troll.hp = 100;
  const hero = far();
  run(troll, hero, 3); assert.equal(troll.hp, 100, "nos 3 primeiros segundos nada");
  run(troll, hero, 2); assert.ok(troll.hp >= 105 && troll.hp <= 107, `depois de 5 s: ${troll.hp}`);
  run(troll, hero, 10); assert.ok(troll.hp >= 135 && troll.hp <= 138, `depois de 15 s: ${troll.hp}`);
  run(troll, hero, 60); assert.equal(troll.hp, 200, "chega à vida cheia e para");
});

test("a cura no jogo: um golpe zera a espera e a cura recomeça só 3 s depois", () => {
  const troll = new RegionalMonster("regen2", "ice-troll", 0, 0); troll.hp = 100;
  const hero = far();
  run(troll, hero, 6); assert.ok(troll.hp > 100);
  troll.takeHit(0, 0, 10); const hp = troll.hp;
  run(troll, hero, 2.5); assert.equal(troll.hp, hp, "2,5 s depois do golpe nada");
  run(troll, hero, 2); assert.ok(troll.hp > hp, "passou de 3 s: voltou a curar");
});

test("o fogo estanca a cura enquanto a queimadura durar, nos dois jeitos de queimar", () => {
  const sword = new RegionalMonster("fire1", "ice-troll", 0, 0); sword.hp = 100;
  const hero = far();
  run(sword, hero, 5); const before = sword.hp;
  sword.applySwordStatus("fire", 4, 0);
  assert.equal(sword.burning, true);
  run(sword, hero, 3.5); assert.equal(sword.hp, before, "queimando (sem dano de queimadura) não curou nada");
  run(sword, hero, 2); assert.equal(sword.burning, false); assert.ok(sword.hp > before, "a queimadura passou: curou de novo");
  const spell = new RegionalMonster("fire2", "ice-troll", 0, 0); spell.hp = 100; run(spell, hero, 5); const b2 = spell.hp;
  spell.applySpellBurn(1, 3); assert.equal(spell.burning, true);
  run(spell, hero, 2.9); assert.ok(spell.hp <= b2, "a queimadura da magia também estanca");
  const plain = new Slime("p", 0, 0, "boreal-yeti"); assert.equal(plain.burning, false);
  plain.applySwordStatus("poison", 3, 1); assert.equal(plain.burning, false, "veneno não é queimadura");
});

test("só o troll se cura: o golem e o yeti feridos continuam feridos", () => {
  for (const kind of ["snow-golem", "boreal-yeti", "tundra-mammoth"] as const) {
    const m = new RegionalMonster("nr", kind, 0, 0); const hp = Math.floor(CREATURE_CATALOG[kind].maxHp / 2); m.hp = hp;
    run(m, far(), 12); assert.equal(m.hp, hp, kind);
  }
});

test("nasce só no campo de neve do Norte", () => {
  let seen = 0;
  for (let cx = -400; cx <= 400; cx += 2) for (let cy = -400; cy <= 400; cy += 2) for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
    if (mob.kind !== "ice-troll") continue;
    seen++;
    const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
    assert.equal(getWorldRegion(tx, ty), "north"); assert.equal(getBiomeAt(tx, ty, SEED), "snowfield", `${cx},${cy}`);
  }
  assert.ok(seen >= 5, `viu ${seen} trolls no mapa de amostra`);
});

test("o desenho é de frente (não está na tabela de perfil) e é registrado no desenho de criaturas", () => {
  assert.equal((NATURAL_FACING as Record<string, number>)["ice-troll"], undefined);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "ice-troll", hp: 200, id: "e", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 140);
});

test("a passada e o cacete erguido vêm direto do movimento", () => {
  assert.equal(stride({ phase: 1.2, moving: 0 }), 0);
  assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: 1 }) - 1) < 1e-9);
  assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: .4 }) - .4) < 1e-9);
  assert.equal(clubRaise({ bite: 0 }), 0); assert.equal(clubRaise({ bite: .7 }), .7);
});

test("o desenho muda com a passada, o cacete erguido e o ferimento, mas o ferimento leve não deixa marca", () => {
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }), "as pernas se alternam");
  assert.notEqual(sig({ phase: 1.2 }), sig({ phase: 2.5 }), "a fase da passada muda o desenho");
  assert.notEqual(sig({ bite: 0 }), sig({ bite: 1 }), "o cacete sobe para o golpe");
  assert.notEqual(sig({ bite: .3 }), sig({ bite: .6 }), "o cacete sobe aos poucos");
  assert.equal(metrics({ wound: .2 }).paintOps, metrics({ wound: 0 }).paintOps, "até 20 % de ferimento não há mancha");
  assert.ok(metrics({ wound: .21 }).paintOps > metrics({ wound: .2 }).paintOps, "passou de 20 %: aparece o hematoma");
  assert.ok(metrics({ wound: .56 }).paintOps > metrics({ wound: .55 }).paintOps, "passou de 55 %: a pele racha");
  assert.notEqual(sig({ wound: .9 }), sig({ wound: .5 }));
  assert.notEqual(sig({ moving: 0 }, 1), sig({ moving: 0 }, 1.5), "os olhos brilham com o tempo");
});

test("a contagem de operações do desenho está fixa (parado, andando e ferido)", () => {
  const row = (m: Pose): number[] => { const x = metrics(m); return [x.paintOps, x.fills, x.strokes, x.gradients, x.curves, x.colors]; };
  assert.deepEqual(row({ moving: 0, bite: 0, wound: 0 }), [141, 99, 42, 20, 84, 15]);
  assert.deepEqual(row({ moving: 1, bite: 0, wound: 0 }), [140, 98, 42, 20, 83, 15], "andando, o pé que sobe não deixa o farelo no chão");
  assert.deepEqual(row({ moving: 0, bite: 1, wound: 0 }), [141, 99, 42, 20, 84, 15], "o cacete erguido move as peças e não acrescenta traços");
  assert.deepEqual(row({ moving: 0, bite: 0, wound: .4 }), [143, 101, 42, 20, 86, 16], "ferido acrescenta hematomas");
});

test("as assinaturas do desenho estão fixas (qualquer mudança no traço precisa de decisão e de olho)", () => {
  assert.equal(sig({ moving: 0, bite: 0, wound: 0 }), "f5bc971e");
  assert.equal(sig({ moving: 1, bite: 0, wound: 0 }), "251daa92");
  assert.equal(sig({ moving: 0, bite: 1, wound: 0 }), "943a85c3");
  assert.equal(sig({ moving: 0, bite: 0, wound: .4 }), "927e3095");
  assert.equal(sig({ moving: .6, bite: 1, wound: .8 }), "41e6a713");
});

test("o ferimento vem da vida da ficha (200): o hematoma aparece com 159 de vida e não com 161", () => {
  const ops = (hp: number): number => { const r = new Recorder(); renderRegionalCreature(r.ctx, { kind: "ice-troll", hp, id: "w", moving: 0, motionPhase: 0 }, 0, 0, 1); return r.metrics().paintOps; };
  assert.ok(ops(159) > ops(161), "159 de 200 (20,5 %) passa de 20 % de ferimento; 161 (19,5 %) ainda não");
});

test("pele azul-acinzentada, gelo azul e tudo cabe sob a barra de vida, com o cacete erguido", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base) && lum(CREATURE_PALETTE.base) > lum(CREATURE_PALETTE.dark), "luz, pele e sombra em ordem");
  const [r, , bl] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.base.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(bl > r + 30, "pele de tom frio");
  const top = (bite: number): number => {
    let min = 0;
    const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { if ((name === "moveTo" || name === "lineTo") && typeof args[1] === "number") min = Math.min(min, args[1]); if (name === "ellipse" && typeof args[1] === "number" && typeof args[3] === "number") min = Math.min(min, args[1] - args[3]); if (name === "arc" && typeof args[1] === "number" && typeof args[2] === "number") min = Math.min(min, args[1] - args[2]); }, set: () => true }) as unknown as CanvasRenderingContext2D;
    drawIceTroll(stub, CREATURE_PALETTE, 1, { seed: .3, phase: 0, moving: 0, bite, wound: 0 });
    return min;
  };
  assert.ok(top(0) > -66 && top(1) > -66, `a cabeça, os espinhos e o cacete cabem sob a barra de vida (${top(0).toFixed(1)}, ${top(1).toFixed(1)})`);
});

test("a arte mora na pasta da região e da espécie, sem importar outra região", () => {
  for (const file of ["src/monsters/north/trolls/ice-troll.ts", "src/render/creatures/north/trolls/iceTroll.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/creatures\/(center|south|east|west)\//.test(readFileSync("src/render/creatures/north/trolls/iceTroll.ts", "utf8")));
});
