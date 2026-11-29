import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OfflineSimulation } from "../src/engine/OfflineSimulation.ts";
import { Slime } from "../src/actors/Slime.ts";
import { Companion, COMPANION_FOLLOW_START, COMPANION_FOLLOW_STOP, COMPANION_SPEED, COMPANION_STUCK_SECONDS, COMPANION_TELEPORT_DISTANCE, type CompanionMonster, type CompanionWorld } from "../src/engine/companion/Companion.ts";
import { COMPANION_DAMAGE_PERCENT, companionProfile } from "../src/engine/companion/CompanionProfile.ts";
import { COMPANION_AGGRO_RADIUS, COMPANION_LEASH_RADIUS, chooseTarget } from "../src/engine/companion/companionTarget.ts";
import { isCompanionClass, normalizeCompanion } from "../src/engine/companion/companionSave.ts";
import { BOWS } from "../src/engine/character/Bows.ts";
import { CROOKS } from "../src/engine/character/Crooks.ts";
import { STAVES } from "../src/engine/character/Staves.ts";
import { WEAPONS } from "../src/engine/character/Weapons.ts";
import { ATTACK_DURATION, ATTACK_REACH } from "../src/engine/combat/combat.ts";
import { TILE_SIZE } from "../src/world/terrain.ts";
import { protectedSurfaceTile } from "../src/world/village.ts";

/** O companheiro, lote C1a (ADR 0133): o perfil por vocação, a escolha do alvo, seguir e lutar, e a ligação com o mundo e o save. */
const SEED = 842136;
const read = (path: string): string => readFileSync(path, "utf8");
const OPEN = { canMove: () => true };
class Mob implements CompanionMonster {
  readonly id: string; x: number; y: number; hp: number; readonly defense: number; hits: Array<{ x: number; y: number; damage: number }> = [];
  constructor(id: string, x: number, y: number, hp = 100, defense = 0) { this.id = id; this.x = x; this.y = y; this.hp = hp; this.defense = defense; }
  takeHit(sx: number, sy: number, damage = 1): void { this.hits.push({ x: sx, y: sy, damage }); this.hp = Math.max(0, this.hp - damage); }
}
const mobs = (...list: Mob[]): Map<string, CompanionMonster> => new Map(list.map(m => [m.id, m]));
const world = (extra: Partial<CompanionWorld> & { monsters?: ReadonlyMap<string, CompanionMonster> } = {}): CompanionWorld =>
  ({ hero: { x: 0, y: 0 }, level: 1, monsters: new Map(), collision: OPEN, ...extra });
const run = (c: Companion, w: CompanionWorld, seconds: number, onKill: (m: CompanionMonster) => void = () => {}): void => { for (let i = 0; i < Math.round(seconds * 60); i++) c.update(1 / 60, w, onKill); };

