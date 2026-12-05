import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_FOLK_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { eskimoShaman } from "../../src/monsters/north/eskimos/eskimo-shaman.ts";
import { TOTEM_HEAL_AMOUNT, TOTEM_HEAL_EVERY, TOTEM_HEAL_RADIUS, totemClock, totemHeal } from "../../src/monsters/north/eskimos/eskimo-shaman.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { CREATURE_PALETTE, drawEskimoShaman, stride, callWind } from "../../src/render/creatures/north/eskimos/eskimoShaman.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING } from "../../src/render/creatures/shared/facing.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Esquimó Xamã (ADR 0206): chama o frio do totem (congela o herói a seis tiles) e o totem cura os aliados feridos por perto. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
type Pose = { moving?: number; wound?: number; bite?: number; phase?: number };
const sig = (m: Pose, time = 1): string => { const r = new Recorder(); drawEskimoShaman(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics().signature; };
const metrics = (m: Pose) => { const r = new Recorder(); drawEskimoShaman(r.ctx, CREATURE_PALETTE, 1, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics(); };

test("a ficha: 95 de vida, golpe de 22, 110 de experiência, totem de frio a 6 tiles que congela, só na neve profunda", () => {
  assert.equal(eskimoShaman.name, "Esquimó Xamã");
  assert.equal(eskimoShaman.maxHp, 95); assert.equal(eskimoShaman.contactDamage, 22); assert.equal(eskimoShaman.experience, 110);
  assert.equal(eskimoShaman.region, "north"); assert.equal(eskimoShaman.special, "frost-totem"); assert.equal(eskimoShaman.nature, "magical");
  assert.equal(eskimoShaman.range, 192, "seis tiles de 32"); assert.equal(eskimoShaman.speed, 58); assert.equal(eskimoShaman.interval, 2.4);
  assert.equal(eskimoShaman.status, "freeze"); assert.equal(eskimoShaman.statusSeconds, 1.1);
  assert.deepEqual([...eskimoShaman.biomes], ["snowfield"]); assert.deepEqual(eskimoShaman.caveThemes, []);
  assert.equal(NORTH_MONSTERS["eskimo-shaman"], eskimoShaman); assert.equal(CREATURE_CATALOG["eskimo-shaman"], eskimoShaman);
  assert.deepEqual([...NORTH_FOLK_KINDS], ["eskimo-hunter", "eskimo-shaman", "snow-barbarian", "snow-berserker", "snow-archer"]); assert.ok(REGIONAL_CREATURE_KINDS.includes("eskimo-shaman"));
  for (const theme of ["basalt", "marsh", "desert", "glacial", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("eskimo-shaman"), theme);
});

test("o saque: totem de osso, pele de foca e, raramente, cristal de geada", () => {
  assert.deepEqual(eskimoShaman.loot, [{ item: "Totem de Osso", chance: .5 }, { item: "Pele de Foca", chance: .3 }, { item: "Cristal de Geada", chance: .1 }]);
  assert.deepEqual(rollCreatureLoot("eskimo-shaman", "x:1"), rollCreatureLoot("eskimo-shaman", "x:1"));
  let totem = 0, pele = 0, cristal = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("eskimo-shaman", "x:" + i); if (loot.includes("Totem de Osso")) totem++; if (loot.includes("Pele de Foca")) pele++; if (loot.includes("Cristal de Geada")) cristal++; }
  assert.ok(totem > 350 && totem < 450, `totem ${totem}`); assert.ok(pele > 200 && pele < 280, `pele ${pele}`); assert.ok(cristal > 50 && cristal < 110, `cristal ${cristal}`);
});

test("o jeito de andar: caminha com cuidado e recua com 35 % da vida ou menos", () => {
  const b = SPECIES_BEHAVIORS["eskimo-shaman"];
  assert.equal(b.gait, "stride"); assert.equal(b.pursuit, "cautious"); assert.equal(b.cadence, 1.2); assert.equal(b.weave, .16); assert.equal(b.retreatAt, .35);
  assert.equal(speciesRetreats("eskimo-shaman", 33, 95), true, "34,7 %");
  assert.equal(speciesRetreats("eskimo-shaman", 34, 95), false, "35,8 %");
  assert.equal(speciesRetreats("eskimo-shaman", 0, 95), false, "morto não foge");
});

test("mantém a distância para chamar o frio; ferido, foge do herói", () => {
  const hero = new Player(); hero.x = 0; hero.y = 0;
  const near = new RegionalMonster("near", "eskimo-shaman", 150, 0);
  for (let i = 0; i < 60; i++) near.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(near.x > 60 && near.x < 150, `parou a distância de conjuração, em ${near.x}`);
  const flee = new RegionalMonster("flee", "eskimo-shaman", 100, 0); flee.hp = 20;
  for (let i = 0; i < 20; i++) flee.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(flee.x > 100 + 20, "afastou-se do herói");
});

test("o frio do totem: 75 % do golpe, congela o herói por 1,1 s, só com a mira livre e a seis tiles", () => {
  const hero = new Player(); hero.x = 0; hero.y = 0; const hp0 = hero.hp;
  const x = new RegionalMonster("shoot", "eskimo-shaman", 150, 0);
  for (let i = 0; i < 80 && hero.hp === hp0; i++) x.update(1 / 20, hero, OPEN, 0, false);
  assert.equal(hp0 - hero.hp, 17, "75 % de 22, arredondado");
  // o mesmo golpe sem congelar serve de controle: o empurrão é igual, só o andar muda
  const control = new Player(); control.x = 0; control.y = 0; control.takeDamage(17, 150, 0);
  for (let i = 0; i < 6; i++) { hero.update(1 / 20, { x: 1, y: 0 }, OPEN); control.update(1 / 20, { x: 1, y: 0 }, OPEN); }
  assert.ok(control.x - hero.x > 8, `congelado anda bem menos (${hero.x} contra ${control.x})`);
  const xFrozen = hero.x;
  for (let i = 0; i < 30; i++) hero.update(1 / 20, { x: 1, y: 0 }, OPEN);
  assert.ok(hero.x > xFrozen + 10, "passado 1,1 s volta a andar");
  const far = new Player(); far.x = 0; far.y = 0; const g = new RegionalMonster("far", "eskimo-shaman", 230, 0);
  for (let i = 0; i < 3; i++) g.update(1 / 20, far, OPEN, 0, false);
  assert.equal(far.hp, hp0, "fora dos seis tiles o frio não alcança");
  const wall = new Player(); wall.x = 0; wall.y = 0; const w = new RegionalMonster("wall", "eskimo-shaman", 150, 0);
  const blocked = { canMove: (px: number) => px < 60 || px > 90, speedAt: () => 1 };
  for (let i = 0; i < 80; i++) w.update(1 / 20, wall, blocked, 0, false);
  assert.equal(wall.hp, hp0, "a parede segura o frio");
});

test("o totem cura: 24 de vida a cada 4 s, só quem está ferido, vivo e a até 5 tiles, nunca o próprio xamã", () => {
  assert.equal(TOTEM_HEAL_EVERY, 4); assert.equal(TOTEM_HEAL_RADIUS, 160); assert.equal(TOTEM_HEAL_AMOUNT, 24);
  const p = (id: string, x: number, hp: number) => ({ id, x, y: 0, hp });
  const shaman = p("s", 0, 50), near = p("a", 100, 100), edge = p("b", 160, 100), far = p("c", 161, 100), full = p("d", 10, 110), dead = p("e", 20, 0), almost = p("f", 30, 100);
  const healed = totemHeal(shaman, [shaman, near, edge, far, full, dead, almost], () => 110);
  assert.deepEqual(healed, ["a", "b", "f"]);
  assert.equal(near.hp, 110, "100 + 24 passa da vida máxima e para nela"); assert.equal(edge.hp, 110); assert.equal(far.hp, 100, "fora do raio"); assert.equal(full.hp, 110); assert.equal(dead.hp, 0); assert.equal(shaman.hp, 50, "não cura a si mesmo");
  const low = p("g", 50, 60); totemHeal(shaman, [low], () => 200); assert.equal(low.hp, 84, "soma exatamente 24");
  assert.equal(totemClock(0, 3.9).pulse, false); const c = totemClock(3.9, .2); assert.equal(c.pulse, true); assert.ok(Math.abs(c.elapsed - .1) < 1e-9);
  assert.deepEqual(totemClock(0, 4), { elapsed: 0, pulse: true });
});

test("no jogo: o xamã cura os aliados feridos na hora do pulso, e só ele cura", () => {
  const shaman = new RegionalMonster("sh", "eskimo-shaman", 0, 0);
  const hunter = new RegionalMonster("hu", "eskimo-hunter", 60, 0); hunter.hp = 50;
  const plain = new RegionalMonster("pl", "eskimo-hunter", 0, 0);
  const all = [shaman, hunter];
  for (let i = 0; i < 63; i++) assert.deepEqual(shaman.totemTick(1 / 16, all), [], "antes dos 4 s nada");
  assert.equal(hunter.hp, 50);
  assert.deepEqual(shaman.totemTick(1 / 16, all), ["hu"]); assert.equal(hunter.hp, 74);
  assert.deepEqual(plain.totemTick(10, [hunter]), [], "quem não tem totem não cura"); assert.equal(hunter.hp, 74);
  const dead = new RegionalMonster("dd", "eskimo-shaman", 0, 0); dead.hp = 0; assert.deepEqual(dead.totemTick(10, all), [], "morto não cura");
  assert.deepEqual(shaman.totemTick(Number.NaN, all), []); assert.deepEqual(shaman.totemTick(-1, all), []);
});

test("nasce só na neve profunda do Norte", () => {
  let seen = 0;
  for (let cx = -400; cx <= 400; cx += 2) for (let cy = -400; cy <= 400; cy += 2) for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
    if (mob.kind !== "eskimo-shaman") continue;
    seen++;
    const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
    assert.equal(getWorldRegion(tx, ty), "north"); assert.equal(getBiomeAt(tx, ty, SEED), "snowfield", `${cx},${cy}`);
  }
  assert.ok(seen >= 3, `viu ${seen} esquimós no mapa de amostra`);
});

test("o desenho é de frente (não está na tabela de perfil) e é registrado no desenho de criaturas", () => {
  assert.equal((NATURAL_FACING as Record<string, number>)["eskimo-shaman"], undefined);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "eskimo-shaman", hp: 110, id: "e", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 150);
});

