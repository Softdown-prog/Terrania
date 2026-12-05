import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_GHOST_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { MIST_SCREAM_RADIUS, MIST_SCREAM_STUN, mistSpecter } from "../../src/monsters/north/specters/mist-specter.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { BODY_PUFFS, CREATURE_PALETTE, drawMistSpecter, mouthOpen, puffCount } from "../../src/render/creatures/north/specters/mistSpecter.ts";
import { NATURAL_FACING } from "../../src/render/creatures/shared/facing.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Espectro do Nevoeiro (ADR 0218): elite que cega de longe com a nuvem e atordoa de perto com o grito. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
const TICK = 1 / 20;
const heroAt = (x: number, y: number): Player => { const p = new Player(); p.x = x; p.y = y; return p; };
const run = (m: RegionalMonster, hero: Player, seconds: number): void => { for (let i = 0; i < Math.round(seconds / TICK); i++) m.update(TICK, hero, OPEN, 0, false); };
type Pose = { moving?: number; wound?: number; bite?: number; phase?: number };
const metrics = (m: Pose, time = 1) => { const r = new Recorder(); drawMistSpecter(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics(); };
/** O golpe é privado: o teste o chama direto para medir o raio do grito sem depender do ritmo do ataque. */
const strike = (m: RegionalMonster, hero: Player, defense: number, ranged: boolean): void => (m as unknown as { strike(h: Player, w: typeof OPEN, d: number, r: boolean): void }).strike(hero, OPEN, defense, ranged);
const sig = (m: Pose, time = 1): string => metrics(m, time).signature;

test("a ficha: 280 de vida, toque de 32, 260 de experiência, nuvem que cega 3,5 s, só o campo de neve", () => {
  assert.equal(mistSpecter.name, "Espectro do Nevoeiro");
  assert.equal(mistSpecter.maxHp, 280); assert.equal(mistSpecter.contactDamage, 32); assert.equal(mistSpecter.experience, 260);
  assert.equal(mistSpecter.region, "north"); assert.equal(mistSpecter.special, "mist-scream"); assert.equal(mistSpecter.nature, "magical");
  assert.equal(mistSpecter.speed, 48); assert.equal(mistSpecter.range, 140); assert.equal(mistSpecter.interval, 3);
  assert.equal(mistSpecter.status, "blind"); assert.equal(mistSpecter.statusSeconds, 3.5);
  assert.deepEqual([...mistSpecter.biomes], ["snowfield"]); assert.deepEqual([...mistSpecter.caveThemes], []);
  assert.equal(NORTH_MONSTERS["mist-specter"], mistSpecter); assert.equal(CREATURE_CATALOG["mist-specter"], mistSpecter);
  assert.ok(NORTH_GHOST_KINDS.includes("mist-specter")); assert.ok(REGIONAL_CREATURE_KINDS.includes("mist-specter"));
  for (const theme of ["glacial", "basalt", "marsh", "desert", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("mist-specter"), theme);
  assert.ok(mistSpecter.maxHp > CREATURE_CATALOG["mountain-ghost"].maxHp && mistSpecter.experience > CREATURE_CATALOG["mountain-ghost"].experience, "elite: mais forte que o fantasma");
});

test("o saque: essência de nevoeiro (metade) e véu gelado (raro), sempre igual para o mesmo indivíduo", () => {
  assert.deepEqual(mistSpecter.loot, [{ item: "Essência de Nevoeiro", chance: .5 }, { item: "Véu Gelado", chance: .3 }]);
  assert.deepEqual(rollCreatureLoot("mist-specter", "k:1"), rollCreatureLoot("mist-specter", "k:1"));
  let essencia = 0, veu = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("mist-specter", "k:" + i); if (loot.includes("Essência de Nevoeiro")) essencia++; if (loot.includes("Véu Gelado")) veu++; }
  assert.ok(essencia > 340 && essencia < 460, `essência ${essencia}`); assert.ok(veu > 190 && veu < 290, `véu ${veu}`);
});

test("o jeito de andar: paira com cuidado, sem recuo", () => {
  const b = SPECIES_BEHAVIORS["mist-specter"];
  assert.equal(b.gait, "hover"); assert.equal(b.pursuit, "cautious"); assert.equal(b.cadence, .85); assert.equal(b.weave, .15);
  assert.equal(speciesRetreats("mist-specter", 1, 280), false);
});

test("a nuvem: de longe 24 de dano (75 % do golpe), cega o herói por 3,5 s e não atordoa; mantém a distância", () => {
  const hero = heroAt(130, 0), hp0 = hero.hp, m = new RegionalMonster("cloud", "mist-specter", 0, 0);
  for (let i = 0; i < 20 * 10 && hero.hp === hp0; i++) m.update(TICK, hero, OPEN, 0, false);
  assert.equal(hp0 - hero.hp, 24, "75 % de 32");
  assert.ok(hero.debuffs.blind > 3 && hero.debuffs.blind <= 3.5, `cego ${hero.debuffs.blind}`);
  assert.equal(hero.stunned, false, "de longe não atordoa");
  assert.ok(Math.hypot(hero.x - m.x, hero.y - m.y) > 65, "atirou sem chegar colado");
});

test("fora dos 140 px só se aproxima; e mantém 70 px do herói", () => {
  const far = heroAt(230, 0), m = new RegionalMonster("far", "mist-specter", 0, 0);
  run(m, far, 1.5); assert.equal(far.hp, far.maxHp); assert.ok(m.x > 20, "se aproxima");
  const hero = heroAt(120, 0), keep = new RegionalMonster("keep", "mist-specter", 0, 0);
  run(keep, hero, 10);
  const d = Math.hypot(hero.x - keep.x, hero.y - keep.y);
  assert.ok(d > 55 && d < 100, `ficou a ${d.toFixed(0)} px`);
});

test("o grito: a menos de 54 px o golpe também atordoa por 0,5 s; a 54 px ou mais não", () => {
  assert.equal(MIST_SCREAM_RADIUS, 54); assert.equal(MIST_SCREAM_STUN, .5);
  const near = heroAt(25, 0), a = new RegionalMonster("scream", "mist-specter", 0, 0), hp0 = near.hp;
  a.update(TICK, near, OPEN, 0, false);
  assert.equal(hp0 - near.hp, 32, "o toque inteiro de perto"); assert.equal(near.stunned, true, "atordoado pelo grito");
  assert.ok(near.debuffs.stun > .45 && near.debuffs.stun <= .5, `atordoado por ${near.debuffs.stun} s`);
  assert.ok(near.debuffs.blind > 3, "e cego");
  const edge = heroAt(60, 0), b = new RegionalMonster("edge", "mist-specter", 0, 0);
  strike(b, edge, 0, true);
  assert.equal(edge.stunned, false, "a 60 px (disparo) não atordoa");
  const border = heroAt(54, 0), c = new RegionalMonster("border", "mist-specter", 0, 0);
  strike(c, border, 0, true);
  assert.equal(border.stunned, false, "exatamente 54 px: fora do raio");
  const inside = heroAt(53, 0), d = new RegionalMonster("inside", "mist-specter", 0, 0);
  strike(d, inside, 0, true);
  assert.equal(inside.stunned, true, "53 px: dentro do raio");
});

test("a defesa do herói abate a nuvem e o toque, no mínimo 1, e só o espectro grita", () => {
  const hero = heroAt(25, 0), m = new RegionalMonster("def", "mist-specter", 0, 0);
  strike(m, hero, 100, false); assert.equal(hero.maxHp - hero.hp, 1, "mínimo de 1");
  const other = heroAt(25, 0), ghost = new RegionalMonster("g", "mountain-ghost", 0, 0);
  strike(ghost, other, 0, false); assert.equal(other.stunned, false, "o fantasma não grita");
});

test("só nasce no campo de neve do Norte, na superfície", () => {
  let found = 0, outside = 0;
  for (let cx = -330; cx <= 330; cx += 2) for (let cy = -330; cy <= -150; cy += 2)
    for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
      if (mob.kind !== "mist-specter") continue;
      found++;
      const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
      if (getWorldRegion(tx, ty) !== "north" || getBiomeAt(tx, ty, SEED) !== "snowfield") outside++;
    }
  assert.ok(found >= 20, `nasce o bastante (${found})`);
  assert.equal(outside, 0);
});

