import { MAX_STACK } from "../../../Limits.ts";
import { clampQuantity } from "../../trade/bulkTrade.ts";
import type { ElixirRecipe } from "./recipe.ts";

export function craftPlan(recipe: ElixirRecipe, owned: number, materials: Readonly<Record<string, number>>, coins: number, requested = 1) {
  const ingredients = Math.min(...recipe.ingredients.map(({ material, quantity }) =>
    Math.floor((materials[material] ?? 0) / quantity)));
  const max = Math.min(MAX_STACK - owned, ingredients, Math.floor(coins / recipe.price));
  const quantity = max > 0 ? clampQuantity(requested, max) : 0;
  return { ingredients, max, quantity, cost: quantity * recipe.price };
}
