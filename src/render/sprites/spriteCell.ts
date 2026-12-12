/**
 * Folhas de criaturas 3D: V1 8×3 (legado), V2 8×4 (ADR 0235).
 * Colunas 0 a 5: a caminhada (o quadro `n` é a fase `n/6` do ciclo, a mesma `sin(fase)` do desenho por código); 6 e 7: o preparo do golpe (a meio caminho e no auge).
 * Linhas: 0 frente, 1 costas, 2 leste; V2 acrescenta 3 oeste independente. Somente V1 espelha a linha 2.
 */
import { TAU } from "../draw.ts";

/** V1 implícito nos registros antigos; V2 requer quatro vistas renderizadas. */
export type SpriteLayoutVersion = 1 | 2;
export const SPRITE_COLUMNS = 8;
export const spriteRows = (version: SpriteLayoutVersion): number => version === 2 ? 4 : 3;

/** Qual célula pintar; mirror existe somente para compatibilidade V1. */
export interface SpriteCell { readonly col: number; readonly row: number; readonly mirror: boolean }
/** Quadros de caminhada na folha. */
export const WALK_FRAMES = 6;
/** Colunas do preparo do golpe: a meio caminho e no auge. */
export const WINDUP_MID = 6, WINDUP_FULL = 7;
/** A partir de quanto do preparo (0 a 1) a pose já está no auge. */
export const WINDUP_FULL_AT = .6;
/** Abaixo disto a criatura está parada: quadro 0, o de pé. */
export const MOVING_MIN = .05;

/** O que a escolha do quadro lê do estado visual (já em 0 a 1, de `creatureMotion`). */
export interface SpriteMotion { readonly phase: number; readonly moving: number; readonly bite: number }

/** Linha pela vista, coluna pelo preparo ou fase. Oeste V2 usa sua própria linha. */
export function spriteCell(m: SpriteMotion, vertical: number | undefined, facing: number | undefined, version: SpriteLayoutVersion = 1, separateIdle = false): SpriteCell {
  const west = vertical === 0 && facing === -1;
  const row = vertical === -1 ? 1 : vertical === 0 ? (version === 2 && west ? 3 : 2) : 0;
  // Algumas criaturas têm um objeto de repouso que não pode aparecer durante o movimento.
  const firstMoving = separateIdle ? 1 : 0;
  const movingFrames = WALK_FRAMES - firstMoving;
  const col = m.bite > .05 ? (m.bite >= WINDUP_FULL_AT ? WINDUP_FULL : WINDUP_MID)
    : m.moving > MOVING_MIN ? firstMoving + Math.floor((((m.phase % TAU) + TAU) % TAU) / TAU * movingFrames) % movingFrames : 0;
  return { col, row, mirror: version === 1 && west };
}