test("o perfil de combate: a melhor arma do catálogo da vocação para o nível, com 60% do dano; espada de perto, o resto de longe", () => {
  assert.equal(COMPANION_DAMAGE_PERCENT, 60);
  const knight1 = companionProfile("knight", 1), knight100 = companionProfile("knight", 100);
  assert.deepEqual([knight1.weapon, knight1.damage, knight1.interval, knight1.reach, knight1.ranged], [WEAPONS.starter.name, Math.round(WEAPONS.starter.damage * .6), WEAPONS.starter.interval, ATTACK_REACH, false]);
  assert.deepEqual([knight100.weapon, knight100.damage], [WEAPONS.astral.name, Math.round(WEAPONS.astral.damage * .6)]);
  const mage = companionProfile("mage", 20); assert.deepEqual([mage.weapon, mage.damage, mage.interval, mage.reach, mage.ranged], [STAVES.tide.name, Math.round(STAVES.tide.damage * .6), STAVES.tide.interval, 6 * TILE_SIZE, true]);
  const archer = companionProfile("archer", 20); assert.deepEqual([archer.weapon, archer.damage, archer.reach, archer.ranged], [BOWS.bone.name, Math.round(BOWS.bone.damage * .6), 7 * TILE_SIZE, true]);
  const druid = companionProfile("druid", 15); assert.deepEqual([druid.weapon, druid.damage, druid.interval, druid.reach, druid.ranged], [CROOKS.willow.name, Math.round(CROOKS.willow.damage * .6), CROOKS.willow.interval, 5 * TILE_SIZE, true]);
  assert.equal(companionProfile("mage", 9).weapon, STAVES.apprentice.name); assert.equal(companionProfile("mage", 10).weapon, STAVES.breeze.name, "sobe de arma no nível dela");
  assert.equal(companionProfile("archer", 14).weapon, BOWS.horn.name); assert.equal(companionProfile("archer", 15).weapon, BOWS.yew.name);
  assert.equal(companionProfile("druid", 19).weapon, CROOKS.willow.name); assert.equal(companionProfile("druid", 20).weapon, CROOKS.moss.name);
  for (const bad of [0, -5, Number.NaN, 1.9]) assert.equal(companionProfile("knight", bad).weapon, WEAPONS.starter.name, String(bad));
  for (const cls of ["knight", "mage", "archer", "druid"] as const) for (const level of [1, 30, 100]) assert.ok(companionProfile(cls, level).damage >= 1 && companionProfile(cls, level).interval > 0, `${cls} ${level}`);
});

test("a escolha do alvo: o do herói, depois o que já tinha, depois o mais perto do companheiro; só vivos, só na área, empate pelo menor id", () => {
  const hero = { x: 0, y: 0 }, me = { x: 40, y: 0 };
  const a = new Mob("a", 100, 0), b = new Mob("b", 60, 0), far = new Mob("far", COMPANION_AGGRO_RADIUS + 50, 0), dead = new Mob("dead", 50, 0, 0);
  assert.equal(chooseTarget(hero, me, [a, b], null, null), "b", "o mais perto do companheiro");
  assert.equal(chooseTarget(hero, me, [a, b], "a", null), "a", "o alvo marcado pelo herói vence");
  assert.equal(chooseTarget(hero, me, [a, b], null, "a"), "a", "o alvo que já tinha continua");
  assert.equal(chooseTarget(hero, me, [a, b], "a", "b"), "a", "o marcado vence o antigo");
  assert.equal(chooseTarget(hero, me, [dead, a], null, null), "a", "morto não é alvo");
  assert.equal(chooseTarget(hero, me, [dead], "dead", "dead"), null, "nem se o herói o marcou");
  assert.equal(chooseTarget(hero, me, [far], null, null), null, "fora do raio do herói não luta");
  assert.equal(chooseTarget(hero, me, [far], "far", null), "far", "mas o que o herói marcou e está dentro da coleira vale (" + COMPANION_LEASH_RADIUS + ")");
  const tooFar = new Mob("t", COMPANION_LEASH_RADIUS + 10, 0); assert.equal(chooseTarget(hero, me, [tooFar], "t", "t"), null, "além da coleira, nem o marcado");
  assert.equal(chooseTarget(hero, { x: 80, y: 0 }, [new Mob("z", 120, 0), new Mob("y", 40, 0)], null, null), "y", "empate de distância: o menor id");
  assert.equal(chooseTarget(hero, me, [], null, null), null); assert.equal(COMPANION_LEASH_RADIUS, COMPANION_AGGRO_RADIUS * 1.5);
});

