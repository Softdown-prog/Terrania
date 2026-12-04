import assert from "node:assert/strict";
import test from "node:test";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster } from "../../src/actors/RegionalMonster.ts";
import { SPECIES_BEHAVIORS } from "../../src/monsters/behavior.ts";
import { REGIONAL_CREATURE_KINDS } from "../../src/monsters/catalog.ts";
import { hash2 } from "../../src/world/random.ts";
import { PATROL_RADIUS, PATROL_SPEED, patrolPeriod, patrolRadius, patrolStep } from "../../src/monsters/patrol.ts";

const open = { canMove: () => true };
const far = (): Player => { const p = new Player(); p.x = 5000; p.y = 5000; return p; };
/** Anda a criatura por `seconds` segundos, com o herói longe, e guarda o caminho. */
function wander(kind: (typeof REGIONAL_CREATURE_KINDS)[number], id: string, seconds: number): { m: RegionalMonster; path: Array<[number, number]> } {
  const m = new RegionalMonster(id, kind, 1000, 1000), hero = far(), path: Array<[number, number]> = [];
  for (let t = 0; t < seconds * 60; t++) { m.update(1 / 60, hero, open, 0, false); path.push([m.x, m.y]); }
  return { m, path };
}

test("o raio da ronda vem do jeito de andar e a espécie pode trocá-lo; só quem vive enterrado ou é planta fica parado", () => {
  assert.equal(PATROL_RADIUS.burrow, 0);
  for (const kind of REGIONAL_CREATURE_KINDS) {
    const spec = SPECIES_BEHAVIORS[kind];
    assert.equal(patrolRadius(spec), spec.roam ?? PATROL_RADIUS[spec.gait], kind);
  }
  assert.equal(patrolRadius({ ...SPECIES_BEHAVIORS["gray-wolf"], roam: 0 }), 0);
  assert.equal(patrolRadius({ ...SPECIES_BEHAVIORS["gray-wolf"], roam: 50 }), 50);
  for (const kind of ["cactus-sprout", "living-root", "elder-cave-ent"] as const) assert.equal(patrolRadius(SPECIES_BEHAVIORS[kind]), 0, kind);
  for (const kind of ["dune-rat", "horned-viper", "carrion-vulture", "desert-orc", "clay-troll"] as const) assert.ok(patrolRadius(SPECIES_BEHAVIORS[kind]) > 0, kind);
});

test("a ronda é determinística: mesma semente e mesmo instante dão o mesmo passo; sementes diferentes dão passeios diferentes", () => {
  const spec = SPECIES_BEHAVIORS["dune-rat"];
  for (let t = 0; t < 40; t += .37) assert.deepEqual(patrolStep(7, t, 0, 0, spec), patrolStep(7, t, 0, 0, spec));
  const trail = (seed: number) => Array.from({ length: 40 }, (_, i) => patrolStep(seed, i * .9, 0, 0, spec)).map(s => `${s.x.toFixed(2)}:${s.y.toFixed(2)}`).join("|");
  assert.notEqual(trail(7), trail(8));
});

test("o passo é um vetor unitário ou parada, com ritmo 1 ou 0; um ciclo tem trecho andado e trecho parado", () => {
  const spec = SPECIES_BEHAVIORS["desert-orc"];
  let walking = 0, still = 0;
  for (let seed = 1; seed <= 20; seed++) for (let t = 0; t < 30; t += .25) {
    const s = patrolStep(seed, t, 10, -5, spec);
    if (s.pace === 0) { still++; assert.deepEqual([s.x, s.y], [0, 0]); } else { walking++; assert.equal(s.pace, 1); assert.ok(Math.abs(Math.hypot(s.x, s.y) - 1) < 1e-9); }
  }
  assert.ok(walking > 0 && still > 0, `andou ${walking}, parou ${still}`);
  assert.ok(walking / (walking + still) > .2 && walking / (walking + still) < .6, "anda cerca de metade do tempo, menos os ciclos de descanso");
});

