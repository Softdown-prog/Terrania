import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MOUNT_SPRITE_VIEWS, MOUNT_WALK_FRAMES, mountSpriteCell } from "../../src/render/sprites/mountSpriteCell.ts";
import type { MountRide } from "../../src/render/creatures/shared/anatomy/gait.ts";

const directions = [
  { view: "front", facing: 1, row: 0 }, { view: "back", facing: 1, row: 1 },
  { view: "side", facing: 1, row: 2 }, { view: "side", facing: -1, row: 3 },
  { view: "frontSide", facing: 1, row: 4 }, { view: "frontSide", facing: -1, row: 5 },
  { view: "backSide", facing: 1, row: 6 }, { view: "backSide", facing: -1, row: 7 },
] as const;

test("montarias 3D: oito direções reais, repouso próprio e as doze fases já usadas pelo cavaleiro", () => {
  assert.equal(MOUNT_WALK_FRAMES, 12);
  for (const direction of directions) {
    const ride: MountRide = { ...direction, phase: 1.7, moving: 0 };
    assert.deepEqual(mountSpriteCell(ride), { row: direction.row, col: 0, mirror: false });
    for (let frame = 0; frame < 12; frame++) {
      assert.deepEqual(mountSpriteCell({ ...ride, moving: 1, phase: Math.PI * 2 * frame / 12 }),
        { row: direction.row, col: frame + 1, mirror: false });
    }
  }
});

test("montarias 3D: repouso não marcha e a fase respeita voltas, negativos e arredondamento canônico", () => {
  const ride: MountRide = { phase: 0, moving: 1, facing: -1 };
  assert.equal(mountSpriteCell({ ...ride, moving: 0 }).col, 0);
  assert.equal(mountSpriteCell({ ...ride, phase: Math.PI * 2 }).col, 1);
  assert.equal(mountSpriteCell({ ...ride, phase: -Math.PI / 6 }).col, 12);
  assert.equal(mountSpriteCell({ ...ride, phase: Math.PI / 6 * .499 }).col, 1);
  assert.equal(mountSpriteCell({ ...ride, phase: Math.PI / 6 * .501 }).col, 2);
  assert.equal(mountSpriteCell({ ...ride, phase: NaN }).col, 1);
  assert.equal(mountSpriteCell({ ...ride, moving: Infinity }).col, 0);
});

test("montarias 3D: o plano Blender e o seletor do jogo descrevem as mesmas 104 poses", () => {
  const layout = JSON.parse(readFileSync("scripts/sprites3d/mounts/layout.json", "utf8")) as {
    columns: number; walkFrames: number; idleColumn: number;
    views: { name: string; yawDegrees: number }[];
  };
  assert.equal(layout.columns, 13);
  assert.equal(layout.walkFrames, MOUNT_WALK_FRAMES);
  assert.equal(layout.idleColumn, 0);
  assert.deepEqual(layout.views, MOUNT_SPRITE_VIEWS);
  assert.equal(layout.columns * layout.views.length, 104);
});
