/**
 * O Unicórnio de Prata visto de frente e de costas (ADR 0146): o corpo esguio de cavalo (`equineFront`/`equineRear`, um pouco menor), com a crina e a cauda de seda clara, sem freio
 * e com o chifre espiralado, que de frente aponta para quem olha.
 */
import type { Palette } from "./geometry.ts";
import { equineFront, equineRear, type EquineOptions } from "./warhorseAxial.ts";
import type { MountGaitState } from "../shared/anatomy/gait.ts";

const options = (p: Palette): EquineOptions => ({ hair: { dark: p.accent, light: "#ffffff" }, scale: .95, bridle: false, horn: true });
export const drawUnicornFront = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => equineFront(ctx, p, time, gait, options(p));
export const drawUnicornRear = (ctx: CanvasRenderingContext2D, p: Palette, time: number, gait?: MountGaitState): void => equineRear(ctx, p, time, gait, options(p));
