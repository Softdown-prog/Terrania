import assert from "node:assert/strict";
import test from "node:test";
import { runExpeditionQa } from "../../src/qa/QaExpedition.ts";
import { runNaturalQa } from "../../src/qa/QaNatural.ts";

test("o bot chega aos slimes distantes sem injetar alvos, na última seed uint32", () => {
  const seed = 0xffffffff;
  const natural = runNaturalQa(seed);
  assert.equal(natural.status, "passed", JSON.stringify(natural.findings));
  assert.ok((natural.findings.find(finding => finding.task === "navigation")?.tick ?? 0) > 1);
  assert.equal(natural.kills, 1);
  assert.equal(natural.gel, 1);
  const expedition = runExpeditionQa({ seed });
  assert.equal(expedition.status, "passed", JSON.stringify(expedition.findings));
  assert.equal(expedition.kills, 2);
  assert.equal(expedition.gelCollected, 2);
  assert.deepEqual(runExpeditionQa({ seed }), expedition);
});

test("na seed zero, a expedição retoma a busca após renascer, sem apagar a derrota", () => {
  const report = runExpeditionQa({ seed: 0 });
  assert.equal(report.status, "failed");
  assert.equal(report.deaths, 1);
  assert.equal(report.kills, 2);
  assert.equal(report.gelCollected, 2);
  assert.deepEqual(report.encounters.map(encounter => encounter.outcome), ["defeated", "died", "defeated"]);
  assert.ok(report.findings.some(finding => finding.type === "combat" && finding.status === "failed"));
  assert.ok(!report.findings.some(finding => finding.type === "navigation" && finding.status === "failed"));
});

test("a busca por alvos distantes consome o orçamento global da expedição", () => {
  const report = runExpeditionQa({ seed: 0xffffffff, maxTicks: 120 });
  assert.equal(report.ticks, 120);
  assert.equal(report.status, "failed");
  assert.ok(report.walkedUnits > 0);
  assert.equal(report.kills, 0);
});
