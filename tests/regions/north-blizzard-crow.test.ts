import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_COMMON_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { blizzardCrow } from "../../src/monsters/north/crows/blizzard-crow.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { drawBlizzardCrow, crowLeg, wingAngle, wingBeat, CREATURE_PALETTE } from "../../src/render/creatures/north/crows/blizzardCrow.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING, mirrored } from "../../src/render/creatures/shared/facing.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Corvo da Nevasca (ADR 0191): ave que mergulha direto sobre o herói e foge ferida. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
const sig = (draw: (c: CanvasRenderingContext2D) => void): string => { const r = new Recorder(); draw(r.ctx); return r.metrics().signature; };
const pose = (m: { moving?: number; wound?: number; bite?: number; phase?: number }, time = 1): string =>
  sig(c => drawBlizzardCrow(c, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }));

test("a ficha: 35 de vida, golpe de 8, 16 de experiência, só na neve do Norte e nunca em caverna", () => {
  assert.equal(blizzardCrow.name, "Corvo da Nevasca");
  assert.equal(blizzardCrow.maxHp, 35); assert.equal(blizzardCrow.contactDamage, 8); assert.equal(blizzardCrow.experience, 16);
  assert.equal(blizzardCrow.region, "north"); assert.equal(blizzardCrow.special, "none"); assert.equal(blizzardCrow.status, null);
  assert.deepEqual([...blizzardCrow.biomes].sort(), ["snowfield", "tundra"]);
  assert.deepEqual(blizzardCrow.caveThemes, []);
  assert.equal(NORTH_MONSTERS["blizzard-crow"], blizzardCrow); assert.equal(CREATURE_CATALOG["blizzard-crow"], blizzardCrow);
  assert.ok(NORTH_COMMON_KINDS.includes("blizzard-crow")); assert.ok(REGIONAL_CREATURE_KINDS.includes("blizzard-crow"));
  assert.ok(blizzardCrow.speed > CREATURE_CATALOG["arctic-fox"].speed, "é a mais veloz do povo comum: voa");
  for (const theme of ["basalt", "marsh", "desert", "glacial", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("blizzard-crow"), theme);
});

test("o saque: pena negra e, raramente, olho de corvo", () => {
  assert.deepEqual(blizzardCrow.loot, [{ item: "Pena Negra", chance: .65 }, { item: "Olho de Corvo", chance: .1 }]);
  assert.deepEqual(rollCreatureLoot("blizzard-crow", "crow:1"), rollCreatureLoot("blizzard-crow", "crow:1"));
  let pena = 0, olho = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("blizzard-crow", "crow:" + i); if (loot.includes("Pena Negra")) pena++; if (loot.includes("Olho de Corvo")) olho++; }
  assert.ok(pena > 470 && pena < 570, `pena ${pena}`); assert.ok(olho > 40 && olho < 130, `olho ${olho}`);
});

test("o jeito de andar: bate asas, mergulha direto e foge com 30 % da vida ou menos", () => {
  const b = SPECIES_BEHAVIORS["blizzard-crow"];
  assert.equal(b.gait, "flap"); assert.equal(b.pursuit, "rush"); assert.equal(b.retreatAt, .3);
  assert.equal(speciesRetreats("blizzard-crow", 10.5, 35), true, "exatamente 30 %");
  assert.equal(speciesRetreats("blizzard-crow", 11, 35), false, "31 %");
  assert.equal(speciesRetreats("blizzard-crow", 0, 35), false, "morto não foge");
});

test("ferido, ele foge do herói; inteiro, mergulha em cima dele", () => {
  const hero = new Player(); hero.x = 0; hero.y = 0;
  const flee = new RegionalMonster("flee", "blizzard-crow", 100, 0); flee.hp = 5;
  for (let i = 0; i < 20; i++) flee.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(flee.x > 100 + 20, "afastou-se do herói");
  const dive = new RegionalMonster("dive", "blizzard-crow", 100, 0);
  for (let i = 0; i < 20; i++) dive.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(dive.x < 100 - 40, "chegou bem mais perto, bem rápido");
});

test("nasce na tundra e no campo de neve do Norte, e só ali", () => {
  let seen = 0;
  for (let cx = -400; cx <= 400; cx += 3) for (let cy = -400; cy <= 400; cy += 3) for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
    if (mob.kind !== "blizzard-crow") continue;
    seen++;
    const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
    assert.equal(getWorldRegion(tx, ty), "north");
    assert.ok(["tundra", "snowfield"].includes(getBiomeAt(tx, ty, SEED)), `${cx},${cy}`);
  }
  assert.ok(seen >= 3, `viu ${seen} corvos no mapa de amostra`);
});

test("o desenho: olha para a esquerda e é registrado no desenho de criaturas", () => {
  assert.equal(NATURAL_FACING["blizzard-crow"], -1);
  assert.equal(mirrored({ kind: "blizzard-crow", hp: 1, facing: 1 }), true);
  assert.equal(mirrored({ kind: "blizzard-crow", hp: 1, facing: -1 }), false);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "blizzard-crow", hp: 35, id: "c", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 50);
});

