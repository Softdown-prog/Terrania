import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { CREATURE_SPRITES } from "../../src/render/creatures/shared/creatureSprites.ts";
import { WALK_FRAMES, WINDUP_FULL } from "../../src/render/sprites/spriteCell.ts";

/** Criaturas em 3D pré-renderizado (ADR 0225): toda espécie registrada tem folha 8 x 3 de células, leve, com os números do jogo coerentes com ela. */
const COLUMNS = WINDUP_FULL + 1, ROWS = 3;
const MAX_SHEET_KB = 250;
/** O peso de TODAS as folhas junto: o teto do download das criaturas em sprite (ADR 0225). Subir exige motivo no ADR. */
const MAX_TOTAL_KB = 12 * 1024;

const entries = Object.entries(CREATURE_SPRITES) as [string, NonNullable<(typeof CREATURE_SPRITES)[keyof typeof CREATURE_SPRITES]>][];

test("o formato da folha: 6 quadros de caminhada mais 2 de preparo (8 colunas) em 3 linhas", () => {
  assert.equal(WALK_FRAMES, 6); assert.equal(COLUMNS, 8);
});

test("o registro só tem espécies regionais de verdade, uma folha por espécie, em /creatures/<espécie>.png", () => {
  assert.ok(entries.length >= 1);
  for (const [kind, spec] of entries) {
    assert.ok((REGIONAL_CREATURE_KINDS as readonly string[]).includes(kind), kind);
    assert.equal(spec.sheet, `/creatures/${kind}.png`, kind);
  }
  assert.equal(new Set(entries.map(([, s]) => s.sheet)).size, entries.length, "folhas repetidas");
});

test("cada folha existe, é PNG RGBA do tamanho exato de 8 x 3 células e pesa até 250 KB", () => {
  for (const [kind, spec] of entries) {
    const file = `public${spec.sheet}`;
    assert.ok(existsSync(file), `${kind}: falta ${file}`);
    const png = readFileSync(file);
    assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], `${kind}: assinatura PNG`);
    assert.equal(png.readUInt32BE(16), COLUMNS * spec.cell, `${kind}: largura`);
    assert.equal(png.readUInt32BE(20), ROWS * spec.cell, `${kind}: altura`);
    assert.equal(png.readUInt8(25), 6, `${kind}: RGBA`);
    assert.ok(statSync(file).size <= MAX_SHEET_KB * 1024, `${kind}: ${(statSync(file).size / 1024).toFixed(0)} KB`);
  }
});

test("os números do jogo cabem na célula: pés dentro dela, escala positiva, barra de vida acima da cabeça e sombra com raio", () => {
  for (const [kind, spec] of entries) {
    assert.ok(Number.isInteger(spec.cell) && spec.cell >= 64 && spec.cell <= 256, `${kind}: célula`);
    assert.ok(spec.pxPerUnit > 0 && spec.pxPerUnit <= 4, `${kind}: escala`);
    assert.ok(spec.footX > 0 && spec.footX < spec.cell && spec.footY > spec.cell / 2 && spec.footY < spec.cell, `${kind}: pés`);
    assert.ok(spec.barY < -20 && spec.barY >= -spec.footY / spec.pxPerUnit, `${kind}: a barra fica entre os pés e o topo da célula`);
    assert.ok(spec.shadowRadius >= 6 && spec.shadowRadius <= 40, `${kind}: sombra`);
  }
});

test("todas as folhas juntas pesam até 12 MB e a pasta não guarda arquivo sem espécie registrada", () => {
  const files = readdirSync("public/creatures");
  const total = files.reduce((n, f) => n + statSync(`public/creatures/${f}`).size, 0);
  assert.ok(total <= MAX_TOTAL_KB * 1024, `${(total / 1024).toFixed(0)} KB`);
  assert.deepEqual(files.filter(f => !(f.replace(/\.png$/, "") in CREATURE_SPRITES)), [], "folha sem registro");
});
