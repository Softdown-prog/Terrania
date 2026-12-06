import { monsterPose } from "../../monsterMotion.ts";
import { softShadow } from "../../draw.ts";
import type { RegionalCreatureVisual } from "../../regionalCreatures.ts";
import type { SpriteImage } from "../../sprites/spriteSheet.ts";
import type { SpriteCell } from "../../sprites/spriteCell.ts";
import type { Palette } from "./southGeometry.ts";
import { drawCastRing, drawHealthBar, drawHurtGlow } from "./creatureOverlays.ts";
import { CREATURE_CATALOG } from "../../../actors/CreatureCatalog.ts";

/** Onde fica cada célula da folha e como ela cabe no mundo. */
export interface SpriteLayout {
  /** Lado de cada célula, em pixels da imagem. */
  readonly cell: number;
  /** Pixels da imagem por unidade do mundo. */
  readonly pxPerUnit: number;
  /** O ponto da célula (em pixels) onde ficam os pés. */
  readonly footX: number; readonly footY: number;
  /** Raio da sombra no chão. */
  readonly shadowRadius: number;
  /** Altura da barra de vida sobre os pés (negativa, em unidades do mundo): acima da cabeça do sprite. */
  readonly barY: number;
}

/**
 * Pinta uma criatura de sprite com o mesmo acabamento das desenhadas: sombra, gingado do passo, clarão do golpe, anel do preparo e barra de vida.
 * A luz já vem assada no 3D, então não passa pela luz comum de `drawLit`. Uma célula, um `drawImage`.
 */
export const paintSpriteFrame = (ctx: CanvasRenderingContext2D, image: SpriteImage, layout: SpriteLayout, cell: SpriteCell, c: Pick<Palette, "accent">,
  actor: RegionalCreatureVisual, sx: number, sy: number, time: number): void => {
  ctx.save(); ctx.translate(sx, sy);
  softShadow(ctx, 0, 3, layout.shadowRadius, 5, .3);
  const pose = monsterPose(actor, time);
  ctx.translate(pose.sway, pose.lift); ctx.rotate(pose.tilt); ctx.scale(pose.stretchX, pose.stretchY);
  if (cell.mirror) ctx.scale(-1, 1);
  const size = layout.cell / layout.pxPerUnit;
  ctx.drawImage(image as CanvasImageSource, cell.col * layout.cell, cell.row * layout.cell, layout.cell, layout.cell, -layout.footX / layout.pxPerUnit, -layout.footY / layout.pxPerUnit, size, size);
  if (cell.mirror) ctx.scale(-1, 1);
  drawHurtGlow(ctx, actor.hurtTime ?? 0);
  drawCastRing(ctx, c, actor.casting ?? 0);
  ctx.restore();
  drawHealthBar(ctx, sx, sy, actor.hp, CREATURE_CATALOG[actor.kind].maxHp, layout.barY);
};
