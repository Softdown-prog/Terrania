import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Companion, type CompanionMonster, type CompanionWorld } from "../src/engine/companion/Companion.ts";
import { COMPANION_CONTACT_RANGE, COMPANION_HURT_INTERVAL, COMPANION_REGEN_DELAY, COMPANION_REVIVE_SECONDS, companionMaxHp } from "../src/engine/companion/companionHealth.ts";
import { maxHpForExperience, experienceForLevel } from "../src/engine/character/Experience.ts";
import { OfflineSimulation } from "../src/engine/OfflineSimulation.ts";
import { Slime } from "../src/actors/Slime.ts";
import { CREATURE_CATALOG } from "../src/actors/CreatureCatalog.ts";
import { companionView } from "../src/render/companion/companionView.ts";

const read = (path: string): string => readFileSync(path, "utf8");
const open = { canMove: () => true };
const world = (mobs: readonly CompanionMonster[] = [], over: Partial<CompanionWorld> = {}): CompanionWorld =>
  ({ hero: { x: 100, y: 100 }, level: 1, monsters: new Map(mobs.map(mob => [mob.id, mob])), collision: open, safeZone: false, ...over });
const step = (companion: Companion, w: CompanionWorld, seconds: number): void => { for (let t = 0; t < seconds; t += 0.05) companion.update(0.05, w, () => undefined); };
/** Um monstro parado que só morde (sem se mexer): `Slime` de verdade, com o golpe de contato do catálogo. */
const biter = (id: string, x: number, y: number): Slime => new Slime(id, x, y);
const bite = CREATURE_CATALOG.slime.contactDamage;

test("a vida máxima é 70% da do herói da mesma vocação e nível", () => {
  assert.equal(companionMaxHp("knight", 1), 70);
  assert.equal(companionMaxHp("knight", 11), Math.round(200 * 0.7));
  for (const heroClass of ["mage", "archer", "druid"] as const) {
    const hero = maxHpForExperience(experienceForLevel(20), heroClass);
    assert.equal(companionMaxHp(heroClass, 20), Math.round(hero * 0.7), heroClass);
  }
  assert.equal(companionMaxHp("knight", Number.NaN), 70, "nível inválido vale 1");
});

test("o companheiro nasce com a vida cheia", () => {
  const c = new Companion("knight", 100, 100, 5);
  assert.deepEqual([c.hp, c.maxHp, c.down], [companionMaxHp("knight", 5), companionMaxHp("knight", 5), false]);
});

test("um monstro colado leva o golpe de contato dele; golpe seguinte só depois do intervalo", () => {
  const c = new Companion("knight", 100, 100);
  const mob = biter("m", 100 + COMPANION_CONTACT_RANGE - 4, 100);
  mob.hp = 99; // não morre com o golpe do companheiro durante o teste
  c.update(0.05, world([mob]), () => undefined);
  assert.equal(c.hp, c.maxHp - bite, "primeiro golpe");
  step(c, world([mob]), COMPANION_HURT_INTERVAL - 0.2);
  assert.equal(c.hp, c.maxHp - bite, "ainda esperando o intervalo");
  step(c, world([mob]), 0.4);
  assert.equal(c.hp, c.maxHp - 2 * bite, "segundo golpe");
});

test("monstro fora do alcance de contato, morto, ou atrás de parede não fere", () => {
  const far = biter("longe", 100 + COMPANION_CONTACT_RANGE + 30, 100);
  const dead = biter("morto", 105, 100); dead.hp = 0;
  const c = new Companion("knight", 100, 100);
  c.order = "wait";
  step(c, world([far, dead]), 2);
  assert.equal(c.hp, c.maxHp);
  const walled = biter("parede", 120, 100);
  const c2 = new Companion("knight", 100, 100);
  c2.order = "wait";
  step(c2, { ...world([walled]), collision: { canMove: (x: number) => x < 110 } }, 2);
  assert.equal(c2.hp, c2.maxHp, "sem caminho livre não há contato");
});

test("só o golpe mais forte entre os monstros colados vale (não soma todos de uma vez)", () => {
  const weak = biter("a", 110, 100), strong = biter("b", 112, 100);
  weak.hp = strong.hp = 99;
  const strongKind = Object.entries(CREATURE_CATALOG).map(([, d]) => d.contactDamage).sort((x, y) => y - x)[0]!;
  const c = new Companion("knight", 100, 100, 100);
  Object.defineProperty(strong, "contactPower", { value: strongKind + 5 });
  c.update(0.05, world([weak, strong]), () => undefined);
  assert.equal(c.maxHp - c.hp, strongKind + 5);
});

test("sem golpe por mais de 6 segundos ele se recupera sozinho, devagar, sem passar do máximo", () => {
  const c = new Companion("knight", 100, 100);
  const mob = biter("m", 110, 100); mob.hp = 99; mob.contactCooldown = 0;
  c.hp = 12; c.order = "wait";
  c.update(0.05, world([mob]), () => undefined); // o golpe zera a contagem
  const hurt = c.hp;
  assert.ok(hurt < 12);
  step(c, world(), COMPANION_REGEN_DELAY - 1);
  assert.equal(c.hp, hurt, "ainda esperando");
  step(c, world(), 3);
  assert.ok(c.hp > hurt && c.hp < c.maxHp, `recuperando: ${c.hp}`);
  step(c, world(), 120);
  assert.equal(c.hp, c.maxHp);
});

