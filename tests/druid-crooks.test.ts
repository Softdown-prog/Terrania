import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OfflineSimulation } from "../src/engine/OfflineSimulation.ts";
import { Inventory, normalizeInventory } from "../src/engine/character/Inventory.ts";
import { CROOKS, CROOK_IDS, DEFAULT_CROOK, crookUnlocked, isCrookId } from "../src/engine/character/Crooks.ts";
import { DEFAULT_CROOK_LOADOUT, equipCrookResult, isDefaultCrookLoadout, normalizeCrookLoadout, sanitizeCrookLoadout } from "../src/engine/character/CrookLoadout.ts";
import { CASTERS } from "../src/engine/character/Casters.ts";
import { STAVES } from "../src/engine/character/Staves.ts";
import { experienceForLevel } from "../src/engine/character/Experience.ts";
import { drawCrook } from "../src/render/crooks/crook.ts";
import { renderHero } from "../src/render/actors.ts";
import { heroClassLook } from "../src/game/heroLook.ts";
import { equipCrook, type ShopContext } from "../src/game/actions/shopActions.ts";
import { INVENTORY_FEEDBACK } from "../src/game/messages/inventoryFeedback.ts";
import { NO_CROOKS_MESSAGE } from "../src/game/messages/classRules.ts";
import { signature, spy } from "./helpers/spyContext.ts";

/** Os bordões do Druida, lote D3a (ADR 0131): a Hera, o Salgueiro e o Musgo, a troca por nível, o save e o desenho de cada um. */
const SEED = 842136;
const read = (path: string): string => readFileSync(path, "utf8");
const druid = (level: number, extra: Record<string, unknown> = {}) => new OfflineSimulation(SEED, { ...new OfflineSimulation(SEED).snapshot(), heroClass: "druid", experience: experienceForLevel(level), ...extra } as never);
const context = (sim: OfflineSimulation, extra: Partial<ShopContext> = {}): ShopContext => ({ sim, hero: sim.player, inInterior: false, menuOpen: false, caveHeroDown: false, ...extra });

test("os três bordões do lote: nível, dano e ritmo do cajado do mesmo nível, 80% da mana, 5 tiles e o efeito natural de cada um", () => {
  assert.deepEqual([...CROOK_IDS], ["branch", "ivy", "willow", "moss"]); assert.equal(DEFAULT_CROOK, "branch");
  const rows = (["ivy", "willow", "moss"] as const).map(id => { const c = CROOKS[id]; return [id, c.name, c.level, c.damage, c.interval, c.windup, c.manaCost, c.range, c.element, JSON.stringify(c.effect)]; });
  assert.deepEqual(rows, [
    ["ivy", "Bordão de Hera", 10, 16, 1.2, 0.14, 14, 5, "nature", JSON.stringify({ kind: "slow", factor: 0.7, seconds: 2 })],
    ["willow", "Bordão de Salgueiro", 15, 21, 1.18, 0.14, 18, 5, "water", JSON.stringify({ kind: "heal", percent: 10 })],
    ["moss", "Bordão de Musgo", 20, 26, 1.15, 0.14, 22, 5, "earth", JSON.stringify({ kind: "slow", factor: 0.55, seconds: 3 })],
  ]);
  for (const [crook, staff] of [["ivy", "breeze"], ["willow", "stone"], ["moss", "tide"]] as const) {
    const c = CROOKS[crook], s = STAVES[staff];
    assert.deepEqual([c.level, c.damage, c.interval, c.windup], [s.level, s.damage, s.interval, s.windup], `${crook} espelha o cajado ${staff}`);
    assert.equal(c.manaCost, Math.round(s.manaCost * 0.8), `${crook}: 80% da mana do cajado`); assert.ok(c.range < s.range);
  }
  const levels = CROOK_IDS.map(id => CROOKS[id].level); assert.deepEqual(levels, [...levels].sort((a, b) => a - b), "em ordem de nível");
  for (const id of CROOK_IDS) { assert.ok(CROOKS[id].windup < CROOKS[id].interval, `${id}: o preparo cabe entre dois tiros`); assert.strictEqual(CASTERS[id], CROOKS[id], id); }
  for (const id of ["ivy", "willow", "moss"]) assert.equal(isCrookId(id), true); assert.equal(isCrookId("Ivy"), false); assert.equal(isCrookId("breeze"), false);
  assert.equal(crookUnlocked("branch", 1), true); assert.equal(crookUnlocked("ivy", 9), false); assert.equal(crookUnlocked("ivy", 10), true); assert.equal(crookUnlocked("willow", 14), false); assert.equal(crookUnlocked("willow", 15), true);
  assert.equal(crookUnlocked("moss", 19), false); assert.equal(crookUnlocked("moss", 20), true); assert.equal(crookUnlocked("moss", 20.5), false);
});

