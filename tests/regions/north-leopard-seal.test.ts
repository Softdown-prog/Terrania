import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { northShoreSpawns } from "../../src/actors/northSpawns.ts";
import { CREATURE_CATALOG, NORTH_COAST_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { leopardSeal } from "../../src/monsters/north/seals/leopard-seal.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { drawLeopardSeal, bodyWave, CREATURE_PALETTE } from "../../src/render/creatures/north/seals/leopardSeal.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING, mirrored } from "../../src/render/creatures/shared/facing.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Foca-Leopardo (ADR 0193): caçadora veloz da costa dos lagos congelados; nasce na margem, junto da morsa. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
const sig = (draw: (c: CanvasRenderingContext2D) => void): string => { const r = new Recorder(); draw(r.ctx); return r.metrics().signature; };
const pose = (m: { moving?: number; wound?: number; bite?: number; phase?: number }, time = 1): string =>
  sig(c => drawLeopardSeal(c, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }));
const record = (m: { moving?: number; wound?: number; bite?: number; phase?: number }): Array<{ name: string; args: unknown[] }> => {
  const calls: Array<{ name: string; args: unknown[] }> = [];
  const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { calls.push({ name, args }); return undefined; }, set: () => true });
  drawLeopardSeal(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: m.phase ?? 0, moving: m.moving ?? 0, bite: m.bite ?? 0, wound: m.wound ?? 0 });
  return calls;
};

test("a ficha: 130 de vida, golpe de 22, 85 de experiência, habitat de lago congelado e nunca em caverna", () => {
  assert.equal(leopardSeal.name, "Foca-Leopardo");
  assert.equal(leopardSeal.maxHp, 130); assert.equal(leopardSeal.contactDamage, 22); assert.equal(leopardSeal.experience, 85);
  assert.equal(leopardSeal.region, "north"); assert.equal(leopardSeal.special, "none"); assert.equal(leopardSeal.status, null);
  assert.deepEqual([...leopardSeal.biomes], ["frozen-lake"]); assert.deepEqual(leopardSeal.caveThemes, []);
  assert.equal(leopardSeal.speed, 92); assert.equal(leopardSeal.range, 28); assert.equal(leopardSeal.interval, 1.1);
  assert.equal(NORTH_MONSTERS["leopard-seal"], leopardSeal); assert.equal(CREATURE_CATALOG["leopard-seal"], leopardSeal);
  assert.deepEqual([...NORTH_COAST_KINDS], ["brutal-walrus", "leopard-seal"]); assert.ok(REGIONAL_CREATURE_KINDS.includes("leopard-seal"));
  assert.ok(leopardSeal.speed > CREATURE_CATALOG["brutal-walrus"].speed + 20, "bem mais veloz que a morsa");
  for (const theme of ["basalt", "marsh", "desert", "glacial", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("leopard-seal"), theme);
});

test("o saque: pele manchada e, raramente, dente de foca", () => {
  assert.deepEqual(leopardSeal.loot, [{ item: "Pele Manchada", chance: .6 }, { item: "Dente de Foca", chance: .25 }]);
  assert.deepEqual(rollCreatureLoot("leopard-seal", "s:1"), rollCreatureLoot("leopard-seal", "s:1"));
  let pele = 0, dente = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("leopard-seal", "s:" + i); if (loot.includes("Pele Manchada")) pele++; if (loot.includes("Dente de Foca")) dente++; }
  assert.ok(pele > 430 && pele < 530, `pele ${pele}`); assert.ok(dente > 150 && dente < 250, `dente ${dente}`);
});

test("o jeito de andar: desliza, investe direto e volta para a água com 25 % da vida ou menos", () => {
  const b = SPECIES_BEHAVIORS["leopard-seal"];
  assert.equal(b.gait, "slither"); assert.equal(b.pursuit, "rush"); assert.equal(b.cadence, 1.25); assert.equal(b.weave, .16); assert.equal(b.retreatAt, .25);
  assert.equal(speciesRetreats("leopard-seal", 32.5, 130), true, "exatamente 25 %");
  assert.equal(speciesRetreats("leopard-seal", 33, 130), false, "25,4 %");
  assert.equal(speciesRetreats("leopard-seal", 0, 130), false, "morta não foge");
});

