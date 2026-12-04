/** A sela das montarias de quatro patas (ADR 0091, redesenhada na ADR 0150): manta recortada com galão, aba de couro, assento com arção e patilha, loro com estribo e a cilha que desce até a barriga, medidos pelo tronco da espécie. */
import type { Palette } from "./geometry.ts";
import { EDGE, GLINT } from "./geometry.ts";
import type { TorsoSpec } from "../shared/anatomy/torso.ts";
import { ellipse, rgba, shade } from "../../draw.ts";

/** A altura a que o cavaleiro é desenhado acima dos pés da montaria: o assento da sela (o lombo menos dois) é onde fica o fundo do tronco dele, 6 unidades acima da origem do herói. */
export const riderLiftFor = (torso: TorsoSpec): number => Math.round(-torso.back - 2);

/** O centro da sela no x do corpo (entre o ombro e a anca). */
export const saddleCenterX = (t: TorsoSpec): number => (t.shoulderX + t.haunchX) / 2 - 1;

const BRASS = "#d9c58b", IRON = "#9aa3a8";

/** A manta: pano recortado em ondas embaixo, com galão claro na borda e um losango bordado no canto de trás. */
function blanket(ctx: CanvasRenderingContext2D, p: Palette, x0: number, top: number, drop: number): void {
  const L = x0 - 13, R = x0 + 12, B = top + drop;
  const outline = (): void => {
    ctx.beginPath(); ctx.moveTo(L, top + 1); ctx.quadraticCurveTo(x0, top - 3, R, top + 1);
    ctx.quadraticCurveTo(R + 1.5, top + drop * .55, R - .5, B - 2.5); ctx.quadraticCurveTo(R - 1, B + .5, R - 4, B);
    ctx.quadraticCurveTo(x0 + 4, B + 2.2, x0, B + .6); ctx.quadraticCurveTo(x0 - 4, B + 2.2, L + 4, B + .4);
    ctx.quadraticCurveTo(L - .5, B + .5, L - .6, B - 3); ctx.quadraticCurveTo(L - 1.6, top + drop * .5, L, top + 1); ctx.closePath();
  };
  const cloth = ctx.createLinearGradient(L, top, R - 4, B + 2);
  cloth.addColorStop(0, shade(p.accent, .05)); cloth.addColorStop(.6, shade(p.accent, -.25)); cloth.addColorStop(1, shade(p.accent, -.5));
  ctx.fillStyle = cloth; ctx.strokeStyle = EDGE; ctx.lineWidth = 1.2; outline(); ctx.fill(); ctx.stroke();
  // galão: faixa clara rente às ondas de baixo e às laterais
  ctx.save(); outline(); ctx.clip();
  ctx.strokeStyle = shade(p.accent, .45); ctx.lineWidth = 1.3; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(L + 1.4, top + 3); ctx.quadraticCurveTo(L - .2, top + drop * .5, L + 1, B - 3);
  ctx.quadraticCurveTo(L + 1.5, B - 1.2, L + 4.5, B - 1.4); ctx.quadraticCurveTo(x0 - 4, B + .6, x0, B - 1);
  ctx.quadraticCurveTo(x0 + 4, B + .6, R - 4, B - 1.6); ctx.quadraticCurveTo(R - 2, B - 1.4, R - 2, B - 3.5);
  ctx.quadraticCurveTo(R - .2, top + drop * .55, R - 1.4, top + 3); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .35); ctx.lineWidth = .6; ctx.setLineDash([1, 1.2]); ctx.stroke(); ctx.setLineDash([]);
  // sombra que o assento faz sobre o pano
  const shadow = ctx.createLinearGradient(0, top, 0, top + 6);
  shadow.addColorStop(0, rgba(EDGE, .45)); shadow.addColorStop(1, rgba(EDGE, 0));
  ctx.fillStyle = shadow; ctx.fillRect(L - 2, top - 3, R - L + 4, 9);
  ctx.restore();
  // losango bordado no canto de trás
  const dx = L + 4.2, dy = B - 4.6;
  ctx.fillStyle = shade(p.accent, .5); ctx.beginPath(); ctx.moveTo(dx, dy - 2); ctx.quadraticCurveTo(dx + .6, dy - .6, dx + 1.6, dy); ctx.quadraticCurveTo(dx + .6, dy + .6, dx, dy + 2); ctx.quadraticCurveTo(dx - .6, dy + .6, dx - 1.6, dy); ctx.quadraticCurveTo(dx - .6, dy - .6, dx, dy - 2); ctx.fill();
  ellipse(ctx, dx, dy, .55, .55, shade(p.accent, -.45));
}

