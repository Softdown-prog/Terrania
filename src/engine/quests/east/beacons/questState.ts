/** Progresso permanente da rota de faróis da Costa das Ilhas. */
export interface EastBeaconsState {
  /** IDs de faróis reais visitados, em ordem, sem duplicação (no máximo três). */
  readonly discovered: readonly string[];
}
