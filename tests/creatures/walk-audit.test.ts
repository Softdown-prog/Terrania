import test from "node:test";
import assert from "node:assert/strict";
import { Player } from "../../src/actors/Player.ts";
import { RegionalMonster, regionalSurfaceSpawns } from "../../src/actors/RegionalMonster.ts";
import { northShoreSpawns } from "../../src/actors/northSpawns.ts";
import { northFlockSpawns } from "../../src/actors/northFlockSpawns.ts";
import { northCampSpawns } from "../../src/actors/northCampSpawns.ts";
import { northRuinSpawns } from "../../src/actors/northRuinSpawns.ts";
import { REGIONAL_CREATURE_KINDS, type RegionalCreatureKind } from "../../src/monsters/catalog.ts";
import { OfflineSimulation, type OfflineSave } from "../../src/engine/OfflineSimulation.ts";
import { MAX_EXPERIENCE } from "../../src/engine/character/Experience.ts";
import { canWalkOnSeed, SeedCollision } from "../../src/world/collision.ts";
import { clearPath } from "../../src/engine/movement/TapNavigator.ts";
import { respawnSecondsForId } from "../../src/engine/combat/respawn.ts";
import { WEST_MONSTERS } from "../../src/monsters/west/index.ts";

/**
 * Auditoria do caminhar (pedido do dono): **toda** criatura nova passa por aqui sem precisar de teste próprio. O dono já viu a regressão três vezes: criaturas que andam de
 * lado, que não se movimentam no começo e respawn irregular. Esta lista de espécies vem do catálogo: uma espécie nova entra sozinha, e só fica parada na ronda se for
 * acrescentada de propósito à lista fechada `STATIONARY_ON_PATROL`.
 */
const SEED = 842136;
const TICK = 1 / 60;
const STILL = { x: 0, y: 0 };
const OPEN = { canMove: () => true, speedAt: () => 1 };
/** Quem de propósito não faz ronda: o verme da areia (sai da toca só para atacar) e as de `roam: 0` (planta, raiz, raiz-viva e o Ent Ancião). */
const STATIONARY_ON_PATROL: readonly RegionalCreatureKind[] = ["carrion-sandworm", "cactus-sprout", "living-root", "elder-cave-ent"];

function chase(kind: RegionalCreatureKind, heroX: number, heroY = 0, seconds = 5): { monster: RegionalMonster; wrongFacing: number; hero: Player } {
  const hero = new Player(); hero.x = heroX; hero.y = heroY;
  const monster = new RegionalMonster("audit:" + kind, kind, 0, 0);
  let wrongFacing = 0;
  for (let i = 0; i < seconds * 20; i++) {
    const before = monster.x, beforeY = monster.y;
    monster.update(1 / 20, hero, OPEN, 0, false);
    const sx = monster.x - before, sy = monster.y - beforeY;
    // vale a regra do jogo: só vira quando o passo é mais de lado que de frente (ao menos 40 %)
    if (Math.abs(sx) > .05 && Math.abs(sx) >= Math.abs(sy) * .4 && monster.facing !== (sx < 0 ? -1 : 1)) wrongFacing++;
  }
  return { monster, wrongFacing, hero };
}

test("toda espécie anda na direção do herói quando ele está perto, dos dois lados, e olha para onde anda", () => {
  for (const kind of REGIONAL_CREATURE_KINDS) for (const side of [1, -1]) {
    const { monster, wrongFacing } = chase(kind, side * 150, 30);
    assert.ok(Math.hypot(monster.x, monster.y) > 20, `${kind}: não saiu do lugar com o herói a ${side * 150}`);
    assert.ok(monster.x * side > 10, `${kind}: andou para o lado errado`);
    assert.equal(wrongFacing, 0, `${kind}: andou de lado (olhando para o lado contrário ao do passo)`);
    // O Fantasma da Montanha reaparece do outro lado do herói (ADR 0217) e pode acabar além dele: para ele vale olhar para o herói onde ele está agora.
    if (kind === "mountain-ghost") { const toHero = side * 150 - monster.x; if (Math.abs(toHero) > 6) assert.equal(monster.facing, toHero < 0 ? -1 : 1, `${kind}: parou de costas para o herói`); }
    else assert.equal(monster.facing, side, `${kind}: parou de costas para o herói`);
  }
});

