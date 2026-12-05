import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_DRAGON_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { BREATH_HALF_ANGLE_DEG, iceDragon, inBreathCone } from "../../src/monsters/north/dragons/ice-dragon.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { CREATURE_PALETTE, DORSAL_SPIKES, MAX_WING_TEARS, breathOpen, drawIceDragon, renderIceDragonCreature, spikeCount, wingBeat, wingTears } from "../../src/render/creatures/north/dragons/iceDragon.ts";
import { NATURAL_FACING, mirrored } from "../../src/render/creatures/shared/facing.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Dragão de Gelo Jovem (ADR 0223): sopro em cone que só pega quem está dentro e deixa o herói lento. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
const TICK = 1 / 20;
const heroAt = (x: number, y: number): Player => { const p = new Player(); p.x = x; p.y = y; return p; };
const strike = (m: RegionalMonster, hero: Player, defense: number, ranged: boolean): void => (m as unknown as { strike(h: Player, w: typeof OPEN, d: number, r: boolean): void }).strike(hero, OPEN, defense, ranged);
const aim = (m: RegionalMonster, x: number, y: number): void => { const a = m as unknown as { aimX: number; aimY: number }; a.aimX = x; a.aimY = y; };
type Pose = { moving?: number; wound?: number; phase?: number; bite?: number };
const metrics = (m: Pose, time = 1) => { const r = new Recorder(); drawIceDragon(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics(); };
const sig = (m: Pose, time = 1): string => metrics(m, time).signature;

test("a ficha: 440 de vida, toque de 40, 350 de experiência, mágico, voa a 56, sopro a 180 px, lento por 3,5 s, só o campo de neve", () => {
  assert.equal(iceDragon.name, "Dragão de Gelo Jovem");
  assert.equal(iceDragon.maxHp, 440); assert.equal(iceDragon.contactDamage, 40); assert.equal(iceDragon.experience, 350);
  assert.equal(iceDragon.region, "north"); assert.equal(iceDragon.special, "frost-breath"); assert.equal(iceDragon.nature, "magical");
  assert.equal(iceDragon.speed, 56); assert.equal(iceDragon.range, 180); assert.equal(iceDragon.interval, 2.4);
  assert.equal(iceDragon.status, "slow"); assert.equal(iceDragon.statusSeconds, 3.5);
  assert.deepEqual([...iceDragon.biomes], ["snowfield"]); assert.deepEqual([...iceDragon.caveThemes], []);
  assert.equal(NORTH_MONSTERS["ice-dragon"], iceDragon); assert.equal(CREATURE_CATALOG["ice-dragon"], iceDragon);
  assert.deepEqual([...NORTH_DRAGON_KINDS], ["ice-dragon"]); assert.ok(REGIONAL_CREATURE_KINDS.includes("ice-dragon"));
  for (const theme of ["glacial", "verdant", "basalt", "marsh", "desert", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("ice-dragon"), theme);
  assert.ok(iceDragon.maxHp < CREATURE_CATALOG["ice-giant"].maxHp, "menos vida que o gigante");
  assert.ok(iceDragon.speed > CREATURE_CATALOG["ice-giant"].speed, "mais rápido que o gigante");
});

test("o saque: escama (comum), presa de dragão jovem (um quarto) e coração gélido (raro)", () => {
  assert.deepEqual(iceDragon.loot, [{ item: "Escama de Gelo", chance: .6 }, { item: "Presa de Dragão Jovem", chance: .25 }, { item: "Coração Gélido", chance: .08 }]);
  assert.deepEqual(rollCreatureLoot("ice-dragon", "d:1"), rollCreatureLoot("ice-dragon", "d:1"));
  let escama = 0, presa = 0, coracao = 0;
  for (let i = 0; i < 1000; i++) { const loot = rollCreatureLoot("ice-dragon", "d:" + i); if (loot.includes("Escama de Gelo")) escama++; if (loot.includes("Presa de Dragão Jovem")) presa++; if (loot.includes("Coração Gélido")) coracao++; }
  assert.ok(escama > 540 && escama < 660, `escama ${escama}`); assert.ok(presa > 200 && presa < 300, `presa ${presa}`); assert.ok(coracao > 45 && coracao < 125, `coração ${coracao}`);
});

test("o jeito de andar: voo batido e cuidadoso, sem recuo e diferente do corvo e do grifo", () => {
  const b = SPECIES_BEHAVIORS["ice-dragon"];
  assert.equal(b.gait, "flap"); assert.equal(b.pursuit, "cautious"); assert.equal(b.cadence, 1.05); assert.equal(b.weave, .12);
  assert.equal(speciesRetreats("ice-dragon", 1, 440), false);
  for (const other of ["blizzard-crow", "summit-griffin", "cave-bat"] as const) assert.notDeepEqual(SPECIES_BEHAVIORS[other], b, other);
});

test("o cone (regra pura): 35° de cada lado da mira, a borda conta, atrás e de lado não, mira nula não acerta", () => {
  assert.equal(BREATH_HALF_ANGLE_DEG, 35);
  const at = (deg: number): [number, number] => [Math.cos(deg * Math.PI / 180) * 60, Math.sin(deg * Math.PI / 180) * 60];
  assert.equal(inBreathCone(1, 0, 60, 0), true, "bem à frente");
  assert.equal(inBreathCone(1, 0, ...at(34)), true); assert.equal(inBreathCone(1, 0, ...at(-34)), true);
  assert.equal(inBreathCone(1, 0, ...at(35)), true, "exatamente na borda");
  assert.equal(inBreathCone(1, 0, ...at(36)), false); assert.equal(inBreathCone(1, 0, ...at(-36)), false);
  assert.equal(inBreathCone(1, 0, ...at(90)), false, "de lado"); assert.equal(inBreathCone(1, 0, -60, 0), false, "atrás");
  assert.equal(inBreathCone(0, -5, 0, -60), true, "a mira vale para qualquer direção"); assert.equal(inBreathCone(0, -5, 60, 0), false);
  assert.equal(inBreathCone(10, 0, 3, 0), true, "a mira não precisa ser unitária");
  assert.equal(inBreathCone(1, 0, 0, 0), true, "em cima do dragão");
  assert.equal(inBreathCone(0, 0, 60, 0), false, "sem mira"); assert.equal(inBreathCone(0, 0, 0, 0), false, "sem mira e sem distância");
});

test("o sopro no jogo: dentro do cone bate 30 (75% de 40) e deixa lento por 3,5 s; fora do cone não faz nada; a defesa abate, no mínimo 1", () => {
  const d = new RegionalMonster("cone", "ice-dragon", 0, 0); aim(d, 1, 0);
  const inside = heroAt(100, 0), hp0 = inside.hp;
  strike(d, inside, 0, true);
  assert.equal(hp0 - inside.hp, 30); assert.ok(inside.debuffs.slow > 3.4 && inside.debuffs.slow <= 3.5, `lento por ${inside.debuffs.slow} s`);
  const side = heroAt(0, 100); strike(d, side, 0, true);
  assert.equal(side.hp, side.maxHp, "de lado, fora do cone"); assert.equal(side.debuffs.slow, 0);
  const behind = heroAt(-100, 0); strike(d, behind, 0, true);
  assert.equal(behind.hp, behind.maxHp, "atrás do dragão");
  const edge = heroAt(Math.cos(35 * Math.PI / 180) * 100, Math.sin(35 * Math.PI / 180) * 100); strike(d, edge, 0, true);
  assert.equal(edge.hp, edge.maxHp - 30, "na borda do cone ainda acerta");
  const tough = heroAt(100, 0); strike(d, tough, 100, true);
  assert.equal(tough.maxHp - tough.hp, 1, "mínimo de 1");
  const unaimed = new RegionalMonster("noaim", "ice-dragon", 0, 0), any = heroAt(60, 0);
  strike(unaimed, any, 0, true); assert.equal(any.hp, any.maxHp, "sem mira (nunca preparou o sopro) não acerta");
});

test("a mira vale nos dois eixos: o herói parado em cima, embaixo ou na diagonal também leva o sopro", () => {
  for (const [hx, hy] of [[0, 140], [0, -140], [100, 100], [-100, 60]] as const) {
    const hero = heroAt(hx, hy), d = new RegionalMonster(`axis${hx},${hy}`, "ice-dragon", 0, 0);
    for (let i = 0; i < 60 && hero.hp === hero.maxHp; i++) d.update(TICK, hero, OPEN, 0, false);
    assert.equal(hero.maxHp - hero.hp, 30, `herói em (${hx}, ${hy})`);
  }
});

test("o toque de perto não depende do cone: bate 40 e deixa lento", () => {
  const hero = heroAt(24, 0), hp0 = hero.hp, d = new RegionalMonster("bite", "ice-dragon", 0, 0);
  d.update(TICK, hero, OPEN, 0, false);
  assert.equal(hp0 - hero.hp, 40); assert.ok(hero.debuffs.slow > 3);
  const behind = heroAt(-24, 0), d2 = new RegionalMonster("bite2", "ice-dragon", 0, 0), hp1 = behind.hp;
  d2.update(TICK, behind, OPEN, 0, false);
  assert.equal(hp1 - behind.hp, 40, "o toque pega também pelas costas");
});

test("a mira é a posição do herói no começo do preparo: parado leva o sopro; quem sai de lado durante o preparo escapa", () => {
  const run = (dodge: boolean): { hp: number; slow: number } => {
    const hero = heroAt(150, 0), d = new RegionalMonster(dodge ? "dodge" : "stay", "ice-dragon", 0, 0);
    let aimed = false, since = 0;
    for (let i = 0; i < 200 && since < 20; i++) {
      if (aimed) since++;
      if (aimed && dodge) { hero.x = d.x; hero.y = d.y + 100; }
      const before = d.casting; d.update(TICK, hero, OPEN, 0, false);
      if (!aimed && d.casting > 0 && before === 0) { aimed = true; if (dodge) { hero.x = d.x; hero.y = d.y + 100; } }
      if (hero.hp < hero.maxHp) break;
    }
    assert.ok(aimed, "o dragão começou a preparar o sopro");
    return { hp: hero.hp, slow: hero.debuffs.slow };
  };
  const stay = run(false), dodge = run(true);
  assert.equal(stay.hp, 100 - 30 > 0 ? new Player().maxHp - 30 : 0, "parado, 30 de dano"); assert.ok(stay.slow > 3);
  assert.equal(dodge.hp, new Player().maxHp, "de lado, nenhum dano"); assert.equal(dodge.slow, 0);
});

test("ele paira: se aproxima do herói até uns 70 px e não chega ao corpo a corpo por vontade própria", () => {
  const hero = heroAt(230, 0), d = new RegionalMonster("hover", "ice-dragon", 0, 0);
  for (let i = 0; i < 200; i++) { hero.hp = hero.maxHp; d.update(TICK, hero, OPEN, 0, false); }
  const gap = Math.hypot(hero.x - d.x, hero.y - d.y);
  assert.ok(d.x > 100, `avançou ${d.x.toFixed(0)} px`); assert.ok(gap > 55 && gap < 90, `parou a ${gap.toFixed(0)} px`);
});

test("só nasce no campo de neve do Norte, na superfície", () => {
  let found = 0, outside = 0;
  for (let cx = -330; cx <= 330; cx += 2) for (let cy = -330; cy <= -150; cy += 2)
    for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
      if (mob.kind !== "ice-dragon") continue;
      found++;
      const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
      if (getWorldRegion(tx, ty) !== "north" || getBiomeAt(tx, ty, SEED) !== "snowfield") outside++;
    }
  assert.ok(found >= 20, `nasce o bastante (${found})`);
  assert.equal(outside, 0);
});

test("a arte: batida das asas, espinhos e rasgos que se perdem, boca e cone que crescem, assinaturas fixas e contrato", () => {
  const w = (time: number, moving: number): number => wingBeat(time, { seed: .3, moving });
  assert.ok(Math.abs(w(0, 0) - Math.sin(.3 * 6)) < 1e-9); assert.notEqual(w(.2, 0), w(.5, 0)); assert.ok(Math.abs(w(1, 1) - Math.sin(6 * 1 + .3 * 6)) < 1e-9, "andando bate mais rápido");
  assert.equal(DORSAL_SPIKES, 7); assert.equal(MAX_WING_TEARS, 3);
  assert.equal(spikeCount(0), 7); assert.equal(spikeCount(.24), 7); assert.equal(spikeCount(.25), 6); assert.equal(spikeCount(.5), 5); assert.equal(spikeCount(.75), 4); assert.equal(spikeCount(1), 4);
  assert.equal(wingTears(0), 0); assert.equal(wingTears(.29), 0); assert.equal(wingTears(.3), 1); assert.equal(wingTears(.6), 2); assert.equal(wingTears(.9), 3); assert.equal(wingTears(1), 3);
  assert.equal(breathOpen({ bite: -1 }), 0); assert.equal(breathOpen({ bite: .4 }), .4); assert.equal(breathOpen({ bite: 2 }), 1);
  assert.equal(sig({}), sig({}), "determinístico");
  assert.notEqual(sig({ phase: 0 }), sig({ phase: 1.6 }), "as pernas andam");
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }));
  assert.notEqual(sig({ wound: 0 }), sig({ wound: .3 }), "a asa rasga");
  assert.notEqual(sig({ wound: .3 }), sig({ wound: .9 }));
  assert.equal(metrics({ bite: .1 }).paintOps - metrics({ bite: .04 }).paintOps, 11, "a partir de .05 de preparo aparecem o interior da boca (1) e o cone de geada (10)");
  const ops = (wound: number): number => metrics({ wound }).paintOps;
  assert.equal(ops(.25) - ops(.24), -2, "o primeiro espinho do dorso cai a .25 (preenchimento e contorno)");
  assert.equal(ops(.3) - ops(.29), 2, "o primeiro rasgo de asa aparece a .3, nas duas asas");
  assert.notEqual(sig({ bite: .5 }), sig({ bite: 1 }), "e cresce");
  assert.notEqual(sig({}, 1), sig({}, 1.9), "asas, brilho e cauda com o tempo");
  const hurt = (hp: number) => { const r = new Recorder(); renderIceDragonCreature(r.ctx, { kind: "ice-dragon", hp, id: "w", moving: .6, motionPhase: 1.4, facing: 1 }, 0, 0, 1); return r.metrics(); };
  assert.equal(hurt(400).strokes - hurt(405).strokes, 0, "sem diferença dentro do mesmo degrau de ferimento");
  assert.notEqual(hurt(300).signature, hurt(440).signature, "ferido tem outra aparência");
  assert.equal(hurt(329).strokes - hurt(331).strokes, -1, "o ferimento é 1 − vida/440: o primeiro espinho cai entre 331 e 329");
  const m = metrics({});
  assert.ok(m.paintOps >= 14 && m.colors >= 8 && m.gradients >= 1 && m.strokes >= 2 && m.curves >= 30, JSON.stringify(m));
});

