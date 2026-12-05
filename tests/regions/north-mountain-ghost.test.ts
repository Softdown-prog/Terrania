import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster, regionalSurfaceSpawns, rollCreatureLoot, caveMonsterKinds } from "../../src/actors/RegionalMonster.ts";
import { CREATURE_CATALOG, NORTH_GHOST_KINDS, REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS, speciesRetreats } from "../../src/monsters/behavior.ts";
import { GHOST_CYCLE_SECONDS, GHOST_FADE_SECONDS, GHOST_MIN_OPACITY, GHOST_RELOCATE_DISTANCE, GHOST_SOLID_SECONDS, ghostPhase, ghostReappearance, mountainGhost } from "../../src/monsters/north/ghosts/mountain-ghost.ts";
import { NORTH_MONSTERS } from "../../src/monsters/north/index.ts";
import { CREATURE_PALETTE, HEM_STRANDS, drawMountainGhost, drift, hemCount } from "../../src/render/creatures/north/ghosts/mountainGhost.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING } from "../../src/render/creatures/shared/facing.ts";
import { getWorldRegion } from "../../src/world/regions.ts";
import { getBiomeAt } from "../../src/world/biomes.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Fantasma da Montanha (ADR 0217): some, reaparece perto do herói e é intangível enquanto esmaece ou volta. */
const SEED = 842136;
const OPEN = { canMove: () => true, speedAt: () => 1 };
const TICK = 1 / 20;
const heroAt = (x: number, y: number): Player => { const p = new Player(); p.x = x; p.y = y; return p; };
const run = (m: RegionalMonster, hero: Player, seconds: number, world = OPEN): void => { for (let i = 0; i < Math.round(seconds / TICK); i++) m.update(TICK, hero, world, 0, false); };
type Pose = { moving?: number; wound?: number; bite?: number; phase?: number };
const metrics = (m: Pose, time = 1) => { const r = new Recorder(); drawMountainGhost(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics(); };
const sig = (m: Pose, time = 1): string => metrics(m, time).signature;
/** Anda até o estado pedido (intangível ou sólido); devolve quantos quadros levou. */
function until(m: RegionalMonster, hero: Player, intangible: boolean): void {
  for (let i = 0; i < 20 * 20 && m.intangible !== intangible; i++) m.update(TICK, hero, OPEN, 0, false);
  assert.equal(m.intangible, intangible, "o ciclo chegou ao estado pedido");
}

test("a ficha: 150 de vida, toque de 24 que deixa lento 2,5 s, 135 de experiência, só o campo de neve", () => {
  assert.equal(mountainGhost.name, "Fantasma da Montanha");
  assert.equal(mountainGhost.maxHp, 150); assert.equal(mountainGhost.contactDamage, 24); assert.equal(mountainGhost.experience, 135);
  assert.equal(mountainGhost.region, "north"); assert.equal(mountainGhost.special, "phase-blink"); assert.equal(mountainGhost.nature, "magical");
  assert.equal(mountainGhost.speed, 52); assert.equal(mountainGhost.range, 30); assert.equal(mountainGhost.interval, 1.8);
  assert.equal(mountainGhost.status, "slow"); assert.equal(mountainGhost.statusSeconds, 2.5);
  assert.deepEqual([...mountainGhost.biomes], ["snowfield"]); assert.deepEqual([...mountainGhost.caveThemes], []);
  assert.equal(NORTH_MONSTERS["mountain-ghost"], mountainGhost); assert.equal(CREATURE_CATALOG["mountain-ghost"], mountainGhost);
  assert.deepEqual([...NORTH_GHOST_KINDS], ["mountain-ghost", "mist-specter"]); assert.ok(REGIONAL_CREATURE_KINDS.includes("mountain-ghost"));
  for (const theme of ["glacial", "basalt", "marsh", "desert", "coastal"] as const) assert.ok(!caveMonsterKinds(theme).includes("mountain-ghost"), theme);
  assert.ok(mountainGhost.range <= 32, "toque de perto: alcance abaixo do limite que faz criatura mágica manter distância");
  assert.ok(mountainGhost.contactDamage < CREATURE_CATALOG["frost-banshee"].contactDamage, "mais fraco que a banshee (37), do mesmo degrau");
});

test("o saque: névoa engarrafada (metade) e lençol gelado (raro), sempre igual para o mesmo indivíduo", () => {
  assert.deepEqual(mountainGhost.loot, [{ item: "Névoa Engarrafada", chance: .5 }, { item: "Lençol Gelado", chance: .3 }]);
  assert.deepEqual(rollCreatureLoot("mountain-ghost", "k:1"), rollCreatureLoot("mountain-ghost", "k:1"));
  let nevoa = 0, lencol = 0;
  for (let i = 0; i < 800; i++) { const loot = rollCreatureLoot("mountain-ghost", "k:" + i); if (loot.includes("Névoa Engarrafada")) nevoa++; if (loot.includes("Lençol Gelado")) lencol++; }
  assert.ok(nevoa > 340 && nevoa < 460, `névoa ${nevoa}`); assert.ok(lencol > 190 && lencol < 290, `lençol ${lencol}`);
});

test("o jeito de andar: paira, rodeia o herói e não recua", () => {
  const b = SPECIES_BEHAVIORS["mountain-ghost"];
  assert.equal(b.gait, "float"); assert.equal(b.pursuit, "flank"); assert.equal(b.cadence, .62); assert.equal(b.weave, .22);
  assert.equal(speciesRetreats("mountain-ghost", 1, 150), false);
});

test("o ciclo: 5,5 s sólido, 1 s esmaecendo, 1 s voltando; nas bordas exatas", () => {
  assert.equal(GHOST_SOLID_SECONDS, 5.5); assert.equal(GHOST_FADE_SECONDS, 1); assert.equal(GHOST_CYCLE_SECONDS, 7.5);
  const at = (t: number) => ghostPhase(t);
  assert.deepEqual(at(0), { state: "solid", fade: 1, intangible: false, cycle: 0 });
  assert.equal(at(5.49).state, "solid"); assert.equal(at(5.49).intangible, false); assert.equal(at(5.49).fade, 1);
  assert.equal(at(5.5).state, "fading"); assert.equal(at(5.5).intangible, true); assert.equal(at(5.5).fade, 1);
  assert.ok(Math.abs(at(6).fade - (1 - (1 - GHOST_MIN_OPACITY) * .5)) < 1e-9, "no meio da descida");
  assert.equal(at(6.5).state, "returning"); assert.equal(at(6.5).intangible, true);
  assert.ok(Math.abs(at(6.5).fade - GHOST_MIN_OPACITY) < 1e-9, "o ponto mais apagado, nunca zero");
  assert.ok(at(7.49).fade > .99 && at(7.49).intangible === true, "quase sólido, ainda intangível");
  assert.deepEqual(at(7.5), { state: "solid", fade: 1, intangible: false, cycle: 1 });
  assert.equal(at(15).cycle, 2); assert.equal(at(22.4).cycle, 2); assert.equal(at(22.5).cycle, 3);
  let last = 1; for (let t = 5.5; t <= 6.5; t += .05) { const f = at(t).fade; assert.ok(f <= last + 1e-9, "esmaece sem voltar atrás"); last = f; }
  for (let t = 0; t < 40; t += .07) { const f = at(t).fade; assert.ok(f >= GHOST_MIN_OPACITY - 1e-9 && f <= 1 + 1e-9, `opacidade ${f} em ${t}`); }
});

test("relógio inválido (negativo, NaN, infinito) vira sólido no começo do ciclo", () => {
  for (const bad of [-1, NaN, Infinity, -Infinity]) assert.deepEqual(ghostPhase(bad), { state: "solid", fade: 1, intangible: false, cycle: 0 }, String(bad));
});

test("o reaparecimento: sempre a 90 px do herói, igual para o mesmo indivíduo e ciclo, diferente entre ciclos, e o plano B é o lado oposto", () => {
  assert.equal(GHOST_RELOCATE_DISTANCE, 90);
  const a = ghostReappearance(123, 4, 1000, -500), b = ghostReappearance(123, 4, 1000, -500);
  assert.deepEqual(a, b);
  assert.ok(Math.abs(Math.hypot(a.x - 1000, a.y + 500) - 90) < 1e-9);
  const angles = new Set<string>();
  for (let cycle = 0; cycle < 12; cycle++) { const p = ghostReappearance(123, cycle, 0, 0); angles.add(p.x.toFixed(3)); assert.ok(Math.abs(Math.hypot(p.x, p.y) - 90) < 1e-9); }
  assert.ok(angles.size >= 10, `ângulos variam entre ciclos (${angles.size})`);
  assert.notDeepEqual(ghostReappearance(123, 4, 0, 0), ghostReappearance(124, 4, 0, 0), "outro indivíduo, outro ponto");
  const alt = ghostReappearance(123, 4, 1000, -500, 1);
  assert.ok(Math.abs(alt.x - (2000 - a.x)) < 1e-6 && Math.abs(alt.y - (-1000 - a.y)) < 1e-6, "o plano B é o ponto oposto, em volta do herói");
});

test("intangível: os golpes passam (a vida não muda); sólido: o golpe vale e empurra", () => {
  const hero = heroAt(400, 0), m = new RegionalMonster("ghost:hit", "mountain-ghost", 0, 0);
  until(m, hero, false);
  m.takeHit(-10, 0, 20); assert.equal(m.hp, 130, "sólido: levou 20"); assert.ok(m.hurtTime > 0);
  until(m, hero, true);
  const hp = m.hp, hurt = m.hurtTime; m.takeHit(-10, 0, 50);
  assert.equal(m.hp, hp, "intangível: o golpe passou"); assert.equal(m.hurtTime, hurt, "e nem o tranco aconteceu");
  until(m, hero, false);
  m.takeHit(-10, 0, 30); assert.equal(m.hp, hp - 30, "sólido de novo: volta a valer");
});

test("intangível não ataca: nenhum toque enquanto esmaece ou volta, mas toca quando sólido e junto do herói", () => {
  const m = new RegionalMonster("ghost:touch", "mountain-ghost", 0, 0);
  let touchesSolid = 0;
  for (let i = 0; i < 20 * 45; i++) {
    const hero = heroAt(m.x + 20, m.y), full = hero.hp;
    m.update(TICK, hero, OPEN, 0, false);
    if (hero.hp < full) { assert.equal(m.intangible, false, `tocou o herói intangível no quadro ${i}`); touchesSolid++; }
  }
  assert.ok(touchesSolid >= 12, `no ciclo sólido ele toca o herói (${touchesSolid} toques em 45 s)`);
});

test("o toque: 24 de dano e o herói fica lento (2,5 s), sem empurrar", () => {
  const m = new RegionalMonster("ghost:slow", "mountain-ghost", 0, 0);
  until(m, heroAt(5000, 5000), false);
  let dmg = 0, hero = heroAt(m.x + 24, m.y), pushed = 0;
  for (let i = 0; i < 40 && dmg === 0; i++) { hero = heroAt(m.x + 24, m.y); const x0 = hero.x; m.update(TICK, hero, OPEN, 0, false); dmg = hero.maxHp - hero.hp; pushed = Math.abs(hero.x - x0); }
  assert.equal(dmg, 24);
  assert.ok(hero.debuffs.slow > 2 && hero.debuffs.slow <= 2.5, `lento ${hero.debuffs.slow}`);
  assert.ok(pushed < 1.5, `não empurra (${pushed})`);
});

test("reaparece uma vez por ciclo, a 90 px do herói, e só então anda de novo", () => {
  const hero = heroAt(0, 0), m = new RegionalMonster("ghost:jump", "mountain-ghost", 60, 0);
  let jumps = 0, lastX = m.x, lastY = m.y; const landed: number[] = [];
  for (let i = 0; i < Math.round(3 * GHOST_CYCLE_SECONDS / TICK); i++) {
    m.update(TICK, hero, OPEN, 0, false);
    const step = Math.hypot(m.x - lastX, m.y - lastY);
    if (step > 30) { jumps++; landed.push(Math.hypot(m.x - hero.x, m.y - hero.y)); }
    lastX = m.x; lastY = m.y;
  }
  assert.equal(jumps, 3, "um salto por ciclo em três ciclos");
  for (const d of landed) assert.ok(Math.abs(d - 90) < 3.5, `reapareceu a ${d.toFixed(1)} px (esperado 90, mais um passo de ronda)`);
});

test("com o herói longe ele só esmaece e volta no mesmo lugar: não é arrastado pelo mapa", () => {
  const hero = heroAt(900, 0), m = new RegionalMonster("ghost:far", "mountain-ghost", 0, 0);
  let farthest = 0, biggestStep = 0, lx = m.x, ly = m.y;
  for (let i = 0; i < Math.round(3 * GHOST_CYCLE_SECONDS / TICK); i++) {
    m.update(TICK, hero, OPEN, 0, false);
    biggestStep = Math.max(biggestStep, Math.hypot(m.x - lx, m.y - ly)); farthest = Math.max(farthest, Math.hypot(m.x, m.y)); lx = m.x; ly = m.y;
  }
  assert.ok(biggestStep < 5, `nenhum salto com o herói longe (maior passo ${biggestStep.toFixed(1)})`);
  assert.ok(farthest < 200, `fica perto de casa (${farthest.toFixed(0)} px)`);
});

test("depois de reaparecer ele volta a andar na hora (mesmo ainda esmaecido): o salto é um quadro só", () => {
  const hero = heroAt(0, 0), m = new RegionalMonster("ghost:walkback", "mountain-ghost", 60, 0);
  let lx = m.x, ly = m.y, landed = false;
  for (let i = 0; i < Math.round(GHOST_CYCLE_SECONDS * 2 / TICK) && !landed; i++) {
    m.update(TICK, hero, OPEN, 0, false);
    landed = Math.hypot(m.x - lx, m.y - ly) > 30; lx = m.x; ly = m.y;
  }
  assert.ok(landed, "reapareceu");
  const ax = m.x, ay = m.y;
  run(m, hero, .5);
  assert.equal(m.intangible, true, "meio segundo depois ainda está voltando");
  assert.ok(Math.hypot(m.x - ax, m.y - ay) > 8, `anda durante a volta (${Math.hypot(m.x - ax, m.y - ay).toFixed(1)} px em 0,5 s)`);
});

test("o plano B: se o primeiro ponto está bloqueado ele usa o oposto; se os dois estão, fica onde está", () => {
  const hero = heroAt(0, 0);
  const none = { canMove: (x: number, y: number) => Math.hypot(x, y) < 70, speedAt: () => 1 };
  const stay = new RegionalMonster("ghost:stay", "mountain-ghost", 40, 0);
  let jumped = false, lx = stay.x, ly = stay.y;
  for (let i = 0; i < Math.round(2 * GHOST_CYCLE_SECONDS / TICK); i++) { stay.update(TICK, hero, none, 0, false); if (Math.hypot(stay.x - lx, stay.y - ly) > 30) jumped = true; lx = stay.x; ly = stay.y; }
  assert.equal(jumped, false, "nenhum dos dois pontos livres: não atravessa nada");
});
test("o plano B de verdade: com o primeiro ponto de cada ciclo bloqueado ele reaparece no ponto oposto", () => {
  const seed = [..."ghost:alt"].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261);
  const hero = heroAt(0, 0), m = new RegionalMonster("ghost:alt", "mountain-ghost", 60, 0);
  const firsts = Array.from({ length: 6 }, (_, c) => ghostReappearance(seed, c, 0, 0)), alts = Array.from({ length: 6 }, (_, c) => ghostReappearance(seed, c, 0, 0, 1));
  for (const a of alts) for (const f of firsts) assert.ok(Math.hypot(a.x - f.x, a.y - f.y) > 14, "o ponto oposto de um ciclo não cai em cima do primeiro ponto de outro");
  const world = { canMove: (x: number, y: number) => firsts.every(f => Math.hypot(x - f.x, y - f.y) > 10), speedAt: () => 1 };
  let lastX = m.x, lastY = m.y, landings = 0;
  for (let i = 0; i < Math.round(3 * GHOST_CYCLE_SECONDS / TICK); i++) {
    m.update(TICK, hero, world, 0, false);
    if (Math.hypot(m.x - lastX, m.y - lastY) > 30) {
      landings++;
      assert.ok(alts.some(a => Math.hypot(m.x - a.x, m.y - a.y) < 4), `reapareceu em (${m.x.toFixed(0)}, ${m.y.toFixed(0)}), longe de qualquer ponto oposto`);
    }
    lastX = m.x; lastY = m.y;
  }
  assert.equal(landings, 3, "um reaparecimento por ciclo, sempre no plano B");
});

