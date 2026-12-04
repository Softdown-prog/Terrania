import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COMPANION_VISUAL_ID, companionView, type CompanionPose } from "../src/render/companion/companionView.ts";
import { companionProfile } from "../src/engine/companion/CompanionProfile.ts";
import { COMPANION_SPEED, Companion } from "../src/engine/companion/Companion.ts";
import { startingGearFor } from "../src/engine/character/Equipment.ts";
import { BOWS } from "../src/engine/character/Bows.ts";
import { CROOKS } from "../src/engine/character/Crooks.ts";
import { STAVES } from "../src/engine/character/Staves.ts";
import { WEAPONS } from "../src/engine/character/Weapons.ts";
import { OfflineSimulation } from "../src/engine/OfflineSimulation.ts";
import { loadLocalSave, saveLocal } from "../src/storage/localSave.ts";
import { renderCompanionMarker } from "../src/render/companion/companionMarker.ts";
import { Recorder, withFakeDocument } from "./helpers/recordingContext.ts";

const read = (path: string): string => readFileSync(path, "utf8");
const pose = (heroClass: CompanionPose["heroClass"], level: number, over: Partial<Pick<CompanionPose, "attackTime" | "moving">> = {}): CompanionPose =>
  ({ heroClass, x: 100, y: 200, faceX: 0.6, faceY: -0.8, walkTime: 3.5, moving: 0, attackTime: 0, ...over, profile: companionProfile(heroClass, level) });

test("o perfil diz qual arma do catálogo ele empunha (o desenho precisa do id)", () => {
  assert.equal(companionProfile("knight", 1).weaponId, "starter");
  assert.equal(companionProfile("knight", 100).weaponId, "astral");
  assert.equal(companionProfile("mage", 9).weaponId, "apprentice");
  assert.equal(companionProfile("mage", 10).weaponId, "breeze");
  assert.equal(companionProfile("archer", 14).weaponId, "horn");
  assert.equal(companionProfile("druid", 20).weaponId, "moss");
  assert.equal(companionProfile("archer", 14).weapon, BOWS.horn.name, "o nome continua o de antes");
});

test("a figura do companheiro: posição, vocação, direção e passos vêm dele; o id interno é só dele", () => {
  const view = companionView(pose("archer", 14));
  assert.deepEqual([view.x, view.y], [100, 200]);
  assert.equal(view.visual.id, COMPANION_VISUAL_ID);
  assert.notEqual(view.visual.id, "self", "as suavizações do herói não podem ser as dele");
  assert.equal(view.visual.heroClass, "archer");
  assert.deepEqual([view.visual.faceX, view.visual.faceY, view.visual.walkTime], [0.6, -0.8, 3.5]);
});
test("a figura do companheiro: parado não tem velocidade; andando tem a velocidade dele, na direção em que olha", () => {
  const still = companionView(pose("knight", 1)).visual;
  assert.deepEqual([still.vx, still.vy], [0, 0]);
  const walking = companionView(pose("knight", 1, { moving: 1 })).visual;
  assert.ok(Math.abs(walking.vx! - 0.6 * COMPANION_SPEED) < 1e-9);
  assert.ok(Math.abs(walking.vy! - -0.8 * COMPANION_SPEED) < 1e-9);
});
test("a figura do companheiro: cada vocação segura a arma certa para o nível e só faz a pose de golpe durante o golpe", () => {
  const knight = companionView(pose("knight", 100)).visual;
  assert.deepEqual([knight.equippedWeapon, knight.attackWeapon], ["astral", "astral"]);
  assert.ok(WEAPONS.astral);
  const mage = companionView(pose("mage", 10)).visual;
  assert.equal(mage.equippedStaff, "breeze"); assert.equal(mage.attackStaff, undefined, "sem golpe, sem pose de conjurar");
  assert.equal(companionView(pose("mage", 10, { attackTime: 0.1 })).visual.attackStaff, "breeze");
  assert.ok(STAVES.breeze);
  const archer = companionView(pose("archer", 15)).visual;
  assert.equal(archer.equippedBow, "yew"); assert.equal(archer.attackBow, undefined);
  assert.equal(companionView(pose("archer", 15, { attackTime: 0.1 })).visual.attackBow, "yew");
  assert.ok(BOWS.yew);
  const druid = companionView(pose("druid", 20)).visual;
  assert.equal(druid.equippedCrook, "moss"); assert.equal(druid.attackStaff, undefined);
  assert.equal(companionView(pose("druid", 20, { attackTime: 0.1 })).visual.attackStaff, "moss", "o bordão conjura pelo mesmo campo do cajado");
  assert.ok(CROOKS.moss);
});
test("a figura do companheiro: veste o conjunto inicial da vocação (o Cavaleiro nasce sem nada)", () => {
  for (const heroClass of ["knight", "mage", "archer", "druid"] as const)
    assert.deepEqual(companionView(pose(heroClass, 1)).visual.gear, startingGearFor(heroClass), heroClass);
});
test("a figura lê o companheiro de verdade da simulação (não só um objeto de teste)", () => {
  const companion = new Companion("druid", 40, 50, 20);
  companion.faceX = -1; companion.faceY = 0; companion.moving = 1; companion.attackTime = 0.2; companion.walkTime = 7;
  const visual = companionView(companion).visual;
  assert.deepEqual([visual.heroClass, visual.faceX, visual.walkTime, visual.attackTime, visual.attackStaff, visual.equippedCrook], ["druid", -1, 7, 0.2, "moss", "moss"]);
});