test("toda espécie faz ronda quando o herói está longe, exceto a lista fechada das paradas de propósito", () => {
  assert.deepEqual([...STATIONARY_ON_PATROL].sort(), ["cactus-sprout", "carrion-sandworm", "elder-cave-ent", "living-root"]);
  for (const kind of REGIONAL_CREATURE_KINDS) {
    const hero = new Player(); hero.x = -600; hero.y = 0;
    const monster = new RegionalMonster("patrol:" + kind, kind, 0, 0);
    let farthest = 0, wrongFacing = 0;
    for (let i = 0; i < 60 * 20; i++) {
      const bx = monster.x, by = monster.y;
      monster.update(1 / 20, hero, OPEN, 0, false);
      farthest = Math.max(farthest, Math.hypot(monster.x, monster.y));
      const sx = monster.x - bx, sy = monster.y - by;
      if (Math.abs(sx) > .05 && Math.abs(sx) >= Math.abs(sy) * .4 && monster.facing !== (sx < 0 ? -1 : 1)) wrongFacing++;
    }
    if (STATIONARY_ON_PATROL.includes(kind)) assert.equal(farthest, 0, `${kind}: devia ficar parada`);
    else assert.ok(farthest > 10, `${kind}: ficou parada a ronda inteira (um minuto)`);
    assert.equal(wrongFacing, 0, `${kind}: andou de lado na ronda`);
  }
});

test("um obstáculo entre a criatura e o herói não a deixa empacada: toda espécie que persegue dá a volta", () => {
  const wall = { canMove: (x: number, y: number) => !(x > 60 && x < 92 && Math.abs(y) < 26), speedAt: () => 1 };
  for (const kind of REGIONAL_CREATURE_KINDS) {
    const hero = new Player(); hero.x = 200; hero.y = 0;
    const monster = new RegionalMonster("wall:" + kind, kind, 0, 0);
    let reachedAround = false;
    for (let i = 0; i < 12 * 20 && !reachedAround; i++) {
      monster.update(1 / 20, hero, wall, 0, false);
      if (monster.x >= 92 || Math.abs(monster.y) >= 26) reachedAround = true;
    }
    assert.ok(reachedAround, `${kind}: ficou presa atrás da pedra (x ${monster.x.toFixed(0)}, y ${monster.y.toFixed(0)})`);
  }
});

const saveAt = (x: number, y: number, over: Partial<OfflineSave> = {}): OfflineSave => ({ seed: SEED, x, y, hp: 100_000, kills: 0, defeated: [],
  experience: MAX_EXPERIENCE, inventory: { gel: 0, potion: 0, questRewardClaimed: false }, ...over });
const SAMPLE_KINDS: readonly RegionalCreatureKind[] = ["eskimo-hunter", "eskimo-shaman", "snow-barbarian", "snow-berserker", "snow-archer", "snow-golem", "ice-troll", "blizzard-crow", "snow-hare", "arctic-fox", "brutal-walrus", "leopard-seal", "boreal-yeti", "glacial-wolf", "tundra-mammoth", "runic-polar-bear", "frost-spirit", "frost-banshee", "mountain-ghost", "mist-specter", "frozen-knight", "ice-giant", "ice-dragon"];
function realSpawns(): Map<string, RegionalMonster[]> {
  const found = new Map<string, RegionalMonster[]>();
  for (let cx = -330; cx <= 330; cx += 3) for (let cy = -330; cy <= -150; cy += 3)
    for (const mob of [...regionalSurfaceSpawns(cx, cy, SEED), ...northShoreSpawns(cx, cy, SEED), ...northFlockSpawns(cx, cy, SEED), ...northCampSpawns(cx, cy, SEED)]) {
      if (!SAMPLE_KINDS.includes(mob.kind)) continue;
      const list = found.get(mob.kind) ?? []; list.push(mob); found.set(mob.kind, list);
    }
  return found;
}
const spawns = realSpawns();

