import { MAX_STACK } from "../../Limits.ts";

/** O que limitou uma compra ou troca em quantidade (`none`: saiu tudo o que foi pedido). */
export type TradeLimit = "none" | "coins" | "stack" | "gel";

export interface FoodPurchasePlan {
  /** Quantas unidades saem de fato. */
  readonly count: number;
  /** Total pago em moedas. */
  readonly cost: number;
  /** O que impediu de comprar mais; `none` se saiu tudo. */
  readonly limit: TradeLimit;
  /** Quanto cabe na pilha e as moedas pagam, independente do pedido (o "máx" do seletor). */
  readonly max: number;
}

export interface PotionTradePlan {
  readonly count: number;
  /** Gel gasto. */
  readonly gel: number;
  readonly limit: TradeLimit;
  /** O "máx" da troca: o que o gel paga e o que cabe na pilha de poções. */
  readonly max: number;
}

/** Só inteiros de 0 para cima; o resto (NaN, negativo, fração) vira 0 ou o piso. */
function wholeAtLeastZero(value: number): number {
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

/**
 * Quanto de um alimento dá para comprar de uma vez: o pedido, limitado pelo que cabe na pilha (99) e pelo que as moedas pagam.
 * Pura: a bolsa e a tela usam a mesma conta (a tela, para sugerir o "máx"; a bolsa, para valer).
 */
export function planFoodPurchase(input: { readonly coins: number; readonly price: number; readonly owned: number; readonly quantity: number }): FoodPurchasePlan {
  const room = Math.max(0, MAX_STACK - wholeAtLeastZero(input.owned));
  const affordable = input.price > 0 ? Math.floor(wholeAtLeastZero(input.coins) / input.price) : 0;
  const max = Math.min(room, affordable);
  const wanted = wholeAtLeastZero(input.quantity);
  const count = Math.min(wanted, max);
  const limit: TradeLimit = count >= wanted ? "none" : room <= affordable ? "stack" : "coins";
  return { count, cost: count * input.price, limit, max };
}

/** Quantas poções dá para trocar de uma vez: o pedido, limitado pelo gel (`price` de gel cada) e pelo espaço na pilha de poções. */
export function planPotionTrade(input: { readonly gel: number; readonly potions: number; readonly price: number; readonly quantity: number }): PotionTradePlan {
  const room = Math.max(0, MAX_STACK - wholeAtLeastZero(input.potions));
  const affordable = input.price > 0 ? Math.floor(wholeAtLeastZero(input.gel) / input.price) : 0;
  const max = Math.min(room, affordable);
  const wanted = wholeAtLeastZero(input.quantity);
  const count = Math.min(wanted, max);
  const limit: TradeLimit = count >= wanted ? "none" : room <= affordable ? "stack" : "gel";
  return { count, gel: count * input.price, limit, max };
}

/** Mantém o número do seletor entre 1 e o máximo possível (1 quando não dá para comprar nada, para o campo nunca mostrar 0). */
export function clampQuantity(requested: number, max: number): number {
  const wanted = wholeAtLeastZero(requested);
  return Math.max(1, Math.min(wanted, wholeAtLeastZero(max)));
}
