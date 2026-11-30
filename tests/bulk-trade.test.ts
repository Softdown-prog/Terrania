import test from "node:test";
import assert from "node:assert/strict";
import { clampQuantity, planFoodPurchase, planPotionTrade } from "../src/engine/character/trade/bulkTrade.ts";
import { Inventory, POTION_GEL_PRICE } from "../src/engine/character/Inventory.ts";
import { FOODS } from "../src/engine/character/Food.ts";
import { MAX_STACK } from "../src/engine/Limits.ts";
import { foodBoughtMessage, potionsTradedMessage } from "../src/game/messages/bulkTradeMessages.ts";

const apple = FOODS.apple.price;

test("comprar alimento: o pedido cabe quando as moedas e a pilha deixam", () => {
  assert.deepEqual(planFoodPurchase({ coins: apple * 20, price: apple, owned: 0, quantity: 12 }), { count: 12, cost: 12 * apple, limit: "none", max: 20 });
});
test("comprar alimento: faltou moeda, compra o que paga e diz que foi a moeda", () => {
  assert.deepEqual(planFoodPurchase({ coins: apple * 5 + apple - 1, price: apple, owned: 0, quantity: 12 }), { count: 5, cost: 5 * apple, limit: "coins", max: 5 });
});
test("comprar alimento: a pilha é de 99 e o que sobra de espaço limita (e o aviso é da pilha, não da moeda)", () => {
  assert.deepEqual(planFoodPurchase({ coins: apple * 500, price: apple, owned: 95, quantity: 50 }), { count: 4, cost: 4 * apple, limit: "stack", max: 4 });
  assert.equal(planFoodPurchase({ coins: apple * 500, price: apple, owned: MAX_STACK, quantity: 1 }).max, 0);
});
test("comprar alimento: moeda e pilha limitando juntas culpam a pilha só quando ela é o gargalo", () => {
  // espaço 10, moedas para 3: o gargalo é a moeda
  assert.equal(planFoodPurchase({ coins: apple * 3, price: apple, owned: 89, quantity: 50 }).limit, "coins");
  // espaço 3, moedas para 10: o gargalo é a pilha
  assert.equal(planFoodPurchase({ coins: apple * 10, price: apple, owned: 96, quantity: 50 }).limit, "stack");
  // espaço e moedas iguais: nada a culpar além da pilha cheia
  assert.equal(planFoodPurchase({ coins: apple * 3, price: apple, owned: 96, quantity: 50 }).limit, "stack");
});
test("comprar alimento: entradas estranhas viram 0, nunca negativo nem NaN", () => {
  for (const bad of [NaN, -3, Infinity, 0.9]) assert.equal(planFoodPurchase({ coins: apple * 9, price: apple, owned: 0, quantity: bad }).count, 0, String(bad));
  assert.equal(planFoodPurchase({ coins: NaN, price: apple, owned: 0, quantity: 5 }).max, 0);
  assert.equal(planFoodPurchase({ coins: 100, price: 0, owned: 0, quantity: 5 }).max, 0, "preço zero não vira compra infinita");
  assert.equal(planFoodPurchase({ coins: apple * 9, price: apple, owned: 2.7, quantity: 1 }).max, 9, "pilha fracionada vale a parte inteira");
  assert.equal(planFoodPurchase({ coins: apple * 9 + 0.9, price: apple, owned: 0, quantity: 100 }).max, 9);
});
test("trocar gel: o pedido, o gel e o espaço de poções decidem quantas saem", () => {
  assert.deepEqual(planPotionTrade({ gel: 14, potions: 0, price: 3, quantity: 4 }), { count: 4, gel: 12, limit: "none", max: 4 });
  assert.deepEqual(planPotionTrade({ gel: 14, potions: 0, price: 3, quantity: 9 }), { count: 4, gel: 12, limit: "gel", max: 4 });
  assert.deepEqual(planPotionTrade({ gel: 99, potions: 97, price: 3, quantity: 9 }), { count: 2, gel: 6, limit: "stack", max: 2 });
  assert.equal(planPotionTrade({ gel: 2, potions: 0, price: 3, quantity: 1 }).max, 0, "2 de gel não pagam uma poção de 3");
  assert.equal(planPotionTrade({ gel: 9, potions: 0, price: 0, quantity: 3 }).max, 0);
  assert.equal(planPotionTrade({ gel: 9, potions: 0, price: 3, quantity: NaN }).count, 0);
});
test("o seletor mostra sempre entre 1 e o máximo (1 quando nada dá para comprar)", () => {
  assert.equal(clampQuantity(5, 3), 3);
  assert.equal(clampQuantity(0, 3), 1);
  assert.equal(clampQuantity(-4, 3), 1);
  assert.equal(clampQuantity(NaN, 3), 1);
  assert.equal(clampQuantity(7, 0), 1);
  assert.equal(clampQuantity(2.9, 5), 2);
});