test("no mundo de verdade (com árvores, pedras, geleiras e lagos), as criaturas do Norte saem do lugar quando o herói chega", () => {
  for (const kind of SAMPLE_KINDS) {
    const list = spawns.get(kind) ?? []; assert.ok(list.length >= 8, `${kind}: poucos nascimentos na amostra (${list.length})`);
    let tried = 0, stuck = 0;
    for (const spawned of list.filter((_, i) => i % Math.floor(list.length / 8) === 0).slice(0, 8)) {
      const heroAt = ([[170, 0], [-170, 0], [0, 170], [0, -170]] as const).find(([ox, oy]) => canWalkOnSeed(spawned.x + ox, spawned.y + oy, SEED));
      if (!heroAt) continue;
      const sim = new OfflineSimulation(SEED, saveAt(spawned.x + heroAt[0], spawned.y + heroAt[1]));
      sim.update(TICK, STILL, false, null);
      const mob = sim.slimes.get(spawned.id); if (!mob) continue;
      tried++;
      const x0 = mob.x, y0 = mob.y;
      for (let i = 0; i < 60 * 6; i++) sim.update(TICK, STILL, false, null);
      if (Math.hypot(mob.x - x0, mob.y - y0) < 12) stuck++;
    }
    assert.ok(tried >= 5, `${kind}: só ${tried} nasceram perto do herói`);
    assert.equal(stuck, 0, `${kind}: ${stuck} de ${tried} ficaram sem se mexer no mundo de verdade`);
  }
});

test("os moradores dos acampamentos de gelo (cercados de tendas e estacas) também saem do lugar quando o herói chega", () => {
  const folk: RegionalMonster[] = [];
  for (let cx = -330; cx <= 330; cx += 1) for (let cy = -330; cy <= -150; cy += 1) folk.push(...northCampSpawns(cx, cy, SEED));
  assert.ok(folk.length >= 500, `poucos moradores de acampamento (${folk.length})`);
  let tried = 0, stuck = 0;
  for (const spawned of folk.filter((_, i) => i % 15 === 0)) {
    const heroAt = ([[170, 0], [-170, 0], [0, 170], [0, -170]] as const).find(([ox, oy]) => canWalkOnSeed(spawned.x + ox, spawned.y + oy, SEED));
    if (!heroAt) continue;
    const sim = new OfflineSimulation(SEED, saveAt(spawned.x + heroAt[0], spawned.y + heroAt[1]));
    sim.update(TICK, STILL, false, null);
    const mob = sim.slimes.get(spawned.id); if (!mob) continue;
    tried++;
    const x0 = mob.x, y0 = mob.y;
    for (let i = 0; i < 60 * 6; i++) sim.update(TICK, STILL, false, null);
    if (Math.hypot(mob.x - x0, mob.y - y0) < 12) stuck++;
  }
  assert.ok(tried >= 30, `só ${tried} moradores foram testados`);
  assert.equal(stuck, 0, `${stuck} de ${tried} moradores de acampamento ficaram sem se mexer`);
});

