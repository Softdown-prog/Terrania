import test from "node:test";
import assert from "node:assert/strict";
import { EastBeacons, emptyEastBeacons, normalizeEastBeacons } from "../../src/engine/quests/east/beacons/index.ts";
import { eastBeaconsEntry } from "../../src/engine/quests/journal/eastBeacons.ts";
import { nearEastBeacon } from "../../src/world/east/nearBeacon.ts";
import { LANDMARK_CELL_TILES, getRegionalLandmarkForCell } from "../../src/world/regionalLandmarks.ts";

test("Leste: três faróis distintos iniciam e concluem a cartografia, sem progresso duplicado", () => {
  const quest = new EastBeacons();
  assert.deepEqual(quest.view, emptyEastBeacons());
  assert.equal(quest.discover("não-existe"), false);
  assert.equal(quest.discover("regional:12:3"), true);
  assert.equal(quest.discover("regional:12:3"), false);
  assert.equal(eastBeaconsEntry(quest.view).status, "active");
  assert.equal(quest.discover("regional:15:-2"), true);
  assert.equal(quest.discover("regional:16:-2"), true);
  assert.equal(quest.discover("regional:17:-2"), false);
  const entry = eastBeaconsEntry(quest.view);
  assert.equal(entry.status, "completed");
  assert.equal(entry.percent, 100);
  assert.deepEqual(entry.steps.map(step => step.state), ["done", "done", "done"]);
});

test("Leste: save inválido nunca libera visitas adicionais", () => {
  assert.deepEqual(normalizeEastBeacons({ discovered: ["regional:1:1", "regional:1:1", 5,
    "regional:2:-3", "regional:3:1", "regional:4:5"] }), {
    discovered: ["regional:1:1", "regional:2:-3", "regional:3:1"],
  });
  assert.deepEqual(normalizeEastBeacons({ discovered: "regional:1:1" }), emptyEastBeacons());
  assert.deepEqual(new EastBeacons({ discovered: ["regional:3:4"] }).snapshot(), { discovered: ["regional:3:4"] });
});

test("Leste: visita é detectada somente junto a um farol físico de uma célula costeira", () => {
  const seed = 842136;
  let mark = null as ReturnType<typeof getRegionalLandmarkForCell>;
  for (let cy = -12; cy <= 12 && !mark; cy++) {
    mark = getRegionalLandmarkForCell(70, cy, seed);
    if (mark?.region !== "east") mark = null;
  }
  assert.ok(mark, "deve existir ao menos um farol real nessa faixa");
  assert.equal(mark.kind, "coast-beacon");
  const near = nearEastBeacon(mark.x + 35, mark.y, seed);
  assert.equal(near?.id, mark.id);
  assert.equal(nearEastBeacon(0, 0, seed), null);
  assert.equal(nearEastBeacon(mark.x + LANDMARK_CELL_TILES * 32, mark.y, seed)?.id === mark.id, false);
  assert.equal(nearEastBeacon(Number.NaN, mark.y, seed), null);
});
