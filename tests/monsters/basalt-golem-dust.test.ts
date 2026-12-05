import assert from "node:assert/strict";
import test from "node:test";
import { drawBasaltGolem } from "../../src/render/creatures/west/golems/basaltGolem.ts";
import { Recorder } from "../helpers/recordingContext.ts";

test("os detritos seguem a elevação e a passada do punho ativo do Golem de Basalto", () => {
  const palette = { base: "#716f6b", light: "#b4a79a", dark: "#343944", accent: "#729267", eye: "#ffbf59" };
  const draw = (charge: number, moving: number) => {
    const { ctx } = new Recorder();
    const ellipses: { x: number; y: number; rx: number; ry: number }[] = [];
    const ellipse = ctx.ellipse.bind(ctx);
    ctx.ellipse = (x, y, rx, ry, ...rest) => {
      ellipses.push({ x, y, rx, ry });
      ellipse(x, y, rx, ry, ...rest);
    };
    drawBasaltGolem(ctx, palette, 0, Math.PI / 2, moving, charge);
    const knuckle = ellipses.filter(p => p.rx === 2 && p.ry === 2.5)[3]!;
    return ellipses.slice(-9).map(p => [p.x - knuckle.x, p.y - knuckle.y] as const);
  };
  const baseline = draw(1, 0);
  for (const pose of [draw(.5, 0), draw(.5, 1)]) {
    assert.equal(pose.length, baseline.length);
    pose.forEach(([x, y], i) => {
      const [expectedX, expectedY] = baseline[i]!;
      assert.ok(Math.hypot(x - expectedX, y - expectedY) < 1e-9, `detrito ${i} saiu da posição relativa ao punho`);
    });
  }
});