test("fora do raio ela volta direto para casa; dentro, nunca sai andando para fora com força", () => {
  const spec = SPECIES_BEHAVIORS["gray-wolf"], r = patrolRadius(spec);
  const home = patrolStep(3, 1, r + 40, 0, spec);
  assert.deepEqual([home.x, home.y, home.pace], [1, 0, 1]);
  const homeUp = patrolStep(3, 99, 0, -(r + 1), spec);
  assert.deepEqual([homeUp.x, homeUp.y, homeUp.pace], [0, -1, 1]);
  // Na borda de dentro, qualquer passeio é puxado para o lado de casa (o ponto de nascimento está em +x).
  for (let seed = 1; seed <= 60; seed++) for (let t = 0; t < 12; t += .2) {
    const s = patrolStep(seed, t, r * .95, 0, spec);
    if (s.pace > 0) assert.ok(s.x > -.8, `seed ${seed} t ${t}: ${s.x}`);
  }
});

test("entradas ruins não produzem passo nem NaN", () => {
  const spec = SPECIES_BEHAVIORS["dune-rat"];
  for (const bad of [NaN, Infinity, -Infinity]) {
    assert.deepEqual(patrolStep(1, bad, 0, 0, spec), { x: 0, y: 0, pace: 0 });
    assert.deepEqual(patrolStep(1, 1, bad, 0, spec), { x: 0, y: 0, pace: 0 });
    assert.deepEqual(patrolStep(1, 1, 0, bad, spec), { x: 0, y: 0, pace: 0 });
  }
  assert.deepEqual(patrolStep(1, 1, 0, 0, { ...spec, roam: 0 }), { x: 0, y: 0, pace: 0 });
  assert.deepEqual(patrolStep(1, 1, 0, 0, { ...spec, roam: -5 }), { x: 0, y: 0, pace: 0 });
});

test("o ciclo dura de 3,6 a 6,4 segundos e depende da semente", () => {
  const periods = Array.from({ length: 50 }, (_, i) => patrolPeriod(i + 1));
  assert.ok(periods.every(p => p >= 3.6 && p <= 6.4));
  assert.ok(new Set(periods.map(p => p.toFixed(3))).size > 40);
});

test("com o herói longe, o Rato das Dunas passeia: sai do lugar, fica perto de casa e anima o passo", () => {
  const { m, path } = wander("dune-rat", "ronda-1", 60);
  const dist = path.map(([x, y]) => Math.hypot(x - 1000, y - 1000));
  assert.ok(Math.max(...dist) > 15, "sai do lugar");
  assert.ok(Math.max(...dist) < patrolRadius(SPECIES_BEHAVIORS["dune-rat"]) + 12, "fica no raio");
  assert.ok(m.motionPhase > 0, "a fase do passo avança");
  assert.ok(path.some((p, i) => i > 0 && p[0] === path[i - 1]![0] && p[1] === path[i - 1]![1]), "e para de vez em quando");
});

test("a ronda anda mais devagar que a perseguição: nunca passa de PATROL_SPEED da velocidade da ficha", () => {
  assert.ok(PATROL_SPEED > 0 && PATROL_SPEED < .6);
  const { m, path } = wander("dune-rat", "ronda-2", 20);
  const speed = m.definition.speed;
  for (let i = 1; i < path.length; i++) assert.ok(Math.hypot(path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1]) <= speed * PATROL_SPEED / 60 + 1e-9);
});

test("a criatura vira o corpo para onde passeia", () => {
  const m = new RegionalMonster("ronda-3", "dune-rat", 1000, 1000), hero = far();
  const seen = new Set<number>();
  for (let t = 0; t < 60 * 90; t++) {
    const bx = m.x, by = m.y;
    m.update(1 / 60, hero, open, 0, false);
    const sx = m.x - bx, sy = m.y - by;
    // Só passos mais para o lado do que para cima ou baixo viram o corpo (a regra do motor).
    if (Math.abs(sx) > .001 && Math.abs(sx) >= Math.abs(sy) * .4) { assert.equal(m.facing, sx < 0 ? -1 : 1); seen.add(m.facing); }
  }
  assert.equal(seen.size, 2, "em 90 s ela olha para os dois lados");
});

