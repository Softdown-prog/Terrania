/**
 * Criaturas em 3D pré-renderizado (ADR 0224 piloto, ADR 0225 regra geral): o registro de quais espécies já têm folha de sprites e como a folha cabe no mundo.
 * Cada espécie de sprite tem um PNG 8 x 3 de células (formato em `sprites/spriteCell.ts`) em `public/creatures/<espécie>.png`, gerado no Blender por `scripts/sprites3d`.
 * Espécie fora do registro, ou com a folha ainda carregando, usa o desenho por código dela (que continua existindo e registrado no contrato de arte).
 */
import type { RegionalCreatureKind } from "../../../actors/CreatureCatalog.ts";
import { CREATURE_CATALOG } from "../../../actors/CreatureCatalog.ts";
import type { RegionalCreatureVisual } from "../../regionalCreatures.ts";
import type { Palette } from "./southGeometry.ts";
import { creatureMotion } from "./creatureMotion.ts";
import { paintSpriteFrame, type SpriteLayout } from "./spriteFrame.ts";
import { spriteCell } from "../../sprites/spriteCell.ts";
import { loadSpriteSheet } from "../../sprites/spriteSheet.ts";

/** Como a folha de uma espécie cabe no mundo: o arquivo mais o `SpriteLayout` (célula, escala, pés, sombra e barra de vida). */
export interface CreatureSpriteSpec extends SpriteLayout { readonly sheet: string }

export const CREATURE_SPRITES: Readonly<Partial<Record<RegionalCreatureKind, CreatureSpriteSpec>>> = {
  // 128 px = 128 unidades do mundo (1 px por unidade): o gigante tem ~75 unidades de altura, o dobro do herói.
  "ice-giant": { sheet: "/creatures/ice-giant.png", cell: 128, pxPerUnit: 1, footX: 64, footY: 112, shadowRadius: 22, barY: -86 },
};

/** Pinta a criatura pela folha 3D; devolve `false` (sem pintar nada) se a espécie não tem folha ou ela ainda não chegou, para o chamador usar o desenho por código. */
export const renderSpriteCreature = (ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, c: Palette, sx: number, sy: number, time: number): boolean => {
  const spec = CREATURE_SPRITES[actor.kind];
  if (!spec) return false;
  const image = loadSpriteSheet(spec.sheet);
  if (!image) return false;
  const motion = creatureMotion(actor, actor.kind, CREATURE_CATALOG[actor.kind].maxHp);
  paintSpriteFrame(ctx, image, spec, spriteCell(motion, actor.vertical, actor.facing), c, actor, sx, sy, time);
  return true;
};