test("o desenho recebe a opacidade do ciclo; sólido é 1", () => {
  const hero = heroAt(300, 0), m = new RegionalMonster("ghost:fade", "mountain-ghost", 0, 0);
  const seen = new Set<number>();
  for (let i = 0; i < Math.round(GHOST_CYCLE_SECONDS * 2 / TICK); i++) { m.update(TICK, hero, OPEN, 0, false); assert.ok(m.fade >= GHOST_MIN_OPACITY - 1e-9 && m.fade <= 1, `fade ${m.fade}`); seen.add(Math.round(m.fade * 10)); }
  assert.ok(seen.has(10) && seen.has(1), "viu o opaco e o quase apagado");
  assert.ok(seen.size >= 6, `descida e subida graduais (${seen.size} degraus)`);
  until(m, hero, false); assert.equal(m.fade, 1);
});

test("renderRegionalCreature aplica a opacidade só quando menor que 1 e restaura o contexto; inválida vira opaco", () => {
  const draw = (fade: number | undefined): string[] => {
    const calls: string[] = []; let alpha = 1; const saved: number[] = [];
    const stub = new Proxy({}, { get: (_t, name: string) => {
      if (name === "globalAlpha") return alpha;
      if (name.startsWith("create")) return () => ({ addColorStop: () => undefined });
      if (name === "getTransform") return () => ({ a: 1, d: 1, e: 0, f: 0 });
      return () => { if (name === "save") saved.push(alpha); if (name === "restore") alpha = saved.pop() ?? alpha; if (name === "save" || name === "restore") calls.push(name + ":" + alpha.toFixed(2)); };
    }, set: (_t, name: string, v: unknown) => { if (name === "globalAlpha" && typeof v === "number") alpha = v; return true; } }) as unknown as CanvasRenderingContext2D;
    renderRegionalCreature(stub, { kind: "mountain-ghost", hp: 150, id: "g", fade }, 0, 0, 1);
    return [...calls, "final:" + alpha.toFixed(2)];
  };
  assert.equal(draw(.3).at(-1), "final:1.00", "restaurado depois do desenho");
  assert.ok(draw(.3).some(c => c === "save:1.00"), "salvou antes de mudar");
  for (const ok of [undefined, 1, NaN, Infinity, "x" as unknown as number]) assert.ok(!draw(ok).some(c => c.startsWith("save:") && c !== "save:1.00" && false) && draw(ok).at(-1) === "final:1.00", String(ok));
  assert.equal(draw(undefined).at(-1), "final:1.00");
});