test("ferida, foge do herói; inteira, investe em cima dele, bem mais rápido que a morsa", () => {
  const hero = new Player(); hero.x = 0; hero.y = 0;
  const flee = new RegionalMonster("flee", "leopard-seal", 100, 0); flee.hp = 20;
  for (let i = 0; i < 20; i++) flee.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(flee.x > 100 + 20, "afastou-se do herói");
  const dash = new RegionalMonster("dash", "leopard-seal", 200, 0), slow = new RegionalMonster("slow", "brutal-walrus", 200, 0);
  for (let i = 0; i < 20; i++) { dash.update(1 / 20, hero, OPEN, 0, false); slow.update(1 / 20, hero, OPEN, 0, false); }
  assert.ok(dash.x < 200 - 60, `chegou bem mais perto: ${dash.x}`);
  assert.ok(200 - dash.x > (200 - slow.x) * 1.3, "mais rápida que a morsa");
});

test("o povoamento comum não a cria; quem a coloca é o nascimento da margem, ao lado da morsa", () => {
  for (let cx = -400; cx <= 400; cx += 3) for (let cy = -400; cy <= 400; cy += 3) for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) assert.notEqual(mob.kind, "leopard-seal");
  const kinds = new Set<string>();
  for (let cx = -330; cx <= 330; cx += 2) for (let cy = -330; cy <= 330; cy += 2) for (const mob of northShoreSpawns(cx, cy, SEED)) kinds.add(mob.kind);
  assert.deepEqual([...kinds].sort(), ["brutal-walrus", "leopard-seal"], "as duas aparecem");
});

test("a margem divide os dois bichos de modo parecido (nenhum some)", () => {
  let seal = 0, walrus = 0;
  for (let cx = -330; cx <= 330; cx += 2) for (let cy = -330; cy <= 330; cy += 2) for (const mob of northShoreSpawns(cx, cy, SEED)) { if (mob.kind === "leopard-seal") seal++; else walrus++; }
  assert.ok(seal > 20 && walrus > 20, `focas ${seal}, morsas ${walrus}`);
  assert.ok(seal / (seal + walrus) > .3 && seal / (seal + walrus) < .7, `fração de focas ${(seal / (seal + walrus)).toFixed(2)}`);
});

test("o desenho: olha para a esquerda e é registrado no desenho de criaturas", () => {
  assert.equal(NATURAL_FACING["leopard-seal"], -1);
  assert.equal(mirrored({ kind: "leopard-seal", hp: 1, facing: 1 }), true);
  assert.equal(mirrored({ kind: "leopard-seal", hp: 1, facing: -1 }), false);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "leopard-seal", hp: 130, id: "s", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 50);
  assert.ok(existsSync("src/render/creatures/north/seals/leopardSeal.ts"));
});

test("a onda do corpo: parada fica reta; andando vai e volta em até 2,4 unidades e corre da cabeça para a cauda", () => {
  for (const a of [0, .3, 1]) assert.ok(Math.abs(bodyWave(a, 1.7, 0)) === 0);
  let up = -9, down = 9;
  for (let p = 0; p < 7; p += .01) { const v = bodyWave(.5, p, 1); up = Math.max(up, v); down = Math.min(down, v); }
  assert.ok(up > 2.38 && up <= 2.4 + 1e-9 && down < -2.38 && down >= -2.4 - 1e-9, `${down}..${up}`);
  assert.ok(Math.abs(bodyWave(.5, 1, .5) - bodyWave(.5, 1, 1) * .5) < 1e-9, "proporcional ao quanto anda");
  assert.notEqual(bodyWave(0, 1, 1), bodyWave(1, 1, 1), "cabeça e cauda não estão na mesma altura");
  assert.ok(Math.abs(bodyWave(.4, 1, 1) - Math.sin(1.3 - 1.68) * 2.4) < 1e-9, "a onda anda da cabeça para a cauda");
});

