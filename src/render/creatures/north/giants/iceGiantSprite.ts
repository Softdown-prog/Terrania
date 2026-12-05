/**
 * Gigante de Gelo em 3D pré-renderizado (ADR 0224, piloto): a folha `public/creatures/ice-giant.png` tem 8 colunas x 3 linhas de 128 px.
 * Colunas 0 a 5: a caminhada (a mesma passada do desenho: o quadro `n` é a fase `n/6` do ciclo); 6 e 7: o preparo do arremesso (braço no meio do caminho e braço no alto com o bloco).
 * Linhas: 0 de frente, 1 de costas, 2 de lado (olhando para a direita; o lado esquerdo é o espelho). Sem a folha carregada, quem chama usa o desenho por código.
 * Gerada por `scripts/sprites3d/ice_giant.py` e `scripts/sprites3d/build_atlas.py` (Blender). O desenho não decide dano, arremesso nem pisão.
 */
import type { RegionalCreatureVisual } from "../../../regionalCreatures.ts";
import type { Palette } from "../../shared/southGeometry.ts";
import { creatureMotion, type CreatureMotion } from "../../shared/creatureMotion.ts";
import { paintSpriteFrame, type SpriteCell, type SpriteLayout } from "../../shared/spriteFrame.ts";
import { loadSpriteSheet } from "../../../sprites/spriteSheet.ts";
import { TAU } from "../../../draw.ts";

export const ICE_GIANT_SHEET = "/creatures/ice-giant.png";
export const ICE_GIANT_LAYOUT: SpriteLayout = { cell: 128, pxPerUnit: 1.15, footX: 64, footY: 112, shadowRadius: 18 };
/** Quadros de caminhada na folha. */
export const WALK_FRAMES = 6;
/** Colunas do preparo do arremesso: braço subindo e braço no alto. */
export const WINDUP_MID = 6, WINDUP_FULL = 7;
/** A partir de quanto do preparo (0 a 1) o braço já está no alto. */
export const WINDUP_FULL_AT = .6;
/** Abaixo disto o gigante está parado: quadro 0, o de pé. */
export const MOVING_MIN = .05;

/** Qual célula da folha mostrar: linha pela vista (costas, frente ou lado), coluna pelo preparo ou pela fase da passada. `facing` -1 olha para a esquerda (espelha o lado). */
export function iceGiantCell(m: Pick<CreatureMotion, "phase" | "moving" | "bite">, vertical: number | undefined, facing: number | undefined): SpriteCell {
  const row = vertical === -1 ? 1 : vertical === 0 ? 2 : 0;
  const rise = m.bite; // já vem de 0 a 1 de `creatureMotion` (é o mesmo `blockRise` do desenho)
  const col = rise > .05 ? (rise >= WINDUP_FULL_AT ? WINDUP_FULL : WINDUP_MID)
    : m.moving > MOVING_MIN ? Math.floor((((m.phase % TAU) + TAU) % TAU) / TAU * WALK_FRAMES) % WALK_FRAMES : 0;
  return { col, row, mirror: row === 2 && facing === -1 };
}

/** Pinta o gigante pela folha 3D; devolve `false` (sem pintar nada) se a folha ainda não chegou, para o chamador usar o desenho por código. */
export const renderIceGiantSprite = (ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, c: Palette, maxHp: number, sx: number, sy: number, time: number): boolean => {
  const image = loadSpriteSheet(ICE_GIANT_SHEET);
  if (!image) return false;
  paintSpriteFrame(ctx, image, ICE_GIANT_LAYOUT, iceGiantCell(creatureMotion(actor, "ice-giant", maxHp), actor.vertical, actor.facing), c, actor, sx, sy, time);
  return true;
};
