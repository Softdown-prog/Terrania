import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_GIANT_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { GIANT_STOMP_RADIUS, GIANT_STOMP_STUN, iceGiant } from "../../src/monsters/north/giants/ice-giant.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { renderIceGiantCreature, BEARD_ICICLES, CREATURE_PALETTE, KNUCKLE_SPIKES, blockRise, drawIceGiant, icicleCount, spikeCount, stride } from "../../src/render/creatures/north/giants/iceGiant.ts";
import { NATURAL_FACING } from "../../src/render/creatures/shared/facing.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Gigante de Gelo (ADR 0222): blocos de longe (75% do toque), pisão que atordoa de perto, andar de pedra. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
const TICK = 1 / 20;
const heroAt = (x: number, y: number): Player => { const p = new Player(); p.x = x; p.y = y; return p; };
const strike = (m: RegionalMonster, hero: Player, defense: number, ranged: boolean): void => (m as unknown as { strike(h: Player, w: typeof OPEN, d: number, r: boolean): void }).strike(hero, OPEN, defense, ranged);
type Pose = { moving?: number; wound?: number; phase?: number; bite?: number };
const metrics = (m: Pose, time = 1) => { const r = new Recorder(); drawIceGiant(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics(); };
const sig = (m: Pose, time = 1): string => metrics(m, time).signature;

test("a ficha: 470 de vida, toque de 42, 360 de experiência, físico, lento (44), arremessa a 192 px, campo de neve e cavernas de gelo", () => {
  assert.equal(iceGiant.name, "Gigante de Gelo");
  assert.equal(iceGiant.maxHp, 470); assert.equal(iceGiant.contactDamage, 42); assert.equal(iceGiant.experience, 360);
  assert.equal(iceGiant.region, "north"); assert.equal(iceGiant.special, "boulder-stomp"); assert.equal(iceGiant.nature, "physical");
  assert.equal(iceGiant.speed, 44); assert.equal(iceGiant.range, 192); assert.equal(iceGiant.interval, 2.6);
  assert.equal(iceGiant.status, null); assert.equal(iceGiant.statusSeconds, 0);
  assert.deepEqual([...iceGiant.biomes], ["snowfield"]); assert.deepEqual([...iceGiant.caveThemes], ["glacial"]);
  assert.equal(NORTH_MONSTERS["ice-giant"], iceGiant); assert.equal(CREATURE_CATALOG["ice-giant"], iceGiant);
  assert.deepEqual([...NORTH_GIANT_KINDS], ["ice-giant"]); assert.ok(REGIONAL_CREATURE_KINDS.includes("ice-giant"));
  assert.ok(caveMonsterKinds("glacial").includes("ice-giant"));
  for (const theme of ["verdant", "basalt", "marsh", "desert", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("ice-giant"), theme);
  assert.ok(iceGiant.maxHp > CREATURE_CATALOG["frozen-knight"].maxHp, "mais forte que o cavaleiro");
  assert.ok(iceGiant.speed < CREATURE_CATALOG["snow-golem"].speed, "mais lento que o golem (46)");
});

test("o saque: bloco de gelo eterno (metade), colar de presas (um quarto) e lasca azul (comum)", () => {
  assert.deepEqual(iceGiant.loot, [{ item: "Bloco de Gelo Eterno", chance: .5 }, { item: "Colar de Presas Geladas", chance: .25 }, { item: "Lasca de Gelo Azul", chance: .65 }]);
  assert.deepEqual(rollCreatureLoot("ice-giant", "g:1"), rollCreatureLoot("ice-giant", "g:1"));
  let bloco = 0, colar = 0, lasca = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("ice-giant", "g:" + i); if (loot.includes("Bloco de Gelo Eterno")) bloco++; if (loot.includes("Colar de Presas Geladas")) colar++; if (loot.includes("Lasca de Gelo Azul")) lasca++; }
  assert.ok(bloco > 340 && bloco < 460, `bloco ${bloco}`); assert.ok(colar > 150 && colar < 250, `colar ${colar}`); assert.ok(lasca > 460 && lasca < 580, `lasca ${lasca}`);
});

test("o jeito de andar: passo de pedra, direto, sem recuo e diferente do golem e do troll", () => {
  const b = SPECIES_BEHAVIORS["ice-giant"];
  assert.equal(b.gait, "lumber"); assert.equal(b.pursuit, "direct"); assert.equal(b.cadence, .5); assert.equal(b.weave, .04);
  assert.equal(speciesRetreats("ice-giant", 1, 470), false);
  for (const other of ["snow-golem", "ice-troll"] as const) assert.notDeepEqual(SPECIES_BEHAVIORS[other], b, other);
});

test("o pisão: 64 px de raio, 0,5 s de atordoamento; o toque de perto bate 42 e atordoa, a 64 px ou mais não", () => {
  assert.equal(GIANT_STOMP_RADIUS, 64); assert.equal(GIANT_STOMP_STUN, .5);
  const near = heroAt(25, 0), g = new RegionalMonster("stomp", "ice-giant", 0, 0), hp0 = near.hp;
  g.update(TICK, near, OPEN, 0, false);
  assert.equal(hp0 - near.hp, 42, "o toque inteiro"); assert.equal(near.stunned, true);
  assert.ok(near.debuffs.stun > .45 && near.debuffs.stun <= .5, `atordoado por ${near.debuffs.stun} s`);
  assert.equal(near.debuffs.slow, 0); assert.equal(near.debuffs.blind, 0);
  const edge = heroAt(64, 0), b = new RegionalMonster("edge", "ice-giant", 0, 0);
  strike(b, edge, 0, true); assert.equal(edge.stunned, false, "exatamente 64 px: fora do raio");
  const inside = heroAt(63, 0), c = new RegionalMonster("inside", "ice-giant", 0, 0);
  strike(c, inside, 0, true); assert.equal(inside.stunned, true, "63 px: dentro do raio");
  const far = heroAt(150, 0), d = new RegionalMonster("far", "ice-giant", 0, 0);
  strike(d, far, 0, true); assert.equal(far.stunned, false, "o bloco que cai longe não atordoa");
});

test("o bloco: de longe (6 tiles) o golpe vale 75% do toque (32) e a defesa do herói abate, no mínimo 1; outras espécies não atordoam", () => {
  const hero = heroAt(150, 0), hp0 = hero.hp, g = new RegionalMonster("rock", "ice-giant", 0, 0);
  for (let i = 0; i < 120 && hero.hp === hp0; i++) g.update(TICK, hero, OPEN, 0, false);
  assert.equal(hp0 - hero.hp, 32, "bloco de 75% de 42, arredondado");
  const tough = heroAt(150, 0), g2 = new RegionalMonster("def", "ice-giant", 0, 0);
  strike(g2, tough, 100, true); assert.equal(tough.maxHp - tough.hp, 1, "mínimo de 1");
  const other = heroAt(25, 0), knight = new RegionalMonster("t", "frozen-knight", 0, 0);
  strike(knight, other, 0, false); assert.equal(other.stunned, false, "o cavaleiro não pisa");
});

test("ele anda até o herói: se aproxima e não foge", () => {
  const hero = heroAt(-230, 0), g = new RegionalMonster("walk", "ice-giant", 0, 0);
  for (let i = 0; i < 120; i++) g.update(TICK, hero, OPEN, 0, false);
  assert.ok(g.x < -20, `andou ${g.x.toFixed(0)} px para o herói`);
});

test("só nasce no campo de neve do Norte, na superfície", () => {
  let found = 0, outside = 0;
  for (let cx = -330; cx <= 330; cx += 2) for (let cy = -330; cy <= -150; cy += 2)
    for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
      if (mob.kind !== "ice-giant") continue;
      found++;
      const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
      if (getWorldRegion(tx, ty) !== "north" || getBiomeAt(tx, ty, SEED) !== "snowfield") outside++;
    }
  assert.ok(found >= 20, `nasce o bastante (${found})`);
  assert.equal(outside, 0);
});