test("a batida de asa: parado não bate; andando sobe e desce, no limite de um e menos um", () => {
  const m = { seed: .3, phase: 1.4 };
  for (let t = 0; t < 3; t += .05) assert.ok(wingBeat({ ...m, moving: 0 }, t) === 0, "parado, a asa fica dobrada");
  let up = -2, down = 2;
  for (let t = 0; t < 3; t += .01) { const b = wingBeat({ ...m, moving: 1 }, t); up = Math.max(up, b); down = Math.min(down, b); assert.ok(Math.abs(b) <= 1 + 1e-9); }
  assert.ok(up > .95 && down < -.95, "usa a faixa toda");
  assert.ok(wingAngle(1) < wingAngle(0) && wingAngle(0) < wingAngle(-1), "para cima o ângulo diminui, para baixo aumenta");
  assert.ok(Math.abs(wingAngle(0) - (Math.PI - .2)) < 1e-9, "dobrada para trás, um pouco levantada");
  const slow = wingBeat({ ...m, moving: .4 }, 1.37), full = wingBeat({ ...m, moving: 1 }, 1.37);
  assert.ok(Math.abs(slow) <= Math.abs(full) + 1e-9 && Math.abs(slow - full * .4) < 1e-9, "a batida é proporcional ao quanto anda");
});

test("o desenho muda com a batida, a bicada e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(pose({ moving: 0 }), pose({ moving: 1 }), "voando as patas se recolhem e as asas abrem");
  assert.notEqual(pose({ moving: 1 }, 1), pose({ moving: 1 }, 1.2), "as asas mudam de posição com o tempo");
  assert.notEqual(pose({ bite: 0 }), pose({ bite: 1 }), "o bico abre");
  assert.equal(pose({ wound: 0 }), pose({ wound: .35 }));
  assert.notEqual(pose({ wound: .36 }), pose({ wound: 0 }));
  assert.notEqual(pose({ wound: .9 }), pose({ wound: .5 }));
});

test("as patas dobram para trás e sobem quando ele voa", () => {
  const still = crowLeg(2.4, 0), flying = crowLeg(2.4, 1);
  assert.ok(still.foot[1] > -2 && still.foot[1] < 0, "parado, o pé toca o chão");
  assert.ok(flying.foot[1] < still.foot[1] - 8, "voando, o pé sobe");
  assert.ok(flying.foot[0] < still.foot[0] - 4 && flying.knee[0] < still.knee[0] - 2, "e vai para trás");
  const mid = crowLeg(2.4, .5);
  assert.ok(mid.foot[1] < still.foot[1] && mid.foot[1] > flying.foot[1], "meio voo, meio recolhida");
  // o desenho usa essa pata: o pé pintado parado fica mais baixo que o pintado voando
  const lowest = (moving: number): number => { const ys: number[] = []; const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { if (name === "moveTo" || name === "lineTo") ys.push(args[1] as number); return undefined; }, set: () => true }); drawBlizzardCrow(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: 1.4, moving, bite: 0, wound: 0 }); return ys.filter(y => Math.abs(y - crowLeg(2.4, moving).foot[1]) < .01).length; };
  assert.ok(lowest(0) >= 1 && lowest(1) >= 1, "o pé é mesmo pintado onde a conta manda");
});

test("as duas asas são pintadas (seis penas e a cobertura de cada uma), parado ou voando", () => {
  for (const moving of [0, 1]) {
    let fills = 0, strokes = 0;
    const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : () => { if (name === "fill") fills++; if (name === "stroke") strokes++; return undefined; }, set: () => true });
    drawBlizzardCrow(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: 1.4, moving, bite: 0, wound: 0 });
    assert.ok(fills >= 24 && strokes >= 55, `moving ${moving}: ${fills} preenchimentos, ${strokes} contornos`);
  }
  assert.ok(wingAngle(1) < wingAngle(-1) - 1.8, "a asa percorre um arco largo entre o alto e o baixo da batida");
});

test("a plumagem é negra de brilho azulado, com olho claro e bico cinza", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.base) < 60 && lum(CREATURE_PALETTE.dark) < 25, "negro");
  assert.ok(lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base) + 30, "com brilho");
  const [r, , b] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.light.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(b > r + 15, "o brilho é azulado");
  assert.ok(lum(CREATURE_PALETTE.eye) > 200, "olho claro");
});

test("o corpo é montado olhando para a direita e espelhado logo no começo", () => {
  const calls: Array<{ name: string; args: unknown[] }> = [];
  const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { calls.push({ name, args }); return undefined; }, set: () => true });
  drawBlizzardCrow(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: 0, moving: 0, bite: 0, wound: 0 });
  assert.equal(calls[0]!.name, "save");
  assert.deepEqual(calls[1], { name: "scale", args: [-1, 1] });
});

test("a arte mora na pasta da região e da espécie, sem importar outra região", () => {
  for (const file of ["src/monsters/north/crows/blizzard-crow.ts", "src/render/creatures/north/crows/blizzardCrow.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/creatures\/(center|south|east|west)\//.test(readFileSync("src/render/creatures/north/crows/blizzardCrow.ts", "utf8")));
});
