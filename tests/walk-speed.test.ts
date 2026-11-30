import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OfflineSimulation } from "../src/engine/OfflineSimulation.ts";
import { Slime } from "../src/actors/Slime.ts";
import { Player } from "../src/actors/Player.ts";
import { WALK_SPEED_BONUS_PERCENT_PER_LEVEL, WALK_SPEED_MAX_LEVEL, levelSpeedBonusPercent, walkSpeedScale } from "../src/engine/character/walkSpeed.ts";
import { MAX_LEVEL, experienceForLevel, grantExperience, levelForExperience } from "../src/engine/character/Experience.ts";
import { ClassicTileWalker } from "../src/engine/movement/ClassicTileWalker.ts";
import { TILE_SIZE } from "../src/world/terrain.ts";
import { protectedSurfaceTile } from "../src/world/village.ts";

/** A velocidade de caminhada que cresce com o nível (ADR 0134): a fórmula, a subida de nível, o save e a distância de verdade. */
const SEED = 842136;
const read = (path: string): string => readFileSync(path, "utf8");
const OPEN = { canMove: () => true };
const heroAt = (level: number, heroClass: "knight" | "mage" | "archer" | "druid" = "knight") => new OfflineSimulation(SEED, { ...new OfflineSimulation(SEED).snapshot(), experience: experienceForLevel(level), heroClass } as never);

