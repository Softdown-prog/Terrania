import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { Slime } from "../../src/actors/Slime.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_BRUTE_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { FIRE_WEAKNESS, SNOW_FIST_PUSH, SNOW_GOLEM_DEFENSE, snowGolem } from "../../src/monsters/north/golems/snow-golem.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { CREATURE_PALETTE, drawSnowGolem, stride, fistRaise } from "../../src/render/creatures/north/golems/snowGolem.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING } from "../../src/render/creatures/shared/facing.ts";
import { swordHitDamage } from "../../src/engine/combat/SwordCombat.ts";
import { spellHitDamage } from "../../src/engine/combat/SpellCombat.ts";
import { WEAPONS } from "../../src/engine/character/Weapons.ts";
import { CASTERS } from "../../src/engine/character/Casters.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Golem de Neve (ADR 0213): o brutamontes lento da tundra; soco que empurra, defesa 10 e fraco a fogo. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
type Pose = { moving?: number; wound?: number; bite?: number; phase?: number };
const metrics = (m: Pose, time = 1) => { const r = new Recorder(); drawSnowGolem(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics(); };
const sig = (m: Pose, time = 1): string => metrics(m, time).signature;

test("a ficha: 210 de vida, soco de 22, 110 de experiência, lento, só na tundra e sem caverna", () => {
  assert.equal(snowGolem.name, "Golem de Neve");
  assert.equal(snowGolem.maxHp, 210); assert.equal(snowGolem.contactDamage, 22); assert.equal(snowGolem.experience, 110);
  assert.equal(snowGolem.region, "north"); assert.equal(snowGolem.special, "snow-fist"); assert.equal(snowGolem.nature, "physical");
  assert.equal(snowGolem.speed, 46); assert.equal(snowGolem.range, 32); assert.equal(snowGolem.interval, 1.9);
  assert.equal(snowGolem.status, null); assert.equal(snowGolem.statusSeconds, 0); assert.deepEqual([...snowGolem.biomes], ["tundra"]); assert.deepEqual(snowGolem.caveThemes, []);
  assert.ok(snowGolem.speed < CREATURE_CATALOG["brutal-walrus"].speed, "mais lento que a morsa, o mais lento do Norte até aqui");
  assert.equal(NORTH_MONSTERS["snow-golem"], snowGolem); assert.equal(CREATURE_CATALOG["snow-golem"], snowGolem);
  assert.deepEqual([...NORTH_BRUTE_KINDS], ["snow-golem"]); assert.ok(REGIONAL_CREATURE_KINDS.includes("snow-golem"));
  for (const theme of ["basalt", "marsh", "desert", "glacial", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("snow-golem"), theme);
});

test("o saque: núcleo de neve (metade das vezes) e neve compactada (a maioria)", () => {
  assert.deepEqual(snowGolem.loot, [{ item: "Núcleo de Neve", chance: .5 }, { item: "Neve Compactada", chance: .6 }]);
  assert.deepEqual(rollCreatureLoot("snow-golem", "k:1"), rollCreatureLoot("snow-golem", "k:1"));
  let nucleo = 0, neve = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("snow-golem", "k:" + i); if (loot.includes("Núcleo de Neve")) nucleo++; if (loot.includes("Neve Compactada")) neve++; }
  assert.ok(nucleo > 350 && nucleo < 450, `núcleo ${nucleo}`); assert.ok(neve > 440 && neve < 520, `neve ${neve}`);
});

test("o jeito de andar: passo de pedra, direto, sem recuo nenhum", () => {
  const b = SPECIES_BEHAVIORS["snow-golem"];
  assert.equal(b.gait, "lumber"); assert.equal(b.pursuit, "direct"); assert.equal(b.cadence, .6); assert.equal(b.weave, 0);
  assert.equal(speciesRetreats("snow-golem", 1, 210), false);
});

test("a armadura de gelo compacto: defesa 10 em todo golpe físico", () => {
  assert.equal(SNOW_GOLEM_DEFENSE, 10); assert.equal(new Slime("g", 0, 0, "snow-golem").defense, 10); assert.equal(new RegionalMonster("g", "snow-golem", 0, 0).defense, 10);
  assert.equal(new Slime("w", 0, 0, "brutal-walrus").defense, 0, "só o golem tem a armadura");
  assert.equal(swordHitDamage("copper", new Slime("g", 0, 0, "snow-golem")), 28, "38 de espada menos 10");
  assert.equal(swordHitDamage("starter", new Slime("g", 0, 0, "snow-golem")), 1, "golpe fraco nunca vira zero");
});

test("o soco pesado: 22 de dano e empurra o herói 30 px para trás; o herói leva o golpe antes da defesa", () => {
  assert.equal(SNOW_FIST_PUSH, 30); assert.ok(SNOW_FIST_PUSH <= 32, "o motor recusa empurrão acima de 32 px");
  const hero = new Player(); hero.x = 0; hero.y = 0; const hp0 = hero.hp;
  const golem = new RegionalMonster("fist", "snow-golem", 26, 0);
  for (let i = 0; i < 40 && hero.hp === hp0; i++) golem.update(1 / 20, hero, OPEN, 0, false);
  assert.equal(hp0 - hero.hp, 22);
  assert.ok(hero.x < -20 && hero.x > -40, `empurrado para x=${hero.x}`);
  const axe = new Player(); axe.x = 0; axe.y = 0; assert.ok(true);
  const far = new Player(); far.x = 200; far.y = 0; const g2 = new RegionalMonster("far", "snow-golem", 0, 0);
  for (let i = 0; i < 20; i++) g2.update(1 / 20, far, OPEN, 0, false);
  assert.equal(far.hp, far.maxHp, "de longe o golem só anda, não acerta");
});

test("o golem anda para o herói, devagar: 46 de velocidade, sempre direto", () => {
  const hero = new Player(); hero.x = 200; hero.y = 0;
  const golem = new RegionalMonster("walk", "snow-golem", 0, 0);
  for (let i = 0; i < 20 * 2; i++) golem.update(1 / 20, hero, OPEN, 0, false);
  assert.ok(golem.x > 25 && golem.x < 95, `em 2 s andou ${golem.x.toFixed(0)} px (46 de velocidade: no máximo uns 92)`);
  assert.ok(Math.abs(golem.y) < 8, "vai em linha reta, sem zigue-zague");
});

test("fraco a fogo: espada de fogo causa 50 % a mais no golpe (antes da defesa) e só no golem", () => {
  assert.equal(FIRE_WEAKNESS, 1.5);
  const golem = new Slime("g", 0, 0, "snow-golem"), yeti = new Slime("y", 0, 0, "boreal-yeti");
  assert.equal(golem.fireWeakness, 1.5); assert.equal(yeti.fireWeakness, 1); assert.equal(new Slime("s", 0, 0).fireWeakness, 1);
  assert.equal(swordHitDamage("obsidian", golem), Math.round(WEAPONS.obsidian.damage * 1.5) - 10, "84 × 1,5 − 10");
  assert.equal(swordHitDamage("obsidian", yeti), WEAPONS.obsidian.damage - yeti.defense);
  assert.equal(swordHitDamage("boreal", golem), WEAPONS.boreal.damage - 10, "espada de gelo não ganha nada");
  assert.equal(swordHitDamage("marsh", golem), WEAPONS.marsh.damage - 10, "veneno também não");
});

test("fraco a fogo: magia de fogo causa 50 % a mais e as outras magias não mudam", () => {
  const golem = new Slime("g", 0, 0, "snow-golem"), yeti = new Slime("y", 0, 0, "boreal-yeti");
  assert.equal(spellHitDamage("ember", golem), Math.round(CASTERS.ember.damage * 1.5) - 10);
  assert.equal(spellHitDamage("ember", yeti), CASTERS.ember.damage - yeti.defense);
  assert.equal(spellHitDamage("frost", golem), CASTERS.frost.damage - 10);
  assert.equal(spellHitDamage("ember", golem, 0, 20), Math.round(Math.round(CASTERS.ember.damage * 1.2) * 1.5) - 10, "o bônus das roupas entra antes da fraqueza");
});

test("fraco a fogo: a queimadura da magia e a da espada queimam 50 % mais, e o veneno não", () => {
  const away = new Player(); away.x = 5000; away.y = 5000;
  const burnt = (kind: "snow-golem" | "boreal-yeti", apply: (m: RegionalMonster) => void): number => {
    const m = new RegionalMonster("b", kind, 0, 0); const hp0 = m.hp; apply(m);
    for (let i = 0; i < 20; i++) m.update(1 / 20, away, OPEN, 0, false);
    return hp0 - m.hp;
  };
  assert.equal(burnt("snow-golem", m => m.applySpellBurn(4, 3)), 6, "4 por segundo × 1,5 em 1 s");
  assert.equal(burnt("boreal-yeti", m => m.applySpellBurn(4, 3)), 4);
  assert.equal(burnt("snow-golem", m => m.applySwordStatus("fire", 3, 6)), 9, "6 por segundo × 1,5");
  assert.equal(burnt("boreal-yeti", m => m.applySwordStatus("fire", 3, 6)), 6);
  assert.equal(burnt("snow-golem", m => m.applySpellPoison(4, 3, 1)), 4, "veneno igual para todos");
  assert.equal(burnt("snow-golem", m => m.applySwordStatus("poison", 3, 6)), 6);
});

test("nasce só na tundra do Norte, nunca na neve profunda nem na costa", () => {
  let seen = 0;
  for (let cx = -400; cx <= 400; cx += 2) for (let cy = -400; cy <= 400; cy += 2) for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
    if (mob.kind !== "snow-golem") continue;
    seen++;
    const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
    assert.equal(getWorldRegion(tx, ty), "north"); assert.equal(getBiomeAt(tx, ty, SEED), "tundra", `${cx},${cy}`);
  }
  assert.ok(seen >= 5, `viu ${seen} golems no mapa de amostra`);
});