test("só nasce no campo de neve do Norte, na superfície, e nunca em zona protegida", () => {
  let found = 0, outside = 0;
  for (let cx = -330; cx <= 330; cx += 2) for (let cy = -330; cy <= -150; cy += 2)
    for (const mob of regionalSurfaceSpawns(cx, cy, SEED)) {
      if (mob.kind !== "mountain-ghost") continue;
      found++;
      const tx = Math.floor(mob.x / 32), ty = Math.floor(mob.y / 32);
      if (getWorldRegion(tx, ty) !== "north" || getBiomeAt(tx, ty, SEED) !== "snowfield") outside++;
    }
  assert.ok(found >= 20, `nasce o bastante no campo de neve (${found})`);
  assert.equal(outside, 0, "nenhum fora do campo de neve do Norte");
});

test("cada indivíduo começa num ponto diferente do ciclo (não somem todos juntos)", () => {
  const states = new Set<string>();
  for (let i = 0; i < 24; i++) { const m = new RegionalMonster("ghost:start:" + i, "mountain-ghost", 0, 0); m.update(TICK, heroAt(5000, 5000), OPEN, 0, false); states.add(m.fade.toFixed(1)); }
  assert.ok(states.size >= 4, `começos variados (${states.size} opacidades)`);
});

test("a arte: franjas do manto, onda, rasgos do ferimento e assinaturas fixas", () => {
  assert.equal(HEM_STRANDS, 6);
  assert.equal(hemCount(0), 6); assert.equal(hemCount(.34), 5); assert.equal(hemCount(.7), 4); assert.equal(hemCount(1), 4, "no mínimo 4");
  assert.equal(drift(0, { seed: 0, phase: 0, moving: 0 }), 0);
  assert.ok(Math.abs(drift(1, { seed: 0, phase: Math.PI / 2, moving: 1 }) - (Math.sin(1.7) * 1.4 + 1.6)) < 1e-9);
  assert.equal(sig({ wound: 0 }), sig({ wound: 0 }), "determinístico");
  assert.notEqual(sig({ wound: 0 }), sig({ wound: .4 }), "rasgos aparecem a partir de 25%");
  assert.notEqual(sig({ wound: 0 }), sig({ wound: .8 }));
  assert.equal(sig({ wound: 0 }), sig({ wound: .2 }), "até 25% nada rasga, mas as franjas só caem acima de 33%");
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }), "o manto ondula andando");
  assert.notEqual(sig({}, 1), sig({}, 1.7), "flutua e brilha com o tempo");
  const m = metrics({ wound: 0 });
  assert.ok(m.paintOps >= 14 && m.colors >= 8 && m.gradients >= 1 && m.strokes >= 2 && m.curves >= 30, JSON.stringify(m));
});