test("seguir o herói: anda até perto e para, não passa de colado, e reaparece se ficar longe demais", () => {
  const c = new Companion("knight", 300, 0);
  run(c, world({ hero: { x: 0, y: 0 } }), 6);
  const d = Math.hypot(c.x, c.y); assert.ok(d <= COMPANION_FOLLOW_START && d >= COMPANION_FOLLOW_STOP - 6, `parou perto do herói: ${d.toFixed(1)}`);
  assert.equal(c.moving, 0, "e parado");
  const before = { x: c.x, y: c.y }; run(c, world({ hero: { x: 0, y: 0 } }), 2); assert.deepEqual({ x: c.x, y: c.y }, before, "não anda sem necessidade");
  const step = new Companion("knight", 200, 0); step.update(1 / 60, world(), () => {}); assert.ok(Math.abs(200 - step.x - COMPANION_SPEED * (1 + 1.5 * 0 + Math.min(1.5, (200 - 96) / 128)) / 60) < 1e-6, "a velocidade cresce com a distância do herói");
  assert.ok(step.faceX < 0, "olha para onde anda");
  assert.equal(COMPANION_TELEPORT_DISTANCE, 512, "16 tiles"); const nearBy = new Companion("knight", COMPANION_TELEPORT_DISTANCE - 20, 0); nearBy.update(1 / 60, world(), () => {}); assert.ok(Math.hypot(nearBy.x, nearBy.y) > 300, "logo antes do limite ele corre atrás, não reaparece");
  const lost = new Companion("knight", 612, 0); lost.update(1 / 60, world(), () => {});
  assert.ok(Math.hypot(lost.x, lost.y) < 100, "longe demais, reaparece junto do herói: " + Math.hypot(lost.x, lost.y));
  const nan = new Companion("knight", Number.NaN, 5); nan.update(1 / 60, world(), () => {}); assert.ok(Number.isFinite(nan.x) && Math.hypot(nan.x, nan.y) < 100, "coordenada inválida também volta");
});

test("preso: sem sair do lugar por 2,5 s, longe do herói, reaparece perto dele", () => {
  const wall = { canMove: (x: number) => x < 150 || x > 160 === false ? x < 150 : false };
  const c = new Companion("knight", 140, 0);
  const w = world({ hero: { x: 400, y: 0 }, collision: { canMove: (x: number) => x < 150 } });
  void wall;
  run(c, w, COMPANION_STUCK_SECONDS - 0.5); assert.ok(c.x < 150, "ainda preso na parede");
  const w2 = world({ hero: { x: 400, y: 0 }, collision: { canMove: (x: number) => x < 150 || x > 390 } });
  run(c, w2, 1.5); assert.ok(c.x > 390, "passou da conta: reapareceu junto do herói em " + c.x.toFixed(0));
  assert.equal(COMPANION_STUCK_SECONDS, 2.5);
});

test("lutar: persegue o alvo até o alcance e golpeia no ritmo da arma, com dano menos a defesa; o golpe derrubado chama onKill", () => {
  const knight = new Companion("knight", 20, 0), p = knight.profile;
  const dummy = new Mob("m1", 120, 0, 1000, 3);
  run(knight, world({ monsters: mobs(dummy) }), 6);
  assert.ok(dummy.hits.length >= 4, "golpeou várias vezes: " + dummy.hits.length);
  assert.ok(Math.hypot(knight.x - dummy.x, knight.y - dummy.y) <= p.reach, "chegou ao alcance da espada");
  for (const hit of dummy.hits) assert.equal(hit.damage, Math.max(1, p.damage - 3), "dano da arma menos a defesa do alvo");
  assert.equal(knight.targetId, "m1");
  // o ritmo: nunca dois golpes mais perto que o intervalo da arma
  const solo = new Companion("knight", 20, 0), target = new Mob("m2", 40, 0, 10_000); const stamps: number[] = [];
  for (let i = 0; i < 60 * 8; i++) { const n = target.hits.length; solo.update(1 / 60, world({ monsters: mobs(target) }), () => {}); if (target.hits.length > n) stamps.push(i / 60); }
  for (let i = 1; i < stamps.length; i++) assert.ok(stamps[i]! - stamps[i - 1]! >= solo.profile.interval - 1 / 60 - 1e-9, `intervalo ${(stamps[i]! - stamps[i - 1]!).toFixed(2)}`);
  assert.ok(stamps.length >= Math.floor(8 / solo.profile.interval) - 1, "e não deixa de golpear: " + stamps.length);
  // derrubar
  const killer = new Companion("knight", 20, 0), weak = new Mob("w", 30, 0, 1); const killed: string[] = [];
  for (let i = 0; i < 60 && killed.length === 0; i++) killer.update(1 / 60, world({ monsters: mobs(weak) }), m => killed.push(m.id));
  assert.deepEqual(killed, ["w"], "onKill uma vez, com o monstro"); assert.equal(killer.targetId, null, "e larga o alvo na hora, sem esperar a próxima escolha");
  run(killer, world({ monsters: mobs(weak) }), 1, m => killed.push(m.id)); assert.deepEqual(killed, ["w"], "o morto não é derrubado de novo");
});