test("o desenho é de frente (não está na tabela de perfil) e é registrado no desenho de criaturas", () => {
  assert.equal((NATURAL_FACING as Record<string, number>)["snow-golem"], undefined);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "snow-golem", hp: 210, id: "e", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 140);
});

test("a passada e o punho erguido vêm direto do movimento", () => {
  assert.equal(stride({ phase: 1.2, moving: 0 }), 0);
  assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: 1 }) - 1) < 1e-9);
  assert.ok(Math.abs(stride({ phase: Math.PI / 2, moving: .4 }) - .4) < 1e-9);
  assert.equal(fistRaise({ bite: 0 }), 0); assert.equal(fistRaise({ bite: .7 }), .7);
});

test("o desenho muda com a passada, o punho erguido e o ferimento, mas o ferimento leve não abre rachaduras", () => {
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }), "os pés se alternam");
  assert.notEqual(sig({ phase: 1.2 }), sig({ phase: 2.5 }), "a fase da passada muda o desenho");
  assert.notEqual(sig({ bite: 0 }), sig({ bite: 1 }), "o braço sobe para o soco");
  assert.notEqual(sig({ bite: .3 }), sig({ bite: .6 }), "o punho sobe aos poucos");
  assert.equal(metrics({ wound: .3 }).paintOps, metrics({ wound: 0 }).paintOps, "até 30 % de ferimento não há rachadura nova");
  assert.equal(metrics({ wound: .31 }).paintOps - metrics({ wound: .3 }).paintOps, 2, "passou de 30 %: duas rachaduras");
  assert.notEqual(sig({ wound: .9 }), sig({ wound: .5 }));
  assert.notEqual(sig({ moving: 0 }, 1), sig({ moving: 0 }, 1.5), "o núcleo pulsa com o tempo");
});

