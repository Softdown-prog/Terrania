import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { Slime } from "../../src/actors/Slime.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_KNIGHT_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { KNIGHT_SHIELD_FACTOR, frozenKnight, knightShield } from "../../src/monsters/north/knights/frozen-knight.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { CREATURE_PALETTE, crackCount, drawFrozenKnight, stride } from "../../src/render/creatures/north/knights/frozenKnight.ts";
import { NATURAL_FACING } from "../../src/render/creatures/shared/facing.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Cavaleiro Congelado (ADR 0219): escudo que corta pela metade o golpe de frente e imunidade a lentidão. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
const TICK = 1 / 20;
const heroAt = (x: number, y: number): Player => { const p = new Player(); p.x = x; p.y = y; return p; };
type Pose = { moving?: number; wound?: number; phase?: number };
const metrics = (m: Pose, time = 1) => { const r = new Recorder(); drawFrozenKnight(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: 0, wound: m.wound ?? 0 }); return r.metrics(); };
const sig = (m: Pose, time = 1): string => metrics(m, time).signature;

test("a ficha: 400 de vida, espada de 35, 300 de experiência, sem estado, lento (40), só o campo de neve", () => {
  assert.equal(frozenKnight.name, "Cavaleiro Congelado");
  assert.equal(frozenKnight.maxHp, 400); assert.equal(frozenKnight.contactDamage, 35); assert.equal(frozenKnight.experience, 300);
  assert.equal(frozenKnight.region, "north"); assert.equal(frozenKnight.special, "frost-blade"); assert.equal(frozenKnight.nature, "physical");
  assert.equal(frozenKnight.speed, 40); assert.equal(frozenKnight.range, 34); assert.equal(frozenKnight.interval, 1.9);
  assert.equal(frozenKnight.status, null); assert.equal(frozenKnight.statusSeconds, 0);
  assert.deepEqual([...frozenKnight.biomes], ["snowfield"]); assert.deepEqual([...frozenKnight.caveThemes], []);
  assert.equal(NORTH_MONSTERS["frozen-knight"], frozenKnight); assert.equal(CREATURE_CATALOG["frozen-knight"], frozenKnight);
  assert.deepEqual([...NORTH_KNIGHT_KINDS], ["frozen-knight"]); assert.ok(REGIONAL_CREATURE_KINDS.includes("frozen-knight"));
  for (const theme of ["glacial", "basalt", "marsh", "desert", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("frozen-knight"), theme);
  assert.ok(frozenKnight.maxHp > CREATURE_CATALOG["mist-specter"].maxHp, "a elite mais forte do L4");
  assert.ok(frozenKnight.speed < CREATURE_CATALOG["snow-golem"].speed, "mais lento que o golem (46)");
});

test("o saque: elmo (metade), escudo rachado (um quarto) e lâmina (raro)", () => {
  assert.deepEqual(frozenKnight.loot, [{ item: "Elmo Congelado", chance: .5 }, { item: "Escudo de Gelo Rachado", chance: .25 }, { item: "Lâmina Gélida", chance: .15 }]);
  assert.deepEqual(rollCreatureLoot("frozen-knight", "k:1"), rollCreatureLoot("frozen-knight", "k:1"));
  let elmo = 0, escudo = 0, lamina = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("frozen-knight", "k:" + i); if (loot.includes("Elmo Congelado")) elmo++; if (loot.includes("Escudo de Gelo Rachado")) escudo++; if (loot.includes("Lâmina Gélida")) lamina++; }
  assert.ok(elmo > 340 && elmo < 460, `elmo ${elmo}`); assert.ok(escudo > 150 && escudo < 250, `escudo ${escudo}`); assert.ok(lamina > 85 && lamina < 155, `lâmina ${lamina}`);
});

test("o jeito de andar: passo firme e direto, sem recuo", () => {
  const b = SPECIES_BEHAVIORS["frozen-knight"];
  assert.equal(b.gait, "stride"); assert.equal(b.pursuit, "direct"); assert.equal(b.cadence, .8); assert.equal(b.weave, .05);
  assert.equal(speciesRetreats("frozen-knight", 1, 400), false);
});

