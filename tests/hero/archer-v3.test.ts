import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { renderHero, type HeroVisual } from "../../src/render/actors.ts";
import { heroDrawScale } from "../../src/render/hero/sprites/paintHero.ts";
import { selectHeroFrame } from "../../src/render/hero/sprites/heroFrame.ts";
import { tintHeroCloth } from "../../src/render/hero/sprites/clothTint.ts";
import { heroSheetUrl, setSpriteSheetForTests } from "../../src/render/sprites/spriteSheet.ts";
import { ARCHER_STARTING_GEAR } from "../../src/engine/character/Equipment.ts";
import { BOWS } from "../../src/engine/character/Bows.ts";
import { ATTACK_DURATION } from "../../src/engine/combat/combat.ts";
import { Recorder } from "../helpers/recordingContext.ts";

const hero = {
  heroClass: "archer", gear: ARCHER_STARTING_GEAR, equippedBow: "hunting",
  hp: 85, faceX: -1, faceY: 0, vx: 0, vy: 0, walkTime: 0, attackTime: 0,
} satisfies HeroVisual;
const windup = BOWS.hunting.windup;
const shooting = (elapsed: number): HeroVisual => ({
  ...hero, attackBow: "hunting", attackTime: ATTACK_DURATION - elapsed, attackWindup: windup,
});

test("Arqueiro V3 conserva os originais e dados do pack, com PNGs RGBA 1280×640", () => {
  const handoff = "scripts/sprites3d/heroes";
  const sums = JSON.parse(readFileSync(handoff + "/metadata/archer-v3-pack-sha256.json", "utf8"));
  const assets = ["sheets/archer_locomotion.png", "sheets/archer_shooting.png",
    "masks/archer_locomotion_mask.png", "masks/archer_shooting_mask.png"];
  for (const [source, path] of [
    ...assets.map(file => [file, "public/hero-sprites/" + file]),
    ...["archer_locomotion.meta.json", "archer_shooting.meta.json"].map(file =>
      ["reports/" + file, handoff + "/metadata/" + file]),
    ["archer-v3-manifest.json", handoff + "/metadata/archer-v3-manifest.json"],
    ["recipe/archer.recipe.json", handoff + "/recipes/archer.recipe.json"],
  ] as [string, string][]) {
    const bytes = readFileSync(path);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), sums[source], source);
    if (source.endsWith(".png")) {
      assert.equal(bytes.readUInt32BE(16), 1280);
      assert.equal(bytes.readUInt32BE(20), 640);
      assert.deepEqual([...bytes.subarray(24, 26)], [8, 6]);
    }
  }
});

test("Arqueiro V3 lê quatro vistas, seis passos e a soltura no instante do motor", () => {
  const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]] as const;
  for (const [row, [faceX, faceY]] of directions.entries()) {
    for (let step = 0; step < 6; step++) {
      assert.deepEqual(selectHeroFrame({ ...hero, faceX, faceY, walkTime: (step + 0.5) * Math.PI / 3 }, 1, 0),
        { hero: "archer", sheet: "archer_locomotion", col: step + 2, row, columns: 8 });
    }
    const frames = [0, 0.04, 0.07, windup - 1e-8, windup, windup + 0.06, windup + 0.12];
    assert.deepEqual(frames.map(elapsed => selectHeroFrame({ ...shooting(elapsed), faceX, faceY }, 0, 0)),
      frames.map((_, col) => ({ hero: "archer", sheet: "archer_shooting", col, row, columns: 8 })));
    assert.equal(selectHeroFrame({ ...hero, faceX, faceY, hurtTime: 0.2 }, 0, 0)?.col, 7);
  }
  assert.equal(selectHeroFrame(shooting(ATTACK_DURATION), 0, 0)?.sheet, "archer_locomotion");
});

test("Arqueiro V3 recua com equipamento, ação ou montaria incompatível", () => {
  for (const state of [
    { ...hero, equippedBow: "yew" },
    { ...hero, gear: { ...hero.gear, head: undefined } },
    { ...hero, ride: { facing: 1, moving: 0, phase: 0 } },
    { ...shooting(0.03), attackBow: "yew" },
    { ...shooting(0.03), attackBow: null },
    { ...shooting(0.03), attackWindup: 0 },
    { ...shooting(0.03), hurtTime: 0.1 },
    { ...hero, hp: 0 },
  ] satisfies HeroVisual[]) assert.equal(selectHeroFrame(state, 0, 0), null);
});

test("Arqueiro V3 recua quando faltam folha ou máscara e desenha oeste pelo pivô, sem espelhar", () => {
  const url = heroSheetUrl("archer_shooting");
  const mask = heroSheetUrl("archer_shooting", true);
  const draw = (player: HeroVisual) => {
    const recorder = new Recorder();
    const calls: unknown[][] = [];
    const ctx = Object.create(recorder.ctx, { drawImage: { value: (...args: unknown[]) => calls.push(args) } });
    renderHero(ctx, player, 0, 0);
    return { calls, art: recorder.metrics() };
  };
  const release = shooting(windup);
  try {
    const fallback = draw(release);
    assert.equal(fallback.calls.length, 0);
    assert.ok(fallback.art.colors > 0);
    setSpriteSheetForTests(url, { width: 1280, height: 480 });
    assert.deepEqual(draw(release), fallback);
    setSpriteSheetForTests(url, { width: 1280, height: 640 });
    assert.deepEqual(draw(release).calls[0]?.slice(1), [640, 480, 160, 160, -80 * heroDrawScale("archer"), -123 * heroDrawScale("archer"), 160 * heroDrawScale("archer"), 160 * heroDrawScale("archer")]);
    assert.deepEqual(draw({ ...release, experimentalClothTint: true }), fallback);
  } finally {
    setSpriteSheetForTests(url, null);
    setSpriteSheetForTests(mask, null);
  }
});

test("Arqueiro V3 tinge apenas os três IDs têxteis e preserva alfa", () => {
  const roles = [[255, 0, 0, 255], [0, 255, 0, 255], [0, 0, 255, 128],
    [0, 0, 0, 255], [255, 255, 0, 255], [255, 0, 0, 0]];
  const original = new Uint8ClampedArray(roles.flatMap(() => [123, 140, 95, 173]));
  const result = new Uint8ClampedArray(original);
  tintHeroCloth(result, new Uint8ClampedArray(roles.flat()), "archer");
  for (const [i] of roles.entries()) {
    const offset = i * 4;
    assert.equal(result[offset + 3], 173);
    const actual = result.slice(offset, offset + 3);
    const previous = original.slice(offset, offset + 3);
    if (i < 3) assert.notDeepEqual(actual, previous);
    else assert.deepEqual(actual, previous);
  }
});