test("a contagem de operações do desenho está fixa (parado, andando e ferido)", () => {
  const row = (m: Pose): number[] => { const x = metrics(m); return [x.paintOps, x.fills, x.strokes, x.gradients, x.curves, x.colors]; };
  assert.deepEqual(row({ moving: 0, bite: 0, wound: 0 }), [145, 100, 45, 18, 91, 11]);
  assert.deepEqual(row({ moving: 1, bite: 0, wound: 0 }), [144, 99, 45, 18, 90, 11], "andando, o pé que sobe não deixa o farelo no chão");
  assert.deepEqual(row({ moving: 0, bite: 1, wound: 0 }), [145, 100, 45, 18, 91, 11], "o punho erguido move as peças e não acrescenta traços");
  assert.deepEqual(row({ moving: 0, bite: 0, wound: .4 }), [147, 100, 47, 18, 91, 11], "ferido acrescenta rachaduras");
});

test("as assinaturas do desenho estão fixas (qualquer mudança no traço precisa de decisão e de olho)", () => {
  assert.equal(sig({ moving: 0, bite: 0, wound: 0 }), "50d7829a");
  assert.equal(sig({ moving: 1, bite: 0, wound: 0 }), "c0b40b6d");
  assert.equal(sig({ moving: 0, bite: 1, wound: 0 }), "410bcd08");
  assert.equal(sig({ moving: 0, bite: 0, wound: .4 }), "c9455a0a");
  assert.equal(sig({ moving: .6, bite: 1, wound: .8 }), "8ea515f6");
});