test("a passada e o preparo do arremesso vêm direto do movimento", () => {
  assert.equal(stride({ phase: 1.2, moving: 0 }), 0);
  assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: 1 }) - 1) < 1e-9);
  assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: .4 }) - .4) < 1e-9);
  assert.equal(callWind({ bite: 0 }), 0); assert.equal(callWind({ bite: .7 }), .7);
});

test("o desenho muda com a passada, o preparo do arremesso e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }), "as botas se alternam");
  assert.notEqual(sig({ phase: 1.2 }), sig({ phase: 2.5 }), "a fase da passada muda o desenho");
  assert.notEqual(sig({ bite: 0 }), sig({ bite: 1 }), "o cajado sobe e a mão livre solta gelo");
  assert.equal(sig({ wound: 0 }), sig({ wound: .35 }));
  assert.notEqual(sig({ wound: .36 }), sig({ wound: 0 }));
  assert.notEqual(sig({ wound: .9 }), sig({ wound: .5 }));
  assert.notEqual(sig({ moving: 1 }, 1), sig({ moving: 1 }, 1.2), "o hálito e a respiração mudam com o tempo");
});

test("a contagem de operações do desenho está fixa (parado, andando e ferido)", () => {
  const row = (m: Pose): number[] => { const x = metrics(m); return [x.paintOps, x.fills, x.strokes, x.gradients, x.curves, x.colors]; };
  assert.deepEqual(row({ moving: 0, bite: 0, wound: 0 }), [160, 36, 124, 5, 109, 29]);
  assert.deepEqual(row({ moving: 1, bite: 0, wound: 0 }), [163, 39, 124, 5, 112, 29], "andando acrescenta o hálito");
  assert.deepEqual(row({ moving: 0, bite: 0, wound: 1 }), [164, 36, 128, 5, 109, 30], "ferido acrescenta cortes");
  assert.deepEqual(row({ moving: 0, bite: 1, wound: 0 }), [168, 40, 128, 5, 109, 29], "o chamado acrescenta as lascas de gelo da mão livre");
});

