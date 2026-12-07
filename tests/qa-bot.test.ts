import assert from "node:assert/strict";
import test from "node:test";
import { QA_BOT_ID, runQaBot } from "../src/qa/QaBot.ts";

test("bot interno cria relatório reproduzível sem conta ou navegador", () => {
  const a = runQaBot({ seed: 842136, maxTicks: 500 });
  const b = runQaBot({ seed: 842136, maxTicks: 500 });
  assert.deepEqual(a, b);
  assert.equal(a.botId, QA_BOT_ID);
  assert.equal(a.environment, "offline-memory");
  assert.equal(a.capabilities.multiplayer, false);
  assert.equal(a.capabilities.experience, false);
  assert.ok(a.ticks <= 500);
  assert.ok(a.totals.mapTilesVisited >= 1);
  assert.ok(a.checks.some(check => check.id === "aela" &&
    check.category === "interaction" && check.status === "passed"));
});
test("bot informa falhas e etapas não testadas sem declarar vitória", () => {
  const report = runQaBot({ maxTicks: 120 });
  assert.ok(report.checks.some(check => check.status !== "passed"));
  assert.notEqual(report.status, "passed");
  assert.equal(report.totals.passed + report.totals.failed + report.totals.skipped,
    report.checks.length);
  for (const check of report.checks) {
    assert.ok(Number.isFinite(check.at.x) && Number.isFinite(check.at.y));
    assert.ok(check.tick <= report.ticks);
  }
});
test("bot recusa seeds e limites inválidos", () => {
  for (const options of [
    { seed: -1 }, { seed: 4294967296 }, { seed: Number.NaN },
    { maxTicks: 0 }, { maxTicks: Number.POSITIVE_INFINITY }, { maxTicks: 36001 },
  ]) assert.throws(() => runQaBot(options), RangeError);
});

test("bot se aproxima de placas sólidas sem tentar atravessar o centro", () => {
  const report = runQaBot({ seed: 842136, maxTicks: 12000 });
  for (const id of ["entrance", "square"]) {
    const result = report.checks.find(check => check.id === id &&
      check.category === "interaction");
    assert.equal(result?.status, "passed", "placa acessível: " + id);
  }
  assert.equal(report.status, "passed", "a rota inicial deve ser totalmente concluída");
  assert.equal(report.totals.failed, 0);
  assert.equal(report.totals.npcInteractions, 17, "a vila ampliada inclui quatro novos interiores, duas placas e o carroceiro da viagem rápida");
  assert.equal(report.totals.interiorsVisited, 7);
});

test("missão de QA visita apenas o NPC solicitado e retorna caminhando", () => {
  const options = { seed: 842136, maxTicks: 12000, npcIds: ["aela"], returnToOrigin: true };
  const report = runQaBot(options);
  assert.equal(report.status, "passed", JSON.stringify(report.checks));
  assert.ok(report.checks.some(check => check.id === "aela" &&
    check.category === "interaction" && check.status === "passed"));
  assert.deepEqual(report.checks.map(check => check.id),
    ["aela", "aela", "mission:return"]);
  assert.equal(report.checks.at(-1)?.status, "passed");
  assert.ok(report.totals.walkedUnits > 0, "não há teleporte para cumprir a missão");
  assert.deepEqual(runQaBot(options), report, "mesma seed, mesmo roteiro e resultado");
});

test("missões inválidas não viram sucesso silencioso", () => {
  for (const options of [
    { npcIds: [] }, { npcIds: ["aela", "aela"] },
    { npcIds: ["npc-inexistente"] }, { npcIds: ["aela"], region: "south" as const },
    { returnToOrigin: true },
  ]) assert.throws(() => runQaBot(options), RangeError);
});