test("quem foi longe perseguindo volta para casa quando o herói some de vista", () => {
  const m = new RegionalMonster("ronda-4", "gray-wolf", 1000, 1000), hero = new Player();
  m.x = 1400; m.y = 1000; hero.x = 5000; hero.y = 5000;
  for (let t = 0; t < 60 * 20; t++) m.update(1 / 60, hero, open, 0, false);
  assert.ok(Math.hypot(m.x - 1000, m.y - 1000) <= patrolRadius(SPECIES_BEHAVIORS["gray-wolf"]) + 12, `ficou a ${Math.hypot(m.x - 1000, m.y - 1000)}`);
});

test("espécies de raio zero continuam paradas; bloqueio da colisão a segura no lugar", () => {
  for (const kind of ["cactus-sprout", "living-root", "elder-cave-ent", "carrion-sandworm"] as const) {
    const { path } = wander(kind, "ronda-5", 30);
    assert.ok(path.every(([x, y]) => x === 1000 && y === 1000), kind);
  }
  const m = new RegionalMonster("ronda-6", "dune-rat", 1000, 1000);
  for (let t = 0; t < 60 * 30; t++) m.update(1 / 60, far(), { canMove: () => false }, 0, false);
  assert.deepEqual([m.x, m.y], [1000, 1000]);
  assert.equal(m.moving, 0);
});

test("perto do herói a ronda não entra: ele persegue como antes", () => {
  const m = new RegionalMonster("ronda-7", "dune-rat", 1000, 1000), hero = new Player();
  hero.x = 1000 + 150; hero.y = 1000;
  for (let t = 0; t < 30; t++) m.update(1 / 60, hero, open, 0, false);
  assert.ok(m.x > 1000, "foi na direção do herói");
});

test("o limite é 245 px: a 244 a criatura persegue (mais rápido que a ronda); a 245 ela ronda", () => {
  const walked = (d: number): number => {
    const m = new RegionalMonster("ronda-8", "dune-rat", 1000, 1000), h = new Player(); h.x = 1000 - d; h.y = 1000;
    for (let t = 0; t < 30; t++) m.update(1 / 60, h, open, 0, false);
    return Math.hypot(m.x - 1000, m.y - 1000);
  };
  const patrolMax = SPECIES_BEHAVIORS["dune-rat"] && new RegionalMonster("x", "dune-rat", 0, 0).definition.speed * PATROL_SPEED * .5;
  assert.ok(walked(244) > patrolMax + 1, `perseguiu ${walked(244)}`);
  assert.ok(walked(245) <= patrolMax + 1e-9, `rondou ${walked(245)}`);
});

/** O que a fórmula da ronda tem de dar, refeito aqui à parte: direção sorteada pela semente e pelo ciclo; parada na segunda metade do ciclo e nos ciclos de descanso. */
const spec = { gait: "stride", pursuit: "direct", cadence: 1, weave: 0, roam: 100 } as const;
function expectedWalk(seed: number, t: number): { angle: number } | null {
  const period = 3.6 + hash2(seed, 0, 911) * 2.8, cycle = Math.floor(t / period), into = t / period - cycle;
  if (into >= .5 || hash2(seed, cycle, 917) < .3) return null;
  return { angle: hash2(seed, cycle, 919) * Math.PI * 2 };
}
test("dentro do miolo do raio o passo é exatamente o da fórmula: ângulo sorteado, ritmo 1; fora do trecho andado, parada", () => {
  let walked = 0;
  for (let seed = 1; seed <= 40; seed++) for (let t = 0; t < 40; t += .3) {
    const want = expectedWalk(seed, t), got = patrolStep(seed, t, 3, 4, spec);
    if (!want) { assert.deepEqual(got, { x: 0, y: 0, pace: 0 }, `seed ${seed} t ${t.toFixed(1)}`); continue; }
    walked++;
    assert.ok(Math.abs(got.x - Math.cos(want.angle)) < 1e-12 && Math.abs(got.y - Math.sin(want.angle)) < 1e-12 && got.pace === 1, `seed ${seed} t ${t.toFixed(1)}`);
  }
  assert.ok(walked > 100);
});