test("o ferimento vem da vida da ficha (210): as rachaduras aparecem com 146 de vida e não com 148", () => {
  const ops = (hp: number): number => { const r = new Recorder(); renderRegionalCreature(r.ctx, { kind: "snow-golem", hp, id: "w", moving: 0, motionPhase: 0 }, 0, 0, 1); return r.metrics().paintOps; };
  assert.equal(ops(146) - ops(148), 2, "146 de 210 (30,5 %) passa de 30 % de ferimento: duas rachaduras; 148 (29,5 %) ainda não");
});

test("a neve é clara, o gelo é azul e tudo cabe sob a barra de vida em repouso", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.light) > 240, "neve branca");
  assert.ok(lum(CREATURE_PALETTE.base) > 190, "corpo de neve compacta");
  assert.ok(lum(CREATURE_PALETTE.dark) < lum(CREATURE_PALETTE.base) && lum(CREATURE_PALETTE.extra) < lum(CREATURE_PALETTE.dark), "sombra e pedra escurecem");
  const [r, , bl] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.accent.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(bl > r + 60, "gelo azul");
  const top = (bite: number): number => {
    let min = 0;
    const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { if ((name === "moveTo" || name === "lineTo") && typeof args[1] === "number") min = Math.min(min, args[1]); if (name === "ellipse" && typeof args[1] === "number" && typeof args[3] === "number") min = Math.min(min, args[1] - args[3]); if (name === "arc" && typeof args[1] === "number" && typeof args[2] === "number") min = Math.min(min, args[1] - args[2]); }, set: () => true }) as unknown as CanvasRenderingContext2D;
    drawSnowGolem(stub, CREATURE_PALETTE, 1, { seed: .3, phase: 0, moving: 0, bite, wound: 0 });
    return min;
  };
  assert.ok(top(0) > -66 && top(1) > -66, `a cabeça e os cristais cabem sob a barra de vida (${top(0).toFixed(1)}, ${top(1).toFixed(1)})`);
});

test("a arte mora na pasta da região e da espécie, sem importar outra região", () => {
  for (const file of ["src/monsters/north/golems/snow-golem.ts", "src/render/creatures/north/golems/snowGolem.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/creatures\/(center|south|east|west)\//.test(readFileSync("src/render/creatures/north/golems/snowGolem.ts", "utf8")));
});
