import test from "node:test";
import assert from "node:assert/strict";
import { EastExpedition, emptyEastExpedition, normalizeEastExpedition } from "../../src/engine/quests/east/expedition/index.ts";
import { eastExpeditionEntry } from "../../src/engine/quests/journal/east.ts";
import { grutaDasMares } from "../../src/dungeons/east/gruta-das-mares.ts";
import { CREATURE_CATALOG } from "../../src/monsters/catalog.ts";

test("Leste: a missão só começa ao entrar na Gruta das Marés e acompanha o último andar", () => {
  const quest = new EastExpedition();
  assert.deepEqual(quest.view, emptyEastExpedition());
  assert.equal(quest.noteFloor(null, 1), false);
  assert.equal(quest.noteFloor("cripta-das-dunas", 3), false);
  assert.equal(quest.noteFloor(grutaDasMares.id, -1), false);
  assert.equal(quest.noteFloor(grutaDasMares.id, 1), true);
  assert.equal(quest.noteFloor(grutaDasMares.id, 1), false);
  assert.equal(quest.noteFloor(grutaDasMares.id, 2), false);
  assert.equal(quest.view.deepestFloor, false);
  assert.equal(quest.noteFloor(grutaDasMares.id, 3), true);
  assert.equal(quest.view.deepestFloor, true);
  assert.equal(quest.noteFloor(grutaDasMares.id, 1), false, "subir não apaga a descoberta");
});

test("Leste: chefe da caverna errada ou criatura comum não conclui a missão", () => {
  const quest = new EastExpedition();
  assert.equal(quest.noteDefeat("storm-serpent", true, grutaDasMares.id), false, "a missão não começou");
  quest.noteFloor(grutaDasMares.id, 1);
  assert.equal(quest.noteDefeat("storm-serpent", true, grutaDasMares.id), false, "ainda não chegou ao fundo");
  quest.noteFloor(grutaDasMares.id, 3);
  assert.equal(quest.noteDefeat("abyssal-octopus", true, grutaDasMares.id), false);
  assert.equal(quest.noteDefeat("storm-serpent", false, grutaDasMares.id), false);
  assert.equal(quest.noteDefeat("storm-serpent", true, "torre-sol-negro"), false);
  assert.equal(quest.noteDefeat("storm-serpent", true, grutaDasMares.id), true);
  assert.equal(quest.noteDefeat("storm-serpent", true, grutaDasMares.id), false, "sem recompensa repetida");
  assert.equal(eastExpeditionEntry(quest.view).status, "completed");
});

test("Leste: normaliza saves inconsistentes, preserva o progresso e apresenta três etapas no diário", () => {
  assert.deepEqual(normalizeEastExpedition({ entered: false, deepestFloor: true, bossDefeated: true }), emptyEastExpedition());
  assert.deepEqual(normalizeEastExpedition({ entered: true, deepestFloor: false, bossDefeated: true }),
    { entered: true, deepestFloor: false, bossDefeated: false });
  assert.deepEqual(normalizeEastExpedition([]), emptyEastExpedition());
  const quest = new EastExpedition({ entered: true, deepestFloor: true, bossDefeated: false });
  const entry = eastExpeditionEntry(quest.view);
  assert.equal(entry.status, "active");
  assert.equal(entry.percent, 75);
  assert.deepEqual(entry.steps.map(step => step.state), ["done", "done", "current"]);
  assert.equal(entry.steps.every(step => step.place === undefined), true, "não inventa coordenada para gruta procedural");
  assert.equal(entry.steps.every(step => (step.short?.length ?? 100) <= 48), true);
  assert.deepEqual(new EastExpedition(quest.snapshot()).snapshot(), quest.snapshot());
});

test("Leste: os três andares e o chefe usam apenas criaturas costeiras já existentes", () => {
  assert.equal(grutaDasMares.floors.length, 3);
  assert.equal(grutaDasMares.share, 0.6);
  for (const [i, floor] of grutaDasMares.floors.entries()) {
    for (const species of [...floor.monsters, ...(floor.boss ? [floor.boss] : [])]) {
      assert.ok(CREATURE_CATALOG[species].caveThemes.includes("coastal"), species);
      assert.equal(CREATURE_CATALOG[species].region, "east", species);
    }
    assert.equal(Boolean(floor.boss), i === grutaDasMares.floors.length - 1);
  }
});