test("os guardas das ruínas geladas (cercados de muros, colunas e estátuas) também saem do lugar quando o herói chega", () => {
  const guards: RegionalMonster[] = [];
  for (let cx = -330; cx <= 330; cx += 1) for (let cy = -330; cy <= -150; cy += 1) guards.push(...northRuinSpawns(cx, cy, SEED));
  assert.ok(guards.length >= 300, `poucos guardas de ruína (${guards.length})`);
  let tried = 0, stuck = 0;
  const kinds = new Set<string>();
  for (const spawned of guards.filter((_, i) => i % 4 === 0)) {
    const heroAt = ([[170, 0], [-170, 0], [0, 170], [0, -170]] as const).find(([ox, oy]) => canWalkOnSeed(spawned.x + ox, spawned.y + oy, SEED));
    if (!heroAt) continue;
    const sim = new OfflineSimulation(SEED, saveAt(spawned.x + heroAt[0], spawned.y + heroAt[1]));
    sim.update(TICK, STILL, false, null);
    const mob = sim.slimes.get(spawned.id); if (!mob) continue;
    tried++; kinds.add(mob.kind);
    const x0 = mob.x, y0 = mob.y;
    for (let i = 0; i < 60 * 6; i++) sim.update(TICK, STILL, false, null);
    if (Math.hypot(mob.x - x0, mob.y - y0) < 12) stuck++;
  }
  assert.ok(tried >= 60, `só ${tried} guardas foram testados`);
  assert.deepEqual([...kinds].sort(), ["frozen-knight", "mist-specter", "mountain-ghost"]);
  assert.equal(stuck, 0, `${stuck} de ${tried} guardas de ruína ficaram sem se mexer`);
});

test("o respawn de quem guarda a ruína: só volta depois do prazo, com o herói longe, e no mesmo lugar", () => {
  const guards: RegionalMonster[] = [];
  for (let cx = -330; cx <= 330 && guards.length < 40; cx++) for (let cy = -330; cy <= -150; cy++) guards.push(...northRuinSpawns(cx, cy, SEED));
  for (const kind of ["frozen-knight", "mountain-ghost", "mist-specter"] as const) {
    const spawned = guards.find(mob => mob.kind === kind && (() => { const probe = new OfflineSimulation(SEED, saveAt(mob.x + 64, mob.y)); return probe.player.x === mob.x + 64 && probe.player.y === mob.y; })())!;
    assert.ok(spawned, `${kind}: nenhum guarda com chão livre ao lado`);
    const sim = new OfflineSimulation(SEED, saveAt(spawned.x + 64, spawned.y));
    sim.update(TICK, STILL, false, null);
    assert.ok(sim.slimes.has(spawned.id), `${kind}: nasceu perto do herói`);
    sim.slimes.delete(spawned.id); sim.defeated.add(spawned.id); sim.noteDefeat(spawned.id, spawned.kind);
    const seconds = respawnSecondsForId(spawned.id, spawned.kind)!;
    spendTime(sim, seconds - 5);
    sim.player.x = spawned.x + 900; sim.player.y = spawned.y;
    for (let i = 0; i < 120; i++) sim.update(TICK, STILL, false, null);
    assert.equal(sim.defeated.has(spawned.id), true, `${kind}: voltou antes do prazo`);
    spendTime(sim, 10);
    for (let i = 0; i < 700; i++) sim.update(TICK, STILL, false, null);
    assert.equal(sim.defeated.has(spawned.id), false, `${kind}: com o prazo vencido e o herói longe, devia voltar`);
    sim.player.x = spawned.x + 70; sim.player.y = spawned.y;
    for (let i = 0; i < 5; i++) sim.update(TICK, STILL, false, null);
    const back = sim.slimes.get(spawned.id);
    assert.ok(back && Math.hypot(back.homeX - spawned.x, back.homeY - spawned.y) < 1, `${kind}: voltou ao mundo no lugar de nascimento`);
  }
});

/** O primeiro nascimento da espécie com chão livre 64 px à direita (o motor tira o herói de cima de árvore, pedra ou lago; aí o teste mediria outro lugar). */
function spawnWithRoomForHero(kind: RegionalCreatureKind): RegionalMonster {
  for (const spawned of spawns.get(kind) ?? []) {
    const probe = new OfflineSimulation(SEED, saveAt(spawned.x + 64, spawned.y));
    if (probe.player.x === spawned.x + 64 && probe.player.y === spawned.y) return spawned;
  }
  throw new Error(`${kind}: nenhum nascimento com chão livre ao lado`);
}

