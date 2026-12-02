/** A ordem que o jogador dá ao companheiro (ADR 0142): `follow` segue o herói e luta ao lado dele; `wait` fica onde está e só luta contra o que chega ao alcance da arma dele. */
export type CompanionOrder = "follow" | "wait";

/** A outra ordem: o botão da tela alterna entre as duas. */
export function otherOrder(order: CompanionOrder): CompanionOrder {
  return order === "follow" ? "wait" : "follow";
}
