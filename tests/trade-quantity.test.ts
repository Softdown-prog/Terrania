import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FOODS, emptyFoodCounts } from "../src/engine/character/Food.ts";
import {
  foodTotalCost, potionGelCostOf, INITIAL_TRADE_QUANTITY, foodPlanFor, foodQuantityShown, maxFoodQuantity, maxPotionQuantity, potionPlanFor, potionQuantityShown,
  setFoodQuantity, setPotionQuantity, stepFoodQuantity, stepPotionQuantity, type TradeWallet,
} from "../src/app/tradeQuantity.ts";

const read = (path: string): string => readFileSync(path, "utf8");
const apple = FOODS.apple.price;
const wallet = (over: Partial<TradeWallet> = {}): TradeWallet => ({ coins: apple * 20, gel: 14, potions: 0, food: emptyFoodCounts(), ...over });

test("seletor de alimento: começa em 1, sobe e desce de um em um e nunca passa do que dá para comprar", () => {
  const w = wallet();
  assert.equal(foodQuantityShown(INITIAL_TRADE_QUANTITY, w, "apple"), 1);
  let state = stepFoodQuantity(INITIAL_TRADE_QUANTITY, w, "apple", 1);
  assert.equal(foodQuantityShown(state, w, "apple"), 2);
  state = stepFoodQuantity(state, w, "apple", -1);
  state = stepFoodQuantity(state, w, "apple", -1);
  assert.equal(foodQuantityShown(state, w, "apple"), 1, "não desce de 1");
  state = setFoodQuantity(state, w, "apple", 500);
  assert.equal(foodQuantityShown(state, w, "apple"), 20, "não passa do que as moedas pagam");
  assert.equal(foodQuantityShown(setFoodQuantity(state, w, "apple", NaN), w, "apple"), 1, "texto que não é número volta a 1");
});
test("seletor de alimento: 'máx' vai ao máximo possível e cada alimento tem o seu número", () => {
  const w = wallet({ food: { ...emptyFoodCounts(), apple: 90 } });
  const state = maxFoodQuantity(INITIAL_TRADE_QUANTITY, w, "apple");
  assert.equal(foodQuantityShown(state, w, "apple"), 9, "a pilha de 99 limita");
  assert.equal(foodQuantityShown(state, w, "bread"), 1, "o pão não mudou");
  assert.equal(foodPlanFor(w, "apple", 1).max, 9);
});
test("seletor de alimento: o número mostrado acompanha a carteira (gastou, o máximo cai e o número cai junto)", () => {
  const rich = wallet();
  const state = maxFoodQuantity(INITIAL_TRADE_QUANTITY, rich, "apple");
  assert.equal(foodQuantityShown(state, rich, "apple"), 20);
  const spent = wallet({ coins: apple * 3 });
  assert.equal(foodQuantityShown(state, spent, "apple"), 3);
  assert.equal(foodQuantityShown(state, wallet({ coins: 0 }), "apple"), 1, "sem moedas mostra 1, nunca 0");
});
test("seletor de poção: o gel e a pilha decidem o máximo e o botão de máx vai até lá", () => {
  const w = wallet({ gel: 14 });
  assert.equal(potionPlanFor(w, 1).max, 4);
  assert.equal(potionQuantityShown(INITIAL_TRADE_QUANTITY, w), 1);
  const state = maxPotionQuantity(INITIAL_TRADE_QUANTITY, w);
  assert.equal(potionQuantityShown(state, w), 4);
  assert.equal(potionQuantityShown(stepPotionQuantity(state, w, 1), w), 4, "não passa do máximo");
  assert.equal(potionQuantityShown(stepPotionQuantity(state, w, -3), w), 1);
  assert.equal(potionQuantityShown(setPotionQuantity(state, w, 0), w), 1);
  assert.equal(potionQuantityShown(state, wallet({ gel: 2 }), ), 1, "gel que não paga nenhuma poção mostra 1");
  assert.equal(potionPlanFor(wallet({ gel: 99, potions: 98 }), 1).max, 1, "a pilha de poções limita");
});