const spendTime = (sim: OfflineSimulation, seconds: number): void => { for (let i = 0; i < seconds * 10; i++) sim.advanceClock(.1); };

test("o respawn é regular: o derrotado só volta depois do prazo e com o herói longe, em todo tipo de nascimento do Norte", () => {
  for (const kind of ["eskimo-hunter", "eskimo-shaman", "snow-barbarian", "snow-berserker", "snow-archer", "snow-golem", "ice-troll", "blizzard-crow", "snow-hare", "arctic-fox", "boreal-yeti", "glacial-wolf", "tundra-mammoth", "runic-polar-bear", "brutal-walrus", "leopard-seal", "mountain-ghost", "mist-specter", "frozen-knight", "ice-giant", "ice-dragon"] as const) {
    const spawned = spawnWithRoomForHero(kind);
    const sim = new OfflineSimulation(SEED, saveAt(spawned.x + 64, spawned.y));
    sim.update(TICK, STILL, false, null);
    assert.ok(sim.slimes.has(spawned.id), `${kind}: nasceu perto do herói`);
    sim.slimes.delete(spawned.id); sim.defeated.add(spawned.id); sim.noteDefeat(spawned.id, kind);
    const seconds = respawnSecondsForId(spawned.id, kind)!;
    assert.ok(seconds >= 60 && seconds <= 600, `${kind}: prazo ${seconds}`);
    spendTime(sim, seconds - 5);
    for (let i = 0; i < 400; i++) sim.update(TICK, STILL, false, null);
    assert.equal(sim.defeated.has(spawned.id), true, `${kind}: voltou antes do prazo`);
    spendTime(sim, 10);
    for (let i = 0; i < 400; i++) sim.update(TICK, STILL, false, null);
    assert.equal(sim.defeated.has(spawned.id), true, `${kind}: voltou na cara do herói`);
    sim.player.x = spawned.x + 900; sim.player.y = spawned.y;
    for (let i = 0; i < 700; i++) sim.update(TICK, STILL, false, null);
    assert.equal(sim.defeated.has(spawned.id), false, `${kind}: com o herói longe e o prazo vencido, devia voltar`);
  }
});

test("o respawn de quem mora no acampamento: só volta depois do prazo, com o herói longe, e no mesmo lugar", () => {
  const folk: RegionalMonster[] = [];
  for (let cx = -330; cx <= 330 && folk.length < 40; cx++) for (let cy = -330; cy <= -150; cy++) folk.push(...northCampSpawns(cx, cy, SEED));
  const spawned = folk.find(mob => { const probe = new OfflineSimulation(SEED, saveAt(mob.x + 64, mob.y)); return probe.player.x === mob.x + 64 && probe.player.y === mob.y; })!;
  assert.ok(spawned, "nenhum morador com chão livre ao lado");
  const sim = new OfflineSimulation(SEED, saveAt(spawned.x + 64, spawned.y));
  sim.update(TICK, STILL, false, null);
  assert.ok(sim.slimes.has(spawned.id), "nasceu perto do herói");
  sim.slimes.delete(spawned.id); sim.defeated.add(spawned.id); sim.noteDefeat(spawned.id, spawned.kind);
  const seconds = respawnSecondsForId(spawned.id, spawned.kind)!;
  spendTime(sim, seconds - 5);
  sim.player.x = spawned.x + 900; sim.player.y = spawned.y;
  for (let i = 0; i < 120; i++) sim.update(TICK, STILL, false, null);
  assert.equal(sim.defeated.has(spawned.id), true, "voltou antes do prazo");
  spendTime(sim, 10);
  for (let i = 0; i < 700; i++) sim.update(TICK, STILL, false, null);
  assert.equal(sim.defeated.has(spawned.id), false, "com o prazo vencido e o herói longe, devia voltar");
  sim.player.x = spawned.x + 70; sim.player.y = spawned.y;
  for (let i = 0; i < 5; i++) sim.update(TICK, STILL, false, null);
  const back = sim.slimes.get(spawned.id);
  assert.ok(back && Math.hypot(back.homeX - spawned.x, back.homeY - spawned.y) < 1, "voltou ao mundo no lugar de nascimento");
});

