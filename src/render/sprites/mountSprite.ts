import type { MountId } from "../../actors/MountCatalog.ts";
import { softShadow } from "../draw.ts";
import { MOUNT_SPRITES } from "../creatures/mounts/sprites/index.ts";
import { GAIT_RATE } from "../creatures/shared/anatomy/quadruped.ts";
import { mountBob, stepRide, type MountRide } from "../creatures/shared/anatomy/gait.ts";
import { mountSpriteCell } from "./mountSpriteCell.ts";
import { loadMountSpriteSheet, type SpriteImage } from "./spriteSheet.ts";
import type { MountSpriteSpec } from "./mountSpriteSpec.ts";

const compatible = (image: SpriteImage, spec: MountSpriteSpec): boolean =>
  image.width === spec.cell * 13 && image.height === spec.cell * 8;

const ready = (id: MountId): { image: SpriteImage; spec: MountSpriteSpec } | undefined => {
  const spec = MOUNT_SPRITES[id];
  if (!spec) return undefined;
  const image = loadMountSpriteSheet(id, spec.cell);
  return image && compatible(image, spec) ? { image, spec } : undefined;
};

/** Assento 3D somente quando o mesmo atlas pode ser desenhado; reserva mantém seu assento antigo. */
export const mountSpriteSeat = (id: MountId): MountSpriteSpec | undefined => ready(id)?.spec;

/** O lombo já oscila no PNG a moving=1. Corrige só a diferença para a amplitude atual. */
export const mountSpriteBobCorrection = (ride: MountRide): number => {
  const state = stepRide(ride), cell = mountSpriteCell(state);
  const baked = cell.col === 0 ? 0 : mountBob({ ...state, moving: 1 });
  return mountBob(state) - baked;
};

/** Composição de uma célula real, sem novo passe de iluminação ou espelhamento. */
export const paintMountSheet = (ctx: CanvasRenderingContext2D, image: SpriteImage, spec: MountSpriteSpec,
  ride: MountRide, x: number, y: number): boolean => {
  if (!compatible(image, spec)) return false;
  const cell = mountSpriteCell(ride), size = spec.cell / spec.pxPerUnit;
  ctx.save(); ctx.translate(x, y);
  softShadow(ctx, 0, 3, spec.shadowRadius, 9, .42);
  ctx.translate(0, mountSpriteBobCorrection(ride));
  ctx.drawImage(image as CanvasImageSource, cell.col * spec.cell, cell.row * spec.cell, spec.cell, spec.cell,
    -spec.footX / spec.pxPerUnit, -spec.footY / spec.pxPerUnit, size, size);
  ctx.restore();
  return true;
};

/** Sem atlas pronto/compatível, renderMount continua com a anatomia procedural preservada. */
export const renderSpriteMount = (ctx: CanvasRenderingContext2D, id: MountId, x: number, y: number,
  time: number, ride?: MountRide): boolean => {
  const loaded = ready(id);
  if (!loaded) return false;
  return paintMountSheet(ctx, loaded.image, loaded.spec,
    ride ?? { phase: time * GAIT_RATE, moving: 1, facing: 1 }, x, y);
};
