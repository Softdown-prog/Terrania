import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OfflineSimulation } from "../src/engine/OfflineSimulation.ts";
import { Inventory } from "../src/engine/character/Inventory.ts";
import { DRUID, HERO_CLASS_IDS, heroClassSheet } from "../src/engine/character/classes/index.ts";
import { CROOKS, CROOK_IDS } from "../src/engine/character/Crooks.ts";
import { DRUID_STARTING_GEAR, GEAR, gearIdsFor } from "../src/engine/character/Equipment.ts";
import { buyArrows, buyStaff, buySword, equipBow, equipGear, equipStaff, equipWeapon } from "../src/game/actions/shopActions.ts";
import type { ShopContext } from "../src/game/actions/shopContext.ts";
import { INVENTORY_FEEDBACK } from "../src/game/messages/inventoryFeedback.ts";
import { NO_BOWS_MESSAGE, NO_STAVES_MESSAGE, NO_SWORDS_MESSAGE, WRONG_GEAR_CLASS_MESSAGE } from "../src/game/messages/classRules.ts";

/** O inventário do Druida (ADR 0128, lote D1c): o espaço Bordão com o Bordão de Galho, as regras de vocação (nada de espada, cajado, arco nem flecha) e as mensagens das quatro vocações. */
const SEED = 842136;
const read = (path: string): string => readFileSync(path, "utf8");
const context = (sim: OfflineSimulation): ShopContext => ({ sim, hero: sim.player, inInterior: false, menuOpen: true, caveHeroDown: false } as unknown as ShopContext);
const druid = () => new OfflineSimulation(SEED, undefined, "druid");

test("o Druida não compra nem equipa espada, cajado, arco ou flecha: cada tentativa recebe a resposta da vocação e nada muda", () => {
  const sim = druid(), before = JSON.stringify(sim.snapshot());
  assert.deepEqual(buySword(context(sim)), { message: NO_SWORDS_MESSAGE, changed: false });
  assert.deepEqual(equipWeapon(context(sim), "forge"), { message: NO_SWORDS_MESSAGE, changed: false });
  assert.deepEqual(buyStaff(context(sim), "breeze"), { message: NO_STAVES_MESSAGE, changed: false });
  assert.deepEqual(equipStaff(context(sim), "apprentice"), { message: NO_STAVES_MESSAGE, changed: false });
  assert.deepEqual(equipBow(context(sim), "horn"), { message: NO_BOWS_MESSAGE, changed: false });
  assert.deepEqual(buyArrows(context(sim), "reed"), { message: INVENTORY_FEEDBACK["arrows-not-archer"], changed: false });
  assert.equal(JSON.stringify(sim.snapshot()), before, "nada foi mexido no save");
});

test("a bolsa do Druida: sem aljava, sem arcos, sem cajados à venda; nasce vestido com o Coelho (ADR 0130) e as peças das outras vocações não servem", () => {
  const bag = new Inventory(undefined, 1, "druid"), snapshot = bag.snapshot() as Record<string, unknown>;
  assert.deepEqual(bag.gear, DRUID_STARTING_GEAR); assert.equal(bag.defense, 3); assert.equal(bag.quiver.counts.reed, 0); assert.equal(bag.bows.equipped, "hunting");
  for (const key of ["quiver", "bows", "staves"]) assert.equal(key in snapshot, false, `o save do Druida novo não tem ${key}`);
  assert.deepEqual(snapshot.gear, DRUID_STARTING_GEAR, "o registro de roupa do Druida é guardado (quem tirar tudo não volta vestido)");
  for (const id of Object.keys(GEAR) as Array<keyof typeof GEAR>) if (!gearIdsFor("druid").includes(id)) assert.equal(bag.equipGear(GEAR[id].slot, id, 99), "gear-wrong-class", String(id));
  const sim = druid();
  assert.deepEqual(equipGear(context(sim), "head", "leather-hood"), { message: WRONG_GEAR_CLASS_MESSAGE, changed: false });
  assert.deepEqual(equipGear(context(sim), "head", "apprentice-hat"), { message: WRONG_GEAR_CLASS_MESSAGE, changed: false });
});

test("as mensagens de vocação falam das quatro vocações, cada uma com a arma dela", () => {
  for (const message of [NO_SWORDS_MESSAGE, NO_STAVES_MESSAGE, NO_BOWS_MESSAGE]) { assert.match(message, /Druida, com bordão/, message); for (const word of ["Cavaleiro", "Mago", "Arqueiro"]) assert.match(message, new RegExp(word), message); }
  assert.match(WRONG_GEAR_CLASS_MESSAGE, /Druida, pele de animais/); assert.equal(INVENTORY_FEEDBACK["gear-wrong-class"], WRONG_GEAR_CLASS_MESSAGE);
  assert.equal(HERO_CLASS_IDS.map(id => heroClassSheet(id).weapon).join(), "sword,staff,bow,crook");
});

test("o ícone do bordão: um por bordão (`crook-<id>`), com o desenho no componente, e o espaço da arma mostra o bordão em mãos", () => {
  const icons = read("src/app/item-icon.component.ts"), service = read("src/app/hud.service.ts");
  assert.match(icons, /\| 'crook-branch'/); assert.match(icons, /@case \('crook-branch'\) \{/);
  assert.match(icons, /export function crookItemIcon\(crook: CrookId\): ItemIconId \{\s*return `crook-\$\{crook\}`;\s*\}/);
  assert.deepEqual(CROOK_IDS.map(id => `crook-${id}`), ["crook-branch", "crook-ivy", "crook-willow", "crook-moss"], "todo bordão do catálogo tem o ícone com o nome previsto");
  assert.match(service, /if \(slot === 'weapon' && this\.weaponKind\(\) === 'crook'\) return crookItemIcon\(this\.crook\(\)\);/);
  assert.match(service, /if \(slot === 'weapon' && this\.weaponKind\(\) === 'crook'\) return CROOKS\[this\.crook\(\)\]\.name;/);
  assert.equal(DRUID.slotLabels.weapon, "Bordão");
});

test("a tela: o painel do espaço da arma do Druida mostra o bordão, os números, o efeito e a lista com um botão desligado, 'Equipado'", () => {
  const page = read("src/app/game-page.html"), service = read("src/app/hud.service.ts"), crook = CROOKS.branch;
  assert.match(page, /@else if \(hud\.selectedSlot\(\) === 'weapon' && hud\.weaponKind\(\) === 'crook'\) \{/);
  assert.match(page, /id="equippedCrookStats">\{\{ crook\.damage \}\} de dano · \{\{ crook\.interval \}\} s entre magias · \{\{ crook\.manaCost \}\} de mana · alcance de \{\{ crook\.range \}\} tiles/);
  assert.match(page, /Bordões do druida · \{\{ hud\.crookIds\.length \}\} de 11\{\{ hud\.crookIds\.length < 11 \? ' · os outros chegam nos próximos lotes' : ' · coleção completa' \}\}/);
  assert.match(page, /\[disabled\]="row\.status !== 'available'"\s*\n\s*\(click\)="hud\.equipCrook\(row\.id\)"/, "o botão do bordão só liga quando ele está liberado (ADR 0131)");
  assert.match(service, /status: id === this\.crook\(\) \? 'equipped' as const : crookUnlocked\(id, level\) \? 'available' as const : 'locked' as const/);
  assert.equal(crook.effect, null); assert.match(service, /readonly crookEffectText = computed\(\(\) => describeStaffEffect\(CROOKS\[this\.crook\(\)\]\.effect\)\);/);
});