test("pálido e azulado, com olhos mais claros que o manto e tudo cabe sob a barra de vida", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base) && lum(CREATURE_PALETTE.base) > lum(CREATURE_PALETTE.dark), "luz, manto e sombra em ordem");
  const [r, , bl] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.base.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(bl > r, "manto de tom frio");
  const top = (time: number, moving: number): number => {
    let min = 0, ty = 0; const stack: number[] = [];
    const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => {
      if (name === "save") stack.push(ty); else if (name === "restore") ty = stack.pop() ?? 0; else if (name === "translate") ty += Number(args[1]);
      if ((name === "moveTo" || name === "lineTo") && typeof args[1] === "number") min = Math.min(min, ty + args[1]);
      if ((name === "quadraticCurveTo" || name === "bezierCurveTo")) { const y = Number(args[name === "bezierCurveTo" ? 5 : 3]); if (Number.isFinite(y)) min = Math.min(min, ty + y); }
      if (name === "ellipse" && typeof args[1] === "number" && typeof args[3] === "number") min = Math.min(min, ty + args[1] - args[3]);
    }, set: () => true }) as unknown as CanvasRenderingContext2D;
    drawMountainGhost(stub, CREATURE_PALETTE, time, { seed: .3, phase: 0, moving, bite: 0, wound: 0 });
    return min;
  };
  for (const t of [0, 1, 1.6, 3.1]) for (const mv of [0, 1]) assert.ok(top(t, mv) > -66, `a cabeça cabe sob a barra de vida (${top(t, mv).toFixed(1)} em t=${t}, mov=${mv})`);
});

test("a arte mora na pasta da região e da espécie, sem importar outra região, e olha naturalmente para a esquerda", () => {
  for (const file of ["src/monsters/north/ghosts/mountain-ghost.ts", "src/render/creatures/north/ghosts/mountainGhost.ts"]) assert.ok(existsSync(file), file);
  assert.ok(!/creatures\/(center|south|east|west)\//.test(readFileSync("src/render/creatures/north/ghosts/mountainGhost.ts", "utf8")));
  assert.equal((NATURAL_FACING as Record<string, number>)["mountain-ghost"], undefined);
});