test("o companheiro volta ao carregar o save (antes o jogo o salvava e o descartava ao carregar)", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => { store.set(key, value); } } });
  try {
    const sim = new OfflineSimulation(842136);
    assert.equal(sim.recruitCompanion("archer"), "recruited");
    saveLocal(sim.snapshot());
    const loaded = loadLocalSave()!;
    assert.deepEqual(loaded.companion, { heroClass: "archer" });
    assert.equal(new OfflineSimulation(842136, loaded).companion?.heroClass, "archer");
    // sem companheiro, ou com lixo no lugar, o save não inventa um
    store.set("terrania-origins-v1", JSON.stringify({ seed: 842136, x: 16, y: 16, hp: 50, kills: 0, defeated: [] }));
    assert.equal("companion" in loadLocalSave()!, false);
    store.set("terrania-origins-v1", JSON.stringify({ seed: 842136, x: 16, y: 16, hp: 50, kills: 0, defeated: [], companion: { heroClass: "dragon" } }));
    assert.equal("companion" in loadLocalSave()!, false);
    store.set("terrania-origins-v1", JSON.stringify({ seed: 842136, x: 16, y: 16, hp: 50, kills: 0, defeated: [], companion: "archer" }));
    assert.equal("companion" in loadLocalSave()!, false);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original); else Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("a marca do companheiro: some com números inválidos, é determinística e equilibra save/restore nas duas camadas", () => {
  const record = (draw: (ctx: CanvasRenderingContext2D) => void) => { const r = new Recorder(); withFakeDocument(r, () => draw(r.ctx)); return r.metrics(); };
  for (const layer of ["ground", "above"] as const) {
    const first = record(c => renderCompanionMarker(c, 10, 20, 1.5, layer));
    assert.ok(first.paintOps >= 5, layer + " desenha (" + first.paintOps + " operações)");
    assert.equal(first.saves, first.restores);
    assert.equal(record(c => renderCompanionMarker(c, 10, 20, 1.5, layer)).signature, first.signature);
    assert.notEqual(record(c => renderCompanionMarker(c, 10, 20, 1.9, layer)).signature, first.signature, "se mexe com o tempo");
    for (const bad of [Number.NaN, Infinity]) {
      assert.equal(record(c => renderCompanionMarker(c, bad, 20, 1, layer)).paintOps, 0);
      assert.equal(record(c => renderCompanionMarker(c, 10, bad, 1, layer)).paintOps, 0);
      assert.equal(record(c => renderCompanionMarker(c, 10, 20, bad, layer)).paintOps, 0);
    }
  }
  assert.ok(record(c => renderCompanionMarker(c, 0, 0, 1, "above", 12)).height > 0);
  assert.equal(record(c => renderCompanionMarker(c, 10, 20, 1, "above", Number.NaN)).paintOps, 0, "elevação inválida não desenha");
});
test("a marca do companheiro: o chão e a cabeça são camadas diferentes, e a elevação (montado) só mexe na da cabeça, para cima", () => {
  const record = (draw: (ctx: CanvasRenderingContext2D) => void) => { const r = new Recorder(); withFakeDocument(r, () => draw(r.ctx)); return r.metrics().signature; };
  assert.notEqual(record(c => renderCompanionMarker(c, 10, 20, 1.5, "ground")), record(c => renderCompanionMarker(c, 10, 20, 1.5, "above")));
  assert.equal(record(c => renderCompanionMarker(c, 10, 20, 1.5, "ground", 12)), record(c => renderCompanionMarker(c, 10, 20, 1.5, "ground", 0)), "o chão não sobe");
  assert.notEqual(record(c => renderCompanionMarker(c, 10, 20, 1.5, "above", 12)), record(c => renderCompanionMarker(c, 10, 20, 1.5, "above", 0)), "a seta sobe");
  // a seta fica a 57 px acima dos pés e sobe junto com a elevação (no tempo 0 ela não oscila)
  const arrowY = (lift: number): number => {
    const r = new Recorder(); const moves: number[][] = [];
    const ctx = new Proxy(r.ctx, { get(target, prop) { const v = (target as never)[prop as never] as unknown; return prop === "translate" ? (x: number, y: number) => { moves.push([x, y]); (v as (a: number, b: number) => void).call(target, x, y); } : v; } });
    withFakeDocument(r, () => renderCompanionMarker(ctx, 0, 0, 0, "above", lift));
    return moves[1]![1]!;
  };
  assert.equal(arrowY(0), -57);
  assert.equal(arrowY(12), -69, "montado, a seta sobe junto");
});

