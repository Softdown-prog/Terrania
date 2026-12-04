import assert from "node:assert/strict";
import test from "node:test";
import { runCombatQa } from "../src/qa/QaCombat.ts";

test("bot enfrenta cinco slimes, recolhe gel e usa poção via motor real", () => {
  const report = runCombatQa(842136);
  assert.equal(report.status, "passed", JSON.stringify(report.checks.filter(c => c.status !== "passed")));
  assert.equal(report.kills, 5);
  assert.equal(report.gelCollected, 5);
  assert.equal(report.potionsAwarded, 2);
  assert.equal(report.potionsUsed, 1);
  assert.equal(report.totals.failed, 0);
  assert.equal(report.checks.filter(c => c.category === "combat" && c.status === "passed").length, 5);
  assert.equal(report.checks.filter(c => c.category === "loot" && c.status === "passed").length, 5);
  assert.equal(report.checks.find(c => c.id === "save-restore")?.status, "passed");
  assert.equal(report.capabilities.randomNaturalSpawns, false);
});
test("relatórios dos encontros controlados são reproduzíveis", () => {
  assert.deepEqual(runCombatQa(842136), runCombatQa(842136));
});
test("cenário rejeita seeds inválidas e não usa conta ou rede", () => {
  for (const seed of [-1, Number.NaN, Number.POSITIVE_INFINITY, 4294967296]) {
    assert.throws(() => runCombatQa(seed), RangeError);
  }
});

test("o perfil opcional começa no nível 100 com oito peças vestidas e mantém o treino padrão isolado", () => {
  const standard = runCombatQa();
  const report = runCombatQa(842136, "knight-100");
  assert.deepEqual(report.startingKnight, {
    heroClass: "knight", level: 100, defense: 4, gear: {
      head: "trail-helm", chest: "quilted-vest", shield: "willow-shield", legs: "travel-trousers",
      feet: "trail-boots", ring: "copper-ring", neck: "river-pendant", backpack: "canvas-pack",
    },
  });
  assert.equal(report.status, "passed");
  assert.equal(report.kills, 5);
  assert.deepEqual(runCombatQa(842136, "knight-100"), report);
  assert.equal(standard.startingKnight, undefined);
  assert.deepEqual(runCombatQa(), standard);
});
