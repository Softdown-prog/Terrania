import test from "node:test";
import assert from "node:assert/strict";
import { RegionalMonster } from "../../src/actors/RegionalMonster.ts";
import { centerSurfaceSpawns } from "../../src/actors/centerSpawns.ts";
import { CENTER_WILD_KINDS } from "../../src/monsters/catalog.ts";
import { OfflineSimulation, type OfflineSave } from "../../src/engine/OfflineSimulation.ts";
import { MAX_EXPERIENCE } from "../../src/engine/character/Experience.ts";
import { canWalkOnSeed, SeedCollision } from "../../src/world/collision.ts";
import { clearPath } from "../../src/engine/movement/TapNavigator.ts";
import { respawnSecondsForId } from "../../src/engine/combat/respawn.ts";

/**
 * Auditoria do caminhar dos bichos do Centro que andam pela superfície longe da vila (javali, lobo cinzento e cogumelo andante; `centerSurfaceSpawns`), no mundo de
 * verdade: saem do lugar quando o herói chega e o respawn é regular. É a mesma regra do dono (ADR 0224) que `walk-audit.test.ts` aplica ao Norte; a primeira parte
 * dele (andar até o herói olhando para onde anda) já vale para todas as espécies do catálogo, Centro incluído.
 */
const SEED = 842136;
const TICK = 1 / 60;
const STILL = { x: 0, y: 0 };
const saveAt = (x: number, y: number): OfflineSave => ({ seed: SEED, x, y, hp: 100_000, kills: 0, defeated: [], experience: MAX_EXPERIENCE, inventory: { gel: 0, potion: 0, questRewardClaimed: false } });
const world = new SeedCollision(SEED);
const spendTime = (sim: OfflineSimulation, seconds: number): void => { for (let i = 0; i < seconds * 10; i++) sim.advanceClock(.1); };

function wildSpawns(): Map<string, RegionalMonster[]> {
  const found = new Map<string, RegionalMonster[]>();
  for (let cx = -60; cx <= 60; cx++) for (let cy = -60; cy <= 60; cy++) for (const mob of centerSurfaceSpawns(cx, cy, SEED)) {
    const list = found.get(mob.kind) ?? []; list.push(mob); found.set(mob.kind, list);
  }
  return found;
}
const spawns = wildSpawns();

test("no mundo de verdade, o javali, o lobo cinzento e o cogumelo andante saem do lugar quando o herói chega", () => {
  for (const kind of CENTER_WILD_KINDS) {
    const list = spawns.get(kind) ?? []; assert.ok(list.length >= 8, `${kind}: poucos nascimentos na amostra (${list.length})`);
    let tried = 0, stuck = 0;
    for (const spawned of list.filter((_, i) => i % Math.max(1, Math.floor(list.length / 8)) === 0).slice(0, 8)) {
      const heroAt = ([[170, 0], [-170, 0], [0, 170], [0, -170]] as const).find(([ox, oy]) => canWalkOnSeed(spawned.x + ox, spawned.y + oy, SEED) && clearPath(spawned, { x: spawned.x + ox, y: spawned.y + oy }, world));
      if (!heroAt) continue;
      const sim = new OfflineSimulation(SEED, saveAt(spawned.x + heroAt[0], spawned.y + heroAt[1]));
      sim.update(TICK, STILL, false, null);
      const mob = sim.slimes.get(spawned.id); if (!mob) continue;
      tried++;
      const x0 = mob.x, y0 = mob.y;
      for (let i = 0; i < 60 * 6; i++) sim.update(TICK, STILL, false, null);
      if (Math.hypot(mob.x - x0, mob.y - y0) < 12) stuck++;
    }
    assert.ok(tried >= 5, `${kind}: só ${tried} nasceram perto do herói`);
    assert.equal(stuck, 0, `${kind}: ${stuck} de ${tried} ficaram sem se mexer no mundo de verdade`);
  }
});

test("o respawn dos bichos do Centro é regular: só volta depois do prazo e com o herói longe", () => {
  for (const kind of CENTER_WILD_KINDS) {
    const spawned = (spawns.get(kind) ?? []).find(mob => { const probe = new OfflineSimulation(SEED, saveAt(mob.x + 64, mob.y)); return probe.player.x === mob.x + 64 && probe.player.y === mob.y; })!;
    assert.ok(spawned, `${kind}: nenhum nascimento com chão livre ao lado`);
    const sim = new OfflineSimulation(SEED, saveAt(spawned.x + 64, spawned.y));
    sim.update(TICK, STILL, false, null);
    assert.ok(sim.slimes.has(spawned.id), `${kind}: nasceu perto do herói`);
    sim.slimes.delete(spawned.id); sim.defeated.add(spawned.id); sim.noteDefeat(spawned.id, kind);
    const seconds = respawnSecondsForId(spawned.id, kind)!;
    assert.ok(seconds >= 30 && seconds <= 600, `${kind}: prazo ${seconds}`);
    spendTime(sim, seconds - 5);
    for (let i = 0; i < 400; i++) sim.update(TICK, STILL, false, null);
    assert.equal(sim.defeated.has(spawned.id), true, `${kind}: voltou antes do prazo`);
    spendTime(sim, 10);
    for (let i = 0; i < 400; i++) sim.update(TICK, STILL, false, null);
    assert.equal(sim.defeated.has(spawned.id), true, `${kind}: voltou na cara do herói`);
    sim.player.x = spawned.x + 900; sim.player.y = spawned.y;
    for (let i = 0; i < 700; i++) sim.update(TICK, STILL, false, null);
    assert.equal(sim.defeated.has(spawned.id), false, `${kind}: com o herói longe e o prazo vencido, devia voltar`);
  }
});
