import assert from "node:assert/strict";
import test from "node:test";
import { drawDraconid } from "../../src/render/creatures/west/draconids/cliffDraconid.ts";
import { Recorder } from "../helpers/recordingContext.ts";

test("a primeira brasa da preparação acompanha a abertura da boca do Draconato", () => {
  const colors = { base: "#66646a", light: "#b0a499", dark: "#292d3b", accent: "#e38b4f", eye: "#f7bb4d" };
  for (const charge of [.25, .5, 1]) for (const time of [0, .5, 1.5]) {
    const { ctx } = new Recorder();
    let lip: { x: number; y: number } | undefined;
    const ellipses: { x: number; y: number }[] = [];
    const curve = ctx.quadraticCurveTo.bind(ctx);
    const ellipse = ctx.ellipse.bind(ctx);
    ctx.quadraticCurveTo = (cx, cy, x, y) => {
      if (cx === 2 && x === 11) lip = { x, y };
      curve(cx, cy, x, y);
    };
    ctx.ellipse = (x, y, ...rest) => {
      ellipses.push({ x, y });
      ellipse(x, y, ...rest);
    };
    drawDraconid(ctx, colors, time, 1, .5, charge);
    const firstEmber = ellipses.at(-9)!;
    assert.ok(lip, "o contorno da boca foi desenhado");
    assert.deepEqual(firstEmber, { x: lip.x + 2, y: lip.y });
  }
});