test("ao voltar, a criatura reaparece no mesmo lugar e com a vida cheia", () => {
  const spawned = spawnWithRoomForHero("eskimo-hunter");
  const sim = new OfflineSimulation(SEED, saveAt(spawned.x + 64, spawned.y));
  sim.update(TICK, STILL, false, null);
  const first = sim.slimes.get(spawned.id)!; first.hp = 5;
  sim.slimes.delete(spawned.id); sim.defeated.add(spawned.id); sim.noteDefeat(spawned.id, "eskimo-hunter");
  spendTime(sim, respawnSecondsForId(spawned.id, "eskimo-hunter")! + 5);
  sim.player.x = spawned.x + 900; sim.player.y = spawned.y;
  for (let i = 0; i < 700; i++) sim.update(TICK, STILL, false, null);
  sim.player.x = spawned.x + 70; sim.player.y = spawned.y;
  for (let i = 0; i < 5; i++) sim.update(TICK, STILL, false, null);
  const back = sim.slimes.get(spawned.id);
  assert.ok(back, "voltou ao mundo ao se aproximar");
  assert.equal(back!.hp, 110, "vida cheia");
  assert.ok(Math.hypot(back!.homeX - spawned.x, back!.homeY - spawned.y) < 1, "no lugar de nascimento");
});


test("Caranguejo de Coral Gigante: nascimento natural no Leste, caminhada e respawn regular", () => {
  const world = new SeedCollision(SEED);
  let spawned: RegionalMonster | undefined;
  for (let cx = 222; cx <= 718 && !spawned; cx++) for (let cy = -60; cy <= 60 && !spawned; cy++) {
    spawned = regionalSurfaceSpawns(cx, cy, SEED).find(m => m.kind === "coral-crab" &&
      world.canMove(m.x + 230, m.y) && clearPath({ x: m.x + 230, y: m.y }, m, world) &&
      world.canMove(m.x + 64, m.y));
  }
  assert.ok(spawned, "nenhum caranguejo natural com caminho livre na amostra costeira");
  const sim = new OfflineSimulation(SEED, saveAt(spawned.x + 230, spawned.y));
  sim.update(TICK, STILL, false, null);
  const mob = sim.slimes.get(spawned.id);
  assert.ok(mob, "nasceu naturalmente perto do herói");
  const x0 = mob.x, y0 = mob.y;
  for (let i = 0; i < 360; i++) sim.update(TICK, STILL, false, null);
  assert.ok(Math.hypot(mob.x - x0, mob.y - y0) > 12, "andou no terreno real");
  assert.ok(mob.x > x0 && mob.facing === 1, "caminhou na direção do herói");
  sim.slimes.delete(spawned.id); sim.defeated.add(spawned.id); sim.noteDefeat(spawned.id, spawned.kind);
  const seconds = respawnSecondsForId(spawned.id, spawned.kind);
  assert.equal(seconds, 285);
  sim.player.x = spawned.x + 64; sim.player.y = spawned.y;
  spendTime(sim, 280);
  for (let i = 0; i < 120; i++) sim.update(TICK, STILL, false, null);
  assert.equal(sim.defeated.has(spawned.id), true, "não voltou antes do prazo");
  spendTime(sim, 10);
  for (let i = 0; i < 120; i++) sim.update(TICK, STILL, false, null);
  assert.equal(sim.defeated.has(spawned.id), true, "não voltou na cara do herói");
  sim.player.x = spawned.x + 900; sim.player.y = spawned.y;
  for (let i = 0; i < 700; i++) sim.update(TICK, STILL, false, null);
  assert.equal(sim.defeated.has(spawned.id), false, "voltou após o prazo e com herói longe");
  sim.player.x = spawned.x + 64; sim.player.y = spawned.y;
  for (let i = 0; i < 5; i++) sim.update(TICK, STILL, false, null);
  const back = sim.slimes.get(spawned.id);
  assert.ok(back && back.hp === 240 && Math.hypot(back.homeX - spawned.x, back.homeY - spawned.y) < 1, "voltou com vida cheia no nascimento original");
});

