import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { renderScenery } from "../../../src/render/scenery.ts";
import { BROADLEAF_3D_ASSET, setSpriteSheetForTests } from "../../../src/render/sprites/spriteSheet.ts";
import { clearSpriteCache } from "../../../src/render/props/spriteCache.ts";
import { Recorder } from "../../helpers/recordingContext.ts";

const TREE = { kind: "tree" as const, x: 72, y: -42, variant: .45 };
const SPRITE = { width: 164, height: 174 };

function draw(variant: number, image: {width:number;height:number}|null) {
  clearSpriteCache();
  setSpriteSheetForTests(BROADLEAF_3D_ASSET, image);
  const recorder = new Recorder();
  const ctx = recorder.ctx as unknown as { drawImage: (...args: unknown[]) => void };
  const original = ctx.drawImage.bind(ctx);
  const images: unknown[][] = [];
  ctx.drawImage = (...args: unknown[]) => { images.push(args); original(...args); };
  try {
    renderScenery(recorder.ctx, { ...TREE, variant }, 112, 56, 1.2, false);
    return { images, metrics: recorder.metrics() };
  } finally {
    setSpriteSheetForTests(BROADLEAF_3D_ASSET, null);
    clearSpriteCache();
  }
}

test("árvore verde Blender usa um PNG 2x, tronco único e pés alinhados ao mundo", () => {
  const { images, metrics } = draw(.45, SPRITE);
  assert.equal(images.length, 1, "uma imagem por árvore, sem cópia de tronco");
  assert.equal(images[0]![0], SPRITE, "a imagem carregada, não um canvas procedural");
  assert.deepEqual(images[0]!.slice(1), [-41, -84, 82, 87]);
  assert.equal(metrics.saves, metrics.restores, "nenhum estado Canvas vazou");
});

test("enquanto o PNG não carregou, e com dimensões inválidas, mantém a árvore Canvas", () => {
  for (const image of [null, { width: 160, height: 174 }]) {
    const { images, metrics } = draw(.45, image);
    assert.equal(images.length, 0, "fallback procedural no Node");
    assert.ok(metrics.paintOps > 20, "a árvore procedural não desapareceu");
  }
});

test("pinheiros e árvores nevadas não usam a imagem da árvore verde", () => {
  const { images, metrics } = draw(.96, SPRITE);
  assert.equal(images.length, 0, "o pinheiro continua procedural");
  assert.ok(metrics.paintOps > 20);
});

test("arquivo Blender integrado é PNG RGBA nativo em 2x e respeita teto de transferência", () => {
  const path = `public${BROADLEAF_3D_ASSET}`;
  const buffer = readFileSync(path);
  assert.equal(buffer.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.deepEqual([buffer.readUInt32BE(16), buffer.readUInt32BE(20)], [164, 174]);
  assert.equal(buffer[25], 6, "PNG deve ter canal alfa RGBA");
  assert.ok(statSync(path).size >= 12000 && statSync(path).size <= 81920, "12-80 KiB");
});