test("cada bordão tem a sua aparência: madeira, folhas e gota próprias, e um enfeite que só ele tem", () => {
  const looks = CROOK_IDS.map(id => JSON.stringify(CROOKS[id].visual)); assert.equal(new Set(looks).size, CROOK_IDS.length);
  assert.equal(new Set(CROOK_IDS.map(id => CROOKS[id].visual.shaft.mid)).size, CROOK_IDS.length, "madeira diferente em cada um");
  assert.equal(new Set(CROOK_IDS.map(id => CROOKS[id].visual.gem.mid)).size, CROOK_IDS.length, "gota diferente em cada um");
  assert.deepEqual(CROOK_IDS.map(id => CROOKS[id].visual.adorn), ["none", "ivy", "willow", "moss"]);
  for (const id of CROOK_IDS) for (const key of ["light", "mid", "dark"] as const) { assert.match(CROOKS[id].visual.shaft[key], /^#[0-9a-f]{6}$/, `${id} madeira ${key}`); assert.match(CROOKS[id].visual.gem[key], /^#[0-9a-f]{6}$/, `${id} gota ${key}`); }
  const sig = (id: (typeof CROOK_IDS)[number]): string => signature(c => drawCrook(c, id, 0, t => t, 0));
  assert.equal(new Set(CROOK_IDS.map(sig)).size, CROOK_IDS.length, "os quatro desenhos são diferentes");
  const fills = (id: (typeof CROOK_IDS)[number]): number => spy(c => drawCrook(c, id, 0, t => t, 0)).calls.fill ?? 0;
  const strokes = (id: (typeof CROOK_IDS)[number]): number => spy(c => drawCrook(c, id, 0, t => t, 0)).calls.stroke ?? 0;
  assert.ok(strokes("ivy") > strokes("branch"), "a hera traça o cipó que sobe"); assert.ok(strokes("willow") - strokes("branch") >= 4, "o salgueiro traça os quatro ramos que caem");
  assert.ok(fills("moss") > fills("branch"), "o musgo pinta os tufos");
  for (const id of ["ivy", "willow", "moss"] as const) { const s = spy(c => drawCrook(c, id, 0, t => t, 0)), hex = CROOKS[id].visual.gem.mid; assert.ok(s.raw.some(c => c.toLowerCase() === hex), `${id}: a gota usa a cor da ficha`); }
});

test("o save e a troca de bordão: só valem ids que existem e o nível do Druida; o padrão não vai para o save", () => {
  assert.deepEqual(DEFAULT_CROOK_LOADOUT, { equipped: "branch" }); assert.equal(isDefaultCrookLoadout(DEFAULT_CROOK_LOADOUT), true); assert.equal(isDefaultCrookLoadout({ equipped: "ivy" }), false);
  assert.deepEqual(sanitizeCrookLoadout({ equipped: "ivy" }), { equipped: "ivy" });
  for (const bad of [undefined, null, 4, "ivy", [], {}, { equipped: "lua" }, { equipped: 3 }, { equipped: "breeze" }]) assert.deepEqual(sanitizeCrookLoadout(bad), DEFAULT_CROOK_LOADOUT, JSON.stringify(bad));
  assert.deepEqual(normalizeCrookLoadout({ equipped: "ivy" }, 10), { equipped: "ivy" });
  assert.deepEqual(normalizeCrookLoadout({ equipped: "ivy" }, 9), DEFAULT_CROOK_LOADOUT, "um save com bordão acima do nível volta ao de Galho");
  assert.deepEqual(equipCrookResult(DEFAULT_CROOK_LOADOUT, "ivy", 10), { result: "crook-equipped", loadout: { equipped: "ivy" } });
  assert.deepEqual(equipCrookResult({ equipped: "ivy" }, "ivy", 99), { result: "crook-already-equipped", loadout: { equipped: "ivy" } });
  assert.deepEqual(equipCrookResult(DEFAULT_CROOK_LOADOUT, "ivy", 9), { result: "crook-level-too-low", loadout: DEFAULT_CROOK_LOADOUT });
  for (const bad of [1.5, Number.NaN, -1]) assert.equal(equipCrookResult(DEFAULT_CROOK_LOADOUT, "ivy", bad).result, "crook-level-too-low", String(bad));
  assert.equal(equipCrookResult(DEFAULT_CROOK_LOADOUT, "lua", 100).result, "crook-unknown"); assert.equal(equipCrookResult(DEFAULT_CROOK_LOADOUT, undefined, 100).result, "crook-unknown");
});

test("a bolsa do Druida troca de bordão, guarda no save só se difere do padrão e as outras vocações não têm bordão", () => {
  const bag = new Inventory(undefined, 20, "druid");
  assert.equal(bag.crooks.equipped, "branch"); assert.equal("crooks" in bag.snapshot(), false, "o padrão não vai para o save");
  assert.equal(bag.equipCrook("moss", 20), "crook-equipped"); assert.equal(bag.crooks.equipped, "moss"); assert.deepEqual(bag.snapshot().crooks, { equipped: "moss" });
  assert.equal(bag.equipCrook("moss", 20), "crook-already-equipped"); assert.equal(bag.equipCrook("willow", 14), "crook-level-too-low"); assert.equal(bag.crooks.equipped, "moss", "recusa não muda nada");
  assert.equal(new Inventory(bag.snapshot(), 20, "druid").crooks.equipped, "moss", "o save volta igual");
  assert.equal(new Inventory(bag.snapshot(), 19, "druid").crooks.equipped, "branch", "abaixo do nível do bordão, o de Galho");
  assert.equal(bag.equipCrook("branch", 20), "crook-equipped"); assert.equal("crooks" in bag.snapshot(), false, "voltar ao de Galho tira do save");
  for (const heroClass of ["knight", "mage", "archer"] as const) {
    const other = new Inventory({ gel: 0, potion: 0, questRewardClaimed: false, crooks: { equipped: "moss" } } as never, 50, heroClass);
    assert.equal(other.crooks.equipped, "branch", heroClass); assert.equal(other.equipCrook("ivy", 50), "crook-unknown", heroClass); assert.equal("crooks" in other.snapshot(), false, heroClass);
  }
  assert.deepEqual(normalizeInventory({ gel: 0, potion: 0, questRewardClaimed: false, crooks: { equipped: "ivy" } }).crooks, { equipped: "ivy" });
  assert.equal("crooks" in normalizeInventory({ gel: 1, crooks: { equipped: "branch" } }), false); assert.equal("crooks" in normalizeInventory({ gel: 1, crooks: { equipped: "xx" } }), false);
});

test("o mundo: o bordão em mãos vem da bolsa e é a arma de conjurar (mana, alcance e magia); o save do mundo volta com ele", () => {
  const sim = druid(20);
  assert.equal(sim.equippedCrook, "branch"); assert.equal(sim.equippedCaster, "branch");
  sim.inventory.equipCrook("moss", 20);
  assert.equal(sim.equippedCrook, "moss"); assert.equal(sim.equippedCaster, "moss"); assert.equal(CASTERS[sim.equippedCaster].manaCost, 22);
  const back = druid(20, { inventory: JSON.parse(JSON.stringify(sim.snapshot().inventory)) }); assert.equal(back.equippedCrook, "moss", "o save de nível 20 volta com o bordão");
  assert.equal(druid(5, { inventory: { gel: 0, potion: 0, questRewardClaimed: false, crooks: { equipped: "moss" } } }).equippedCrook, "branch", "o de nível 5 não");
  const mage = new OfflineSimulation(SEED, undefined, "mage"); assert.equal(mage.equippedCaster, mage.equippedStaff, "o Mago segue com o cajado");
});

test("a troca de bordão pela tela: só o Druida, vivo, no nível do bordão; as respostas são as da tabela de mensagens", () => {
  const sim = druid(10);
  assert.deepEqual(equipCrook(context(sim), "ivy"), { message: INVENTORY_FEEDBACK["crook-equipped"], changed: true }); assert.equal(sim.equippedCrook, "ivy");
  assert.deepEqual(equipCrook(context(sim), "ivy"), { message: INVENTORY_FEEDBACK["crook-already-equipped"], changed: false });
  assert.deepEqual(equipCrook(context(sim), "willow"), { message: INVENTORY_FEEDBACK["crook-level-too-low"], changed: false }); assert.equal(sim.equippedCrook, "ivy");
  assert.deepEqual(equipCrook(context(sim, { menuOpen: true, inInterior: true }), "branch"), { message: INVENTORY_FEEDBACK["crook-equipped"], changed: true }, "vale em qualquer lugar");
  for (const heroClass of ["knight", "mage", "archer"] as const) { const other = new OfflineSimulation(SEED, { ...new OfflineSimulation(SEED).snapshot(), heroClass, experience: experienceForLevel(50) }); assert.deepEqual(equipCrook(context(other), "ivy"), { message: NO_CROOKS_MESSAGE, changed: false }, heroClass); }
  const dead = druid(50); dead.player.hp = 0;
  assert.deepEqual(equipCrook(context(dead), "ivy"), { message: INVENTORY_FEEDBACK.unavailable, changed: false }); assert.equal(dead.equippedCrook, "branch", "caído não troca de bordão");
  assert.match(NO_CROOKS_MESSAGE, /^Bordões são para o Druida/); assert.equal(INVENTORY_FEEDBACK["crook-unknown"], "Esse bordão não existe.");
});

test("o desenho no mundo segue a arma da simulação: o bordão do Druida e o arco do Arqueiro (que antes era sempre o de Caça)", () => {
  const sim = druid(20); sim.inventory.equipCrook("moss", 20);
  assert.deepEqual(heroClassLook(sim), { heroClass: "druid", equippedStaff: "apprentice", equippedBow: "hunting", equippedCrook: "moss" });
  const POSE = { faceX: 1, faceY: 0, walkTime: 0, attackTime: 0, attackWeapon: "starter", equippedWeapon: "starter", vx: 0, vy: 0, id: "look" };
  const hero = (extra: Record<string, unknown>): string => signature(c => renderHero(c, { ...POSE, ...extra } as never, 3, 4, 1.2));
  assert.notEqual(hero({ heroClass: "druid", equippedCrook: "branch" }), hero({ heroClass: "druid", equippedCrook: "moss" }), "outro bordão, outro desenho na mão");
  assert.equal(hero({ heroClass: "druid" }), hero({ heroClass: "druid", equippedCrook: "branch" }), "sem bordão dito, é o de Galho");
  assert.notEqual(hero({ heroClass: "archer", equippedBow: "hunting" }), hero({ heroClass: "archer", equippedBow: "yew" }), "outro arco, outro desenho na mão");
  const archerSim = new OfflineSimulation(SEED, { ...new OfflineSimulation(SEED).snapshot(), heroClass: "archer", experience: experienceForLevel(15) } as never); archerSim.inventory.equipBow("yew", 15);
  assert.equal(heroClassLook(archerSim).equippedBow, "yew", "o mundo diz ao desenho qual é o arco em mãos");
  for (const file of ["src/game/modes/surfaceMode.ts", "src/game/modes/caveMode.ts", "src/game/modes/interiorMode.ts"]) assert.match(read(file), /heroClassLook\(host\.sim\)/, file + " usa a mesma conta");
  assert.match(read("src/app/game-page.component.ts"), /equippedStaff: this\.hud\.staff\(\), equippedBow: this\.hud\.bow\(\), equippedCrook: this\.hud\.crook\(\),/, "a prévia do inventário também");
});

test("a ligação: o jogo diz o bordão ao HUD e a troca volta pelo mesmo caminho dos arcos", () => {
  const game = read("src/game/Game.ts"), service = read("src/app/hud.service.ts"), ui = read("src/ui/GameUi.ts");
  assert.match(game, /equippedCrook: this\.sim\.equippedCrook,/); assert.match(game, /this\.hud\.onCrookEquip\(crook => this\.shop\(context => equipCrook\(context, crook\)\)\);/);
  assert.match(service, /this\.crook\.set\(hero\.equippedCrook\);/); assert.match(service, /equipCrook\(crook: CrookId\): void \{ this\.inventoryFeedback\.set\(this\.crookEquipCallback\(crook\)\); \}/);
  assert.match(ui, /readonly equippedCrook: CrookId;/); assert.match(ui, /onCrookEquip\(callback: \(crook: CrookId\) => string\): void;/);
  const icons = read("src/app/item-icon.component.ts"); for (const id of ["ivy", "willow", "moss"]) { assert.match(icons, new RegExp(`\\| 'crook-${id}'`)); assert.match(icons, new RegExp(`@case \\('crook-${id}'\\) \\{`)); }
});