test("a arte: passada, barba e espinhos que se perdem, bloco que cresce, assinaturas fixas e contrato", () => {
  assert.equal(stride({ phase: 0, moving: 1 }), 0); assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: .5 }) - .5) < 1e-9); assert.equal(stride({ phase: 1, moving: 0 }), 0);
  assert.equal(BEARD_ICICLES, 6); assert.equal(KNUCKLE_SPIKES, 3);
  assert.equal(icicleCount(0), 6); assert.equal(icicleCount(.24), 6); assert.equal(icicleCount(.25), 5); assert.equal(icicleCount(.5), 4); assert.equal(icicleCount(.75), 3); assert.equal(icicleCount(1), 3);
  assert.equal(spikeCount(0), 3); assert.equal(spikeCount(.32), 3); assert.equal(spikeCount(.34), 2); assert.equal(spikeCount(.7), 1); assert.equal(spikeCount(1), 1);
  assert.equal(blockRise({ bite: -1 }), 0); assert.equal(blockRise({ bite: .4 }), .4); assert.equal(blockRise({ bite: 3 }), 1);
  assert.equal(sig({}), sig({}), "determinístico");
  assert.notEqual(sig({ phase: 0 }), sig({ phase: 1.6 }), "as pernas andam");
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }));
  assert.notEqual(sig({ wound: 0 }), sig({ wound: .4 }), "perde pingentes");
  assert.notEqual(sig({ wound: .4 }), sig({ wound: .9 }));
  assert.notEqual(sig({ bite: 0 }), sig({ bite: .5 }), "o bloco aparece");
  assert.notEqual(sig({ bite: .5 }), sig({ bite: 1 }), "e cresce");
  assert.ok(metrics({ bite: .1 }).paintOps > metrics({ bite: 0 }).paintOps, "o bloco já aparece no começo do preparo");
  assert.notEqual(sig({}, 1), sig({}, 1.9), "geada e brilho com o tempo");
  // rachaduras do peito: uma passa de .3 de ferimento, outra de .6 (um traço a mais cada); com mais ferimento a geada rareia (menos dois grãos)
  assert.equal(metrics({ wound: .31 }).strokes, metrics({ wound: .29 }).strokes + 1, "primeira rachadura");
  assert.equal(metrics({ wound: .61 }).strokes, metrics({ wound: .59 }).strokes + 1, "segunda rachadura");
  assert.equal(metrics({ wound: .61 }).paintOps, metrics({ wound: .59 }).paintOps - 1, "um traço a mais e dois grãos de geada a menos");
  // o ferimento vem da vida: a 350 de 470 já perdeu um pingente; contra uma vida máxima errada (400) não perderia
  const hurt = (hp: number) => { const r = new Recorder(); renderIceGiantCreature(r.ctx, { kind: "ice-giant", hp, id: "w", moving: .6, motionPhase: 1.4 }, 0, 0, 1); return r.metrics(); };
  assert.notEqual(hurt(350).signature, hurt(470).signature, "ferido tem outra aparência");
  assert.equal(hurt(354).strokes - hurt(352).strokes, 1, "ferimento de .25 (vida 352,5 de 470): o primeiro pingente cai entre 354 e 352");
  const m = metrics({});
  assert.ok(m.paintOps >= 14 && m.colors >= 8 && m.gradients >= 1 && m.strokes >= 2 && m.curves >= 30, JSON.stringify(m));
});