test("o desenho muda com a onda, a bocada e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(pose({ moving: 0 }), pose({ moving: 1 }), "andando o corpo ondula");
  assert.notEqual(pose({ moving: 1, phase: 0 }), pose({ moving: 1, phase: 1.5 }), "a onda corre");
  assert.notEqual(pose({ bite: 0 }), pose({ bite: 1 }), "a boca se abre");
  assert.equal(pose({ wound: 0 }), pose({ wound: .35 }));
  assert.notEqual(pose({ wound: .36 }), pose({ wound: 0 }));
  assert.notEqual(pose({ wound: .9 }), pose({ wound: .5 }));
});

test("na bocada a cabeça avança 3,4 e a mandíbula desce; a boca mostra dentes de baixo só quando abre", () => {
  const headShift = (bite: number): number => (record({ bite }).filter(c => c.name === "translate")[0]!.args[0] as number);
  assert.equal(headShift(0), 0); assert.ok(Math.abs(headShift(1) - 3.4) < 1e-9); assert.ok(Math.abs(headShift(.5) - 1.7) < 1e-9);
  const fills = (bite: number): number => record({ bite }).filter(c => c.name === "fill").length;
  assert.equal(fills(1) - fills(0), 5, "cinco dentes de baixo aparecem");
  assert.equal(fills(.1) - fills(0), 0, "boca quase fechada não mostra dentes de baixo");
});

test("a cabeça acompanha a altura da onda no pescoço", () => {
  const hy = (phase: number): number => (record({ phase, moving: 1 }).filter(c => c.name === "translate")[0]!.args[1] as number);
  assert.ok(Math.abs(hy(0) - hy(Math.PI / 2)) > .5, "a cabeça sobe e desce com a passada");
});

test("as cicatrizes crescem: três riscos acima de 35 % de ferimento, cinco acima de 60 %", () => {
  const strokes = (wound: number): number => record({ wound }).filter(c => c.name === "stroke").length;
  assert.equal(strokes(.36) - strokes(.3), 3); assert.equal(strokes(.61) - strokes(.6), 2);
});

test("a pele é cinza-azulada com barriga clara e manchas escuras; o dente é o ponto mais claro", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  const [r, , b] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.base.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(b > r, "tom azulado");
  assert.ok(lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base) + 40, "barriga clara");
  assert.ok(lum(CREATURE_PALETTE.dark) < lum(CREATURE_PALETTE.base) - 60, "manchas escuras");
  assert.ok(lum(CREATURE_PALETTE.accent) > lum(CREATURE_PALETTE.light));
});

test("as manchas são estáveis por indivíduo e mudam de um indivíduo para outro", () => {
  const spots = (seed: number): string => sig(c => drawLeopardSeal(c, CREATURE_PALETTE, 1, { seed, phase: 1, moving: 0, bite: 0, wound: 0 }));
  assert.equal(spots(.3), spots(.3)); assert.notEqual(spots(.3), spots(.7));
});

test("o corpo é montado olhando para a direita e espelhado logo no começo", () => {
  const calls = record({});
  assert.equal(calls[0]!.name, "save"); assert.deepEqual(calls[1], { name: "scale", args: [-1, 1] }); assert.equal(calls.at(-1)!.name, "restore");
});

test("o desenho usa a mesma vida cheia da ficha para medir o ferimento", () => {
  const src = readFileSync("src/render/creatures/north/seals/leopardSeal.ts", "utf8");
  assert.match(src, new RegExp(`const MAX_HP = ${leopardSeal.maxHp};`));
  assert.match(src, /creatureMotion\(actor, "leopard-seal", MAX_HP\)/);
});

test("o lombo leva trinta e oito manchas, mais seis na cabeça, a narina e o olho", () => {
  const total = record({}).filter(c => c.name === "ellipse").length;
  assert.equal(total, 38 + 6 + 1 + 3, `elipses: ${total}`);
});