test("escamas azul-gelo e tudo cabe sob a barra de vida em qualquer batida de asa, passo e sopro", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base) && lum(CREATURE_PALETTE.base) > lum(CREATURE_PALETTE.dark));
  const [r, , bl] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.base.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(bl > r + 60, "tom frio");
  const top = (time: number, phase: number, moving: number, bite: number): number => {
    let min = 0, ty = 0; const stack: number[] = [];
    const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => {
      if (name === "save") stack.push(ty); else if (name === "restore") ty = stack.pop() ?? 0; else if (name === "translate") ty += Number(args[1]);
      if ((name === "moveTo" || name === "lineTo") && typeof args[1] === "number") min = Math.min(min, ty + args[1]);
      if (name === "ellipse" && typeof args[1] === "number" && typeof args[3] === "number") min = Math.min(min, ty + args[1] - args[3]);
    }, set: () => true }) as unknown as CanvasRenderingContext2D;
    drawIceDragon(stub, CREATURE_PALETTE, time, { seed: .3, phase, moving, bite, wound: 0 });
    return min;
  };
  for (let t = 0; t < 4; t += .25) for (const ph of [0, 1.5, 3]) for (const mv of [0, 1]) for (const bite of [0, 1]) assert.ok(top(t, ph, mv, bite) > -66, `cabe sob a barra (${top(t, ph, mv, bite).toFixed(1)} em t ${t}, fase ${ph}, mov ${mv}, sopro ${bite})`);
});

test("a arte olha para a direita: é espelhada quando o dragão olha para a esquerda; mora na pasta da região e da espécie", () => {
  assert.equal(NATURAL_FACING["ice-dragon"], 1);
  assert.equal(mirrored({ kind: "ice-dragon", facing: -1 } as never), true); assert.equal(mirrored({ kind: "ice-dragon", facing: 1 } as never), false);
  for (const file of ["src/monsters/north/dragons/ice-dragon.ts", "src/render/creatures/north/dragons/iceDragon.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/creatures\/(center|south|east|west)\//.test(readFileSync("src/render/creatures/north/dragons/iceDragon.ts", "utf8")));
});
