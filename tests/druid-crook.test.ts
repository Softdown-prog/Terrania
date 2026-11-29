import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OfflineSimulation } from "../src/engine/OfflineSimulation.ts";
import { Player } from "../src/actors/Player.ts";
import { RegionalMonster } from "../src/actors/RegionalMonster.ts";
import { ARCHER, DRUID, KNIGHT, MAGE, regenerateMana } from "../src/engine/character/classes/index.ts";
import { CASTERS } from "../src/engine/character/Casters.ts";
import { CROOKS, CROOK_IDS, DEFAULT_CROOK, isCrookId } from "../src/engine/character/Crooks.ts";
import { STAFF_IDS, STAVES } from "../src/engine/character/Staves.ts";
import { ClassicCombat } from "../src/engine/combat/ClassicCombat.ts";
import { spellHitDamage, spellReach } from "../src/engine/combat/SpellCombat.ts";
import { CaveRoom } from "../src/engine/rooms/CaveRoom.ts";
import { caveEntranceInCell } from "../src/world/caves.ts";
import { TILE_SIZE } from "../src/world/terrain.ts";

/** O primeiro bordão do Druida e a magia dele (ADR 0127, lote D1b): o Bordão de Galho, as armas de conjurar comuns, a magia na superfície e na caverna e a recarga de mana ao ar livre. */
const SEED = 842136, DT = 1 / 60, STILL = { x: 0, y: 0 };
const read = (path: string): string => readFileSync(path, "utf8");

function druidWorld(distance = 150, heroClass: "druid" | "mage" = "druid") {
  const sim = new OfflineSimulation(SEED, undefined, heroClass);
  sim.update(0.01, STILL, false); sim.slimes.clear(); sim.player.x = 16; sim.player.y = 16; sim.player.faceX = 1; sim.player.faceY = 0;
  const mob = new RegionalMonster("m1", "glacial-wolf", 16 + distance, 16); sim.slimes.set(mob.id, mob);
  const fight = new ClassicCombat(); fight.select(mob.id, sim.slimes);
  const frame = (): void => {
    const p = sim.combatProfile, attack = fight.tick(DT, sim.player, sim.slimes, sim.collision, p.interval, p.weapon, p.ranged);
    sim.update(DT, STILL, attack, fight.strikeTargetId);
  };
  return { sim, mob, frame };
}