test("o escudo (regra pura): de frente metade, pelas costas inteiro, nos dois lados, no mínimo 1", () => {
  assert.equal(KNIGHT_SHIELD_FACTOR, .5);
  assert.equal(knightShield(20, -1, 100, 60), 10, "olha para a esquerda, golpe vem da esquerda: de frente");
  assert.equal(knightShield(20, -1, 100, 140), 20, "olha para a esquerda, golpe vem da direita: pelas costas");
  assert.equal(knightShield(20, 1, 100, 140), 10, "olha para a direita, golpe vem da direita: de frente");
  assert.equal(knightShield(20, 1, 100, 60), 20, "olha para a direita, golpe vem da esquerda: pelas costas");
  assert.equal(knightShield(20, -1, 100, 100), 10, "no mesmo x conta como de frente");
  assert.equal(knightShield(21, -1, 100, 60), 11, "ímpar arredonda para cima (10,5 → 11)");
  assert.equal(knightShield(1, -1, 100, 60), 1, "no mínimo 1");
  assert.equal(knightShield(.4, -1, 100, 60), 1, "dano fracionário de frente também fica em 1, nunca em 0");
  assert.equal(knightShield(0, -1, 100, 60), 0); assert.equal(knightShield(-5, -1, 100, 60), -5); assert.ok(Number.isNaN(knightShield(NaN, -1, 100, 60)));
  assert.equal(knightShield(Infinity, -1, 100, 60), Infinity);
});

test("o escudo no jogo: de frente leva metade; depois de virar as costas ao golpe leva inteiro; outras espécies não têm escudo", () => {
  const knight = new RegionalMonster("shield", "frozen-knight", 0, 0);
  knight.facing = -1;
  knight.takeHit(-40, 0, 20); assert.equal(knight.hp, 390, "de frente: 10");
  knight.takeHit(40, 0, 20); assert.equal(knight.hp, 370, "pelas costas: 20");
  knight.facing = 1;
  knight.takeHit(40, 0, 20); assert.equal(knight.hp, 360, "agora olha para a direita: de frente");
  const yeti = new RegionalMonster("y", "boreal-yeti", 0, 0), hp = yeti.hp; yeti.facing = -1; yeti.takeHit(-40, 0, 20);
  assert.equal(yeti.hp, hp - 20, "o yeti não tem escudo");
});

test("o cavaleiro olha para o herói ao se aproximar: o golpe de quem vem de frente é cortado, o de quem o contorna e fica atrás não", () => {
  const knight = new RegionalMonster("turn", "frozen-knight", 0, 0), hero = heroAt(-150, 0);
  for (let i = 0; i < 40; i++) knight.update(TICK, hero, OPEN, 0, false);
  assert.equal(knight.facing, -1, "olha para o herói à esquerda");
  const hp = knight.hp; knight.takeHit(hero.x, hero.y, 30); assert.equal(hp - knight.hp, 15, "de frente");
  const behind = knight.hp; knight.takeHit(knight.x + 60, 0, 30); assert.equal(behind - knight.hp, 30, "atrás");
});

test("imune a lentidão: a da magia e a do golpe de gelo não pegam, mas fogo, veneno e dano comum sim", () => {
  const k = new Slime("k", 0, 0, "frozen-knight"), yeti = new Slime("y", 0, 0, "boreal-yeti");
  assert.equal(k.freezeImmune, true); assert.equal(yeti.freezeImmune, false);
  k.applySpellSlow(.5, 3); yeti.applySpellSlow(.5, 3);
  assert.equal(k.spellSlowSeconds, 0); assert.equal(k.swordSpeedMultiplier, 1);
  assert.equal(yeti.spellSlowSeconds, 3);
  k.applySwordStatus("ice", 2, 0); assert.equal(k.swordSpeedMultiplier, 1, "o golpe de gelo também não deixa lento");
  k.applySwordStatus("fire", 3, 6); assert.equal(k.burning, true, "fogo pega");
  k.applySpellPoison(2, 3, 1); assert.equal(k.spellPoisonStacks, 1, "veneno pega");
});

