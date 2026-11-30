import { marketFor, materialSalePrice, type MarketId } from "../coins/index.ts";

export interface SellAllLine {
  readonly name: string;
  readonly quantity: number;
  /** Preço de uma unidade, em Terrania Gold. */
  readonly price: number;
}
export interface SellAllPlan {
  readonly lines: readonly SellAllLine[];
  /** Quantas unidades no total. */
  readonly items: number;
  /** Quantos materiais diferentes. */
  readonly kinds: number;
  /** Quanto a banca paga por tudo, em Terrania Gold. */
  readonly coins: number;
}

/**
 * O que a banca pagaria por TUDO o que o herói tem e ela compra: cada material com a sua quantidade, o total de itens, de tipos e de moedas.
 * Pura: a bolsa usa para vender de verdade e a tela usa para mostrar o total antes de o jogador confirmar.
 */
export function planSellAll(materials: Readonly<Record<string, number>>, market: MarketId): SellAllPlan {
  const lines: SellAllLine[] = [];
  for (const [name, quantity] of Object.entries(materials)) {
    if (!Number.isSafeInteger(quantity) || quantity < 1 || marketFor(name) !== market) continue;
    const price = materialSalePrice(name);
    if (price === null) continue;
    lines.push({ name, quantity, price });
  }
  lines.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
  return {
    lines,
    items: lines.reduce((sum, line) => sum + line.quantity, 0),
    kinds: lines.length,
    coins: lines.reduce((sum, line) => sum + line.quantity * line.price, 0),
  };
}