test("o golpe respeita o alcance, o caminho livre, a zona segura e a espera; a pose de atacar dura um golpe", () => {
  const archer = new Companion("archer", 0, 0), near = new Mob("n", 200, 0, 1000);
  archer.update(1 / 60, world({ monsters: mobs(near) }), () => {}); assert.equal(near.hits.length, 1, "o arco alcança 200 px");
  assert.equal(archer.attackTime, ATTACK_DURATION, "a pose de atacar começa"); archer.update(1 / 60, world({ monsters: mobs(near) }), () => {}); assert.ok(archer.attackTime < ATTACK_DURATION && archer.attackTime > 0);
  assert.equal(near.hits.length, 1, "a espera impede o segundo golpe");
  run(archer, world(), 1); assert.equal(archer.attackTime, 0, "a pose termina");
  const walled = new Companion("archer", 0, 0), behind = new Mob("b", 150, 0, 1000);
  run(walled, world({ monsters: mobs(behind), collision: { canMove: (x: number) => !(x > 70 && x < 90) } }), 2); assert.equal(behind.hits.length, 0, "parede no meio: sem golpe");
  const safe = new Companion("archer", 0, 0), calm = new Mob("c", 100, 0, 1000);
  run(safe, world({ monsters: mobs(calm), safeZone: true }), 2); assert.equal(calm.hits.length, 0, "na vila ele não ataca"); assert.equal(safe.targetId, null);
  const melee = new Companion("knight", 0, 0), outOfReach = new Mob("o", ATTACK_REACH + 4, 0, 1000);
  melee.update(1 / 60, world({ monsters: mobs(outOfReach) }), () => {}); assert.equal(outOfReach.hits.length, 0, "a espada não alcança além de " + ATTACK_REACH);
  for (const bad of [0, -1, Number.NaN, Infinity]) { const c = new Companion("knight", 5, 5); c.update(bad, world(), () => {}); assert.deepEqual([c.x, c.y], [5, 5], "passo inválido: " + bad); }
  const big = new Companion("knight", 300, 0); big.update(10, world(), () => {}); assert.ok(300 - big.x <= COMPANION_SPEED * 2.5 * 0.1 + 1e-9, "um passo longo conta no máximo 0,1 s");
});

test("o nível do herói muda a arma do companheiro no meio do caminho", () => {
  const c = new Companion("mage", 0, 0, 1), w = (level: number) => world({ level });
  assert.equal(c.profile.weapon, STAVES.apprentice.name);
  c.update(1 / 60, w(10), () => {}); assert.equal(c.profile.weapon, STAVES.breeze.name);
  c.update(1 / 60, w(10), () => {}); assert.equal(c.profile.weapon, STAVES.breeze.name);
});

test("o save do companheiro: só uma vocação que existe vale; qualquer outra coisa é 'sem companheiro'", () => {
  for (const cls of ["knight", "mage", "archer", "druid"]) { assert.equal(isCompanionClass(cls), true, cls); assert.deepEqual(normalizeCompanion({ heroClass: cls }), { heroClass: cls }); }
  for (const bad of [undefined, null, 3, "mage", [], {}, { heroClass: "lua" }, { heroClass: 4 }, { heroClass: "Mage" }]) { assert.equal(normalizeCompanion(bad), undefined, JSON.stringify(bad)); }
  assert.equal(isCompanionClass("lua"), false); assert.equal(isCompanionClass(null), false);
  assert.deepEqual(normalizeCompanion({ heroClass: "druid", level: 99, x: 5 }), { heroClass: "druid" }, "só a vocação é guardada");
});

