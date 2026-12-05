import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { Slime } from "../../src/actors/Slime.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_BRUTE_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { ICE_SHATTER_DAMAGE, ICE_SHATTER_RADIUS, iceElemental } from "../../src/monsters/north/elementals/ice-elemental.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { CREATURE_PALETTE, ORBIT_SHARDS, armRaise, drawIceElemental, orbitCount } from "../../src/render/creatures/north/elementals/iceElemental.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING } from "../../src/render/creatures/shared/facing.ts";
import { swordHitDamage } from "../../src/engine/combat/SwordCombat.ts";
import { CaveRoom } from "../../src/engine/rooms/CaveRoom.ts";
import { respawnSecondsForId } from "../../src/engine/combat/respawn.ts";
import { Recorder } from "../helpers/recordingContext.ts";
import type { CaveEntrance } from "../../src/world/caves.ts";

/** Elemental de Gelo (ADR 0215): a elite das cavernas de gelo; atira estilhaços de longe, é imune a congelamento e se estilhaça ao morrer. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
const WALL = { canMove: (x: number, y: number) => !(x > 20 && x < 40 && Math.abs(y) < 60), speedAt: () => 1 };
const run = (m: RegionalMonster, hero: Player, seconds: number, world = OPEN): void => { for (let i = 0; i < seconds * 20; i++) m.update(1 / 20, hero, world, 0, false); };
type Pose = { moving?: number; wound?: number; bite?: number; phase?: number };
const metrics = (m: Pose, time = 1) => { const r = new Recorder(); drawIceElemental(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics(); };
const sig = (m: Pose, time = 1): string => metrics(m, time).signature;

test("a ficha: 330 de vida, golpe de 33, 270 de experiência, estilhaços a 150 px e lentidão de 2,5 s; só nas cavernas de gelo", () => {
  assert.equal(iceElemental.name, "Elemental de Gelo");
  assert.equal(iceElemental.maxHp, 330); assert.equal(iceElemental.contactDamage, 33); assert.equal(iceElemental.experience, 270);
  assert.equal(iceElemental.region, "north"); assert.equal(iceElemental.special, "shard-burst"); assert.equal(iceElemental.nature, "magical");
  assert.equal(iceElemental.speed, 50); assert.equal(iceElemental.range, 150); assert.equal(iceElemental.interval, 2.8);
  assert.equal(iceElemental.status, "slow"); assert.equal(iceElemental.statusSeconds, 2.5);
  assert.deepEqual([...iceElemental.caveThemes], ["glacial"]); assert.deepEqual([...iceElemental.biomes], []);
  assert.equal(NORTH_MONSTERS["ice-elemental"], iceElemental); assert.equal(CREATURE_CATALOG["ice-elemental"], iceElemental);
  assert.deepEqual([...NORTH_BRUTE_KINDS], ["snow-golem", "ice-troll", "ice-elemental"]); assert.ok(REGIONAL_CREATURE_KINDS.includes("ice-elemental"));
  assert.ok(caveMonsterKinds("glacial").includes("ice-elemental")); assert.ok(!caveMonsterKinds("basalt").includes("ice-elemental"));
  assert.ok(iceElemental.maxHp > CREATURE_CATALOG["ice-troll"].maxHp && iceElemental.experience > CREATURE_CATALOG["ice-troll"].experience, "elite: mais vida e mais experiência que o troll");
});

test("o saque: cristal elemental (quase metade) e estilhaço eterno (a maioria)", () => {
  assert.deepEqual(iceElemental.loot, [{ item: "Cristal Elemental", chance: .45 }, { item: "Estilhaço Eterno", chance: .7 }]);
  assert.deepEqual(rollCreatureLoot("ice-elemental", "k:1"), rollCreatureLoot("ice-elemental", "k:1"));
  let cristal = 0, estilhaco = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("ice-elemental", "k:" + i); if (loot.includes("Cristal Elemental")) cristal++; if (loot.includes("Estilhaço Eterno")) estilhaco++; }
  assert.ok(cristal > 320 && cristal < 400, `cristal ${cristal}`); assert.ok(estilhaco > 520 && estilhaco < 600, `estilhaço ${estilhaco}`);
});

test("o jeito de andar: flutua com cuidado e não foge", () => {
  const b = SPECIES_BEHAVIORS["ice-elemental"];
  assert.equal(b.gait, "float"); assert.equal(b.pursuit, "cautious"); assert.equal(b.cadence, .9); assert.equal(b.weave, .1);
  assert.equal(speciesRetreats("ice-elemental", 1, 330), false);
});

test("os estilhaços: atira de longe (25 de dano, 75 % do golpe), deixa o herói lento e mantém a distância", () => {
  const hero = new Player(); hero.x = 140; hero.y = 0; const hp0 = hero.hp;
  const mob = new RegionalMonster("shoot", "ice-elemental", 0, 0);
  for (let i = 0; i < 20 * 8 && hero.hp === hp0; i++) mob.update(1 / 20, hero, OPEN, 0, false);
  assert.equal(hp0 - hero.hp, 25, "75 % de 33 arredondado");
  assert.ok(hero.debuffs.slow > 2 && hero.debuffs.slow <= 2.5, `lento ${hero.debuffs.slow}`);
  assert.ok(Math.hypot(hero.x - mob.x, hero.y - mob.y) > 65, "atirou sem chegar colado");
  const far = new Player(); far.x = 220; far.y = 0; const m2 = new RegionalMonster("far", "ice-elemental", 0, 0);
  run(m2, far, 1.5); assert.equal(far.hp, far.maxHp, "fora dos 150 px só se aproxima");
  assert.ok(m2.x > 20, "e se aproxima");
});

test("mantém a distância de 70 px: não encosta no herói", () => {
  const hero = new Player(); hero.x = 120; hero.y = 0;
  const mob = new RegionalMonster("keep", "ice-elemental", 0, 0);
  run(mob, hero, 10);
  const d = Math.hypot(hero.x - mob.x, hero.y - mob.y);
  assert.ok(d > 55 && d < 100, `ficou a ${d.toFixed(0)} px`);
});

test("imune a congelamento: a lentidão da magia e a do golpe de gelo não pegam, mas o resto sim", () => {
  const e = new Slime("e", 0, 0, "ice-elemental"), yeti = new Slime("y", 0, 0, "boreal-yeti");
  assert.equal(e.freezeImmune, true); assert.equal(yeti.freezeImmune, false); assert.equal(new Slime("s", 0, 0).freezeImmune, false);
  e.applySpellSlow(.5, 3); yeti.applySpellSlow(.5, 3);
  assert.equal(e.spellSlowSeconds, 0); assert.equal(e.swordSpeedMultiplier, 1);
  assert.equal(yeti.spellSlowSeconds, 3); assert.equal(yeti.swordSpeedMultiplier, .5);
  e.applySwordStatus("ice", 2, 0); yeti.applySwordStatus("ice", 2, 0);
  assert.equal(e.swordSpeedMultiplier, 1, "o golpe de gelo da espada também não deixa lento"); assert.equal(yeti.swordSpeedMultiplier, .5);
  e.applySwordStatus("fire", 3, 6); assert.equal(e.burning, true, "fogo pega");
  e.applySpellPoison(2, 3, 1); assert.equal(e.spellPoisonStacks, 1, "veneno pega");
  e.applySwordStatus("poison", 3, 1);
  const hp = e.hp; e.takeHit(0, 0, 10); assert.equal(e.hp, hp - 10, "dano comum normal");
  assert.equal(swordHitDamage("boreal", e), swordHitDamage("boreal", yeti) + yeti.defense - e.defense, "o dano da espada de gelo é o normal, sem bônus nem corte");
});

test("o estouro da morte: 22 de dano a quem está a menos de 80 px e à vista", () => {
  assert.equal(ICE_SHATTER_RADIUS, 80); assert.equal(ICE_SHATTER_DAMAGE, 22);
  const hit = (dist: number, defense = 0, world = OPEN): number => {
    const hero = new Player(); hero.x = dist; hero.y = 0; const hp0 = hero.hp;
    new RegionalMonster("burst", "ice-elemental", 0, 0).deathBurst(hero, world, defense, false);
    return hp0 - hero.hp;
  };
  assert.equal(hit(60), 22); assert.equal(hit(79), 22); assert.equal(hit(80), 0, "80 px cravados já fica de fora"); assert.equal(hit(120), 0);
  assert.equal(hit(60, 10), 12, "a defesa do herói desconta"); assert.equal(hit(60, 99), 1, "mas sempre passa 1");
  assert.equal(hit(60, 0, WALL), 0, "uma parede no meio protege");
  const hero = new Player(); hero.x = 40; hero.y = 0; const hp0 = hero.hp;
  new RegionalMonster("other", "ice-troll", 0, 0).deathBurst(hero, OPEN, 0, false);
  assert.equal(hero.hp, hp0, "só o elemental se estilhaça");
});

test("o estouro da morte não vale dentro da cidade protegida (superfície com proteção)", () => {
  const hero = new Player(); hero.x = 0; hero.y = 0; const hp0 = hero.hp;
  new RegionalMonster("town", "ice-elemental", 20, 0).deathBurst(hero, OPEN, 0, true);
  assert.equal(hero.hp, hp0, "o herói está na vila central: nada o fere");
});

test("só mora nas cavernas de gelo: nunca nasce na superfície", () => {
  let any = 0;
  for (let cx = -400; cx <= 400; cx += 2) for (let cy = -400; cy <= 400; cy += 2) for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) if (mob.kind === "ice-elemental") any++;
  assert.equal(any, 0);
});

const ENTRY: CaveEntrance = { id: "elemental:cave:glacial", tileX: -20000, tileY: 0, x: 0, y: 0, theme: "glacial", seed: SEED, name: "Gruta de Gelo", kind: "hole" };
test("na caverna de gelo: o elemental persegue, atira e o herói, parado, sofre o disparo", () => {
  const cave = new CaveRoom(ENTRY);
  cave.monsters.clear();
  const mob = new RegionalMonster("cave-el", "ice-elemental", cave.player.x + 110, cave.player.y);
  cave.monsters.set(mob.id, mob);
  const hp0 = cave.player.hp, start = { x: mob.x, y: mob.y };
  for (let i = 0; i < 20 * 12 && cave.player.hp === hp0; i++) cave.update(.05, { x: 0, y: 0 }, false, "starter", 0, null);
  assert.ok(cave.player.hp < hp0, "o disparo chegou ao herói na caverna");
  assert.ok(Math.hypot(mob.x - start.x, mob.y - start.y) < 400, "continua dentro da sala");
});

test("respawn do elemental na caverna: prazo de 465 s; volta no mesmo lugar, com a vida cheia, só com o herói longe", () => {
  assert.equal(respawnSecondsForId("cave:1:2:3:floor:1:mob:4", "ice-elemental"), 465, "60 + 270 × 1,5, abaixo do teto de 600");
  const cave = new CaveRoom(ENTRY);
  cave.monsters.clear();
  const spot = { x: cave.player.x + 40, y: cave.player.y };
  const spawns = (cave as unknown as { spawns: Map<string, { kind: string; x: number; y: number }> }).spawns;
  spawns.clear(); spawns.set("elemental:mob:9", { kind: "ice-elemental", ...spot });
  assert.deepEqual(cave.respawnTick(2, () => undefined), [], "com o herói em cima do lugar ninguém reaparece");
  assert.equal(cave.monsters.size, 0);
  cave.player.x += 600;
  assert.deepEqual(cave.respawnTick(2, () => undefined), ["elemental:mob:9"], "com o herói longe, volta");
  const back = cave.monsters.get("elemental:mob:9") as RegionalMonster;
  assert.equal(back.kind, "ice-elemental"); assert.equal(back.hp, 330); assert.deepEqual({ x: back.x, y: back.y }, spot);
});

test("o elemental dá a volta em uma pedra no caminho, como toda criatura que persegue", () => {
  const hero = new Player(); hero.x = 200; hero.y = 0;
  const mob = new RegionalMonster("around", "ice-elemental", 0, 0);
  let passed = false;
  for (let i = 0; i < 20 * 30 && !passed; i++) { mob.update(1 / 20, hero, WALL, 0, false); if (mob.x >= 40) passed = true; }
  assert.ok(passed, `ficou preso atrás da pedra (x ${mob.x.toFixed(0)})`);
});

test("o desenho é de frente (não está na tabela de perfil) e é registrado no desenho de criaturas", () => {
  assert.equal((NATURAL_FACING as Record<string, number>)["ice-elemental"], undefined);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "ice-elemental", hp: 330, id: "e", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 60);
});

test("os estilhaços em órbita: 6 intactos, perde um a cada 25 % de ferimento até ficar com 3", () => {
  assert.equal(ORBIT_SHARDS, 6);
  assert.equal(orbitCount(0), 6); assert.equal(orbitCount(.24), 6); assert.equal(orbitCount(.25), 5); assert.equal(orbitCount(.5), 4); assert.equal(orbitCount(.75), 3); assert.equal(orbitCount(1), 3);
  assert.equal(armRaise({ bite: 0 }), 0); assert.equal(armRaise({ bite: .7 }), .7);
});

test("o desenho muda com a flutuação, os braços erguidos e o ferimento", () => {
  assert.notEqual(sig({ phase: 1.2 }), sig({ phase: 2.5 }));
  assert.notEqual(sig({ bite: 0 }), sig({ bite: 1 }), "os braços sobem e o núcleo cresce");
  assert.notEqual(sig({ moving: 0 }, 1), sig({ moving: 0 }, 1.5), "os estilhaços giram e o núcleo pulsa com o tempo");
  assert.equal(metrics({ wound: .24 }).paintOps, metrics({ wound: 0 }).paintOps, "até 24 % de ferimento nada muda");
  assert.equal(metrics({ wound: 0 }).paintOps - metrics({ wound: .25 }).paintOps, 2, "com 25 % perde o primeiro estilhaço em órbita (dois traços a menos)");
  assert.equal(metrics({ wound: .31 }).paintOps - metrics({ wound: .3 }).paintOps, 1, "passou de 30 %: aparece a primeira rachadura no tronco");
  assert.notEqual(sig({ wound: .9 }), sig({ wound: .5 }));
});

test("a contagem de operações do desenho está fixa", () => {
  const row = (m: Pose): number[] => { const x = metrics(m); return [x.paintOps, x.fills, x.strokes, x.gradients, x.curves, x.colors]; };
  assert.deepEqual(row({ moving: 0, bite: 0, wound: 0 }), [74, 45, 29, 18, 35, 8]);
  assert.deepEqual(row({ moving: 0, bite: 1, wound: 0 }), [74, 45, 29, 18, 35, 8], "os braços erguidos e o núcleo maior movem as peças e não acrescentam traços");
  assert.deepEqual(row({ moving: 0, bite: 0, wound: .4 }), [74, 44, 30, 17, 35, 9], "ferido: menos estilhaços, mais rachaduras");
});

test("as assinaturas do desenho estão fixas", () => {
  assert.equal(sig({ moving: 0, bite: 0, wound: 0 }), "43b1491f");
  assert.equal(sig({ moving: 1, bite: 0, wound: 0 }), "bb96835c");
  assert.equal(sig({ moving: 0, bite: 1, wound: 0 }), "a564c753");
  assert.equal(sig({ moving: 0, bite: 0, wound: .4 }), "4ac3a5dd");
  assert.equal(sig({ moving: .6, bite: 1, wound: .8 }), "71ddb857");
});

test("a cor é gelo azul e tudo cabe sob a barra de vida, com os braços erguidos e a flutuação", () => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.base.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(b > r + 80 && b > g, "azul de gelo");
  const top = (bite: number, time: number): number => {
    let min = 0;
    const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { if ((name === "moveTo" || name === "lineTo") && typeof args[1] === "number") min = Math.min(min, args[1]); if (name === "ellipse" && typeof args[1] === "number" && typeof args[3] === "number") min = Math.min(min, args[1] - args[3]); if (name === "arc" && typeof args[1] === "number" && typeof args[2] === "number") min = Math.min(min, args[1] - args[2]); }, set: () => true }) as unknown as CanvasRenderingContext2D;
    drawIceElemental(stub, CREATURE_PALETTE, time, { seed: .3, phase: 0, moving: 0, bite, wound: 0 });
    return min;
  };
  for (const t of [0, 1, 2, 3.5]) assert.ok(top(0, t) > -66 && top(1, t) > -66, `cabe sob a barra de vida em t=${t}`);
});

test("a arte mora na pasta da região e da espécie, sem importar outra região", () => {
  for (const file of ["src/monsters/north/elementals/ice-elemental.ts", "src/render/creatures/north/elementals/iceElemental.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/creatures\/(center|south|east|west)\//.test(readFileSync("src/render/creatures/north/elementals/iceElemental.ts", "utf8")));
});
