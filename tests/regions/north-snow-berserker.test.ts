import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_FOLK_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { snowBerserker, berserkRaging, berserkDefense, RAGE_AT, RAGE_DAMAGE, RAGE_SPEED, CALM_DEFENSE } from "../../src/monsters/north/barbarians/snow-berserker.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { CREATURE_PALETTE, RAGE_WOUND, drawSnowBerserker, stride, swingWind, raging } from "../../src/render/creatures/north/barbarians/snowBerserker.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING } from "../../src/render/creatures/shared/facing.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Bárbaro Berserker (ADR 0208): duro com a vida cheia; com metade ou menos enlouquece (mais golpe, mais corrida, nenhuma defesa); nunca foge. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
type Pose = { moving?: number; wound?: number; bite?: number; phase?: number };
const sig = (m: Pose, time = 1): string => { const r = new Recorder(); drawSnowBerserker(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics().signature; };
const metrics = (m: Pose) => { const r = new Recorder(); drawSnowBerserker(r.ctx, CREATURE_PALETTE, 1, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics(); };

test("a ficha: 150 de vida, golpe de 28, 115 de experiência, corpo a corpo, só na neve profunda", () => {
  assert.equal(snowBerserker.name, "Bárbaro Berserker");
  assert.equal(snowBerserker.maxHp, 150); assert.equal(snowBerserker.contactDamage, 28); assert.equal(snowBerserker.experience, 115);
  assert.equal(snowBerserker.region, "north"); assert.equal(snowBerserker.special, "berserk"); assert.equal(snowBerserker.nature, "physical");
  assert.equal(snowBerserker.range, 30); assert.equal(snowBerserker.speed, 74); assert.equal(snowBerserker.interval, 1.2);
  assert.equal(snowBerserker.status, null); assert.deepEqual([...snowBerserker.biomes], ["snowfield"]); assert.deepEqual(snowBerserker.caveThemes, []);
  assert.equal(NORTH_MONSTERS["snow-berserker"], snowBerserker); assert.equal(CREATURE_CATALOG["snow-berserker"], snowBerserker);
  assert.deepEqual([...NORTH_FOLK_KINDS], ["eskimo-hunter", "eskimo-shaman", "snow-barbarian", "snow-berserker", "snow-archer"]); assert.ok(REGIONAL_CREATURE_KINDS.includes("snow-berserker"));
  for (const theme of ["basalt", "marsh", "desert", "glacial", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("snow-berserker"), theme);
});

test("o saque: colar de dentes, pele de foca e carne gorda", () => {
  assert.deepEqual(snowBerserker.loot, [{ item: "Colar de Dentes", chance: .4 }, { item: "Pele de Foca", chance: .3 }, { item: "Carne Gorda", chance: .25 }]);
  assert.deepEqual(rollCreatureLoot("snow-berserker", "k:1"), rollCreatureLoot("snow-berserker", "k:1"));
  let colar = 0, pele = 0, carne = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("snow-berserker", "k:" + i); if (loot.includes("Colar de Dentes")) colar++; if (loot.includes("Pele de Foca")) pele++; if (loot.includes("Carne Gorda")) carne++; }
  assert.ok(colar > 270 && colar < 370, `colar ${colar}`); assert.ok(pele > 200 && pele < 280, `pele ${pele}`); assert.ok(carne > 150 && carne < 250, `carne ${carne}`);
});

test("o jeito de andar: corre direto, de lado a lado, e nunca recua", () => {
  const b = SPECIES_BEHAVIORS["snow-berserker"];
  assert.equal(b.gait, "stomp"); assert.equal(b.pursuit, "direct"); assert.equal(b.cadence, 1.3); assert.equal(b.weave, .3); assert.equal(b.retreatAt, undefined);
  assert.equal(speciesRetreats("snow-berserker", 1, 150), false, "quase morto ainda não foge");
});

test("a fúria: começa com 50 % da vida (inclusive); aí a defesa cai de 5 para 0", () => {
  assert.equal(RAGE_AT, .5); assert.equal(RAGE_DAMAGE, 1.5); assert.equal(RAGE_SPEED, 1.3); assert.equal(CALM_DEFENSE, 5);
  assert.equal(berserkRaging(75, 150), true, "exatamente 50 %"); assert.equal(berserkRaging(76, 150), false, "50,7 %");
  assert.equal(berserkRaging(0, 150), false, "morto não enfurece"); assert.equal(berserkRaging(1, 150), true);
  assert.equal(berserkDefense(150, 150), 5); assert.equal(berserkDefense(76, 150), 5); assert.equal(berserkDefense(75, 150), 0); assert.equal(berserkDefense(10, 150), 0);
  const m = new RegionalMonster("d", "snow-berserker", 0, 0);
  assert.equal(m.defense, 5, "de vida cheia a couraça segura"); m.hp = 75; assert.equal(m.defense, 0, "enfurecido, sem defesa");
  assert.equal(new RegionalMonster("o", "snow-barbarian", 0, 0).defense, 0, "só o berserker tem essa couraça");
});

test("enfurecido bate 50 % mais forte (42 em vez de 28) e corre 30 % mais", () => {
  const hit = (hp: number): number => {
    const hero = new Player(); hero.x = 0; hero.y = 0; const hp0 = hero.hp;
    const b = new RegionalMonster("hit" + hp, "snow-berserker", 20, 0); b.hp = hp;
    for (let i = 0; i < 60 && hero.hp === hp0; i++) b.update(1 / 20, hero, OPEN, 0, false);
    return hp0 - hero.hp;
  };
  assert.equal(hit(150), 28, "calmo"); assert.equal(hit(76), 28, "ainda calmo"); assert.equal(hit(75), 42, "enfurecido"); assert.equal(hit(10), 42);
  const step = (hp: number): number => { const hero = new Player(); hero.x = 0; hero.y = 0; const b = new RegionalMonster("run", "snow-berserker", 200, 0); b.hp = hp; b.update(1 / 20, hero, OPEN, 0, false); return 200 - b.x; };
  const ratio = step(75) / step(150);
  assert.ok(Math.abs(ratio - 1.3) < .03, `razão ${ratio}`);
});

test("nasce só na neve profunda do Norte", () => {
  let seen = 0;
  for (let cx = -400; cx <= 400; cx += 2) for (let cy = -400; cy <= 400; cy += 2) for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
    if (mob.kind !== "snow-berserker") continue;
    seen++;
    const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
    assert.equal(getWorldRegion(tx, ty), "north"); assert.equal(getBiomeAt(tx, ty, SEED), "snowfield", `${cx},${cy}`);
  }
  assert.ok(seen >= 3, `viu ${seen} esquimós no mapa de amostra`);
});

test("o desenho é de frente (não está na tabela de perfil) e é registrado no desenho de criaturas", () => {
  assert.equal((NATURAL_FACING as Record<string, number>)["snow-berserker"], undefined);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "snow-berserker", hp: 150, id: "e", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 150);
});

