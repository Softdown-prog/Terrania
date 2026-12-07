// Regressão opt-in no mesmo ponto de entrada usado pelo operador.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../browser-cli.mjs", import.meta.url));
for (const scenario of [
  { target: { x: 8, y: 0 }, reason: "arrived", exit: 0, final: { x: 8, y: 0 } },
  { target: { x: -35, y: 30 }, reason: "blocked", exit: 1, final: { x: 0, y: 0 } },
]) {
  const { x, y } = scenario.target;
  const result = spawnSync(process.execPath, [cli, process.argv[2], String(x), String(y), "120"],
    { encoding: "utf8", timeout: 135000 });
  if (result.error) throw result.error;
  process.stdout.write(result.stdout);
  assert.equal(result.status, scenario.exit, result.stderr || result.stdout);
  const report = JSON.parse(result.stdout);
  assert.equal(report.exitCode, result.status);
  assert.equal(report.reason, scenario.reason);
  assert.equal(report.status, scenario.exit === 0 ? "passed" : "failed");
  assert.deepEqual(report.initial, { x: 0, y: 0 });
  assert.deepEqual(report.selected, scenario.target);
  assert.deepEqual(report.final, scenario.final);
}