test("a espada: 35 de dano de perto, sem estado e sem empurrar; só ataca colado (alcance 34)", () => {
  const hero = heroAt(26, 0), hp0 = hero.hp, k = new RegionalMonster("slash", "frozen-knight", 0, 0);
  k.update(TICK, hero, OPEN, 0, false);
  assert.equal(hp0 - hero.hp, 35);
  assert.equal(hero.debuffs.slow, 0); assert.equal(hero.debuffs.stun, 0); assert.equal(hero.debuffs.blind, 0);
  const far = heroAt(120, 0), k2 = new RegionalMonster("far", "frozen-knight", 0, 0);
  for (let i = 0; i < 40; i++) k2.update(TICK, far, OPEN, 0, false);
  assert.ok(k2.x > 40 && far.hp === far.maxHp, "anda até o herói sem atirar");
});

test("só nasce no campo de neve do Norte, na superfície", () => {
  let found = 0, outside = 0;
  for (let cx = -330; cx <= 330; cx += 2) for (let cy = -330; cy <= -150; cy += 2)
    for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
      if (mob.kind !== "frozen-knight") continue;
      found++;
      const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
      if (getWorldRegion(tx, ty) !== "north" || getBiomeAt(tx, ty, SEED) !== "snowfield") outside++;
    }
  assert.ok(found >= 20, `nasce o bastante (${found})`);
  assert.equal(outside, 0);
});

test("a arte: passada, rachaduras da armadura, assinaturas fixas e contrato", () => {
  assert.equal(stride({ phase: 0, moving: 1 }), 0); assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: .5 }) - .5) < 1e-9); assert.equal(stride({ phase: 1, moving: 0 }), 0);
  assert.equal(crackCount(0), 0); assert.equal(crackCount(.24), 0); assert.equal(crackCount(.25), 1); assert.equal(crackCount(.5), 2); assert.equal(crackCount(.9), 3); assert.equal(crackCount(1), 3);
  assert.equal(sig({}), sig({}), "determinístico");
  assert.notEqual(sig({ phase: 0 }), sig({ phase: 1.6 }), "as pernas andam");
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }));
  assert.notEqual(sig({ wound: 0 }), sig({ wound: .4 }), "a armadura racha");
  assert.notEqual(sig({ wound: .4 }), sig({ wound: .9 }));
  assert.notEqual(sig({}, 1), sig({}, 1.9), "geada e brilho com o tempo");
  const m = metrics({});
  assert.ok(m.paintOps >= 14 && m.colors >= 8 && m.gradients >= 1 && m.strokes >= 2 && m.curves >= 30, JSON.stringify(m));
});

test("aço azulado, com viseira que brilha, e tudo cabe sob a barra de vida em qualquer passo", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base) && lum(CREATURE_PALETTE.base) > lum(CREATURE_PALETTE.dark));
  const [r, , bl] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.base.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(bl > r + 20, "aço de tom frio");
  const top = (phase: number, moving: number): number => {
    let min = 0, ty = 0; const stack: number[] = [];
    const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => {
      if (name === "save") stack.push(ty); else if (name === "restore") ty = stack.pop() ?? 0; else if (name === "translate") ty += Number(args[1]);
      if ((name === "moveTo" || name === "lineTo") && typeof args[1] === "number") min = Math.min(min, ty + args[1]);
      if (name === "ellipse" && typeof args[1] === "number" && typeof args[3] === "number") min = Math.min(min, ty + args[1] - args[3]);
    }, set: () => true }) as unknown as CanvasRenderingContext2D;
    drawFrozenKnight(stub, CREATURE_PALETTE, 1, { seed: .3, phase, moving, bite: 0, wound: 0 });
    return min;
  };
  for (const ph of [0, 1, Math.PI / 2, 3, 4.6]) for (const mv of [0, 1]) assert.ok(top(ph, mv) > -66, `cabe sob a barra (${top(ph, mv).toFixed(1)} em fase ${ph}, mov ${mv})`);
});

test("a arte mora na pasta da região e da espécie, sem importar outra região", () => {
  for (const file of ["src/monsters/north/knights/frozen-knight.ts", "src/render/creatures/north/knights/frozenKnight.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/creatures\/(center|south|east|west)\//.test(readFileSync("src/render/creatures/north/knights/frozenKnight.ts", "utf8")));
  assert.equal((NATURAL_FACING as Record<string, number>)["frozen-knight"], undefined);
});