/** Nascimentos reais da semente de QA, localizados por find-spawn.mts antes da conversão 3D do Oeste. */
const WEST_SAMPLES = {
  "basalt-golem": { x: -373936, y: -57360 },
  "cliff-draconid": { x: -354256, y: -57616 },
  "summit-griffin": { x: -371696, y: -57680 },
  "magma-salamander": { x: -368112, y: -57424 },
} as const;

test("Oeste: todas as espécies têm amostra natural, andam de frente e reaparecem no prazo e local corretos", () => {
  assert.deepEqual(Object.keys(WEST_SAMPLES).sort(), Object.keys(WEST_MONSTERS).sort(), "a auditoria cobre o catálogo oeste inteiro");
  for (const kind of Object.keys(WEST_SAMPLES) as (keyof typeof WEST_SAMPLES)[]) {
    const at = WEST_SAMPLES[kind];
    const spawned = regionalSurfaceSpawns(Math.floor(at.x / 512), Math.floor(at.y / 512), SEED)
      .find(m => m.kind === kind && m.x === at.x && m.y === at.y);
    assert.ok(spawned, `${kind}: amostra precisa continuar sendo nascimento natural`);
    const sim = new OfflineSimulation(SEED, saveAt(spawned.x + 230, spawned.y));
    sim.update(TICK, STILL, false, null);
    const mob = sim.slimes.get(spawned.id);
    assert.ok(mob, `${kind}: nasceu no mundo perto do herói`);
    const x0 = mob.x, y0 = mob.y;
    for (let i = 0; i < 360; i++) sim.update(TICK, STILL, false, null);
    assert.ok(Math.hypot(mob.x - x0, mob.y - y0) > 12, `${kind}: saiu do lugar com colisões reais`);
    assert.ok(mob.x > x0 && mob.facing === 1, `${kind}: anda e olha na direção do herói`);
    sim.slimes.delete(spawned.id); sim.defeated.add(spawned.id); sim.noteDefeat(spawned.id, kind);
    const seconds = respawnSecondsForId(spawned.id, kind);
    assert.ok(seconds !== null && seconds >= 60 && seconds <= 600, `${kind}: prazo válido`);
    sim.player.x = spawned.x + 64; sim.player.y = spawned.y;
    spendTime(sim, seconds - 5);
    for (let i = 0; i < 120; i++) sim.update(TICK, STILL, false, null);
    assert.equal(sim.defeated.has(spawned.id), true, `${kind}: não volta antes do prazo`);
    spendTime(sim, 10);
    for (let i = 0; i < 120; i++) sim.update(TICK, STILL, false, null);
    assert.equal(sim.defeated.has(spawned.id), true, `${kind}: não volta diante do herói`);
    sim.player.x = spawned.x + 900; sim.player.y = spawned.y;
    for (let i = 0; i < 700; i++) sim.update(TICK, STILL, false, null);
    assert.equal(sim.defeated.has(spawned.id), false, `${kind}: volta quando o herói se afasta`);
    sim.player.x = spawned.x + 70; sim.player.y = spawned.y;
    for (let i = 0; i < 5; i++) sim.update(TICK, STILL, false, null);
    const back = sim.slimes.get(spawned.id);
    assert.ok(back && back.hp === WEST_MONSTERS[kind].maxHp &&
      Math.hypot(back.homeX - spawned.x, back.homeY - spawned.y) < 1,
    `${kind}: reaparece com vida cheia no ponto original`);
  }
});
