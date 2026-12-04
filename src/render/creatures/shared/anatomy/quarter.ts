/**
 * O molde das montarias de quatro patas em três quartos (ADR 0165, 0166): para a direita e para baixo (`s` = +1, vem de frente e de lado) ou para a direita e para cima (`s` = −1,
 * de costas e de lado), sempre olhando para a direita (a cena espelha). O eixo do corpo na tela é (0,8; ±0,35): cada ponto do chão (ao longo `u`, de lado `v`) vira um ponto da tela
 * (`quarterGround`). As quatro pernas usam o kit de frente e de costas, cada uma no seu ponto: as do lado de longe saem atrás do tronco e mais escuras, as de perto por cima, e levantam
 * em diagonal. O tronco é o dorso inclinado mais a garupa e o peito (o lado que vem para quem olha é o maior). A espécie dá as medidas (`QuarterSpec`) e o que é só dela: cabeça, cauda e sela.
 */
import type { KitPalette } from "./palette.ts";
import { GLINT } from "./palette.ts";
import { axialBlob as blob, axialLifts, axialMuscle as muscle, drawAxialLeg, type AxialLegSpec } from "./axial.ts";
import { GAIT_RATE } from "./quadruped.ts";
import { mountBob, type MountGaitState } from "./gait.ts";
import { rgba } from "../../../draw.ts";

/** Onde um ponto do chão cai na tela: `u` ao longo do corpo (positivo, para a cabeça), `v` de lado (positivo, para o lado de quem olha) e `s` +1 de frente, −1 de costas. */
export const quarterGround = (s: 1 | -1, u: number, v: number): readonly [number, number] => [u * .8 - s * v * .3, s * u * .35 + v * .55];

export type QuarterLeg = Omit<AxialLegSpec, "x" | "far">;
/** Um volume do tronco (a garupa ou o peito): onde fica em relação ao ponto do chão, o tamanho, o músculo e quanto cresce em cada vista (`[de frente, de costas]`). */
export interface QuarterMass { readonly dx: number; readonly dy: number; readonly rx: number; readonly ry: number; readonly muscle: readonly [dx: number, dy: number, rx: number, ry: number]; readonly scale: readonly [number, number] }
export interface QuarterSpec {
  /** Quanto o pé levanta no passo. */
  readonly lift: number;
  /** A distância dos pares de pernas ao centro do corpo (ao longo) e de cada lado (de lado). */
  readonly reach: number; readonly spread: number;
  readonly frontLeg: QuarterLeg; readonly rearLeg: QuarterLeg;
  /** O dorso: centro, tamanho, escurecimento e inclinação (positiva de frente, negativa de costas). */
  readonly barrel: { readonly x: number; readonly y: number; readonly rx: number; readonly ry: number; readonly k: number; readonly tilt: number };
  readonly rump: QuarterMass; readonly chest: QuarterMass;
  /** A linha do dorso (de cima da garupa até o alto do peito, passando pelo meio) e a sombra da barriga (centro, tamanho). */
  readonly ridge: { readonly rump: number; readonly mid: number; readonly chest: number };
  readonly belly: { readonly y: number; readonly rx: number; readonly ry: number };
}
/** O que é só da espécie: desenham em cima do molde, sempre olhando para a direita. */
export interface QuarterParts<P extends KitPalette> {
  readonly head: (ctx: CanvasRenderingContext2D, p: P, time: number, s: 1 | -1) => void;
  readonly tail: (ctx: CanvasRenderingContext2D, p: P, time: number, s: 1 | -1) => void;
  readonly saddle: (ctx: CanvasRenderingContext2D, p: P, s: 1 | -1) => void;
}

function leg<P extends KitPalette>(ctx: CanvasRenderingContext2D, p: P, base: QuarterLeg, s: 1 | -1, u: number, v: number, lift: number): void {
  const [x, y] = quarterGround(s, u, v);
  ctx.save(); ctx.translate(0, y);
  drawAxialLeg(ctx, p, { ...base, x, far: v < 0 } satisfies AxialLegSpec, lift);
  ctx.restore();
}