test("a ligação: a janela da Lina tem o seletor, o 'máx', o 'Trocar tudo' e a sugestão; o motor recebe a quantidade", () => {
  const page = read("src/app/game-page.html"), service = read("src/app/hud.service.ts"), game = read("src/game/Game.ts"), ui = read("src/ui/GameUi.ts");
  assert.match(page, /id="potionSuggestion"[^>]*>Você tem \{\{ hud\.gel\(\) \}\} de gel: dá para trocar por \{\{ potionMax \}\}/);
  assert.match(page, /id="tradeAllPotions" \(click\)="hud\.tradeAllPotions\(\)"/);
  assert.match(page, /\[attr\.id\]="'max-' \+ id"[\s\S]{0,120}?\(click\)="hud\.maxFoodQty\(id\)">máx<\/button>/);
  assert.match(page, /\[attr\.id\]="'buy-' \+ id"[\s\S]*?\[disabled\]="foodMax < 1"[\s\S]*?\(click\)="hud\.tradeFood\(id\)">Comprar \{\{ foodQty \}\} × \{\{ item\.name \}\} · \{\{ hud\.coinText\(hud\.foodTotal\(id\)\) \}\}<\/button>/);
  assert.match(service, /tradeFood\(id: FoodId\): void \{ this\.npcTradeFeedback\.set\(this\.foodTradeCallback\(id, this\.foodQty\(id\)\)\); \}/);
  assert.match(service, /tradePotion\(\): void \{ this\.npcTradeFeedback\.set\(this\.potionTradeCallback\(this\.potionQty\(\)\)\); \}/);
  assert.match(service, /tradeAllPotions\(\): void \{ this\.npcTradeFeedback\.set\(this\.potionTradeCallback\(Math\.max\(1, this\.potionMax\(\)\)\)\); \}/);
  assert.match(game, /this\.hud\.onFoodTrade\(\(id, quantity\) => this\.shop\(context => buyFood\(context, id, quantity\)\)\);/);
  assert.match(game, /this\.hud\.onPotionTrade\(quantity => this\.shop\(context => tradeGelForPotion\(context, quantity\)\)\);/);
  assert.match(ui, /onFoodTrade\(callback: \(id: FoodId, quantity: number\) => string\): void;/);
  assert.match(ui, /onPotionTrade\(callback: \(quantity: number\) => string\): void;/);
});
test("o seletor tem botões do tamanho do toque (44 px) e não herda a largura cheia dos botões da janela", () => {
  const css = read("src/app/styles/trade-quantity.css");
  assert.match(css, /\.trade-qty > \.secondary-button \{[^}]*width: auto;[^}]*margin-top: 0;[^}]*min-width: 44px;[^}]*min-height: 44px;/);
  assert.match(css, /\.trade-qty > input \{[^}]*min-height: 44px;/);
});

test("o seletor de um alimento não apaga o número escolhido dos outros", () => {
  const w = wallet({ coins: 12 * 40 });
  let state = setFoodQuantity(INITIAL_TRADE_QUANTITY, w, "bread", 7);
  state = setFoodQuantity(state, w, "apple", 3);
  assert.equal(foodQuantityShown(state, w, "bread"), 7);
  assert.equal(foodQuantityShown(state, w, "apple"), 3);
});
test("o total mostrado é preço × quantidade (alimento) e 3 de gel por poção (troca)", () => {
  assert.equal(foodTotalCost("apple", 12), 12 * FOODS.apple.price);
  assert.equal(foodTotalCost("meat", 1), FOODS.meat.price);
  assert.equal(potionGelCostOf(4), 12);
  assert.equal(potionGelCostOf(1), 3);
});
test("o seletor só aparece quando há o que escolher (mais de uma unidade possível)", () => {
  const page = read("src/app/game-page.html");
  assert.match(page, /@if \(foodMax > 1\) \{\s*\n\s*<div class="trade-qty" \[attr\.data-qty\]="id">/);
  assert.match(page, /@if \(potionMax > 1\) \{\s*\n\s*<div class="trade-qty" data-qty="potion">/);
  assert.match(page, /@if \(potionMax > 0\) \{\s*\n\s*<p id="potionSuggestion"/);
});