test("perto da borda o passeio é puxado para casa na proporção exata (peso 1,5 em x e em y)", () => {
  // hd = 80% do raio → pull = 0,5. Casa para o lado (0.6, 0.8) da criatura, com distância 80.
  let checked = 0;
  for (let seed = 1; seed <= 60 && checked < 8; seed++) for (let t = 0; t < 40 && checked < 8; t += .3) {
    const want = expectedWalk(seed, t); if (!want) continue;
    const ux = Math.cos(want.angle), uy = Math.sin(want.angle), bx = ux + .6 * .5 * 1.5, by = uy + .8 * .5 * 1.5, n = Math.hypot(bx, by);
    const got = patrolStep(seed, t, 48, 64, spec);
    assert.ok(Math.abs(got.x - bx / n) < 1e-12 && Math.abs(got.y - by / n) < 1e-12 && got.pace === 1);
    checked++;
  }
  assert.equal(checked, 8);
});

test("o puxão começa em 60% do raio e é inteiro em 100%: logo acima de 60% já muda o passo, e em 60% não muda", () => {
  let n = 0;
  for (let seed = 1; seed <= 60 && n < 3; seed++) for (let t = 0; t < 40 && n < 3; t += .3) {
    const want = expectedWalk(seed, t); if (!want) continue;
    const ux = Math.cos(want.angle), uy = Math.sin(want.angle);
    const at60 = patrolStep(seed, t, 60, 0, spec), at62 = patrolStep(seed, t, 62, 0, spec);
    assert.ok(Math.abs(at60.x - ux) < 1e-12 && Math.abs(at60.y - uy) < 1e-12, "em 60% é o passeio puro");
    const pull = (.62 - .6) / .4, bx = ux + pull * 1.5, by = uy, nn = Math.hypot(bx, by);
    assert.ok(Math.abs(at62.x - bx / nn) < 1e-12 && Math.abs(at62.y - by / nn) < 1e-12, "em 62% já é puxado");
    n++;
  }
  assert.equal(n, 3);
});

test("raios minúsculos funcionam: 0,05 px ainda anda; com casa a 0,08 px de distância o passo é o puxado", () => {
  const tiny = { ...spec, roam: .05 }, small = { ...spec, roam: .1 };
  let walks = 0;
  for (let t = 0; t < 40; t += .3) if (patrolStep(1, t, 0, 0, tiny).pace === 1) walks++;
  assert.ok(walks > 3, "raio de 0,05 não é raio zero");
  for (let seed = 1; seed <= 60; seed++) for (let t = 0; t < 40; t += .3) {
    const want = expectedWalk(seed, t); if (!want) continue;
    const ux = Math.cos(want.angle), uy = Math.sin(want.angle), pull = (.8 - .6) / .4, bx = ux + pull * 1.5, by = uy, n = Math.hypot(bx, by);
    const got = patrolStep(seed, t, .08, 0, small);
    assert.ok(Math.abs(got.x - bx / n) < 1e-12 && Math.abs(got.y - by / n) < 1e-12);
    return;
  }
});

test("se o puxão anula o passeio quase por inteiro, o passo continua unitário (só zera se a soma for nula de verdade)", () => {
  // casa exatamente no sentido oposto ao do passeio, com pull = 0,6333 → soma de módulo 0,05, ainda assim normalizada.
  for (let seed = 1; seed <= 60; seed++) for (let t = 0; t < 40; t += .3) {
    const want = expectedWalk(seed, t); if (!want) continue;
    const ux = Math.cos(want.angle), uy = Math.sin(want.angle), hd = 100 * (.6 + .4 * ((1 - .05) / 1.5));
    const got = patrolStep(seed, t, -ux * hd, -uy * hd, spec);
    assert.ok(Math.abs(Math.hypot(got.x, got.y) - 1) < 1e-9 && got.pace === 1, "unitário");
    assert.ok(got.x * ux + got.y * uy > .99, "sobra o passeio, só encurtado antes de normalizar");
    return;
  }
});

test("a tabela de raios e a velocidade da ronda são as combinadas", () => {
  assert.deepEqual({ ...PATROL_RADIUS }, { stomp: 96, stride: 128, lumber: 80, gallop: 150, scuttle: 96, skitter: 128, slither: 96, crawl: 64, hover: 140, float: 140, flap: 170, hop: 96, burrow: 0 });
  assert.equal(PATROL_SPEED, .38);
});
