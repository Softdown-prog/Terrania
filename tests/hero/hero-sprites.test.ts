import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { renderHero, type HeroVisual } from "../../src/render/actors.ts";
import { HERO_VISIBLE_HEIGHT, heroDrawScale } from "../../src/render/hero/sprites/paintHero.ts";
import { selectHeroFrame } from "../../src/render/hero/sprites/heroFrame.ts";
import { tintHeroCloth } from "../../src/render/hero/sprites/clothTint.ts";
import { heroSheetUrl, setSpriteSheetForTests } from "../../src/render/sprites/spriteSheet.ts";
import { DRUID_STARTING_GEAR, MAGE_STARTING_GEAR } from "../../src/engine/character/Equipment.ts";
import { ATTACK_DURATION } from "../../src/engine/combat/combat.ts";
import { Recorder } from "../helpers/recordingContext.ts";

const pose = { faceX: -1, faceY: 0, walkTime: 0, attackTime: 0, vx: 0, vy: 0 };
const mage = { ...pose, heroClass: "mage", gear: {
  head: "apprentice-hat", chest: "apprentice-robe", legs: "apprentice-trousers", feet: "apprentice-boots",
} } satisfies HeroVisual;
const druid = { ...pose, heroClass: "druid", gear: DRUID_STARTING_GEAR } satisfies HeroVisual;
const knight = { ...pose, heroClass: "knight", gear: {
  head: "trail-helm", chest: "quilted-vest", shield: "willow-shield", feet: "trail-boots", legs: "travel-trousers",
} } satisfies HeroVisual;

test("folhas originais, máscaras e dados preservam o SHA256 do handoff", () => {
  const handoff = "scripts/sprites3d/heroes";
  const sums = readFileSync(handoff + "/SHA256SUMS", "utf8").trim().split("\n");
  assert.equal(sums.length, 26);
  for (const line of sums) {
    const [hash, path] = line.split(/\s+/);
    assert.ok(path);
    const dir = path.endsWith(".png") ? "public/hero-sprites" : handoff;
    const file = readFileSync(dir + "/" + path);
    assert.equal(createHash("sha256").update(file).digest("hex"), hash, path);
    if (path.endsWith(".png")) {
      assert.equal(file.readUInt32BE(16), path.includes("reactions") ? 640 : 1280);
      assert.equal(file.readUInt32BE(20), 640);
      assert.equal(file[25], 6, "RGBA");
    }
  }
});

test("oeste real, seis passos, impacto no preparo real e reações do Druida", () => {
  for (const hero of [mage, druid, knight]) {
    assert.deepEqual([[0, 1], [0, -1], [1, 0], [-1, 0]].map(([faceX, faceY]) =>
      selectHeroFrame({ ...hero, faceX: faceX!, faceY: faceY! }, 0, 0)?.row), [0, 1, 2, 3]);
    assert.deepEqual(Array.from({ length: 6 }, (_, step) =>
      selectHeroFrame({ ...hero, walkTime: (step + 0.5) * Math.PI / 3 }, 1, 0)?.col), [2, 3, 4, 5, 6, 7]);
  }
  const strike = { attackWindup: 0.15, attackTime: ATTACK_DURATION - 0.15 };
  assert.equal(selectHeroFrame({ ...knight, ...strike }, 0, 0)?.col, 2);
  assert.equal(selectHeroFrame({ ...mage, ...strike, attackStaff: "apprentice" }, 0, 0)?.col, 3);
  assert.equal(selectHeroFrame({ ...druid, ...strike, attackStaff: "branch" }, 0, 0)?.col, 4);
  assert.equal(selectHeroFrame({ ...druid, hurtTime: 0.2 }, 0, 0)?.col, 0);
  assert.equal(selectHeroFrame({ ...druid, hurtTime: 0.03 }, 0, 0)?.col, 1);
  assert.equal(selectHeroFrame({ ...druid, hp: 0, hurtTime: 0.2 }, 0, 0)?.col, 2);
  assert.equal(selectHeroFrame({ ...druid, hp: 0 }, 0, 0)?.col, 3);
});

test("troca de equipamento, aparência incompleta e estados sem cobertura acionam reserva", () => {
  for (const changed of [
    { ...mage, equippedStaff: "breeze" }, { ...mage, gear: MAGE_STARTING_GEAR },
    { ...mage, gear: { ...mage.gear, chest: undefined } },
    { ...druid, equippedCrook: "ivy" }, { ...druid, gear: {} },
    { ...knight, equippedWeapon: "forge" }, { ...knight, gear: { ...knight.gear, backpack: "canvas-pack" } },
    { ...knight, equippedWeapon: "starter", attackWeapon: "forge", attackTime: 0.2 },
    { ...mage, hurtTime: 0.2 }, { ...knight, hp: 0 }, { ...pose, heroClass: "archer" },
  ] as HeroVisual[]) assert.equal(selectHeroFrame(changed, 0, 0), null);
});