test("o Bordão de Galho: o primeiro do Druida, 8 de dano, 1 s entre magias, 5 tiles e 4 de mana (mais perto e mais barato que o cajado de Aprendiz)", () => {
  const crook = CROOKS.branch;
  assert.deepEqual([...CROOK_IDS], ["branch", "ivy", "willow", "moss"]); assert.equal(DEFAULT_CROOK, "branch"); assert.equal(isCrookId("branch"), true);
  for (const bad of ["", "Branch", "apprentice", null, 3]) assert.equal(isCrookId(bad), false, String(bad));
  assert.deepEqual([crook.name, crook.level, crook.damage, crook.interval, crook.windup, crook.manaCost, crook.range, crook.element, crook.effect], ["Bordão de Galho", 0, 8, 1, 0.12, 4, 5, "nature", null]);
  const staff = STAVES.apprentice;
  assert.equal(crook.damage, staff.damage); assert.equal(crook.interval, staff.interval); assert.ok(crook.range < staff.range && crook.manaCost < staff.manaCost, "o bordão alcança menos e custa menos mana");
  for (const key of ["light", "mid", "dark", "glow"] as const) assert.match(crook.visual.gem[key], /^#[0-9a-f]{6}$/, `gota ${key}`);
  for (const key of ["light", "mid", "dark"] as const) assert.match(crook.visual.shaft[key], /^#[0-9a-f]{6}$/, `madeira ${key}`);
  assert.match(crook.visual.leaf, /^#[0-9a-f]{6}$/); assert.match(crook.visual.leafDark, /^#[0-9a-f]{6}$/);
  assert.notEqual(crook.visual.gem.mid, staff.visual.gem.mid, "a magia do Druida tem a cor dela (verde), não a do Mago");
});

test("as armas de conjurar: a tabela junta os onze cajados e os bordões, sem id repetido, e dá a mesma ficha de cada um", () => {
  assert.equal(Object.keys(CASTERS).length, STAFF_IDS.length + CROOK_IDS.length); assert.equal(Object.keys(CASTERS).length, 15);
  for (const id of STAFF_IDS) assert.strictEqual(CASTERS[id], STAVES[id], id);
  for (const id of CROOK_IDS) assert.strictEqual(CASTERS[id], CROOKS[id], id);
  assert.equal(STAFF_IDS.some(id => (CROOK_IDS as readonly string[]).includes(id)), false, "nenhum id está nos dois catálogos");
  assert.equal(spellReach("branch"), 5 * TILE_SIZE); assert.equal(spellReach("apprentice"), 6 * TILE_SIZE);
});

test("a magia no herói: o bordão paga 4 de mana, guarda o preparo dele e o dano e a recarga são os do bordão", () => {
  const hero = new Player(16, 16), paid: number[] = [];
  assert.equal(hero.startCast("branch", cost => { paid.push(cost); return true; }), true);
  assert.deepEqual(paid, [4]); assert.equal(hero.attackStaff, "branch"); assert.equal(hero.attackWindup, 0.12); assert.equal(hero.strikeDamage, 8); assert.equal(hero.attackIsSpell, true);
  assert.equal(hero.startCast("branch", () => true), false, "ainda recarregando");
  const poor = new Player(16, 16); assert.equal(poor.startCast("branch", () => false), false); assert.equal(poor.attackStaff, null, "sem mana nada sai");
});

test("o perfil do Druida: atira de longe com o bordão (5 tiles), só pronto com 4 de mana; o Mago segue com o cajado (6 tiles) e as outras vocações como eram", () => {
  const druid = new OfflineSimulation(SEED, undefined, "druid"), mage = new OfflineSimulation(SEED, undefined, "mage");
  assert.equal(druid.equippedCaster, "branch"); assert.equal(mage.equippedCaster, "apprentice"); assert.equal(mage.equippedCaster, mage.equippedStaff);
  assert.deepEqual([druid.combatProfile.interval, druid.combatProfile.ranged?.reach, druid.combatProfile.ranged?.ready], [1, 5 * TILE_SIZE, true]);
  assert.equal(mage.combatProfile.ranged?.reach, 6 * TILE_SIZE);
  druid.spendMana(48); assert.equal(druid.combatProfile.ranged?.ready, false, "sobram 2 de mana: não dá para 4");
  assert.equal(new OfflineSimulation(SEED).combatProfile.ranged, undefined, "o Cavaleiro bate de perto");
  assert.equal(new OfflineSimulation(SEED, undefined, "knight").equippedCaster, "apprentice", "quem não conjura só tem o padrão sem uso");
});

test("na superfície: o Druida lança o bordão no alvo escolhido a até 5 tiles, paga 4 de mana e o dano usa a defesa do alvo; a 6 tiles não sai", () => {
  const near = druidWorld(150);
  for (let i = 0; i < 60; i++) near.frame();
  assert.equal(near.mob.hp, 140 - 8, "uma magia de 8 de dano no lobo sem armadura");
  assert.ok(Math.abs(near.sim.mana - (46 + 2.5 * (59 / 60) * 1.25)) < 0.02, `pagou 4 e regenerou o resto, 25% mais depressa ao ar livre (mana ${near.sim.mana})`);
  assert.equal(near.sim.player.attackStaff, "branch");
  // a 180 px (5,6 tiles) o herói parado fica fora do alcance do bordão (160 px) mas dentro do cajado (192 px)
  const far = druidWorld(180), farMage = druidWorld(180, "mage"), before = far.mob.hp;
  for (let i = 0; i < 120; i++) { far.frame(); farMage.frame(); }
  assert.equal(far.mob.hp, before, "o Druida parado a 180 px não alcança o alvo"); assert.equal(far.sim.mana, 50, "e não gasta mana");
  assert.ok(farMage.mob.hp < before, "o Mago, parado no mesmo lugar, alcança (6 tiles)");
});

test("na caverna: o mesmo bordão, o mesmo dano e a mesma mana da superfície", () => {
  const entry = caveEntranceInCell(0, 0, SEED)!, cave = new CaveRoom(entry); cave.monsters.clear();
  let spot: { x: number; y: number } | null = null;
  for (let a = 0; a < 16 && !spot; a++) {
    const dx = Math.cos(a * Math.PI / 8), dy = Math.sin(a * Math.PI / 8), x = cave.player.x + dx * 120, y = cave.player.y + dy * 120;
    let clear = cave.collision.canMove(x, y);
    for (let s = 1; s <= 20 && clear; s++) clear = cave.collision.canMove(cave.player.x + dx * 6 * s, cave.player.y + dy * 6 * s);
    if (clear) spot = { x, y };
  }
  assert.ok(spot, "há um ponto livre a 120 px na gruta");
  const mob = new RegionalMonster("c1", "glacial-wolf", spot.x, spot.y); cave.monsters.set(mob.id, mob);
  const paid: number[] = [], caster = { staff: "branch" as const, spend: (cost: number) => { paid.push(cost); return true; } }, before = mob.hp;
  cave.update(DT, STILL, true, "starter", 0, "c1", caster);
  for (let i = 0; i < 12; i++) cave.update(DT, STILL, false, "starter", 0, "c1", caster);
  assert.deepEqual(paid, [4], "pagou uma magia do bordão"); assert.equal(before - mob.hp, spellHitDamage("branch", mob)); assert.equal(spellHitDamage("branch", mob), 8 - mob.defense);
});

test("a recarga de mana: o Druida recarrega 25% mais depressa ao ar livre e nada a mais na caverna; as outras vocações não mudam", () => {
  assert.deepEqual([KNIGHT, MAGE, ARCHER, DRUID].map(sheet => sheet.outdoorRegenPercent), [0, 0, 0, 25]);
  const rate = DRUID.manaPerSecond(10);
  assert.ok(Math.abs(regenerateMana(0, "druid", 10, 1, undefined, true) - rate * 1.25) < 1e-9, "ao ar livre, 25% a mais");
  assert.ok(Math.abs(regenerateMana(0, "druid", 10, 1) - rate) < 1e-9, "sem o aviso de ar livre, como sempre"); assert.ok(Math.abs(regenerateMana(0, "druid", 10, 1, undefined, false) - rate) < 1e-9);
  assert.ok(Math.abs(regenerateMana(0, "druid", 10, 1, { mana: 0, regen: 100, damage: 0 }, true) - rate * 2 * 1.25) < 1e-9, "soma-se à recarga das roupas, multiplicando");
  assert.equal(regenerateMana(0, "mage", 10, 1, undefined, true), MAGE.manaPerSecond(10), "o Mago não ganha nada ao ar livre");
  assert.equal(regenerateMana(0, "knight", 10, 100, undefined, true), 0);
  const outside = new OfflineSimulation(SEED, undefined, "druid"), inside = new OfflineSimulation(SEED, undefined, "druid");
  outside.spendMana(50); inside.spendMana(50);
  for (let i = 0; i < 60; i++) { outside.update(DT, STILL, false); inside.advanceClock(DT); }
  assert.ok(Math.abs(outside.mana / inside.mana - 1.25) < 0.02, `no mundo: fora da caverna ${outside.mana.toFixed(2)} contra ${inside.mana.toFixed(2)} dentro`);
});

test("a ligação: a simulação, a caverna e o jogo usam a arma de conjurar; o desenho da magia lê a tabela comum", () => {
  const sim = read("src/engine/OfflineSimulation.ts"), cave = read("src/game/modes/caveMode.ts"), game = read("src/game/Game.ts");
  assert.match(sim, /get equippedCaster\(\): CasterId \{ return this\.heroClass === "druid" \? this\.equippedCrook : this\.equippedStaff; \}/);
  assert.match(sim, /this\.player\.startCast\(this\.equippedCaster, cost =>/); assert.match(sim, /const staff = CASTERS\[this\.equippedCaster\], reach = spellReach\(this\.equippedCaster\);/);
  assert.match(sim, /this\.regenerateMana\(dt, true\);/); assert.match(sim, /this\.regenerateMana\(Math\.min\(dt, 0\.1\), false\);/);
  assert.match(cave, /staff: host\.sim\.equippedCaster, spend/); assert.match(game, /CASTERS\[this\.sim\.equippedCaster\]\.manaCost/);
  for (const file of ["src/render/spells/bolt.ts", "src/render/spells/burst.ts", "src/render/spells/SpellBolts.ts"]) { const text = read(file); assert.match(text, /from "\.\.\/\.\.\/engine\/character\/Casters\.ts"/, file); assert.equal(/STAVES\[/.test(text), false, file + " não lê só os cajados"); }
  assert.equal(/STAVES\[/.test(read("src/engine/combat/SpellCombat.ts")), false); assert.equal(/STAVES\[/.test(read("src/actors/Player.ts")), false);
});
