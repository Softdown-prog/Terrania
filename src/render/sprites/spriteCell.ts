/**
 * A folha de cada criatura de sprite 3D (ADR 0224/0225) tem o MESMO formato: 8 colunas x 3 linhas.
 * Colunas 0 a 5: a caminhada (o quadro `n` é a fase `n/6` do ciclo, a mesma `sin(fase)` do desenho por código); 6 e 7: o preparo do golpe (a meio caminho e no auge).
 * Linhas: 0 de frente, 1 de costas, 2 de lado (olhando para a direita), 3 de lado olhando para a esquerda (oeste, ADR 0236). A 4ª linha é opcional: a folha que
 * não a tem continua espelhando a linha 2 quando a criatura anda para a esquerda.
 */
import { TAU } from "../draw.ts";

/** Qual célula pintar e se o corpo é espelhado (a folha só tem o lado direito). */
export interface SpriteCell { readonly col: number; readonly row: number; readonly mirror: boolean }
/** Quadros de caminhada na folha. */
export const WALK_FRAMES = 6;
/** Colunas do preparo do golpe: a meio caminho e no auge. */
export const WINDUP_MID = 6, WINDUP_FULL = 7;
/** A partir de quanto do preparo (0 a 1) a pose já está no auge. */
export const WINDUP_FULL_AT = .6;
/** A linha do oeste: a criatura de lado olhando para a esquerda, renderizada de verdade (sem espelho). */
export const WEST_ROW = 3;
/** Abaixo disto a criatura está parada: quadro 0, o de pé. */
export const MOVING_MIN = .05;

/** O que a escolha do quadro lê do estado visual (já em 0 a 1, de `creatureMotion`). */
export interface SpriteMotion { readonly phase: number; readonly moving: number; readonly bite: number }

/**
 * Qual célula da folha mostrar: linha pela vista (costas, frente ou lado), coluna pelo preparo ou pela fase da passada. `facing` -1 olha para a esquerda: com a linha do oeste
 * (`hasWest`) usa a imagem própria; sem ela, espelha o lado.
 */
export function spriteCell(m: SpriteMotion, vertical: number | undefined, facing: number | undefined, hasWest = false): SpriteCell {
  const row = vertical === -1 ? 1 : vertical === 0 ? (hasWest && facing === -1 ? WEST_ROW : 2) : 0;
  const col = m.bite > .05 ? (m.bite >= WINDUP_FULL_AT ? WINDUP_FULL : WINDUP_MID)
    : m.moving > MOVING_MIN ? Math.floor((((m.phase % TAU) + TAU) % TAU) / TAU * WALK_FRAMES) % WALK_FRAMES : 0;
  return { col, row, mirror: row === 2 && facing === -1 };
}