test("a arte: nuvens do corpo, boca que abre, rachaduras, assinaturas fixas e contrato", () => {
  assert.equal(BODY_PUFFS, 7);
  assert.equal(puffCount(0), 7); assert.equal(puffCount(.25), 6); assert.equal(puffCount(.5), 5); assert.equal(puffCount(.75), 4); assert.equal(puffCount(1), 4, "no mínimo 4");
  assert.equal(mouthOpen({ bite: .4 }), .4);
  assert.equal(sig({}), sig({}), "determinístico");
  assert.notEqual(sig({ bite: 0 }), sig({ bite: 1 }), "a boca abre e a nuvem incha no grito");
  assert.notEqual(sig({ wound: 0 }), sig({ wound: .4 }), "rachaduras e menos nuvens");
  assert.notEqual(sig({ wound: .4 }), sig({ wound: .8 }));
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }), "a cauda balança andando");
  assert.notEqual(sig({}, 1), sig({}, 1.9), "respira com o tempo");
  const m = metrics({});
  assert.ok(m.paintOps >= 14 && m.colors >= 8 && m.gradients >= 1 && m.strokes >= 2 && m.curves >= 30, JSON.stringify(m));
});

test("cinza-violeta com olhos de gelo, e tudo cabe sob a barra de vida (também no grito)", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base) && lum(CREATURE_PALETTE.base) > lum(CREATURE_PALETTE.dark));
  const top = (time: number, bite: number): number => {
    let min = 0, ty = 0; const stack: number[] = [];
    const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => {
      if (name === "save") stack.push(ty); else if (name === "restore") ty = stack.pop() ?? 0; else if (name === "translate") ty += Number(args[1]);
      if ((name === "moveTo" || name === "lineTo") && typeof args[1] === "number") min = Math.min(min, ty + args[1]);
      if (name === "quadraticCurveTo") { const y = Number(args[3]); if (Number.isFinite(y)) min = Math.min(min, ty + y); }
      if (name === "bezierCurveTo") { const y = Number(args[5]); if (Number.isFinite(y)) min = Math.min(min, ty + y); }
      if (name === "ellipse" && typeof args[1] === "number" && typeof args[3] === "number") min = Math.min(min, ty + args[1] - args[3]);
    }, set: () => true }) as unknown as CanvasRenderingContext2D;
    drawMistSpecter(stub, CREATURE_PALETTE, time, { seed: .3, phase: 0, moving: 0, bite, wound: 0 });
    return min;
  };
  for (const t of [0, 1, 1.6, 3.1]) for (const b of [0, 1]) assert.ok(top(t, b) > -66, `cabe sob a barra (${top(t, b).toFixed(1)} em t=${t}, grito=${b})`);
});

test("a arte mora na pasta da região e da espécie, sem importar outra região", () => {
  for (const file of ["src/monsters/north/specters/mist-specter.ts", "src/render/creatures/north/specters/mistSpecter.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/creatures\/(center|south|east|west)\//.test(readFileSync("src/render/creatures/north/specters/mistSpecter.ts", "utf8")));
  assert.equal((NATURAL_FACING as Record<string, number>)["mist-specter"], undefined);
});
