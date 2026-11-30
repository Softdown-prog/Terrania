import type { TradeLimit } from "../../engine/character/trade/bulkTrade.ts";

/** O aviso de por que saiu menos do que o jogador pediu (vazio quando saiu tudo). */
function limitNote(limit: TradeLimit, wanted: number, got: number): string {
  if (limit === "none" || got >= wanted) return "";
  const why = limit === "coins" ? "faltaram moedas" : limit === "gel" ? "faltou gel" : "a pilha ficou cheia";
  return ` Você pediu ${wanted}, mas ${why}.`;
}

const times = (count: number, name: string): string => count === 1 ? name : `${count} × ${name}`;

/** Lina entregou o alimento comprado: diz quantos vieram e quantos o jogador passou a ter, para cada clique mostrar um texto diferente. */
export function foodBoughtMessage(input: { readonly name: string; readonly bought: number; readonly owned: number; readonly wanted: number; readonly limit: TradeLimit }): string {
  return `Lina entregou ${times(input.bought, input.name)} (você tem ${input.owned}).${limitNote(input.limit, input.wanted, input.bought)}`;
}

/** Lina trocou gel por poções: quantas vieram, quanto gel custou e o que sobrou de cada um. */
export function potionsTradedMessage(input: { readonly traded: number; readonly gel: number; readonly potions: number; readonly gelLeft: number; readonly wanted: number; readonly limit: TradeLimit }): string {
  const what = input.traded === 1 ? "1 poção de cura" : `${input.traded} poções de cura`;
  return `Lina trocou ${input.gel} de gel por ${what} (você tem ${input.potions} poções e ${input.gelLeft} de gel).${limitNote(input.limit, input.wanted, input.traded)}`;
}

/** O herói vendeu tudo o que a banca compra: quantos itens, de quantos tipos, e o que recebeu (o texto das moedas vem pronto). */
export function soldAllMessage(input: { readonly items: number; readonly kinds: number; readonly paid: string }): string {
  const items = input.items === 1 ? "1 item" : `${input.items} itens`;
  const kinds = input.kinds === 1 ? "1 tipo" : `${input.kinds} tipos`;
  return `Vendeu tudo: ${items} (${kinds}) por ${input.paid}.`;
}