test("o ferimento vem da vida da ficha (95) e o brilho do chamado começa acima de 0,15", () => {
  const ops = (hp: number): number => { const r = new Recorder(); renderRegionalCreature(r.ctx, { kind: "eskimo-shaman", hp, id: "w", moving: 0, motionPhase: 0 }, 0, 0, 1); return r.metrics().paintOps; };
  assert.equal(ops(61) - ops(62), 4, "61 de 95 já passa de 35 % de ferimento: aparecem os quatro cortes; 62 ainda não");
  const bite = (b: number): number => metrics({ moving: 0, bite: b }).paintOps;
  assert.equal(bite(.15), bite(0), "até 0,15 não há lascas de gelo"); assert.ok(bite(.16) > bite(.15), "acima de 0,15 saem as quatro lascas");
});

test("o Xamã pisca de vez em quando (o olho vira um traço)", () => {
  const at = (time: number): number => { const r = new Recorder(); drawEskimoShaman(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: 0, moving: 0, bite: 0, wound: 0 }); return r.metrics().paintOps; };
  const blinkTime = (Math.PI / 2 - 2.1) / .8 + (2 * Math.PI) / .8;
  assert.ok(Math.sin(blinkTime * .8 + .3 * 7) > .985);
  assert.ok(at(blinkTime) < at(blinkTime + 1.5), "piscando, o olho é um traço só");
});

