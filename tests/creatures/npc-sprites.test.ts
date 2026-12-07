import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { NPCS, NPC_LOOKS } from "../../src/world/npcs.ts";
import { NPC_SPRITE_IDS, NPC_SPRITE_LAYOUT, npcSheetUrl, npcSpriteCell, npcSpriteRow, paintNpcSprite } from "../../src/render/sprites/npcSprites.ts";
import { setSpriteSheetForTests } from "../../src/render/sprites/spriteSheet.ts";
import { WINDUP_FULL, WINDUP_MID } from "../../src/render/sprites/spriteCell.ts";

/** NPCs em 3D (ADR 0256): roster do Blender, lista do jogo, receita e folhas têm de andar juntos. */
type Roster = { id: string; width: number }[];
type Recipe = {
  contract: string; registry: Record<string, number>;
  outputs?: { dir: string; width: number; height: number; bpy: string; sheets: Record<string, { bytes: number; sha256: string }> };
};
const ATLAS_POLICY = JSON.parse(readFileSync("scripts/sprites3d/atlas_policy.json", "utf8")) as { maxSheetBytes: number; maxDecodedSheetBytes: number };
const roster = JSON.parse(readFileSync("scripts/sprites3d/npcs/roster.json", "utf8")) as Roster;
const recipe = JSON.parse(readFileSync("scripts/sprites3d/npcs/npc.recipe.json", "utf8")) as Recipe;
const gameIds = NPCS.filter((n) => n.kind !== "sign" && n.kind !== "door" && NPC_LOOKS[n.id]).map((n) => n.id).sort();

test("o roster do Blender, a lista do jogo e os NPCs com aparência são exatamente os mesmos", () => {
  assert.deepEqual(roster.map((r) => r.id).sort(), gameIds);
  assert.deepEqual([...NPC_SPRITE_IDS].sort(), gameIds);
  assert.equal(new Set(NPC_SPRITE_IDS).size, NPC_SPRITE_IDS.length);
});

test("o registro do jogo é o da receita (célula, escala, pés, sombra)", () => {
  const { cell, pxPerUnit, footX, footY, shadowRadius } = NPC_SPRITE_LAYOUT;
  assert.deepEqual({ cell, pxPerUnit, footX, footY, shadowRadius }, {
    cell: recipe.registry.cell, pxPerUnit: recipe.registry.pxPerUnit, footX: recipe.registry.footX, footY: recipe.registry.footY, shadowRadius: recipe.registry.shadowRadius,
  });
  assert.equal(recipe.contract, "TERRANIA_NPC_RECIPE_V1");
});

test("cada NPC tem 8×4 células, PNG RGBA 8 bits/canal, até 1 MiB e carimbo SHA-256", () => {
  assert.ok(recipe.outputs, "falta o carimbo (rode scripts/sprites3d/stamp_npcs.py)");
  assert.equal(Object.keys(recipe.outputs.sheets).length, roster.length);
  for (const { id } of roster) {
    const path = `public/creatures/npcs/${id}.png`;
    assert.ok(existsSync(path), `${id}: falta ${path}`);
    const data = readFileSync(path);
    assert.ok(data.length <= ATLAS_POLICY.maxSheetBytes, `${id}: ${data.length} bytes passa de 1 MiB`);
    assert.equal(data.readUInt8(24), 8, `${id}: 8 bits/canal`);
    assert.equal(data.readUInt8(25), 6, `${id}: tipo PNG RGBA`);
    assert.ok(data.readUInt32BE(16) * data.readUInt32BE(20) * 4 <= ATLAS_POLICY.maxDecodedSheetBytes, `${id}: memória decodificada`);
    assert.equal(data.readUInt32BE(16), 8 * NPC_SPRITE_LAYOUT.cell, `${id}: largura`);
    assert.equal(data.readUInt32BE(20), 4 * NPC_SPRITE_LAYOUT.cell, `${id}: altura`);
    const stamp = recipe.outputs.sheets[id]!;
    assert.equal(stamp.bytes, data.length, `${id}: peso mudou, recarimbe`);
    assert.equal(createHash("sha256").update(data).digest("hex"), stamp.sha256, `${id}: folha mudou sem recarimbar`);
  }
});

test("vista pelo lado do olhar: vertical vence quando é maior; leste e oeste são vistas próprias", () => {
  assert.equal(npcSpriteRow(0, 1), 0);
  assert.equal(npcSpriteRow(.3, -1), 1);
  assert.equal(npcSpriteRow(1, .2), 2);
  assert.equal(npcSpriteRow(-1, .2), 3);
});

test("quadro: parado = 0; andando percorre 0 a 5 sem passar do ciclo; jogador perto = aceno (6 e 7), sem espelhar", () => {
  assert.equal(npcSpriteCell(0, 1, false, false, 3.3, 1).col, 0);
  const cols = new Set<number>();
  for (let t = 0; t < 4; t += .01) cols.add(npcSpriteCell(0, 1, true, false, t, 2).col);
  assert.deepEqual([...cols].sort(), [0, 1, 2, 3, 4, 5]);
  const wave = new Set<number>();
  for (let t = 0; t < 4; t += .01) { const c = npcSpriteCell(1, 0, true, true, t, 2); wave.add(c.col); assert.equal(c.mirror, false); assert.equal(c.row, 2); }
  assert.deepEqual([...wave].sort(), [WINDUP_MID, WINDUP_FULL]);
});

test("a pintura usa só a folha certa do NPC; sem folha, tamanho errado ou NPC desconhecido devolve false (o desenho por código assume)", () => {
  const calls: unknown[][] = [];
  const ctx = new Proxy({ drawImage: (...a: unknown[]) => { calls.push(a); } } as Record<string, unknown>, {
    get: (t, k: string) => k in t ? t[k] : () => ({ addColorStop() {} }),
    set: () => true,
  }) as unknown as CanvasRenderingContext2D;
  const id = "aela", url = npcSheetUrl(id);
  assert.equal(url, "/creatures/npcs/aela.png");
  const cell = { col: 3, row: 1, mirror: false };
  setSpriteSheetForTests(url, null);
  assert.equal(paintNpcSprite(ctx, id, 1, cell, 10, 20, 0), false);
  setSpriteSheetForTests(url, { width: 100, height: 100 });
  assert.equal(paintNpcSprite(ctx, id, 1, cell, 10, 20, 0), false);
  setSpriteSheetForTests(url, { width: 768, height: 384 });
  assert.equal(paintNpcSprite(ctx, id, 1, cell, 10, 20, 0), true);
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0]!.slice(1, 5), [3 * 96, 1 * 96, 96, 96]);
  assert.equal(paintNpcSprite(ctx, "inventado", 1, cell, 10, 20, 0), false);
  setSpriteSheetForTests(url, null);
});