test("bolsa: compra em quantidade paga o total e entrega todas as unidades", () => {
  const bag = new Inventory({ coins: apple * 30 + 5 });
  const buy = bag.buyFoods("apple", 12);
  assert.deepEqual(buy, { result: "food-traded", bought: 12, cost: 12 * apple, limit: "none" });
  assert.equal(bag.food.apple, 12);
  assert.equal(bag.coins, apple * 18 + 5);
});
test("bolsa: pedido maior que as moedas compra o que dá e avisa que foi a moeda", () => {
  const bag = new Inventory({ coins: apple * 4 });
  assert.deepEqual(bag.buyFoods("apple", 10), { result: "food-traded", bought: 4, cost: 4 * apple, limit: "coins" });
  assert.equal(bag.coins, 0);
  assert.equal(bag.buyFoods("apple", 1).result, "insufficient-food-coins", "sem moeda nada muda");
  assert.equal(bag.food.apple, 4);
});
test("bolsa: pilha cheia recusa e pedido grande para na pilha", () => {
  const bag = new Inventory({ coins: apple * 500 });
  assert.equal(bag.buyFoods("apple", 500).bought, MAX_STACK);
  assert.equal(bag.food.apple, MAX_STACK);
  assert.deepEqual(bag.buyFoods("apple", 1), { result: "food-stack-full", bought: 0, cost: 0, limit: "stack" });
  assert.equal(bag.coins, apple * 500 - MAX_STACK * apple, "a recusa não cobrou");
});
test("bolsa: pedido de 0 ou negativo vale 1; o compra de 1 antigo segue igual", () => {
  const bag = new Inventory({ coins: apple * 10 });
  assert.equal(bag.buyFoods("apple", 0).bought, 1);
  assert.equal(bag.buyFoods("apple", -5).bought, 1);
  assert.equal(bag.buyFood("apple"), "food-traded");
  assert.equal(bag.food.apple, 3);
});
test("bolsa: trocar tudo gasta o gel de todas as poções e deixa o resto", () => {
  const bag = new Inventory({ gel: 14 });
  assert.deepEqual(bag.tradeGelForPotions(99), { result: "traded", traded: 4, gel: 12, limit: "gel" });
  assert.equal(bag.gel, 2);
  assert.equal(bag.potion, 4);
  assert.equal(bag.tradeGelForPotions(1).result, "insufficient-gel");
});
test("bolsa: troca em quantidade para na pilha de poções", () => {
  const bag = new Inventory({ gel: 60, potion: 97 });
  assert.deepEqual(bag.tradeGelForPotions(10), { result: "traded", traded: 2, gel: 2 * POTION_GEL_PRICE, limit: "stack" });
  assert.equal(bag.potion, MAX_STACK);
  assert.equal(bag.gel, 60 - 2 * POTION_GEL_PRICE);
  assert.equal(bag.tradeGelForPotions(1).result, "potions-full");
});

test("mensagens: cada clique conta quanto veio e quanto o herói tem; avisa o porquê quando veio menos", () => {
  assert.equal(foodBoughtMessage({ name: "Maçã", bought: 1, owned: 8, wanted: 1, limit: "none" }), "Lina entregou Maçã (você tem 8).");
  assert.equal(foodBoughtMessage({ name: "Maçã", bought: 12, owned: 20, wanted: 12, limit: "none" }), "Lina entregou 12 × Maçã (você tem 20).");
  assert.equal(foodBoughtMessage({ name: "Pão", bought: 5, owned: 5, wanted: 12, limit: "coins" }), "Lina entregou 5 × Pão (você tem 5). Você pediu 12, mas faltaram moedas.");
  assert.match(foodBoughtMessage({ name: "Pão", bought: 4, owned: 99, wanted: 9, limit: "stack" }), /a pilha ficou cheia/);
  assert.equal(potionsTradedMessage({ traded: 4, gel: 12, potions: 7, gelLeft: 2, wanted: 4, limit: "none" }), "Lina trocou 12 de gel por 4 poções de cura (você tem 7 poções e 2 de gel).");
  assert.match(potionsTradedMessage({ traded: 1, gel: 3, potions: 1, gelLeft: 0, wanted: 1, limit: "none" }), /por 1 poção de cura/);
  assert.match(potionsTradedMessage({ traded: 2, gel: 6, potions: 9, gelLeft: 1, wanted: 5, limit: "gel" }), /Você pediu 5, mas faltou gel\./);
});

test("trocar gel: gel e espaço iguais culpam a pilha, como na compra de alimento", () => {
  assert.equal(planPotionTrade({ gel: 9, potions: 96, price: 3, quantity: 50 }).limit, "stack");
  assert.equal(planPotionTrade({ gel: 9, potions: 90, price: 3, quantity: 50 }).limit, "gel");
});
test("bolsa: a troca em quantidade com pedido de 0 ou negativo vale 1 poção (nunca 'trocou' sem entregar nada)", () => {
  const bag = new Inventory({ gel: 30 });
  assert.equal(bag.tradeGelForPotions(0).traded, 1);
  assert.equal(bag.tradeGelForPotions(-7).traded, 1);
  assert.equal(bag.potion, 2);
  assert.equal(bag.gel, 30 - 2 * POTION_GEL_PRICE);
});
test("mensagens: quando saiu tudo o que foi pedido não há aviso, mesmo com um limite informado", () => {
  assert.equal(foodBoughtMessage({ name: "Pão", bought: 5, owned: 5, wanted: 5, limit: "coins" }), "Lina entregou 5 × Pão (você tem 5).");
  assert.equal(potionsTradedMessage({ traded: 2, gel: 6, potions: 2, gelLeft: 0, wanted: 2, limit: "gel" }).includes("Você pediu"), false);
});
