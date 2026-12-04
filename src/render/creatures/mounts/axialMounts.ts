/**
 * As montarias que têm vista de frente e de costas (ADR 0144). Uma por espécie, nos próprios arquivos; as dez já têm. Se uma não aparecesse aqui, continuaria só de lado (a cena não a viraria
 * para cima nem para baixo).
 */
import type { MountId } from "../../../actors/MountCatalog.ts";
import type { MountGaitState, MountView } from "../shared/anatomy/gait.ts";
import type { Palette } from "./geometry.ts";
import { drawHippocampusFront, drawHippocampusRear } from "./tidalHippocampusAxial.ts";
import { drawHippocampusFrontQuarter, drawHippocampusRearQuarter } from "./tidalHippocampusDiagonal.ts";
import { drawBeetleFront, drawBeetleRear } from "./cargoBeetleAxial.ts";
import { drawBeetleFrontQuarter, drawBeetleRearQuarter } from "./cargoBeetleDiagonal.ts";
import { drawBearFront, drawBearRear } from "./cavernBearAxial.ts";
import { drawBearFrontQuarter, drawBearRearQuarter } from "./cavernBearDiagonal.ts";
import { drawGriffinFront, drawGriffinRear } from "./darkGriffinAxial.ts";
import { drawGriffinFrontQuarter, drawGriffinRearQuarter } from "./darkGriffinDiagonal.ts";
import { drawLionFront, drawLionRear } from "./fireLionAxial.ts";
import { drawLionFrontQuarter, drawLionRearQuarter } from "./fireLionDiagonal.ts";
import { drawElkFront, drawElkRear } from "./imperialElkAxial.ts";
import { drawElkFrontQuarter, drawElkRearQuarter } from "./imperialElkDiagonal.ts";
import { drawGoatFront, drawGoatRear } from "./mountainGoatAxial.ts";
import { drawGoatFrontQuarter, drawGoatRearQuarter } from "./mountainGoatDiagonal.ts";
import { drawBasiliskFront, drawBasiliskRear } from "./sandBasiliskAxial.ts";
import { drawBasiliskFrontQuarter, drawBasiliskRearQuarter } from "./sandBasiliskDiagonal.ts";
import { drawUnicornFront, drawUnicornRear } from "./silverUnicornAxial.ts";
import { drawUnicornFrontQuarter, drawUnicornRearQuarter } from "./silverUnicornDiagonal.ts";
import { drawWarhorseFront, drawWarhorseRear } from "./warhorseAxial.ts";
import { drawWarhorseFrontQuarter, drawWarhorseRearQuarter } from "./warhorseDiagonal.ts";

export type AxialPainter = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState) => void;
/** `quarter`: as vistas em três quartos (ADR 0165), desenhadas olhando para a direita (a cena espelha); vêm espécie por espécie. */
export interface AxialMount { readonly front: AxialPainter; readonly rear: AxialPainter; readonly quarter?: { readonly front: AxialPainter; readonly rear: AxialPainter } }

export const AXIAL_MOUNTS: Readonly<Partial<Record<MountId, AxialMount>>> = {
  warhorse: { front: drawWarhorseFront, rear: drawWarhorseRear, quarter: { front: drawWarhorseFrontQuarter, rear: drawWarhorseRearQuarter } },
  "imperial-elk": { front: drawElkFront, rear: drawElkRear, quarter: { front: drawElkFrontQuarter, rear: drawElkRearQuarter } },
  "fire-lion": { front: drawLionFront, rear: drawLionRear, quarter: { front: drawLionFrontQuarter, rear: drawLionRearQuarter } },
  "mountain-goat": { front: drawGoatFront, rear: drawGoatRear, quarter: { front: drawGoatFrontQuarter, rear: drawGoatRearQuarter } },
  "cavern-bear": { front: drawBearFront, rear: drawBearRear, quarter: { front: drawBearFrontQuarter, rear: drawBearRearQuarter } },
  "dark-griffin": { front: drawGriffinFront, rear: drawGriffinRear, quarter: { front: drawGriffinFrontQuarter, rear: drawGriffinRearQuarter } },
  "sand-basilisk": { front: drawBasiliskFront, rear: drawBasiliskRear, quarter: { front: drawBasiliskFrontQuarter, rear: drawBasiliskRearQuarter } },
  "silver-unicorn": { front: drawUnicornFront, rear: drawUnicornRear, quarter: { front: drawUnicornFrontQuarter, rear: drawUnicornRearQuarter } },
  "cargo-beetle": { front: drawBeetleFront, rear: drawBeetleRear, quarter: { front: drawBeetleFrontQuarter, rear: drawBeetleRearQuarter } },
  "tidal-hippocampus": { front: drawHippocampusFront, rear: drawHippocampusRear, quarter: { front: drawHippocampusFrontQuarter, rear: drawHippocampusRearQuarter } },
};
export const mountHasAxialView = (id: MountId): boolean => id in AXIAL_MOUNTS;
/** As montarias que têm vista em três quartos (ADR 0165): até lá, nas diagonais, ficam de lado. */
export const mountHasQuarterView = (id: MountId): boolean => AXIAL_MOUNTS[id]?.quarter !== undefined;
/** O desenho da vista pedida, ou nada (então a montaria fica de lado). */
export function axialPainter(id: MountId, view: MountView): AxialPainter | undefined {
  const m = AXIAL_MOUNTS[id];
  return view === "front" ? m?.front : view === "back" ? m?.rear : view === "frontSide" ? m?.quarter?.front : view === "backSide" ? m?.quarter?.rear : undefined;
}