/** A aba de couro que protege a perna do cavaleiro, com a borda costurada. */
function fender(ctx: CanvasRenderingContext2D, p: Palette, x0: number, top: number, drop: number): void {
  const B = top + drop * .72;
  const g = ctx.createLinearGradient(x0 - 8, top, x0 + 6, B);
  g.addColorStop(0, shade(p.tack, .2)); g.addColorStop(1, shade(p.tack, -.4));
  ctx.fillStyle = g; ctx.strokeStyle = EDGE; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(x0 - 8, top + 2); ctx.quadraticCurveTo(x0 - 9.5, B - 3, x0 - 6, B); ctx.quadraticCurveTo(x0, B + 1.6, x0 + 6, B - .4);
  ctx.quadraticCurveTo(x0 + 8.5, B - 3.5, x0 + 7, top + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .4); ctx.lineWidth = .6; ctx.setLineDash([1.2, 1.2]);
  ctx.beginPath(); ctx.moveTo(x0 - 6.6, top + 3); ctx.quadraticCurveTo(x0 - 7.8, B - 3, x0 - 5.2, B - 1.3); ctx.quadraticCurveTo(x0, B + .2, x0 + 5, B - 1.7); ctx.quadraticCurveTo(x0 + 7, B - 3.6, x0 + 5.8, top + 3); ctx.stroke(); ctx.setLineDash([]);
}

/** O assento: patilha alta atrás, arção com cabeça na frente, e o brilho do couro gasto no meio. */
function seat(ctx: CanvasRenderingContext2D, p: Palette, x0: number, top: number): void {
  const leather = ctx.createLinearGradient(x0 - 10, top - 6, x0 + 6, top + 5);
  leather.addColorStop(0, shade(p.tack, .45)); leather.addColorStop(.55, shade(p.tack, .05)); leather.addColorStop(1, shade(p.tack, -.4));
  ctx.fillStyle = leather; ctx.strokeStyle = EDGE; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x0 - 11, top + 2.5);
  ctx.quadraticCurveTo(x0 - 12.2, top - 5.5, x0 - 8.6, top - 6.2); // patilha
  ctx.quadraticCurveTo(x0 - 6.6, top - 6.2, x0 - 6.4, top - 3.4);
  ctx.quadraticCurveTo(x0 - .5, top - .4, x0 + 5.2, top - 3); // fundo do assento
  ctx.quadraticCurveTo(x0 + 6.2, top - 6.6, x0 + 8.4, top - 7); // arção
  ctx.quadraticCurveTo(x0 + 10.6, top - 7.2, x0 + 10.2, top - 4.6);
  ctx.quadraticCurveTo(x0 + 11.6, top - 1, x0 + 10.6, top + 3);
  ctx.quadraticCurveTo(x0, top + 6, x0 - 11, top + 2.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  // cabeça do arção, em latão
  ellipse(ctx, x0 + 9, top - 7.4, 1.6, 1.1, BRASS); ellipse(ctx, x0 + 8.6, top - 7.8, .6, .4, GLINT);
  // borda da patilha e brilho do assento
  ctx.strokeStyle = shade(p.tack, -.5); ctx.lineWidth = .9;
  ctx.beginPath(); ctx.moveTo(x0 - 10.3, top + 1.5); ctx.quadraticCurveTo(x0 - 11, top - 4.6, x0 - 8.4, top - 5.1); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .45); ctx.lineWidth = 1.1; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x0 - 4.8, top - 2.4); ctx.quadraticCurveTo(x0 - .4, top - .6, x0 + 3.6, top - 2.4); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .55); ctx.lineWidth = .7; ctx.setLineDash([1.6, 1.4]);
  ctx.beginPath(); ctx.moveTo(x0 - 9.4, top + 1.6); ctx.quadraticCurveTo(x0, top + 4, x0 + 9.4, top + 1.8); ctx.stroke(); ctx.setLineDash([]);
}

