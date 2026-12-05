import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_COMMON_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { arcticFox } from "../../src/monsters/north/foxes/arctic-fox.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { drawArcticFox, foxTailOutline, CREATURE_PALETTE, ARCTIC_FOX_BODY } from "../../src/render/creatures/north/foxes/arcticFox.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING, mirrored } from "../../src/render/creatures/shared/facing.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Raposa Ártica (ADR 0190): morde pelos lados e foge ferida. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
const sig = (draw: (c: CanvasRenderingContext2D) => void): string => { const r = new Recorder(); draw(r.ctx); return r.metrics().signature; };
const body = (m: { moving?: number; wound?: number; bite?: number; phase?: number }): string =>
  sig(c => drawArcticFox(c, CREATURE_PALETTE, 1, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }));

test("a ficha: 45 de vida, golpe de 9, 20 de experiência, só na neve do Norte e nunca em caverna", () => {
  assert.equal(arcticFox.name, "Raposa Ártica");
  assert.equal(arcticFox.maxHp, 45); assert.equal(arcticFox.contactDamage, 9); assert.equal(arcticFox.experience, 20);
  assert.equal(arcticFox.region, "north"); assert.equal(arcticFox.special, "none"); assert.equal(arcticFox.status, null);
  assert.deepEqual([...arcticFox.biomes].sort(), ["snowfield", "tundra"]);
  assert.deepEqual(arcticFox.caveThemes, []);
  assert.equal(NORTH_MONSTERS["arctic-fox"], arcticFox); assert.equal(CREATURE_CATALOG["arctic-fox"], arcticFox);
  assert.ok(NORTH_COMMON_KINDS.includes("arctic-fox")); assert.ok(REGIONAL_CREATURE_KINDS.includes("arctic-fox"));
  assert.ok(arcticFox.maxHp > CREATURE_CATALOG["snow-hare"].maxHp && arcticFox.contactDamage > CREATURE_CATALOG["snow-hare"].contactDamage, "é mais forte que a lebre");
  for (const theme of ["basalt", "marsh", "desert", "glacial", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("arctic-fox"), theme);
});

test("o saque: pele e cauda felpuda, sorteados sempre do mesmo jeito para o mesmo bicho", () => {
  assert.deepEqual(arcticFox.loot, [{ item: "Pele de Raposa", chance: .55 }, { item: "Cauda Felpuda", chance: .2 }]);
  assert.deepEqual(rollCreatureLoot("arctic-fox", "fox:1"), rollCreatureLoot("arctic-fox", "fox:1"));
  const drops = new Set<string>(); let pele = 0, cauda = 0;
  for (let i = 0; i < 600; i++) { const loot = rollCreatureLoot("arctic-fox", "fox:" + i); loot.forEach(x => drops.add(x)); if (loot.includes("Pele de Raposa")) pele++; if (loot.includes("Cauda Felpuda")) cauda++; }
  assert.deepEqual([...drops].sort(), ["Cauda Felpuda", "Pele de Raposa"]);
  assert.ok(pele > 270 && pele < 390, `pele ${pele}`); assert.ok(cauda > 70 && cauda < 170, `cauda ${cauda}`);
});

test("o jeito de andar: galope pelos lados e fuga com 35 % da vida ou menos", () => {
  const b = SPECIES_BEHAVIORS["arctic-fox"];
  assert.equal(b.gait, "gallop"); assert.equal(b.pursuit, "flank"); assert.equal(b.retreatAt, .35);
  assert.equal(speciesRetreats("arctic-fox", 15.75, 45), true, "exatamente 35 %");
  assert.equal(speciesRetreats("arctic-fox", 16, 45), false, "36 %");
  assert.equal(speciesRetreats("arctic-fox", 0, 45), false, "morta não foge");
  assert.ok(SPECIES_BEHAVIORS["snow-hare"].retreatAt! > b.retreatAt!, "a lebre foge mais cedo que a raposa");
});

test("ferida, ela foge do herói; inteira, ela vai atrás dele", () => {
  const hero = new Player(); hero.x = 0; hero.y = 0;
  const flee = new RegionalMonster("flee", "arctic-fox", 100, 0); flee.hp = 10;
  for (let i = 0; i < 20; i++) flee.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(flee.x > 100 + 20, "afastou-se do herói");
  const chase = new RegionalMonster("chase", "arctic-fox", 100, 0);
  for (let i = 0; i < 20; i++) chase.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(chase.x < 100 - 10, "chegou mais perto");
});

test("nasce na tundra e no campo de neve do Norte, e só ali", () => {
  let seen = 0;
  for (let cx = -400; cx <= 400; cx += 3) for (let cy = -400; cy <= 400; cy += 3) for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
    if (mob.kind !== "arctic-fox") continue;
    seen++;
    const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
    assert.equal(getWorldRegion(tx, ty), "north");
    assert.ok(["tundra", "snowfield"].includes(getBiomeAt(tx, ty, SEED)), `${cx},${cy}`);
  }
  assert.ok(seen >= 3, `viu ${seen} raposas no mapa de amostra`);
});

