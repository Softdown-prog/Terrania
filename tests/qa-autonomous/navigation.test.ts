import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after } from "node:test";
import test from "node:test";

const example = JSON.parse(readFileSync("qa-autonomous/examples/go-to.json", "utf8"));
const directory = mkdtempSync(join(tmpdir(), "qa-go-to-"));
after(() => rmSync(directory, { recursive: true, force: true }));
function run(input: unknown) {
  const file = join(directory, "mission.json");
  writeFileSync(file, JSON.stringify(input));
  return spawnSync(process.execPath, ["qa-autonomous/cli.mjs", file], {
    encoding: "utf8", timeout: 20000,
  });
}

test("CLI comprova a caminhada, a distância final e a chegada no último tick", () => {
  const result = run(example);
  assert.equal(result.status, 0, result.stderr);
  const r = JSON.parse(result.stdout);
  assert.equal(r.reason, "arrived");
  assert.equal(r.status, "passed");
  assert.deepEqual(r.target, example.target);
  assert.ok(r.ticks > 1 && r.ticks <= example.maxTicks);
  assert.ok(r.walkedUnits > 80 && r.path.length > 2);
  assert.ok(Math.hypot(r.final.x - r.target.x, r.final.y - r.target.y) <= 7);
  assert.deepEqual(r.path[0], { tick: 0, ...r.initial });
  assert.deepEqual(r.path.at(-1), { tick: r.ticks, ...r.final });
  assert.equal(run({ ...example, maxTicks: r.ticks }).status, 0);
});

test("CLI reprova alvo distante e interrompe caminhada no orçamento", () => {
  for (const [mission, reason, ticks] of [
    [{ ...example, target: { x: 2000, y: 16 } }, "no-route", 0],
    [{ ...example, maxTicks: 1 }, "tick-budget", 1],
  ] as const) {
    const result = run(mission);
    assert.equal(result.status, 1, result.stderr);
    const r = JSON.parse(result.stdout);
    assert.equal(r.status, "failed");
    assert.equal(r.reason, reason);
    assert.equal(r.ticks, ticks);
    assert.ok(Math.hypot(r.final.x - r.target.x, r.final.y - r.target.y) > r.tolerance);
  }
});

test("CLI rejeita coordenadas, campos e orçamentos inválidos", () => {
  for (const change of [{ target: { x: "112", y: 16 } }, { target: { x: 1 } },
    { target: { x: 1.5, y: 16 } }, { target: { x: 1, y: 2, z: 3 } },
    { maxTicks: 0 }, { maxTicks: 3601 }, { timeoutSeconds: 7200 }]) {
    const result = run({ ...example, ...change });
    assert.equal(result.status, 2, result.stderr);
    assert.equal(result.stdout, "");
  }
});
