import assert from "node:assert/strict";
import test from "node:test";
import { SPECIES_BEHAVIORS } from "../../src/monsters/behavior.ts";
import { REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { NATURAL_FACING } from "../../src/render/creatures/shared/facing.ts";
import { FRONT_LEAN, FRONT_SHIFT, monsterPose } from "../../src/render/monsterMotion.ts";

const FRONTAL = REGIONAL_CREATURE_KINDS.filter(k => !(k in NATURAL_FACING) && SPECIES_BEHAVIORS[k].gait !== "burrow");
const pose = (kind: (typeof REGIONAL_CREATURE_KINDS)[number], facing: number | undefined, moving = 1) => monsterPose({ kind, facing, moving, motionPhase: Math.PI / 2 }, .2);

test("quem é desenhado de frente se inclina e se desloca para o lado em que anda, na medida combinada", () => {
  assert.equal(FRONT_LEAN, .06);
  assert.equal(FRONT_SHIFT, 1.4);
  assert.ok(FRONTAL.length >= 20, `${FRONTAL.length} espécies de frente`);
  for (const kind of FRONTAL) {
    const none = pose(kind, undefined), right = pose(kind, 1), left = pose(kind, -1);
    assert.ok(Math.abs(right.tilt - none.tilt - FRONT_LEAN) < 1e-12, `${kind} direita: inclinação`);
    assert.ok(Math.abs(left.tilt - none.tilt + FRONT_LEAN) < 1e-12, `${kind} esquerda: inclinação`);
    assert.ok(Math.abs(right.sway - none.sway - FRONT_SHIFT) < 1e-12, `${kind} direita: deslocamento`);
    assert.ok(Math.abs(left.sway - none.sway + FRONT_SHIFT) < 1e-12, `${kind} esquerda: deslocamento`);
    assert.equal(right.lift, none.lift);
    assert.equal(right.stretchX, none.stretchX);
    assert.equal(right.stretchY, none.stretchY);
  }
});

test("a inclinação cresce com o quanto ela anda e some parada", () => {
  for (const kind of ["dune-scout", "desert-orc", "clay-troll"] as const) {
    const idle = monsterPose({ kind, facing: 1, moving: 0, motionPhase: 0 }, 0), base = monsterPose({ kind, moving: 0, motionPhase: 0 }, 0);
    assert.deepEqual(idle, base, `${kind} parada não se inclina`);
    const half = pose(kind, 1, .5), full = pose(kind, 1, 1), none = pose(kind, undefined, .5);
    assert.ok(Math.abs(half.tilt - none.tilt - FRONT_LEAN * .5) < 1e-12);
    assert.ok(full.tilt - pose(kind, undefined, 1).tilt > half.tilt - none.tilt);
  }
});

test("as espécies de perfil (que viram o corpo) e a que vive enterrada não ganham inclinação; facing inválido também não", () => {
  for (const kind of Object.keys(NATURAL_FACING) as Array<keyof typeof NATURAL_FACING>) assert.deepEqual(pose(kind, 1), pose(kind, undefined), kind);
  assert.deepEqual(pose("carrion-sandworm", 1), pose("carrion-sandworm", undefined));
  for (const bad of [0, 2, -3, NaN, .5]) assert.deepEqual(pose("desert-orc", bad), pose("desert-orc", undefined), String(bad));
});

test("o resultado continua finito e reproduzível para todas as espécies e os dois lados", () => {
  for (const kind of REGIONAL_CREATURE_KINDS) for (const facing of [-1, 1]) {
    const a = pose(kind, facing), b = pose(kind, facing);
    assert.deepEqual(a, b);
    for (const v of Object.values(a)) assert.ok(Number.isFinite(v));
  }
});