test("gelo azulado, e tudo cabe sob a barra de vida em qualquer passo, mesmo com o bloco erguido", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base) && lum(CREATURE_PALETTE.base) > lum(CREATURE_PALETTE.dark));
  const [r, , bl] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.base.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(bl > r + 40, "gelo de tom frio");
  const top = (phase: number, moving: number, bite: number): number => {
    let min = 0, ty = 0; const stack: number[] = [];
    const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => {
      if (name === "save") stack.push(ty); else if (name === "restore") ty = stack.pop() ?? 0; else if (name === "translate") ty += Number(args[1]);
      if ((name === "moveTo" || name === "lineTo") && typeof args[1] === "number") min = Math.min(min, ty + args[1]);
      if (name === "ellipse" && typeof args[1] === "number" && typeof args[3] === "number") min = Math.min(min, ty + args[1] - args[3]);
    }, set: () => true }) as unknown as CanvasRenderingContext2D;
    drawIceGiant(stub, CREATURE_PALETTE, 1, { seed: .3, phase, moving, bite, wound: 0 });
    return min;
  };
  for (const ph of [0, 1, Math.PI / 2, 3, 4.6]) for (const mv of [0, 1]) for (const bite of [0, .5, 1]) assert.ok(top(ph, mv, bite) > -66, `cabe sob a barra (${top(ph, mv, bite).toFixed(1)} em fase ${ph}, mov ${mv}, bloco ${bite})`);
});

test("a arte mora na pasta da região e da espécie, sem importar outra região", () => {
  for (const file of ["src/monsters/north/giants/ice-giant.ts", "src/render/creatures/north/giants/iceGiant.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/creatures\/(center|south|east|west)\//.test(readFileSync("src/render/creatures/north/giants/iceGiant.ts", "utf8")));
  assert.equal((NATURAL_FACING as Record<string, number>)["ice-giant"], undefined);
});
