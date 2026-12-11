import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mageV03SheetUrl } from "../../src/render/sprites/spriteSheet.ts";

test("atlas opt-in do Mago: PNG RGBA, células e orçamento", () => {
  const specs = [["idle",192,384],["walk",768,384],["cast",768,384],["energy",384,96]] as const;
  let bytes = 0;
  for (const [name,w,h] of specs) {
    const png = readFileSync("public" + mageV03SheetUrl(name));
    assert.equal(png.subarray(0,8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(png.readUInt32BE(16),w);
    assert.equal(png.readUInt32BE(20),h);
    assert.equal(png[24],8);
    assert.equal(png[25],6);
    bytes += png.length;
  }
  assert.ok(bytes < 400 * 1024);
});
