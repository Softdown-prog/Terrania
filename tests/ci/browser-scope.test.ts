import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { browserScope, classifyBrowserScope } from '../../scripts/ci/browser-scope.mjs';

const west = 'src/render/creatures/west/golems/basaltGolem.ts';
const south = 'src/render/south/city/buildings/bazaar.ts';

test('renderização regional isolada e documentação pura reduzem o navegador', () => {
  assert.equal(classifyBrowserScope([south, 'src/render/south/decor/bones.ts']), 'south-render');
  assert.equal(classifyBrowserScope([west]), 'west-render');
  assert.equal(classifyBrowserScope(['README.md', 'docs/MANUTENCAO.md']), 'docs');
});

test('mudanças mistas, compartilhadas, de configuração ou sem diff usam a suíte completa', () => {
  for (const path of ['src/render/props/registry.ts', 'src/world/south.ts', 'tests/browser/south-decor.spec.ts',
    'public/creatures/rat.png', 'playwright.config.ts', 'package-lock.json', 'docs/INDEX.md', 'src/render/east/a.ts']) {
    assert.equal(classifyBrowserScope([south, path]), 'full', path);
  }
  assert.equal(classifyBrowserScope([south, west]), 'full');
  assert.equal(classifyBrowserScope([south + '\n']), 'full');
  assert.equal(classifyBrowserScope([]), 'full');
  assert.equal(classifyBrowserScope(Array.from({ length: 101 }, (_, i) => `src/render/south/${i}.ts`)), 'full');
  assert.equal(browserScope('workflow_dispatch', '1'.repeat(40), '2'.repeat(40)), 'full');
  assert.equal(browserScope('pull_request', '', '2'.repeat(40)), 'full');
});