test("a ligação: a tela entrega o companheiro à cena, que o desenha entre a marca do chão e a da cabeça", () => {
  const mode = read("src/game/modes/surfaceMode.ts"), scene = read("src/ui/CanvasScene.ts");
  assert.match(mode, /companion: host\.sim\.companion && !host\.sim\.companion\.down \? companionView\(host\.sim\.companion\) : undefined,/);
  assert.match(scene, /readonly companion\?: CompanionView \| undefined;/);
  assert.match(scene, /playerClass, companion, fruitTaken \} = frame;/);
  assert.match(scene, /leadingHorse,playerClass,companion,fruitTaken\);/);
  assert.match(scene, /if \(companion && Math\.abs\(companion\.x - cameraX\) < width \/ 2 \+ 40 && Math\.abs\(companion\.y - cameraY\) < height \/ 2 \+ 70\)\s*\n\s*actors\.push\(\{ y: companion\.y, draw: \(\) => drawCompanion\(ctx, companion, left, top, time\) \}\);/);
  assert.match(scene, /function drawCompanion\(ctx: CanvasRenderingContext2D, companion: CompanionView, left: number, top: number, time: number\): void \{\s*\n\s*const cx = companion\.x - left, cy = companion\.y - top;\s*\n\s*renderCompanionMarker\(ctx, cx, cy, time, "ground"\);\s*\n\s*renderHero\(ctx, companion\.visual, cx, cy, time\);\s*\n\s*renderCompanionMarker\(ctx, cx, cy, time, "above"\);/);
});