/** Um mundo com o herói num lugar livre e longe da vila, sem monstros. */
function openWorld(extra: Record<string, unknown> = {}): OfflineSimulation {
  const base = new OfflineSimulation(SEED); let spot: { x: number; y: number } | null = null;
  for (let tx = 80; tx < 400 && !spot; tx++) { const x = (tx + 0.5) * TILE_SIZE, y = 0.5 * TILE_SIZE; if (base.collision.canMove(x, y) && !protectedSurfaceTile(tx, 0) && base.collision.canMove(x + 60, y) && base.collision.canMove(x - 60, y)) spot = { x, y }; }
  assert.ok(spot, "achou um lugar livre");
  const sim = new OfflineSimulation(SEED, { ...base.snapshot(), x: spot!.x, y: spot!.y, ...extra } as never); sim.slimes.clear(); return sim;
}
const WALK = { x: 0, y: 0 } as never;

test("no mundo: recrutar e dispensar; um só por vez; vocação inválida recusa; o companheiro nasce junto do herói", () => {
  const sim = openWorld();
  assert.equal(sim.companion, null);
  assert.equal(sim.recruitCompanion("lua"), "unknown-class"); assert.equal(sim.recruitCompanion(undefined), "unknown-class"); assert.equal(sim.companion, null);
  assert.equal(sim.recruitCompanion("archer"), "recruited"); assert.equal(sim.companion!.heroClass, "archer");
  assert.ok(Math.hypot(sim.companion!.x - sim.player.x, sim.companion!.y - sim.player.y) < 40, "nasce junto do herói");
  assert.equal(sim.recruitCompanion("mage"), "already-recruited"); assert.equal(sim.companion!.heroClass, "archer", "o primeiro fica");
  assert.equal(sim.dismissCompanion(), true); assert.equal(sim.companion, null); assert.equal(sim.dismissCompanion(), false);
});

test("o save do mundo guarda só a vocação do companheiro; sem companheiro, o campo nem existe; save de outro mundo e save velho não trazem companheiro", () => {
  const sim = openWorld(); assert.equal("companion" in sim.snapshot(), false, "sem companheiro, sem campo");
  sim.recruitCompanion("druid"); const saved = JSON.parse(JSON.stringify(sim.snapshot())) as { companion?: unknown }; assert.deepEqual(saved.companion, { heroClass: "druid" });
  const back = new OfflineSimulation(SEED, saved as never); assert.equal(back.companion?.heroClass, "druid"); assert.ok(Math.hypot(back.companion!.x - back.player.x, back.companion!.y - back.player.y) < 40, "volta junto do herói");
  assert.equal(new OfflineSimulation(SEED + 1, saved as never).companion, null, "o save é de outro mundo");
  assert.equal(new OfflineSimulation(SEED, { ...saved, companion: { heroClass: "lua" } } as never).companion, null, "vocação inválida");
  assert.equal(new OfflineSimulation(SEED, { ...saved, companion: "x" } as never).companion, null);
  const old = { ...saved }; delete old.companion; assert.equal(new OfflineSimulation(SEED, old as never).companion, null, "save de antes do companheiro");
  assert.equal(back.companion!.profile.weapon, companionProfile("druid", 1).weapon);
});

test("no mundo: o companheiro segue o herói que anda e o que ele derruba rende experiência, saque e abate ao herói", () => {
  const sim = openWorld(); sim.recruitCompanion("knight");
  const walker = (dir: { x: number; y: number }): void => { for (let i = 0; i < 90; i++) sim.update(1 / 60, dir as never, false); };
  const startX = sim.player.x; walker({ x: 1, y: 0 }); assert.ok(sim.player.x > startX + 40, "o herói andou");
  assert.ok(Math.hypot(sim.companion!.x - sim.player.x, sim.companion!.y - sim.player.y) <= 120, "e o companheiro foi atrás");
  const slime = new Slime("sl-1", sim.player.x + 90, sim.player.y); sim.slimes.set(slime.id, slime);
  const xp = sim.experience, kills = sim.kills; let changed = false;
  for (let i = 0; i < 60 * 12 && sim.slimes.has("sl-1"); i++) changed = sim.update(1 / 60, WALK, false) || changed;
  assert.equal(sim.slimes.has("sl-1"), false, "o companheiro derrubou o slime sozinho"); assert.ok(changed, "o mundo avisa que há progresso para salvar");
  assert.ok(sim.experience > xp, "o herói ganhou experiência"); assert.ok(sim.kills >= kills + 1, "e o abate (o mundo povoa o entorno ao andar, então ele pode ter derrubado mais de um)");
  assert.ok([...sim.drops.values()].some(d => d.item === "gel" || d.item === "coin"), "e o saque ficou no chão");
  assert.equal(sim.defeated.has("sl-1"), true);
});