test("a fórmula: 0 no nível 1, +0,1% por nível até cerca de +10% no 100; nível inválido conta como 1; acima do máximo, o do máximo", () => {
  assert.equal(WALK_SPEED_BONUS_PERCENT_PER_LEVEL, 0.1); assert.equal(WALK_SPEED_MAX_LEVEL, MAX_LEVEL, "o teto do bônus é o nível máximo do jogo");
  assert.equal(levelSpeedBonusPercent(1), 0); assert.ok(Math.abs(levelSpeedBonusPercent(2) - 0.1) < 1e-12); assert.ok(Math.abs(levelSpeedBonusPercent(51) - 5) < 1e-12);
  assert.ok(Math.abs(levelSpeedBonusPercent(100) - 9.9) < 1e-12, "cerca de +10% no nível 100");
  assert.equal(levelSpeedBonusPercent(500), levelSpeedBonusPercent(100), "acima do máximo não passa do teto");
  for (const bad of [0, -3, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) assert.ok(levelSpeedBonusPercent(bad) === 0 || bad === Number.POSITIVE_INFINITY, String(bad));
  assert.equal(levelSpeedBonusPercent(Number.NaN), 0); assert.equal(levelSpeedBonusPercent(1.9), 0, "nível fracionário vale o inteiro de baixo");
  let last = -1; for (let level = 1; level <= 100; level++) { const b = levelSpeedBonusPercent(level); assert.ok(b > last || level === 1, `cresce a cada nível: ${level}`); last = b; }
});

test("a velocidade da vocação vezes o bônus do nível: o Arqueiro continua mais ágil e as outras seguem juntas", () => {
  assert.equal(walkSpeedScale("knight", 1), 1); assert.equal(walkSpeedScale("mage", 1), 1); assert.equal(walkSpeedScale("druid", 1), 1); assert.ok(Math.abs(walkSpeedScale("archer", 1) - 1.1) < 1e-12);
  assert.ok(Math.abs(walkSpeedScale("knight", 100) - 1.099) < 1e-12); assert.ok(Math.abs(walkSpeedScale("archer", 100) - 1.1 * 1.099) < 1e-12, "em cima da velocidade da vocação");
  for (const level of [1, 25, 100]) assert.ok(walkSpeedScale("archer", level) > walkSpeedScale("knight", level), `o Arqueiro segue mais ágil no nível ${level}`);
  assert.ok(walkSpeedScale("knight", 30) < walkSpeedScale("knight", 31));
});

test("no mundo: o herói nasce com a velocidade do nível do save e do nível 1 num mundo novo; renascer não perde o bônus", () => {
  assert.equal(new OfflineSimulation(SEED).player.speedScale, 1); assert.ok(Math.abs(new OfflineSimulation(SEED, undefined, "archer").player.speedScale - 1.1) < 1e-12, "mundo novo: só a vocação");
  const veteran = heroAt(60); assert.ok(Math.abs(veteran.player.speedScale - walkSpeedScale("knight", 60)) < 1e-12, "o save de nível 60 volta com o bônus do nível 60");
  assert.ok(Math.abs(heroAt(40, "archer").player.speedScale - walkSpeedScale("archer", 40)) < 1e-12);
  veteran.player.hp = 0; veteran.update(.05, { x: 0, y: 0 } as never, false); assert.equal(veteran.respawn(), true);
  assert.ok(Math.abs(veteran.player.speedScale - walkSpeedScale("knight", 60)) < 1e-12, "depois de renascer");
  assert.equal("speedScale" in veteran.snapshot(), false, "não é salvo: sai do nível");
});

test("subir de nível acelera na hora, no herói da superfície e no da caverna; quem não tem o campo não é tocado", () => {
  const hero = new Player(100), next = grantExperience(0, experienceForLevel(11), hero, "knight");
  assert.equal(levelForExperience(next), 11); assert.ok(Math.abs(hero.speedScale - walkSpeedScale("knight", 11)) < 1e-12);
  const archer = new Player(100); grantExperience(0, experienceForLevel(21), archer, "archer"); assert.ok(Math.abs(archer.speedScale - walkSpeedScale("archer", 21)) < 1e-12);
  const plain = { hp: 100, maxHp: 100 } as { hp: number; maxHp: number; speedScale?: number }; grantExperience(0, experienceForLevel(11), plain, "knight"); assert.equal("speedScale" in plain, false, "sem o campo, nada é criado");
  const same = new Player(100); same.speedScale = 5; grantExperience(0, 0, same, "knight"); assert.ok(Math.abs(same.speedScale - 1) < 1e-12, "sem nível novo, a conta é refeita pelo nível de agora");
  // no mundo: um abate que dá o nível seguinte acelera o herói (aqui o companheiro derruba o slime, e a experiência vai para o herói)
  const sim = new OfflineSimulation(SEED); let spot: { x: number; y: number } | null = null;
  for (let tx = 80; tx < 400 && !spot; tx++) { const x = (tx + 0.5) * TILE_SIZE, y = 0.5 * TILE_SIZE; if (sim.collision.canMove(x, y) && !protectedSurfaceTile(tx, 0)) spot = { x, y }; }
  const edge = new OfflineSimulation(SEED, { ...sim.snapshot(), x: spot!.x, y: spot!.y, experience: experienceForLevel(2) - 1 } as never); edge.slimes.clear(); edge.recruitCompanion("knight");
  assert.equal(levelForExperience(edge.experience), 1); assert.equal(edge.player.speedScale, 1);
  const slime = new Slime("lv", edge.player.x + 50, edge.player.y); slime.hp = 1; edge.slimes.set("lv", slime);
  for (let i = 0; i < 60 * 8 && edge.slimes.has("lv"); i++) edge.update(1 / 60, { x: 0, y: 0 } as never, false);
  assert.equal(edge.slimes.has("lv"), false, "o slime caiu"); assert.ok(levelForExperience(edge.experience) >= 2, "o herói subiu de nível");
  assert.ok(Math.abs(edge.player.speedScale - walkSpeedScale("knight", levelForExperience(edge.experience))) < 1e-12 && edge.player.speedScale > 1, "e já anda mais depressa: " + edge.player.speedScale);
});

test("a distância andada em um segundo cresce com o nível, na proporção da fórmula (tile e passo livre)", () => {
  const distance = (level: number, heroClass: "knight" | "archer" = "knight"): number => { const sim = heroAt(level, heroClass); const walker = new ClassicTileWalker(); const p = sim.player; const x0 = p.x;
    for (let i = 0; i < 60; i++) walker.advance(1 / 60, { x: 1, y: 0 } as never, p, OPEN); return Math.abs(p.x - x0); };
  const d1 = distance(1), d100 = distance(100);
  assert.ok(d100 > d1, "o nível 100 anda mais que o 1: " + d100.toFixed(1) + " contra " + d1.toFixed(1));
  assert.ok(Math.abs(d100 / d1 - 1.099) < 0.03, "cerca de 9,9% a mais: " + (d100 / d1).toFixed(4));
  assert.ok(distance(50) > d1 && distance(50) < d100, "o meio fica no meio");
  assert.ok(distance(1, "archer") > d1, "o Arqueiro segue mais ágil");
  const free1 = new Player(100), free100 = new Player(100); free1.speedScale = walkSpeedScale("knight", 1); free100.speedScale = walkSpeedScale("knight", 100);
  for (let i = 0; i < 60; i++) { free1.update(1 / 60, { x: 1, y: 0 }, OPEN); free100.update(1 / 60, { x: 1, y: 0 }, OPEN); }
  assert.ok(Math.abs(free100.x / free1.x - 1.099) < 0.03, "o passo livre (caverna) também: " + (free100.x / free1.x).toFixed(4));
});

test("a ligação: a fórmula está no motor e na subida de nível, e não usa sorteio nem relógio", () => {
  const sim = read("src/engine/OfflineSimulation.ts"), exp = read("src/engine/character/Experience.ts"), speed = read("src/engine/character/walkSpeed.ts");
  assert.match(sim, /this\.player\.speedScale = walkSpeedScale\(this\.heroClass, levelForExperience\(this\.experience\)\);\s*\n\s*\/\/ O companheiro/); assert.match(sim, /this\.player\.speedScale = walkSpeedScale\(this\.heroClass, levelForExperience\(this\.experience\)\);\s*\n\s*this\.player\.x = RESPAWN/);
  assert.match(exp, /if \(hero\.speedScale !== undefined\) hero\.speedScale = walkSpeedScale\(heroClass, levelForExperience\(next\)\);/);
  for (const banned of ["Math.random", "Date.now", "performance.now"]) assert.equal(speed.includes(banned), false, banned);
});
