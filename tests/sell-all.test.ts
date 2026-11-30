import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { planSellAll } from "../src/engine/character/trade/sellAll.ts";
import { Inventory } from "../src/engine/character/Inventory.ts";
import { MAX_COINS, materialSalePrice } from "../src/engine/character/coins/index.ts";
import { SOUTH_RARE_LOOT } from "../src/monsters/rareLoot.ts";
import { OfflineSimulation } from "../src/engine/OfflineSimulation.ts";
import { NPCS } from "../src/world/npcs.ts";
import { sellAllMaterials, type ShopContext } from "../src/game/actions/shopActions.ts";
import { soldAllMessage } from "../src/game/messages/bulkTradeMessages.ts";

const read = (path: string): string => readFileSync(path, "utf8");
const FANG = SOUTH_RARE_LOOT["dune-rat"].name, PEARL = SOUTH_RARE_LOOT["carrion-sandworm"].name, RAT = "Rabo de Rato";
const fangPrice = materialSalePrice(FANG)!, pearlPrice = materialSalePrice(PEARL)!, ratPrice = materialSalePrice(RAT)!;

test("plano de vender tudo: só entra o que esta banca compra, com o total de itens, de tipos e de moedas", () => {
  const plan = planSellAll({ [FANG]: 2, [PEARL]: 1, [RAT]: 5 }, "bazaar");
  assert.deepEqual(plan.lines, [{ name: PEARL, quantity: 1, price: pearlPrice }, { name: FANG, quantity: 2, price: fangPrice }], "o mais caro primeiro");
  assert.equal(plan.items, 3);
  assert.equal(plan.kinds, 2);
  assert.equal(plan.coins, pearlPrice + 2 * fangPrice);
  const ossuary = planSellAll({ [FANG]: 2, [RAT]: 5 }, "ossuary");
  assert.deepEqual(ossuary.lines, [{ name: RAT, quantity: 5, price: ratPrice }]);
  assert.equal(ossuary.coins, 5 * ratPrice);
});
test("plano de vender tudo: material desconhecido, zero, fração, negativo e NaN não entram", () => {
  const plan = planSellAll({ "Item inventado": 4, [RAT]: 0, [FANG]: 1.5, [PEARL]: -2, "Rabo de Rato ": 3 }, "ossuary");
  assert.deepEqual(plan, { lines: [], items: 0, kinds: 0, coins: 0 });
  assert.deepEqual(planSellAll({ [RAT]: Number.NaN }, "ossuary").lines, []);
  assert.equal(planSellAll({}, "bazaar").items, 0);
});
test("plano de vender tudo: preços iguais ficam em ordem alfabética e o mais caro vem antes (a lista não pula de lugar)", () => {
  assert.equal(materialSalePrice("Dente de Roedor"), materialSalePrice("Guano Seco"), "o teste precisa de dois materiais de mesmo preço");
  const equal = planSellAll({ "Guano Seco": 1, "Dente de Roedor": 1 }, "ossuary");
  assert.deepEqual(equal.lines.map(line => line.name), ["Dente de Roedor", "Guano Seco"]);
  const mixed = planSellAll({ "Guano Seco": 1, "Seiva Escura": 1, "Dente de Roedor": 1 }, "ossuary");
  assert.deepEqual(mixed.lines.map(line => line.name), ["Seiva Escura", "Dente de Roedor", "Guano Seco"], "3 de Seiva Escura vem antes dos de 2");
});

test("bolsa: vender tudo paga o total, tira só o que esta banca compra e deixa o resto", () => {
  const bag = new Inventory({ gel: 0, potion: 0, questRewardClaimed: false, coins: 7, materials: { [FANG]: 2, [PEARL]: 1, [RAT]: 5 } });
  const sale = bag.sellAllMaterials("bazaar");
  assert.deepEqual(sale, { result: "sold", coins: pearlPrice + 2 * fangPrice, items: 3, kinds: 2 });
  assert.equal(bag.coins, 7 + pearlPrice + 2 * fangPrice);
  assert.deepEqual(bag.materials, { [RAT]: 5 }, "o saque comum ficou, o Bazar não o compra");
  assert.deepEqual(bag.sellAllMaterials("bazaar"), { result: "no-material", coins: 0, items: 0, kinds: 0 }, "acabou");
  assert.equal(bag.sellAllMaterials("ossuary").result, "sold");
  assert.deepEqual(bag.materials, {});
});
test("bolsa: carteira cheia não vende nada (atômico) e o total que cabe vende", () => {
  const total = pearlPrice + 2 * fangPrice;
  const full = new Inventory({ gel: 0, potion: 0, questRewardClaimed: false, coins: MAX_COINS - total + 1, materials: { [FANG]: 2, [PEARL]: 1 } });
  assert.deepEqual(full.sellAllMaterials("bazaar"), { result: "wallet-full", coins: 0, items: 0, kinds: 0 });
  assert.equal(full.coins, MAX_COINS - total + 1);
  assert.deepEqual(full.materials, { [FANG]: 2, [PEARL]: 1 }, "nada saiu");
  const fits = new Inventory({ gel: 0, potion: 0, questRewardClaimed: false, coins: MAX_COINS - total, materials: { [FANG]: 2, [PEARL]: 1 } });
  assert.equal(fits.sellAllMaterials("bazaar").result, "sold", "cabe exatamente");
  assert.equal(fits.coins, MAX_COINS);
});

