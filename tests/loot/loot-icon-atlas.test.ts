import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { CREATURE_CATALOG } from "../../src/actors/CreatureCatalog.ts";
import { LOOT_ATLAS } from "../../src/app/loot-icon-atlas.ts";
import { lootAtlasCell, lootAtlasKey, lootLook } from "../../src/app/loot-icons.ts";

const names = [...new Set(Object.values(CREATURE_CATALOG).flatMap(c => c.loot.map(l => l.item)))].sort();
const png = "public/loot/loot-icons.png";

test("ícones 3D dos itens: a folha tem o tamanho que a tabela diz, é RGBA e pesa menos de 450 KB", () => {
  const buf = readFileSync(png);
  assert.equal(buf.readUInt32BE(16), LOOT_ATLAS.cols * LOOT_ATLAS.cell, "largura");
  assert.equal(buf.readUInt32BE(20), LOOT_ATLAS.rows * LOOT_ATLAS.cell, "altura");
  assert.equal(buf[25], 6, "PNG RGBA (tipo de cor 6)");
  assert.ok(statSync(png).size <= 450 * 1024, `${(statSync(png).size / 1024).toFixed(0)} KB`);
  assert.ok(LOOT_ATLAS.cols * LOOT_ATLAS.rows >= LOOT_ATLAS.keys.length);
  assert.equal(new Set(LOOT_ATLAS.keys).size, LOOT_ATLAS.keys.length, "chaves repetidas");
});

test("ícones 3D dos itens: todo item que um monstro deixa tem seu ícone 3D (item novo pede novo render: scripts/sprites3d/loot_icons.py)", () => {
  assert.ok(names.length > 100);
  const sem = names.filter(n => lootAtlasCell(lootLook(n)) === null);
  assert.deepEqual(sem, [], `sem ícone 3D: ${sem.join(", ")}`);
});

test("ícones 3D dos itens: a folha não guarda combinação que nenhum item usa mais", () => {
  const usadas = new Set(names.map(n => lootAtlasKey(lootLook(n))));
  const sobra = LOOT_ATLAS.keys.filter(k => !usadas.has(k));
  assert.deepEqual(sobra, [], `ícone 3D sem uso: ${sobra.join(", ")}`);
});

test("ícones 3D dos itens: a lista de combinações do Blender (loot/looks.json) é a mesma da folha", () => {
  const looks = JSON.parse(readFileSync("scripts/sprites3d/loot/looks.json", "utf8")).looks as { shape: string; palette: { a: string; b: string; c: string } }[];
  const keys = looks.map(l => `${l.shape}|${l.palette.a}|${l.palette.b}|${l.palette.c}`);
  assert.deepEqual(keys, [...LOOT_ATLAS.keys]);
});
