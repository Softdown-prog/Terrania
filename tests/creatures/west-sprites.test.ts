import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { WEST_MONSTERS } from "../../src/monsters/west/index.ts";
import { CREATURE_SPRITES } from "../../src/render/creatures/shared/creatureSprites.ts";

type Frame = { sha256: string; yawDegrees: number; phase: number; windup: number };
type Evidence = {
  contract: string; status: string; assetId: string; layoutVersion: number;
  sourceFingerprint: string; samples: number;
  originalResult: string;
  packing: { pixelIdenticalAfterOptimization: boolean; meanAbsoluteRgbaError: number[] };
  distinctCells: Record<string, number>;
  frameEvidence: Record<string, Frame>;
  sheet: { sha256: string; bytes: number; poses: number; size: number[] };
  inputs: Record<string, string>;
  approval: { proxyReviewed: boolean; sourceFingerprint: string; approvedProxySha256: string; ownerApproval: string };
};
const sha = (bytes: Uint8Array): string => createHash("sha256").update(bytes).digest("hex");
const kinds = Object.keys(WEST_MONSTERS) as (keyof typeof WEST_MONSTERS)[];
const views = [["front", 0], ["back", 180], ["side", 90], ["west", -90]] as const;

test("Oeste inteiro usa folhas V2 reais do CH Blender, sem espécie esquecida no painter de reserva", () => {
  assert.equal(kinds.length, 4);
  for (const kind of kinds) {
    const spec = CREATURE_SPRITES[kind];
    assert.ok(spec, `${kind}: precisa estar integrado ao registro de sprites`);
    assert.equal(spec.layoutVersion, 2, `${kind}: quatro direções independentes`);
    assert.equal(spec.sheet, `/creatures/${kind}.png`);
    const png = readFileSync(`public${spec.sheet}`);
    assert.equal(png.readUInt32BE(16), 8 * spec.cell);
    assert.equal(png.readUInt32BE(20), 4 * spec.cell);
    assert.equal(png.readUInt8(25), 6, "RGBA");
    assert.ok(png.length <= 250000, `${kind}: respeita também o teto do estúdio CH`);
  }
});

for (const kind of kinds) test(`${kind}: folha e modelo têm origem verificável em 32 renders aprovados`, () => {
  const evidence = JSON.parse(readFileSync(`scripts/sprites3d/west/provenance/${kind}.json`, "utf8")) as Evidence;
  assert.equal(evidence.contract, "CH_TERRANIA_EXPORTED_SHEET_V2");
  assert.equal(evidence.status, "pass");
  assert.equal(evidence.assetId, kind);
  assert.equal(evidence.layoutVersion, 2);
  assert.equal(evidence.samples, 64);
  assert.ok(["pass", "failed-raw-png-budget-after-32-renders"].includes(evidence.originalResult));
  assert.equal(evidence.packing.pixelIdenticalAfterOptimization, true);
  assert.equal(evidence.packing.meanAbsoluteRgbaError.length, 4);
  assert.ok(evidence.packing.meanAbsoluteRgbaError.every(error => Number.isFinite(error) && error < 2), "paleta mantém erro médio baixo sem mudar resolução");
  assert.equal(evidence.sheet.poses, 32);
  const bytes = readFileSync(`public/creatures/${kind}.png`);
  assert.equal(sha(bytes), evidence.sheet.sha256, "os bytes importados são os validados no CH");
  assert.equal(bytes.length, evidence.sheet.bytes);
  const source = readFileSync(`scripts/sprites3d/west/${kind.replaceAll("-", "_")}.py`, "utf8").replaceAll("\r\n", "\n");
  assert.equal(sha(Buffer.from(source)), evidence.inputs[`handoff/${kind.replaceAll("-", "_")}.py`]);
  assert.equal(evidence.approval.proxyReviewed, true);
  assert.equal(evidence.approval.sourceFingerprint, evidence.sourceFingerprint);
  assert.ok(evidence.approval.ownerApproval.trim(), "aceite explícito do dono preservado");
  assert.match(evidence.approval.approvedProxySha256, /^[a-f0-9]{64}$/);
  const inputs = Object.fromEntries(Object.entries(evidence.inputs).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
  assert.equal(sha(Buffer.from(JSON.stringify(inputs))), evidence.sourceFingerprint);
  assert.deepEqual(Object.keys(evidence.frameEvidence).sort(), views.flatMap(([view]) => Array.from({ length: 8 }, (_, i) => `${view}_${i}.png`)).sort());
  for (const [view] of views) assert.ok(evidence.distinctCells[view]! >= 6 && evidence.distinctCells[view]! <= 8, `${view}: caminhada e preparo variam de verdade`);
  for (const [view, yaw] of views) for (let frame = 0; frame < 8; frame++) {
    const record = evidence.frameEvidence[`${view}_${frame}.png`];
    assert.ok(record);
    assert.equal(record.yawDegrees, yaw, `${view}: giro real do modelo`);
    assert.match(record.sha256, /^[a-f0-9]{64}$/);
    assert.ok(Math.abs(record.phase - (frame < 6 ? Math.PI * 2 * frame / 6 : 0)) < 1e-12);
    assert.equal(record.windup, frame < 6 ? 0 : frame === 6 ? .5 : 1);
  }
});
