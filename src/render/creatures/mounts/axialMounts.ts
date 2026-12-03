/**
 * As montarias que têm vista de frente e de costas (ADR 0144). Uma por espécie, nos próprios arquivos; as dez já têm. Se uma não aparecesse aqui, continuaria só de lado (a cena não a viraria
 * para cima nem para baixo).
 */
import type { MountId } from "../../../actors/MountCatalog.ts";
import type { MountGaitState } from "../shared/anatomy/gait.ts";
import type { Palette } from "./geometry.ts";
import { drawHippocampusFront, drawHippocampusRear } from "./tidalHippocampusAxial.ts";
import { drawBeetleFront, drawBeetleRear } from "./cargoBeetleAxial.ts";
import { drawBearFront, drawBearRear } from "./cavernBearAxial.ts";
import { drawGriffinFront, drawGriffinRear } from "./darkGriffinAxial.ts";
import { drawLionFront, drawLionRear } from "./fireLionAxial.ts";
import { drawElkFront, drawElkRear } from "./imperialElkAxial.ts";
import { drawGoatFront, drawGoatRear } from "./mountainGoatAxial.ts";
import { drawBasiliskFront, drawBasiliskRear } from "./sandBasiliskAxial.ts";
import { drawUnicornFront, drawUnicornRear } from "./silverUnicornAxial.ts";
import { drawWarhorseFront, drawWarhorseRear } from "./warhorseAxial.ts";

export type AxialPainter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState) => void;
export interface AxialMount { readonly front: AxialPainter; readonly rear: AxialPainter }

export const AXIAL_MOUNTS: Readonly<Partial<Record<MountId, AxialMount>>> = {
  warhorse: { front: drawWarhorseFront, rear: drawWarhorseRear },
  "imperial-elk": { front: drawElkFront, rear: drawElkRear },
  "fire-lion": { front: drawLionFront, rear: drawLionRear },
  "mountain-goat": { front: drawGoatFront, rear: drawGoatRear },
  "cavern-bear": { front: drawBearFront, rear: drawBearRear },
  "dark-griffin": { front: drawGriffinFront, rear: drawGriffinRear },
  "sand-basilisk": { front: drawBasiliskFront, rear: drawBasiliskRear },
  "silver-unicorn": { front: drawUnicornFront, rear: drawUnicornRear },
  "cargo-beetle": { front: drawBeetleFront, rear: drawBeetleRear },
  "tidal-hippocampus": { front: drawHippocampusFront, rear: drawHippocampusRear },
};
export const mountHasAxialView = (id: MountId): boolean => id in AXIAL_MOUNTS;