test("a passada e o preparo do arremesso vêm direto do movimento", () => {
  assert.equal(stride({ phase: 1.2, moving: 0 }), 0);
  assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: 1 }) - 1) < 1e-9);
  assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: .4 }) - .4) < 1e-9);
  assert.equal(swingWind({ bite: 0 }), 0); assert.equal(swingWind({ bite: .7 }), .7);
});

test("o desenho muda com a passada, o preparo do arremesso e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }), "as botas se alternam");
  assert.notEqual(sig({ phase: 1.2 }), sig({ phase: 2.5 }), "a fase da passada muda o desenho");
  assert.notEqual(sig({ bite: 0 }), sig({ bite: 1 }), "o machadinho da frente sobe");
  assert.equal(sig({ wound: 0 }), sig({ wound: .35 }));
  assert.notEqual(sig({ wound: .36 }), sig({ wound: 0 }));
  assert.notEqual(sig({ wound: .9 }), sig({ wound: .5 }));
  assert.notEqual(sig({ moving: 1 }, 1), sig({ moving: 1 }, 1.2), "o hálito e a respiração mudam com o tempo");
});

test("a contagem de operações do desenho está fixa (parado, andando, ferido e enfurecido)", () => {
  const row = (m: Pose): number[] => { const x = metrics(m); return [x.paintOps, x.fills, x.strokes, x.gradients, x.curves, x.colors]; };
  assert.deepEqual(row({ moving: 0, bite: 0, wound: 0 }), [166, 25, 141, 7, 88, 28]);
  assert.deepEqual(row({ moving: 1, bite: 0, wound: 0 }), [169, 28, 141, 7, 91, 28], "andando acrescenta o hálito");
  assert.deepEqual(row({ moving: 0, bite: 1, wound: 0 }), [166, 25, 141, 7, 88, 28], "o preparo move o machadinho mas não acrescenta traços");
  assert.deepEqual(row({ moving: 0, bite: 0, wound: .4 }), [170, 25, 145, 7, 88, 29], "ferido acrescenta cortes");
  assert.deepEqual(row({ moving: 0, bite: 0, wound: .49 }), [170, 25, 145, 7, 88, 29], "ainda sem fúria");
  assert.deepEqual(row({ moving: 0, bite: 0, wound: .5 }), [183, 34, 149, 7, 93, 32], "a fúria: olhos vermelhos, boca aberta, veias e vapor");
  assert.deepEqual(row({ moving: 0, bite: 0, wound: 1 }), [183, 34, 149, 7, 93, 32]);
});

