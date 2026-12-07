import assert from "node:assert/strict";
import test from "node:test";
import { spawnSync } from "node:child_process";
import { parseMission } from "../../qa-autonomous/contract.mjs";
import { runAutonomousMission } from "../../qa-autonomous/runner.mjs";

const example = { schemaVersion: 1, id: "knight100-smoke", scenario: "knight-100-controlled", seed: 842136 };

test("bot autônomo reutiliza o Cavaleiro nível 100 real e declara os limites", () => {
  const report = runAutonomousMission(example);
  assert.equal(report.status, "passed");
  assert.equal(report.combat.startingKnight?.level, 100);
  assert.equal(report.combat.startingKnight?.heroClass, "knight");
  assert.equal(report.combat.kills, 5);
  assert.equal(report.combat.gelCollected, 5);
  assert.equal(report.combat.totals.failed, 0);
  assert.equal(report.environment, "controlled-offline-encounters");
  assert.deepEqual(Object.values(report.limitations), Array(6).fill(false));
  assert.deepEqual(runAutonomousMission(example), report, "mesmo cenário e seed são determinísticos");
});

test("contrato rejeita comandos não implementados em vez de declarar sucesso", () => {
  for (const bad of [
    null, [], {}, { ...example, seed: -1 }, { ...example, seed: 2 ** 32 },
    { ...example, scenario: "go-to" }, { ...example, target: { x: 12, y: 42 } },
    { ...example, timeoutSeconds: 7200 }, { ...example, id: "../escape" },
  ]) assert.throws(() => parseMission(bad));
});

test("CLI independente retorna JSON do cenário nível 100", () => {
  const result = spawnSync(process.execPath,
    ["--experimental-strip-types", "qa-autonomous/cli.mjs", "qa-autonomous/examples/knight-100.json"],
    { encoding: "utf8", timeout: 20000 });
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.missionId, "knight100-smoke");
  assert.equal(report.combat.startingKnight.level, 100);
  assert.equal(report.status, "passed");
});
