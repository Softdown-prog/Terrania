import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OfflineSimulation } from "../src/engine/OfflineSimulation.ts";
import { Inventory, normalizeInventory } from "../src/engine/character/Inventory.ts";
import { ARCHER_STARTING_GEAR, DRUID_STARTING_GEAR, GEAR, MAGE_STARTING_GEAR, gearForClass, gearHeroClass, gearIdsFor, gearLevel, gearSetName, startingGearFor } from "../src/engine/character/Equipment.ts";
import { RABBIT_GEAR } from "../src/engine/character/druid/gear/rabbit/index.ts";
import { DRUID } from "../src/engine/character/classes/index.ts";
import { equipGear } from "../src/game/actions/shopActions.ts";
import type { ShopContext } from "../src/game/actions/shopContext.ts";
import { WRONG_GEAR_CLASS_MESSAGE } from "../src/game/messages/classRules.ts";
import { INVENTORY_FEEDBACK } from "../src/game/messages/inventoryFeedback.ts";

/** As roupas do Druida, lote D2b (ADR 0130): o conjunto Coelho (sete peças) que o Druida veste ao nascer, a regra de vocação nos dois sentidos e o save. */
const SEED = 842136;
const read = (path: string): string => readFileSync(path, "utf8");
const context = (sim: OfflineSimulation): ShopContext => ({ sim, hero: sim.player, inInterior: false, menuOpen: true, caveHeroDown: false } as unknown as ShopContext);
const IDS = ["rabbit-headdress", "rabbit-vest", "rabbit-trousers", "rabbit-boots", "rabbit-paw-totem", "bone-ring", "rabbit-fang-necklace"] as const;
const druid = (gear?: Record<string, string>) => new Inventory(gear === undefined ? undefined : { gear } as never, 1, "druid");

test("o conjunto Coelho: sete peças, uma por espaço, só do Druida, do nível 1, com a defesa e os nomes da lista", () => {
  assert.deepEqual(Object.keys(RABBIT_GEAR), [...IDS]);
  assert.deepEqual(IDS.map(id => GEAR[id].slot), ["head", "chest", "legs", "feet", "shield", "ring", "neck"]);
  assert.deepEqual(IDS.map(id => GEAR[id].name), ["Cocar de Coelho", "Peitoral de Pele de Coelho", "Calça de Pele de Coelho", "Botas de Pele de Coelho", "Totem de Pata de Coelho", "Anel de Osso", "Colar de Dente de Coelho"]);
  assert.deepEqual(IDS.map(id => GEAR[id].defense), [1, 1, 1, 0, 0, 0, 0], "cocar, peitoral e calça dão 1 de defesa cada");
  for (const id of IDS) { assert.equal(gearHeroClass(id), "druid", id); assert.equal(gearSetName(id), "Coelho", id); assert.equal(gearLevel(id), 1, id); assert.equal("bonus" in GEAR[id], false, id + ": o conjunto inicial não dá bônus"); }
  assert.deepEqual(gearIdsFor("druid"), [...IDS]); for (const id of IDS) assert.ok(DRUID.equipmentSlots.includes(GEAR[id].slot), id + " tem espaço");
  for (const other of ["mage", "knight", "archer"] as const) assert.deepEqual(gearIdsFor(other).filter(id => (IDS as readonly string[]).includes(id)), [], other);
  assert.equal(DRUID.slotLabels.shield, "Totem de mão", "o totem ocupa o espaço do escudo");
});

test("o que cada vocação veste ao nascer: o Druida o Coelho, o Arqueiro o Couro Cru, o Mago o Aprendiz, o Cavaleiro nada", () => {
  assert.deepEqual(DRUID_STARTING_GEAR, { head: "rabbit-headdress", chest: "rabbit-vest", legs: "rabbit-trousers", feet: "rabbit-boots", shield: "rabbit-paw-totem", ring: "bone-ring", neck: "rabbit-fang-necklace" });
  assert.strictEqual(startingGearFor("druid"), DRUID_STARTING_GEAR); assert.strictEqual(startingGearFor("archer"), ARCHER_STARTING_GEAR); assert.strictEqual(startingGearFor("mage"), MAGE_STARTING_GEAR); assert.equal(startingGearFor("knight"), undefined);
  assert.deepEqual(druid().gear, DRUID_STARTING_GEAR); assert.equal(druid().defense, 3);
  assert.deepEqual(new Inventory(undefined, 1, "knight").gear, {});
});

test("a vocação vale nos dois sentidos: o Druida não veste peças das outras, e elas não vestem a pele", () => {
  assert.deepEqual(druid({ head: "trail-helm", chest: "rabbit-vest", legs: "leather-trousers", feet: "apprentice-boots" }).gear, { chest: "rabbit-vest" }, "só fica a peça dele");
  for (const other of ["knight", "mage", "archer"] as const) {
    assert.deepEqual(new Inventory({ gear: { head: "rabbit-headdress", chest: "rabbit-vest" } } as never, 1, other).gear, {}, other + " não veste pele");
    assert.equal(new Inventory(undefined, 1, other).equipGear("head", "rabbit-headdress", 99), "gear-wrong-class", other);
  }
  assert.deepEqual(gearForClass({ head: "trail-helm", legs: "rabbit-trousers" }, "druid"), { legs: "rabbit-trousers" });
  const bag = druid();
  for (const id of ["trail-helm", "apprentice-hat", "leather-hood"] as const) assert.equal(bag.equipGear("head", id, 99), "gear-wrong-class", id);
  assert.deepEqual(bag.gear, DRUID_STARTING_GEAR, "as tentativas inválidas não mudaram nada");
});

