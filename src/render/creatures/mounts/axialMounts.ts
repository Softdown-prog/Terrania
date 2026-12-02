/**
 * As montarias que já têm vista de frente e de costas (ADR 0144). As que não aparecem aqui continuam só de lado (a cena não as vira para cima nem para baixo) até ganharem as
 * duas vistas: uma por espécie, nos próprios arquivos.
 */
import type { MountId } from "../../../actors/MountCatalog.ts";
import type { MountGaitState } from "../shared/anatomy/gait.ts";
import type { Palette } from "./geometry.ts";
import { drawWarhorseFront, drawWarhorseRear } from "./warhorseAxial.ts";

export type AxialPainter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState) => void;
export interface AxialMount { readonly front: AxialPainter; readonly rear: AxialPainter }

export const AXIAL_MOUNTS: Readonly<Partial<Record<MountId, AxialMount>>> = {
  warhorse: { front: drawWarhorseFront, rear: drawWarhorseRear },
};
export const mountHasAxialView = (id: MountId): boolean => id in AXIAL_MOUNTS;
