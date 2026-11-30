import { FOODS, type FoodCounts, type FoodId } from "../engine/character/Food.ts";
import { POTION_GEL_PRICE } from "../engine/character/Inventory.ts";
import { clampQuantity, planFoodPurchase, planPotionTrade, type FoodPurchasePlan, type PotionTradePlan } from "../engine/character/trade/bulkTrade.ts";

/** O que o jogador pediu nos seletores de quantidade da Lina (o número bruto; o que vale é sempre limitado ao que dá para fazer agora). */
export interface TradeQuantityState {
  readonly food: Readonly<Partial<Record<FoodId, number>>>;
  readonly potion: number;
}
/** O que o herói tem agora: a conta do "máx" olha para isto. */
export interface TradeWallet {
  readonly coins: number;
  readonly gel: number;
  readonly potions: number;
  readonly food: FoodCounts;
}

export const INITIAL_TRADE_QUANTITY: TradeQuantityState = { food: {}, potion: 1 };

/** Quanto dá para comprar do alimento agora, e o que limita. */
export function foodPlanFor(wallet: TradeWallet, id: FoodId, quantity: number): FoodPurchasePlan {
  return planFoodPurchase({ coins: wallet.coins, price: FOODS[id].price, owned: wallet.food[id], quantity });
}
/** O número mostrado no seletor do alimento: o pedido, entre 1 e o máximo possível. */
export function foodQuantityShown(state: TradeQuantityState, wallet: TradeWallet, id: FoodId): number {
  return clampQuantity(state.food[id] ?? 1, foodPlanFor(wallet, id, 1).max);
}
export function setFoodQuantity(state: TradeQuantityState, wallet: TradeWallet, id: FoodId, requested: number): TradeQuantityState {
  return { ...state, food: { ...state.food, [id]: clampQuantity(requested, foodPlanFor(wallet, id, 1).max) } };
}
export function stepFoodQuantity(state: TradeQuantityState, wallet: TradeWallet, id: FoodId, delta: number): TradeQuantityState {
  return setFoodQuantity(state, wallet, id, foodQuantityShown(state, wallet, id) + delta);
}
export function maxFoodQuantity(state: TradeQuantityState, wallet: TradeWallet, id: FoodId): TradeQuantityState {
  return setFoodQuantity(state, wallet, id, foodPlanFor(wallet, id, 1).max);
}

/** Quanto dá para trocar de gel por poção agora, e o que limita. */
export function potionPlanFor(wallet: TradeWallet, quantity: number): PotionTradePlan {
  return planPotionTrade({ gel: wallet.gel, potions: wallet.potions, price: POTION_GEL_PRICE, quantity });
}
export function potionQuantityShown(state: TradeQuantityState, wallet: TradeWallet): number {
  return clampQuantity(state.potion, potionPlanFor(wallet, 1).max);
}
export function setPotionQuantity(state: TradeQuantityState, wallet: TradeWallet, requested: number): TradeQuantityState {
  return { ...state, potion: clampQuantity(requested, potionPlanFor(wallet, 1).max) };
}
export function stepPotionQuantity(state: TradeQuantityState, wallet: TradeWallet, delta: number): TradeQuantityState {
  return setPotionQuantity(state, wallet, potionQuantityShown(state, wallet) + delta);
}
export function maxPotionQuantity(state: TradeQuantityState, wallet: TradeWallet): TradeQuantityState {
  return setPotionQuantity(state, wallet, potionPlanFor(wallet, 1).max);
}

/** O total em moedas de comprar `quantity` unidades do alimento. */
export function foodTotalCost(id: FoodId, quantity: number): number { return FOODS[id].price * quantity; }
/** O gel que custa trocar por `quantity` poções. */
export function potionGelCostOf(quantity: number): number { return quantity * POTION_GEL_PRICE; }
