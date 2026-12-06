import type { EastExpeditionState } from "./questState.ts";

export const emptyEastExpedition = (): EastExpeditionState =>
  ({ entered: false, deepestFloor: false, bossDefeated: false });

export const eastExpeditionStarted = (state: EastExpeditionState): boolean => state.entered;

/** Um save adulterado ou antigo não pula as etapas nem ganha conclusão falsa. */
export function normalizeEastExpedition(value: unknown): EastExpeditionState {
  if (!value || typeof value !== "object" || Array.isArray(value)) return emptyEastExpedition();
  const raw = value as Record<string, unknown>;
  const entered = raw.entered === true;
  const deepestFloor = entered && raw.deepestFloor === true;
  const bossDefeated = deepestFloor && raw.bossDefeated === true;
  return { entered, deepestFloor, bossDefeated };
}