test("o desenho: olha para a esquerda e é registrado no desenho de criaturas", () => {
  assert.equal(NATURAL_FACING["arctic-fox"], -1);
  assert.equal(mirrored({ kind: "arctic-fox", hp: 1, facing: 1 }), true);
  assert.equal(mirrored({ kind: "arctic-fox", hp: 1, facing: -1 }), false);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "arctic-fox", hp: 45, id: "f", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 60);
});

test("o desenho muda com a passada, a mordida e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(body({ moving: 0 }), body({ moving: 1 }));
  assert.notEqual(body({ phase: 0 }), body({ phase: 2 }));
  assert.notEqual(body({ bite: 0 }), body({ bite: 1 }), "a mandíbula gira e mostra os dentes");
  assert.equal(body({ wound: 0 }), body({ wound: .35 }));
  assert.notEqual(body({ wound: .36 }), body({ wound: 0 }));
  assert.notEqual(body({ wound: .9 }), body({ wound: .5 }), "e mais fundos conforme piora");
  const at = (t: number): string => sig(c => drawArcticFox(c, CREATURE_PALETTE, t, { seed: .3, phase: 0, moving: 0, bite: 0, wound: 0 }));
  assert.notEqual(at(1), at(1.6), "respira e mexe a cauda com o tempo, mesmo parada");
});

test("a cauda é a marca da espécie: larga, de ponta fina, sem dobrar sobre si mesma", () => {
  const pts = [[-14, -21.5], [-24, -23], [-32, -19.6], [-38.5, -11]] as const;
  const { top, bottom } = foxTailOutline(pts);
  assert.equal(top.length, bottom.length); assert.ok(top.length > 10);
  const width = (i: number): number => Math.hypot(top[i]![0] - bottom[i]![0], top[i]![1] - bottom[i]![1]);
  const mid = Math.floor(top.length / 2);
  assert.ok(width(mid) > width(0) + 3 && width(mid) > width(top.length - 1) + 3, "mais larga no meio que na raiz e na ponta");
  assert.ok(width(mid) > 8, "grossa como a de uma raposa de verdade");
  // as bordas nunca se cruzam: cada ponto do alto está do mesmo lado do eixo que o do começo
  const cross = (i: number): number => { const [x0, y0] = pts[0]!, [x3, y3] = pts[3]!; return Math.sign((x3 - x0) * (top[i]![1] - y0) - (y3 - y0) * (top[i]![0] - x0)) * Math.sign((x3 - x0) * (bottom[i]![1] - y0) - (y3 - y0) * (bottom[i]![0] - x0)); };
  for (let i = 3; i < top.length - 3; i++) assert.equal(cross(i), -1, `ponto ${i}: as duas bordas ficam em lados opostos da linha central`);
  const tailTipY = (m: number): number => { const calls: number[] = []; const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { if (name === "lineTo") calls.push(args[1] as number); return undefined; }, set: () => true }); drawArcticFox(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: 1.4, moving: m, bite: 0, wound: 0 }); return calls[18]!; }; // o último ponto da borda de cima é a ponta da cauda
  assert.ok(tailTipY(1) < tailTipY(0) - 3, "correndo, a cauda se estica para cima e para trás");
});

test("a pelagem é de inverno e o corpo é esguio, de pernas finas", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.base) > 215 && lum(CREATURE_PALETTE.light) > 245);
  assert.ok(lum(CREATURE_PALETTE.dark) < 190 && lum(CREATURE_PALETTE.dark) < lum(CREATURE_PALETTE.base) - 40);
  assert.ok(lum(CREATURE_PALETTE.accent) < 60, "nariz e dentro da orelha escuros");
  const t = ARCTIC_FOX_BODY.torso;
  assert.ok(t.front - t.rear > 28 && t.front - t.rear < 36, "maior que a lebre, menor que o lobo");
  assert.ok(ARCTIC_FOX_BODY.frontLeg.widthTop < 4.5, "pernas finas");
});

test("a arte mora na pasta da região e da espécie, sem importar outra região", () => {
  for (const file of ["src/monsters/north/foxes/arctic-fox.ts", "src/render/creatures/north/foxes/arcticFox.ts"]) assert.ok(existsSync(file), file);
  const painter = readFileSync("src/render/creatures/north/foxes/arcticFox.ts", "utf8");
  assert.ok(!/creatures\/(center|south|east|west)\//.test(painter));
});

test("o corpo é montado olhando para a direita e espelhado logo no começo", () => {
  const calls: Array<{ name: string; args: unknown[] }> = [];
  const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { calls.push({ name, args }); return undefined; }, set: () => true });
  drawArcticFox(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: 0, moving: 0, bite: 0, wound: 0 });
  assert.equal(calls[0]!.name, "save");
  assert.deepEqual(calls[1], { name: "scale", args: [-1, 1] });
});
