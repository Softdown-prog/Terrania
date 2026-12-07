import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { ITEM_ATLAS } from "../../src/app/item-icon-atlas.ts";
import { itemAtlasCell, itemAtlasPosition } from "../../src/app/item-icon-3d.ts";

const png = "public/loot/item-icons.png";
/** Os ids que o componente sabe desenhar em SVG (um `@case` por ícone). */
const svgIds = [...readFileSync("src/app/item-icon.component.ts", "utf8").matchAll(/@case \('([a-z-]+)'\)/g)].map(m => m[1]!);

test("ícones 3D do inventário: a folha tem o tamanho que a tabela diz, é RGBA e pesa menos de 400 KB", () => {
  const buf = readFileSync(png);
  assert.equal(buf.readUInt32BE(16), ITEM_ATLAS.cols * ITEM_ATLAS.cell, "largura");
  assert.equal(buf.readUInt32BE(20), ITEM_ATLAS.rows * ITEM_ATLAS.cell, "altura");
  assert.equal(buf[25], 6, "PNG RGBA (tipo de cor 6)");
  assert.ok(statSync(png).size <= 400 * 1024, `${(statSync(png).size / 1024).toFixed(0)} KB`);
  assert.ok(ITEM_ATLAS.cols * ITEM_ATLAS.rows >= ITEM_ATLAS.ids.length);
  assert.equal(new Set(ITEM_ATLAS.ids).size, ITEM_ATLAS.ids.length, "ids repetidos");
});

test("ícones 3D do inventário: todo ícone SVG do componente tem o seu 3D, e a folha não guarda id sem SVG (ícone novo pede novo render: scripts/sprites3d/item_icons.py)", () => {
  assert.ok(svgIds.length >= 80, `só ${svgIds.length} ícones achados`);
  const sem = svgIds.filter(id => itemAtlasCell(id) === null);
  assert.deepEqual(sem, [], `sem ícone 3D: ${sem.join(", ")}`);
  const sobra = ITEM_ATLAS.ids.filter(id => !svgIds.includes(id));
  assert.deepEqual(sobra, [], `ícone 3D sem SVG correspondente: ${sobra.join(", ")}`);
});

test("ícones 3D do inventário: a lista de cores do Blender (items/palettes.json) tem os mesmos ids, na mesma ordem da folha", () => {
  const palettes = Object.keys(JSON.parse(readFileSync("scripts/sprites3d/items/palettes.json", "utf8")));
  assert.deepEqual(palettes, [...ITEM_ATLAS.ids]);
});

test("ícones 3D do inventário: id sem render devolve null (o SVG fica de reserva) e a posição da última célula é 100% 100%", () => {
  assert.equal(itemAtlasCell("nao-existe"), null);
  assert.equal(itemAtlasPosition(0), "0% 0%");
  assert.equal(itemAtlasPosition(ITEM_ATLAS.ids.length - 1), `${(((ITEM_ATLAS.ids.length - 1) % ITEM_ATLAS.cols) / (ITEM_ATLAS.cols - 1)) * 100}% 100%`);
});
