import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";

test("npm test encontra unitários na raiz e em subpastas e exclui suporte e navegador", t => {
  const cwd = mkdtempSync(join(tmpdir(), "terrania-unit-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  copyFileSync("package.json", join(cwd, "package.json"));
  const expected = ["raiz", "grupo/caso", "grupo/subgrupo/caso"];
  function fixture(path: string, source: string) {
    const file = join(cwd, "tests", path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, source);
  }
  for (const name of expected) {
    fixture(name + ".test.ts", `import test from "node:test"; test("${name}", () => {});`);
  }
  for (const path of ["helpers/falso.test.ts", "browser/falso.test.ts", "grupo/caso.spec.ts", "grupo/apoio.ts"]) {
    fixture(path, 'throw new Error("arquivo fora da suíte unitária")');
  }
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync("npm", ["test"], { cwd, env, encoding: "utf8", timeout: 30000 });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  for (const name of expected) assert.ok(result.stdout.includes(name), result.stdout);
});