test("tirar e vestir: espaço certo, o save lembra o registro vazio (quem tirou tudo não volta a nascer vestido) e a defesa acompanha", () => {
  const bag = druid();
  assert.equal(bag.equipGear("feet", "rabbit-headdress", 99), "wrong-slot", "o cocar não vai nas botas"); assert.equal(bag.equipGear("head", "rabbit-headdress", 99), "gear-unchanged");
  for (const id of IDS) assert.equal(bag.equipGear(GEAR[id].slot, null, 99), "gear-removed", id);
  assert.deepEqual(bag.gear, {}); assert.equal(bag.defense, 0);
  const snapshot = JSON.parse(JSON.stringify(bag.snapshot())) as { gear?: unknown }; assert.deepEqual(snapshot.gear, {}, "o save guarda o registro vazio");
  assert.deepEqual(new Inventory(snapshot, 1, "druid").gear, {}, "e ao recarregar continua sem nada");
  assert.deepEqual(normalizeInventory({ gear: {} }).gear, {});
  for (const junk of [[], null, "x", 3]) assert.deepEqual(new Inventory({ gear: junk }, 1, "druid").gear, DRUID_STARTING_GEAR, "registro inválido não vale: o Druida nasce vestido " + JSON.stringify(junk));
  assert.equal(bag.equipGear("chest", "rabbit-vest", 1), "gear-equipped"); assert.equal(bag.defense, 1);
  assert.deepEqual(new Inventory(JSON.parse(JSON.stringify(bag.snapshot())), 1, "druid").gear, { chest: "rabbit-vest" }, "o save volta como foi");
  assert.deepEqual(new Inventory(JSON.parse(JSON.stringify(druid().snapshot())), 1, "druid").gear, DRUID_STARTING_GEAR);
});

test("no mundo: o Druida tem 3 de defesa, tira e veste pelo jogo, e as outras vocações continuam como eram", () => {
  const sim = new OfflineSimulation(SEED, undefined, "druid");
  assert.deepEqual(sim.inventory.gear, DRUID_STARTING_GEAR); assert.equal(sim.inventory.defense, 3);
  assert.deepEqual(equipGear(context(sim), "head", null), { message: INVENTORY_FEEDBACK["gear-removed"], changed: true }); assert.equal(sim.inventory.defense, 2);
  assert.deepEqual(equipGear(context(sim), "head", "rabbit-headdress"), { message: INVENTORY_FEEDBACK["gear-equipped"], changed: true }); assert.equal(sim.inventory.defense, 3);
  for (const id of ["trail-helm", "apprentice-hat", "leather-hood"] as const) assert.deepEqual(equipGear(context(sim), "head", id), { message: WRONG_GEAR_CLASS_MESSAGE, changed: false }, id);
  assert.deepEqual(equipGear(context(new OfflineSimulation(SEED)), "head", "rabbit-headdress"), { message: WRONG_GEAR_CLASS_MESSAGE, changed: false });
  assert.deepEqual(equipGear(context(new OfflineSimulation(SEED, undefined, "mage")), "head", "rabbit-headdress"), { message: WRONG_GEAR_CLASS_MESSAGE, changed: false });
  const dead = new OfflineSimulation(SEED, undefined, "druid"); dead.player.hp = 0;
  assert.equal(equipGear(context(dead), "head", null).changed, false, "herói caído não troca de roupa");
  assert.equal(new OfflineSimulation(SEED, JSON.parse(JSON.stringify(sim.snapshot()))).inventory.defense, 3, "o save do mundo volta com a defesa");
});

test("os ícones: cinco desenhos do Druida no componente, ligados por espaço, e o Druida aparece como jogável na tela de escolha", () => {
  const icons = read("src/app/item-icon.component.ts");
  assert.match(icons, /\| 'druid-headdress' \| 'druid-vest' \| 'druid-trousers' \| 'druid-boots' \| 'druid-totem'/);
  assert.match(icons, /\.\.\.SLOT_ICONS, head: 'druid-headdress', chest: 'druid-vest', legs: 'druid-trousers', feet: 'druid-boots', shield: 'druid-totem',/);
  assert.match(icons, /\{ mage: MAGE_SLOT_ICONS, archer: ARCHER_SLOT_ICONS, druid: DRUID_SLOT_ICONS \};/);
  for (const id of ["headdress", "vest", "trousers", "boots", "totem"]) assert.match(icons, new RegExp(`@case \\('druid-${id}'\\) \\{`));
  assert.equal(DRUID.playable, true, "o Druida foi liberado (ADR 0130)");
});