/** O loro desce de baixo do assento até o estribo de ferro, que pende à frente da aba. */
function stirrup(ctx: CanvasRenderingContext2D, p: Palette, x0: number, top: number, drop: number): void {
  // o pé do cavaleiro fica sempre à mesma distância do assento (a perna dele não muda de montaria), então o estribo também
  const sx = x0 + 2, sy = top + Math.min(13, drop + 1.5);
  ctx.lineCap = "round";
  ctx.strokeStyle = EDGE; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(sx, top + 3); ctx.quadraticCurveTo(sx + .8, (top + sy) / 2, sx, sy - 2.2); ctx.stroke();
  ctx.strokeStyle = shade(p.tack, -.15); ctx.lineWidth = 1.4; ctx.stroke();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(sx - 2.6, sy + 1.6); ctx.quadraticCurveTo(sx - 2.8, sy - 2.6, sx, sy - 2.6); ctx.quadraticCurveTo(sx + 2.8, sy - 2.6, sx + 2.6, sy + 1.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx - 3.2, sy + 1.8); ctx.quadraticCurveTo(sx, sy + 2.6, sx + 3.2, sy + 1.8); ctx.stroke();
  ctx.strokeStyle = IRON; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(sx - 2.6, sy + 1.6); ctx.quadraticCurveTo(sx - 2.8, sy - 2.6, sx, sy - 2.6); ctx.quadraticCurveTo(sx + 2.8, sy - 2.6, sx + 2.6, sy + 1.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx - 3.2, sy + 1.8); ctx.quadraticCurveTo(sx, sy + 2.6, sx + 3.2, sy + 1.8); ctx.stroke();
  ctx.strokeStyle = rgba(GLINT, .7); ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(sx - 1.8, sy - 1.6); ctx.quadraticCurveTo(sx - .6, sy - 2.3, sx + .6, sy - 2.1); ctx.stroke();
}

export function drawSaddle(ctx: CanvasRenderingContext2D, p: Palette, t: TorsoSpec): void {
  const x0 = saddleCenterX(t), top = t.back - .5, drop = Math.min(15, (t.bellyFront - t.back) - 5);
  ctx.save();
  blanket(ctx, p, x0, top, drop);
  fender(ctx, p, x0, top, drop);
  // cilha: desce à frente da aba até a barriga, com fivela de latão
  const girthX = x0 + 5.5, belly = t.bellyFront + 1, by = top + drop * .8;
  ctx.lineCap = "butt";
  ctx.strokeStyle = EDGE; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(girthX, top + 4); ctx.quadraticCurveTo(girthX + 1.5, (top + belly) / 2, girthX - .5, belly); ctx.stroke();
  ctx.strokeStyle = p.tack; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = EDGE; ctx.fillRect(girthX - 1.3, by - 2, 3.4, 4);
  ctx.strokeStyle = BRASS; ctx.lineWidth = .9; ctx.strokeRect(girthX - .9, by - 1.6, 2.6, 3.2);
  ellipse(ctx, girthX + .2, by - 1, .45, .45, GLINT);
  seat(ctx, p, x0, top);
  stirrup(ctx, p, x0, top, drop);
  ctx.restore();
}