test("levar um golpe zera a contagem da recuperação", () => {
  const c = new Companion("knight", 100, 100);
  c.hp = 40;
  step(c, world(), COMPANION_REGEN_DELAY + 1);
  const mid = c.hp;
  assert.ok(mid > 40);
  const mob = biter("m", 110, 100); mob.hp = 99;
  c.order = "wait";
  c.update(0.05, world([mob]), () => undefined);
  const after = c.hp;
  assert.ok(after < mid);
  step(c, world(), 2);
  assert.equal(c.hp, after, "logo depois do golpe não recupera");
});

test("sem vida ele cai: para tudo, perde o alvo, e não luta nem anda", () => {
  const c = new Companion("knight", 100, 100);
  c.hp = 1; c.targetId = "x"; c.attackTime = 0.2; c.moving = 1;
  const mob = biter("m", 110, 100); mob.hp = 99;
  c.update(0.05, world([mob]), () => undefined);
  assert.deepEqual([c.down, c.hp, c.targetId, c.attackTime, c.moving], [true, 0, null, 0, 0]);
  const at = [c.x, c.y], mobHp = mob.hp;
  step(c, world([mob], { hero: { x: 500, y: 100 } }), 3);
  assert.deepEqual([c.x, c.y], at, "caído não anda");
  assert.equal(mob.hp, mobHp, "caído não ataca");
});

test("caído, ele volta inteiro depois de 5 segundos com o herói num lugar seguro, e não antes nem fora dele", () => {
  const c = new Companion("knight", 100, 100);
  c.hp = 1;
  const mob = biter("m", 110, 100); mob.hp = 99;
  c.update(0.05, world([mob]), () => undefined);
  assert.equal(c.down, true);
  step(c, world([], { safeZone: false }), 30);
  assert.equal(c.down, true, "fora da zona segura continua caído");
  step(c, world([], { safeZone: true }), COMPANION_REVIVE_SECONDS - 1);
  assert.equal(c.down, true, "ainda não deu o tempo");
  step(c, world([], { safeZone: true }), 2);
  assert.deepEqual([c.down, c.hp], [false, c.maxHp]);
});

test("a contagem de volta recomeça se o herói sai da zona segura", () => {
  const c = new Companion("knight", 100, 100);
  c.hp = 1;
  const mob = biter("m", 110, 100); mob.hp = 99;
  c.update(0.05, world([mob]), () => undefined);
  step(c, world([], { safeZone: true }), COMPANION_REVIVE_SECONDS - 1);
  step(c, world([], { safeZone: false }), 0.1);
  step(c, world([], { safeZone: true }), COMPANION_REVIVE_SECONDS - 1);
  assert.equal(c.down, true);
});

test("em zona segura ele não leva golpe", () => {
  const c = new Companion("knight", 100, 100);
  const mob = biter("m", 110, 100); mob.hp = 99;
  c.order = "wait";
  step(c, world([mob], { safeZone: true }), 3);
  assert.equal(c.hp, c.maxHp);
});

test("subir de nível aumenta a vida máxima e dá a diferença; caído continua caído", () => {
  const c = new Companion("knight", 100, 100, 1);
  c.hp = 30;
  c.update(0.05, world([], { level: 11 }), () => undefined);
  assert.equal(c.maxHp, companionMaxHp("knight", 11));
  const gained = companionMaxHp("knight", 11) - companionMaxHp("knight", 1);
  assert.ok(Math.abs(c.hp - (30 + gained)) < 1, `deu a diferença (e só um tiquinho de recuperação): ${c.hp}`);
  const d = new Companion("knight", 100, 100, 1);
  d.hp = 0; d.down = true;
  d.update(0.05, world([], { level: 11 }), () => undefined);
  assert.deepEqual([d.down, d.hp], [true, 0]);
});

test("a simulação: o herói renascer traz o companheiro de volta inteiro junto dele", () => {
  const sim = new OfflineSimulation(842136);
  sim.recruitCompanion("knight");
  sim.companion!.hp = 0; sim.companion!.down = true;
  sim.player.hp = 0;
  assert.equal(sim.respawn(), true);
  assert.deepEqual([sim.companion!.down, sim.companion!.hp], [false, sim.companion!.maxHp]);
  assert.ok(Math.hypot(sim.companion!.x - sim.player.x, sim.companion!.y - sim.player.y) < 100);
});

test("o desenho: a vista leva a vida de 0 a 1 (1 sem dado), e a cena e o HUD usam", () => {
  const base = { heroClass: "knight" as const, x: 0, y: 0, faceX: 1, faceY: 0, walkTime: 0, moving: 0, attackTime: 0, profile: { weaponId: "iron" } };
  assert.equal(companionView(base).health, 1);
  assert.equal(companionView({ ...base, hp: 21, maxHp: 70 }).health, 0.3);
  assert.equal(companionView({ ...base, hp: -5, maxHp: 70 }).health, 0);
  assert.equal(companionView({ ...base, hp: 5, maxHp: 0 }).health, 1);
  const scene = read("src/ui/CanvasScene.ts");
  assert.match(scene, /if \(companion\.health < 1\)/);
  for (const mode of ["src/game/modes/caveMode.ts", "src/game/modes/surfaceMode.ts"]) assert.match(read(mode), /host\.sim\.companion && !host\.sim\.companion\.down \? companionView/, mode);
  assert.match(read("src/game/Game.ts"), /hp: Math\.ceil\(companion\.hp\), maxHp: companion\.maxHp, down: companion\.down/);
  assert.match(read("src/app/game-page.html"), /companion\.down \? '\(caiu\)' : companion\.hp \+ '\/' \+ companion\.maxHp/);
});