test("a fúria do desenho começa no mesmo ponto da ficha (metade da vida)", () => {
  assert.equal(RAGE_WOUND, 1 - RAGE_AT);
  assert.equal(raging({ wound: .5 }), true); assert.equal(raging({ wound: .4999 }), false); assert.equal(raging({ wound: 1 }), true);
  const m = new RegionalMonster("v", "snow-berserker", 0, 0);
  for (const hp of [150, 100, 76, 75, 40]) { m.hp = hp; assert.equal(raging({ wound: 1 - hp / 150 }), berserkRaging(hp, 150), `hp ${hp}`); }
});

test("o ferimento vem da vida da ficha (150): os cortes aparecem com 97 de vida e a fúria com 75", () => {
  const ops = (hp: number): number => { const r = new Recorder(); renderRegionalCreature(r.ctx, { kind: "snow-berserker", hp, id: "w", moving: 0, motionPhase: 0 }, 0, 0, 1); return r.metrics().paintOps; };
  assert.equal(ops(97) - ops(98), 4, "97 de 150 já passa de 35 % de ferimento: aparecem os quatro cortes; 98 ainda não");
  assert.equal(ops(75) - ops(76), 13, "com 75 de 150 a fúria toma conta do desenho; com 76 ainda não");
});

test("o Berserker calmo pisca de vez em quando e o enfurecido nunca (o olho vira um traço)", () => {
  const at = (time: number): number => { const r = new Recorder(); drawSnowBerserker(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: 0, moving: 0, bite: 0, wound: 0 }); return r.metrics().paintOps; };
  const blinkTime = (Math.PI / 2 - 2.1) / .75 + (2 * Math.PI) / .75;
  assert.ok(Math.sin(blinkTime * .75 + .3 * 7) > .985);
  assert.ok(at(blinkTime) < at(blinkTime + 1.5), "piscando, o olho é um traço só");
  const atRage = (time: number): number => { const r = new Recorder(); drawSnowBerserker(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: 0, moving: 0, bite: 0, wound: .6 }); return r.metrics().paintOps; };
  assert.equal(atRage(blinkTime), atRage(blinkTime + 1.5), "enfurecido, os olhos nunca fecham");
});

test("as assinaturas do desenho estão fixas (qualquer mudança no traço precisa de decisão e de olho)", () => {
  assert.equal(sig({ moving: 0, bite: 0, wound: 0 }), "9aeb657d");
  assert.equal(sig({ moving: 1, bite: 0, wound: 0 }), "382aa22f");
  assert.equal(sig({ moving: 0, bite: 0, wound: .4 }), "d7b4a2cc");
  assert.equal(sig({ moving: 0, bite: 0, wound: 1 }), "4022705e");
  assert.equal(sig({ moving: 0, bite: 1, wound: 0 }), "a3deda0a");
  assert.equal(sig({ moving: .6, bite: 1, wound: 0 }), "fe126fba");
});

test("o couro é marrom, a pele é branca, a tinta é vermelha e o cabelo cabe sob a barra de vida em repouso", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.accent) > 220, "pele branca");
  assert.ok(lum(CREATURE_PALETTE.base) < 120 && lum(CREATURE_PALETTE.base) > 50, "couro");
  assert.ok(lum(CREATURE_PALETTE.dark) < lum(CREATURE_PALETTE.base) && lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base));
  const [r, , bl] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.extra.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(r > bl + 100 && r > 150, "tinta vermelha");
  const top = (bite: number): number => { let min = 0; const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { if ((name === "moveTo" || name === "lineTo") && typeof args[1] === "number") min = Math.min(min, args[1]); return undefined; }, set: () => true }); drawSnowBerserker(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: 0, moving: 0, bite, wound: 0 }); return min; };
  assert.ok(top(0) > -66, "o cabelo e os machadinhos cabem sob a barra de vida");
});

test("a arte mora na pasta da região e da espécie, sem importar outra região", () => {
  for (const file of ["src/monsters/north/barbarians/snow-berserker.ts", "src/render/creatures/north/barbarians/snowBerserker.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/creatures\/(center|south|east|west)\//.test(readFileSync("src/render/creatures/north/barbarians/snowBerserker.ts", "utf8")));
});