test("o alvo marcado pelo herói é o do companheiro; sem companheiro nada muda; na vila ele não ataca", () => {
  const sim = openWorld(); sim.recruitCompanion("knight");
  const a = new Slime("a", sim.player.x + 60, sim.player.y + 10), b = new Slime("b", sim.player.x + 70, sim.player.y - 100); sim.slimes.set("a", a); sim.slimes.set("b", b);
  sim.update(1 / 60, WALK, false, "b"); assert.equal(sim.companion!.targetId, "b", "o alvo marcado vence o mais perto");
  const lone = openWorld(); const s = new Slime("s", lone.player.x + 40, lone.player.y); lone.slimes.set("s", s); const hp = s.hp;
  for (let i = 0; i < 120; i++) lone.update(1 / 60, WALK, false); assert.equal(s.hp, hp, "sem companheiro, ninguém fere o slime (o herói não ataca sozinho)");
  const village = new OfflineSimulation(SEED); village.recruitCompanion("knight"); assert.equal(protectedSurfaceTile(Math.floor(village.player.x / TILE_SIZE), Math.floor(village.player.y / TILE_SIZE)), true, "o herói começa na vila");
  const calm = new Slime("calm", village.player.x + 40, village.player.y); village.slimes.set("calm", calm); const calmHp = calm.hp;
  for (let i = 0; i < 120; i++) village.update(1 / 60, WALK, false); assert.equal(calm.hp, calmHp, "na vila o companheiro não ataca");
});

test("determinístico: duas simulações iguais com o mesmo companheiro dão a mesma posição, e o código dele não usa sorteio nem relógio", () => {
  const trace = (): string => { const sim = openWorld(); sim.recruitCompanion("mage"); const sl = new Slime("d", sim.player.x + 120, sim.player.y + 20); sim.slimes.set("d", sl); const out: string[] = [];
    for (let i = 0; i < 300; i++) { sim.update(1 / 60, { x: i % 90 < 45 ? 1 : -1, y: 0 } as never, false); if (i % 30 === 0) out.push(`${sim.companion!.x.toFixed(3)},${sim.companion!.y.toFixed(3)},${sl.hp}`); } return out.join("|"); };
  assert.equal(trace(), trace());
  for (const file of ["Companion", "CompanionProfile", "companionTarget", "companionSave"]) { const text = read(`src/engine/companion/${file}.ts`); for (const banned of ["Math.random", "Date.now", "performance.now"]) assert.equal(text.includes(banned), false, `${file} não usa ${banned}`); }
});

test("a ligação: a simulação tem o companheiro, recruta, dispensa, salva e dá o passo dele no fim do passo do herói", () => {
  const sim = read("src/engine/OfflineSimulation.ts");
  assert.match(sim, /companion: Companion \| null = null;/); assert.match(sim, /recruitCompanion\(heroClass: unknown\)/); assert.match(sim, /dismissCompanion\(\): boolean/);
  assert.match(sim, /\.\.\.\(this\.companion \? \{ companion: \{ heroClass: this\.companion\.heroClass \} \} : \{\}\),/);
  assert.match(sim, /if \(this\.tickCompanion\(dt, strikeTargetId, defense\)\) changed = true;\s*\n\s*\/\/ O jogador recolhe/);
  assert.match(sim, /safeZone: protectedSurfaceTile\(/); assert.match(sim, /this\.registerDefeat\(mob\.id, slime, defense\)/);
});
