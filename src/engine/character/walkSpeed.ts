import { heroClassSheet, type HeroClassId } from "./classes/index.ts";
/** O nível em que o bônus para de crescer: o nível máximo do jogo (um teste confere que são o mesmo número; não se importa de `Experience.ts` porque ele importa este arquivo). */
export const WALK_SPEED_MAX_LEVEL = 100;

/**
 * A velocidade de caminhada que cresce com o nível (ADR 0134, pedido do dono): um aumento **leve e gradual**, em linha reta, de 0 no nível 1 até cerca de +10% no nível 100
 * (0,1% por nível; números propostos: o dono ajusta aqui). Vale para as quatro vocações, em cima da velocidade da própria vocação (o Arqueiro já anda 10% mais que o Cavaleiro,
 * ADR 0109). **Não é salvo:** sai sempre do nível.
 */
export const WALK_SPEED_BONUS_PERCENT_PER_LEVEL = 0.1;

/** O bônus de velocidade do nível, em porcentagem (0 no nível 1; nível inválido conta como 1; acima do nível máximo, o do máximo). */
export function levelSpeedBonusPercent(level: number): number {
  const safe = Number.isFinite(level) ? Math.min(WALK_SPEED_MAX_LEVEL, Math.max(1, Math.floor(level))) : 1;
  return (safe - 1) * WALK_SPEED_BONUS_PERCENT_PER_LEVEL;
}

/** O multiplicador de caminhada do herói: a velocidade da vocação vezes o bônus do nível (1 = a do Cavaleiro no nível 1). É o que `Player.speedScale` guarda. */
export function walkSpeedScale(heroClass: HeroClassId, level: number): number {
  return heroClassSheet(heroClass).speedPercent / 100 * (1 + levelSpeedBonusPercent(level) / 100);
}