function world(): { sim: OfflineSimulation; context: ShopContext; goTo: (id: string) => void } {
  const sim = new OfflineSimulation(842136);
  for (const name of [FANG, FANG, RAT, RAT, RAT]) sim.inventory.addMaterial(name);
  const context: ShopContext = { sim, hero: sim.player, inInterior: false, menuOpen: true, caveHeroDown: false };
  return { sim, context, goTo: id => { const n = NPCS.find(x => x.id === id)!; sim.player.x = n.x; sim.player.y = n.y; } };
}
test("vender tudo só vale ao lado do comprador certo, com o diálogo aberto, fora de interior e vivo", () => {
  const w = world();
  assert.equal(sellAllMaterials(w.context, "bazaar").changed, false, "longe de Zinha");
  w.goTo("south-marn");
  assert.equal(sellAllMaterials(w.context, "bazaar").changed, false, "Marn não é o Bazar");
  w.goTo("south-zinha");
  assert.equal(sellAllMaterials({ ...w.context, menuOpen: false }, "bazaar").changed, false, "menu fechado");
  assert.equal(sellAllMaterials({ ...w.context, inInterior: true }, "bazaar").changed, false, "em interior");
  assert.equal(sellAllMaterials(w.context, "ossuary").changed, false, "Zinha não é o Ossuário");
  assert.equal(w.sim.inventory.coins, 0, "as recusas não pagaram nada");
  const sold = sellAllMaterials(w.context, "bazaar");
  assert.deepEqual(sold, { message: soldAllMessage({ items: 2, kinds: 1, paid: "2 Cripta Coin e 30 Terrania Gold" }), changed: true });
  assert.equal(w.sim.inventory.coins, 2 * fangPrice);
  assert.equal(sellAllMaterials(w.context, "bazaar").changed, false, "nada mais a vender");
});
test("mensagem: conta itens e tipos no singular e no plural", () => {
  assert.equal(soldAllMessage({ items: 23, kinds: 5, paid: "4 Cripta Coin" }), "Vendeu tudo: 23 itens (5 tipos) por 4 Cripta Coin.");
  assert.equal(soldAllMessage({ items: 1, kinds: 1, paid: "9 Terrania Gold" }), "Vendeu tudo: 1 item (1 tipo) por 9 Terrania Gold.");
});

test("a ligação: o botão mostra o total, pede confirmação e só então vende; o motor recebe a banca", () => {
  const page = read("src/app/game-page.html"), service = read("src/app/hud.service.ts"), game = read("src/game/Game.ts"), ui = read("src/ui/GameUi.ts");
  assert.match(page, /@if \(sellAll\.items > 0\) \{\s*\n\s*@if \(hud\.sellAllPending\(\) === offer\.item\) \{/);
  assert.match(page, /id="sellAllConfirm"[^>]*>Vender tudo o que esta banca compra: \{\{ sellAll\.items \}\}[\s\S]*?Isso inclui o que você guarda para preparar elixires\./);
  assert.match(page, /id="sellAllYes"[^>]*\(click\)="hud\.confirmSellAll\(offer\.item\)">Sim, vender tudo por/);
  assert.match(page, /id="sellAllNo"[^>]*\(click\)="hud\.cancelSellAll\(\)">Não, voltar/);
  assert.match(page, /id="sellAll"[^>]*\(click\)="hud\.askSellAll\(offer\.item\)">Vender tudo: \{\{ sellAll\.items \}\}/);
  assert.match(service, /askSellAll\(market: MarketId\): void \{ this\.sellAllPending\.set\(market\); \}/);
  assert.match(service, /confirmSellAll\(market: MarketId\): void \{\s*\n\s*this\.sellAllPending\.set\(null\);\s*\n\s*this\.npcTradeFeedback\.set\(this\.materialSellAllCallback\(market\)\);/);
  assert.match(service, /this\.npcTradeFeedback\.set\(''\);\s*\n\s*this\.sellAllPending\.set\(null\);/, "abrir outra conversa descarta a confirmação pendente");
  assert.match(game, /this\.hud\.onMaterialSellAll\(market => this\.shop\(context => sellAllMaterials\(context, market\)\)\);/);
  assert.match(ui, /onMaterialSellAll\(callback: \(market: MarketId\) => string\): void;/);
});