test("renderHero conserva o procedural durante carga, dimensões inválidas e troca de roupa", () => {
  const url = heroSheetUrl("mage_locomotion");
  const mask = heroSheetUrl("mage_locomotion", true);
  const draws = (hero: HeroVisual) => {
    const recorder = new Recorder();
    const calls: unknown[][] = [];
    const ctx = Object.create(recorder.ctx, { drawImage: { value: (...args: unknown[]) => calls.push(args) } });
    renderHero(ctx, hero, 0, 0);
    return { calls, art: recorder.metrics() };
  };
  try {
    const fallback = draws(mage);
    assert.equal(fallback.calls.length, 0);
    setSpriteSheetForTests(url, { width: 1280, height: 480 });
    assert.deepEqual(draws(mage), fallback);
    setSpriteSheetForTests(url, { width: 1280, height: 640 });
    assert.deepEqual(draws(mage).calls[0]?.slice(1), [0, 480, 160, 160, -80 * heroDrawScale("mage"), -123 * heroDrawScale("mage"), 160 * heroDrawScale("mage"), 160 * heroDrawScale("mage")]);
    assert.equal(draws({ ...mage, gear: MAGE_STARTING_GEAR }).calls.length, 0);
    setSpriteSheetForTests(mask, { width: 640, height: 640 });
    assert.deepEqual(draws({ ...mage, experimentalClothTint: true }), fallback);
  } finally {
    setSpriteSheetForTests(url, null);
    setSpriteSheetForTests(mask, null);
  }
});

test("folha ausente mantém a reserva sem repetir a requisição em cada quadro", () => {
  const url = heroSheetUrl("mage_locomotion");
  let requests = 0;
  class MissingImage {
    onerror?: () => void;
    set src(_url: string) {
      requests++;
      this.onerror?.();
    }
  }
  const previous = Object.getOwnPropertyDescriptor(globalThis, "Image");
  Object.defineProperty(globalThis, "Image", { configurable: true, value: MissingImage });
  try {
    for (let frame = 0; frame < 3; frame++) {
      const recorder = new Recorder();
      renderHero(recorder.ctx, mage, 0, 0);
      assert.ok(recorder.metrics().colors > 0);
    }
    assert.equal(requests, 1);
  } finally {
    setSpriteSheetForTests(url, null);
    if (previous) Object.defineProperty(globalThis, "Image", previous);
    else Reflect.deleteProperty(globalThis, "Image");
  }
});

test("tintura só modifica os IDs têxteis com cobertura e preserva alfa", () => {
  const roles = [
    [255, 0, 0, 255], [0, 255, 0, 255], [0, 0, 255, 128], [255, 255, 0, 255],
    [0, 255, 255, 255], [255, 0, 255, 255], [0, 0, 0, 255], [255, 0, 0, 0], [254, 0, 0, 255],
  ];
  for (const [hero, allowed] of [["mage", [0, 1]], ["druid", [0, 2]], ["knight", [1]]] as const) {
    const original = new Uint8ClampedArray(roles.flatMap(() => [123, 140, 95, 173]));
    const result = new Uint8ClampedArray(original);
    tintHeroCloth(result, new Uint8ClampedArray(roles.flat()), hero);
    for (let i = 0; i < roles.length; i++) {
      const from = i * 4;
      const changed = result.slice(from, from + 3).some((value, c) => value !== original[from + c]);
      assert.equal(changed, (allowed as readonly number[]).includes(i), `${hero} ID ${i}`);
      assert.equal(result[from + 3], 173);
    }
  }
});

 test("quatro heróis usam 70 px de silhueta sul em repouso, a partir das receitas originais", () => {
  assert.equal(HERO_VISIBLE_HEIGHT, 70);
  for (const id of ["knight", "mage", "druid", "archer"] as const) {
    const meta = JSON.parse(readFileSync("scripts/sprites3d/heroes/metadata/" + id + "_locomotion.meta.json", "utf8"));
    const height = meta.validationTrueColor.views.south_front.idleHeightUnits * meta.pxPerUnit;
    assert.ok(Math.abs(height * heroDrawScale(id) - 70) < 1e-9, id);
    assert.ok(heroDrawScale(id) <= 1, "sem ampliar a folha original");
  }
});