/** O tronco: o dorso inclinado, a garupa e o peito como volumes ligados, a linha do dorso e a sombra da barriga. */
function body<P extends KitPalette>(ctx: CanvasRenderingContext2D, p: P, spec: QuarterSpec, s: 1 | -1): void {
  const [rx, ry] = quarterGround(s, -spec.reach * .8, 0), [fx, fy] = quarterGround(s, spec.reach * .8, 0), { barrel, rump, chest, belly, ridge } = spec;
  const near = rump.scale[s > 0 ? 0 : 1], far = chest.scale[s > 0 ? 0 : 1];
  ctx.save(); ctx.translate(barrel.x, barrel.y); ctx.rotate(s * barrel.tilt);
  blob(ctx, p, 0, 0, barrel.rx, barrel.ry, barrel.k);                                          // o dorso, que liga a garupa ao peito
  ctx.restore();
  blob(ctx, p, rx + rump.dx, ry + rump.dy, rump.rx * near, rump.ry * near);                    // a garupa
  muscle(ctx, p, rx + rump.muscle[0], ry + rump.muscle[1], rump.muscle[2] * near, rump.muscle[3] * near);
  blob(ctx, p, fx + chest.dx, fy + chest.dy, chest.rx * far, chest.ry * far);                  // o peito
  muscle(ctx, p, fx + chest.muscle[0], fy + chest.muscle[1], chest.muscle[2] * far, chest.muscle[3] * far);
  // a linha do dorso e o brilho da luz de cima
  ctx.strokeStyle = rgba(GLINT, .4); ctx.lineWidth = .9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(rx + 1, ry + ridge.rump); ctx.quadraticCurveTo(0, ridge.mid, fx - 2, fy + ridge.chest); ctx.stroke();
  ctx.lineCap = "butt";
  // a barriga: sombra no lado de perto, onde o tronco vira para baixo
  const shade = ctx.createLinearGradient(0, belly.y + 1, 0, belly.y + 9);
  shade.addColorStop(0, rgba(p.dark, 0)); shade.addColorStop(1, rgba(p.dark, .4));
  ctx.fillStyle = shade; ctx.beginPath(); ctx.ellipse(0, belly.y, belly.rx, belly.ry, s * barrel.tilt, 0, Math.PI); ctx.fill();
}

/** O quadrúpede em três quartos: pernas de longe, tronco (com a cabeça de costas por trás e de frente por cima), sela, pernas de perto e a cauda (atrás de frente, por cima de costas). */
export function drawQuarterBody<P extends KitPalette>(ctx: CanvasRenderingContext2D, p: P, time: number, gait: MountGaitState | undefined, s: 1 | -1, spec: QuarterSpec, parts: QuarterParts<P>): void {
  const phase = gait ? gait.phase : time * GAIT_RATE, moving = gait ? gait.moving : 1, lifts = axialLifts(phase, moving, spec.lift), { reach, spread, frontLeg, rearLeg } = spec;
  if (s > 0) parts.tail(ctx, p, time, s);
  leg(ctx, p, rearLeg, s, -reach, -spread, lifts[0]);
  leg(ctx, p, frontLeg, s, reach, -spread, lifts[1]);
  ctx.save();
  if (gait) ctx.translate(0, mountBob(gait));
  if (s < 0) parts.head(ctx, p, time, s);
  body(ctx, p, spec, s);
  if (s > 0) parts.head(ctx, p, time, s);
  parts.saddle(ctx, p, s);
  ctx.restore();
  leg(ctx, p, rearLeg, s, -reach, spread, lifts[1]);
  leg(ctx, p, frontLeg, s, reach, spread, lifts[0]);
  if (s < 0) parts.tail(ctx, p, time, s);
}