test("as assinaturas do desenho estão fixas (qualquer mudança no traço precisa de decisão e de olho)", () => {
  assert.equal(sig({ moving: 0, bite: 0, wound: 0 }), "60dc17f3");
  assert.equal(sig({ moving: 1, bite: 0, wound: 0 }), "99ce99fb");
  assert.equal(sig({ moving: 0, bite: 0, wound: 1 }), "33faeae4");
  assert.equal(sig({ moving: .6, bite: 1, wound: 0 }), "6aa206cc");
});

test("o manto é azul-acinzentado com pele branca, o osso é amarelado e o cajado cabe sob a barra de vida", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.accent) > 220, "pele branca");
  assert.ok(lum(CREATURE_PALETTE.base) < 120 && lum(CREATURE_PALETTE.base) > 50, "manto");
  assert.ok(lum(CREATURE_PALETTE.dark) < lum(CREATURE_PALETTE.base) && lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base));
  const [r, , bl] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.extra.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(r > bl + 40, "osso amarelado");
  assert.ok(parseInt(CREATURE_PALETTE.eye.slice(5, 7), 16) > 220, "olhos de gelo");
  const top = (bite: number): number => { let min = 0; const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { if ((name === "moveTo" || name === "lineTo") && typeof args[1] === "number") min = Math.min(min, args[1]); return undefined; }, set: () => true }); drawEskimoShaman(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: 0, moving: 0, bite, wound: 0 }); return min; };
  assert.ok(top(0) > -66, "o cajado cabe sob a barra de vida");
});

test("a arte mora na pasta da região e da espécie, sem importar outra região", () => {
  for (const file of ["src/monsters/north/eskimos/eskimo-shaman.ts", "src/render/creatures/north/eskimos/eskimoShaman.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/creatures\/(center|south|east|west)\//.test(readFileSync("src/render/creatures/north/eskimos/eskimoShaman.ts", "utf8")));
});
