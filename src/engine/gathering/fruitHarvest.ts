import { fruitTreesNear } from "../../world/center/fruitTrees.ts";

/** O que a colheita precisa do jogo; o motor entrega isto sem que a colheita conheça a bolsa ou o relógio. */
export interface FruitHarvestHost {
  readonly seed: number;
  /** A macieira já foi colhida e ainda não deu fruta de novo. */
  taken(id: string): boolean;
  /** Cabe mais uma maçã na bolsa? */
  hasRoom(): boolean;
  /** Põe a maçã na bolsa. */
  addApple(): void;
  /** Anota a macieira como colhida (com o prazo de voltar). */
  markTaken(id: string): void;
}

/**
 * O herói colhe, de uma vez, a maçã de cada macieira ao alcance (ADR 0184). Bolsa cheia não gasta a árvore:
 * a fruta fica lá para uma próxima vez. Devolve quantas maçãs entraram na bolsa.
 */
export function harvestFruitAt(host: FruitHarvestHost, x: number, y: number): number {
  let apples = 0;
  for (const id of fruitTreesNear(x, y, host.seed)) {
    if (host.taken(id) || !host.hasRoom()) continue;
    host.addApple();
    host.markTaken(id);
    apples++;
  }
  return apples;
}
