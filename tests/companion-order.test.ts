import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Companion, COMPANION_TELEPORT_DISTANCE, type CompanionMonster, type CompanionWorld } from "../src/engine/companion/Companion.ts";
import { otherOrder } from "../src/engine/companion/companionOrder.ts";
import { OfflineSimulation } from "../src/engine/OfflineSimulation.ts";
import { Slime } from "../src/actors/Slime.ts";

const read = (path: string): string => readFileSync(path, "utf8");
const open = { canMove: () => true };

/** Um mundo aberto: o herói numa posição, os monstros dados. */
function world(hero: { x: number; y: number }, mobs: readonly CompanionMonster[] = [], preferredTargetId: string | null = null): CompanionWorld {
  return { hero, level: 1, monsters: new Map(mobs.map(mob => [mob.id, mob])), collision: open, preferredTargetId, safeZone: false };
}
const step = (companion: Companion, w: CompanionWorld, seconds: number): void => {
  for (let t = 0; t < seconds; t += 0.05) companion.update(0.05, w, () => undefined);
};
const slimeAt = (id: string, x: number, y: number): Slime => new Slime(id, x, y);

test("a ordem começa em seguir e alterna entre seguir e esperar", () => {
  assert.equal(new Companion("knight", 0, 0).order, "follow");
  assert.equal(otherOrder("follow"), "wait");
  assert.equal(otherOrder("wait"), "follow");
});

test("seguindo, o companheiro vai atrás do herói (controle do teste de esperar)", () => {
  const companion = new Companion("knight", 0, 0);
  step(companion, world({ x: 300, y: 0 }), 3);
  assert.ok(companion.x > 150, `seguiu: x=${companion.x}`);
});

test("esperando, o companheiro fica onde está mesmo com o herói indo embora", () => {
  const companion = new Companion("knight", 100, 100);
  companion.order = "wait";
  step(companion, world({ x: 400, y: 100 }), 4);
  assert.deepEqual([companion.x, companion.y, companion.moving], [100, 100, 0]);
});

test("esperando, ele não reaparece junto do herói nem a mais de 16 tiles de distância; seguindo, reaparece", () => {
  const far = { x: 100 + COMPANION_TELEPORT_DISTANCE + 200, y: 100 };
  const waiting = new Companion("knight", 100, 100);
  waiting.order = "wait";
  step(waiting, world(far), 1);
  assert.deepEqual([waiting.x, waiting.y], [100, 100]);
  const following = new Companion("knight", 100, 100);
  step(following, world(far), 0.1);
  assert.ok(following.x > 400, "seguindo, foi para perto do herói");
});

test("esperando, ele luta contra o que chega ao alcance dele", () => {
  const companion = new Companion("knight", 100, 100);
  companion.order = "wait";
  const slime = slimeAt("perto", 120, 100);
  const hp = slime.hp;
  step(companion, world({ x: 400, y: 100 }, [slime]), 1);
  assert.ok(slime.hp < hp || slime.hp <= 0, "o bicho ao alcance foi ferido");
  assert.deepEqual([companion.x, companion.y], [100, 100], "e ele não saiu do lugar");
});

test("esperando, ele não persegue o monstro fora do alcance, nem o alvo marcado pelo herói; seguindo, persegue", () => {
  const mob = slimeAt("longe", 250, 100);
  const waiting = new Companion("knight", 100, 100);
  waiting.order = "wait";
  step(waiting, world({ x: 100, y: 100 }, [mob], "longe"), 2);
  assert.deepEqual([waiting.x, waiting.y], [100, 100]);
  assert.equal(mob.hp, slimeAt("x", 0, 0).hp, "o bicho distante não foi ferido");
  const following = new Companion("knight", 100, 100);
  step(following, world({ x: 100, y: 100 }, [slimeAt("longe", 250, 100)], "longe"), 2);
  assert.ok(following.x > 130, `seguindo, foi atrás do bicho: x=${following.x}`);
});

test("esperando, o herói longe com um monstro perto dele não puxa o companheiro (a procura é em volta dele mesmo)", () => {
  const companion = new Companion("knight", 100, 100);
  companion.order = "wait";
  step(companion, world({ x: 900, y: 100 }, [slimeAt("do-heroi", 900, 130)], "do-heroi"), 2);
  assert.equal(companion.targetId, null);
});

test("a ordem sobrevive a chegar junto do herói noutro lugar (joinHero)", () => {
  const companion = new Companion("knight", 100, 100);
  companion.order = "wait";
  companion.joinHero({ x: 500, y: 500 }, open);
  assert.equal(companion.order, "wait");
  assert.ok(Math.hypot(companion.x - 500, companion.y - 500) < 100, "mas chegou perto do herói");
});

test("a simulação alterna a ordem e devolve a nova; sem companheiro devolve null", () => {
  const sim = new OfflineSimulation(842136);
  assert.equal(sim.toggleCompanionOrder(), null);
  assert.equal(sim.recruitCompanion("knight"), "recruited");
  assert.equal(sim.toggleCompanionOrder(), "wait");
  assert.equal(sim.companion?.order, "wait");
  assert.equal(sim.toggleCompanionOrder(), "follow");
});

test("o botão da tela liga ao jogo: o HUD recebe a ordem e o jogo a alterna", () => {
  const game = read("src/game/Game.ts");
  assert.match(game, /this\.hud\.onCompanionOrder\(\(\) => \{ if \(this\.sim\.toggleCompanionOrder\(\)\) this\.updateHud\(\); \}\);/);
  assert.match(game, /order: companion\.order, hp:/);
  const hud = read("src/app/hud.service.ts");
  assert.match(hud, /toggleCompanionOrder\(\): void \{ this\.companionOrderCallback\(\); \}/);
  const page = read("src/app/game-page.html");
  assert.match(page, /id="companionOrder"[^>]*\(click\)="hud\.toggleCompanionOrder\(\)"/);
  assert.match(page, /\(esperando\)/);
});

test("esperando, o alvo marcado pelo herói não tira o companheiro de quem está ao alcance dele", () => {
  const companion = new Companion("knight", 100, 100);
  companion.order = "wait";
  const near = slimeAt("ao-lado", 120, 100), marked = slimeAt("marcado", 300, 100);
  const hp = near.hp;
  step(companion, world({ x: 100, y: 100 }, [near, marked], "marcado"), 1);
  assert.ok(near.hp < hp || near.hp <= 0, "feriu o que estava ao alcance");
  assert.equal(marked.hp, hp, "e não o marcado, que estava longe");
});
