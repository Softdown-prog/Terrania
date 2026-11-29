import { ellipse, rgba } from "../../../draw.ts";
import type { HeroDrawContext } from "../../context.ts";
import { DRUID_BODY as B } from "../palette.ts";

/**
 * O rosto do Druida (ADR 0129), marcado e sereno: maçãs do rosto suaves, olhos cor de âmbar de pálpebra baixa, sobrancelhas inclinadas e a **pintura de folhas** em
 * verde (três folhinhas em arco na bochecha e uma risca na testa). Acompanha o olhar, pisca e franze como os outros (o quadro traz `closed`, `fierce`, `shout` e
 * `hurting`). De costas não há rosto.
 */
export function face(c: HeroDrawContext, ctx: CanvasRenderingContext2D): void {
  const { tone, headX: hx, headY: hy, side, faceX, faceY, closed, fierce, shout, hurting } = c;
  const skin = ctx.createRadialGradient(hx - 2 + side, hy - 2, 1, hx, hy + 1, 9);
  skin.addColorStop(0, tone(B.skin.light)); skin.addColorStop(0.7, tone(B.skin.mid)); skin.addColorStop(1, tone(B.skin.dark));
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(hx - 6.8 + side * 1.4, hy - 3.6);
  ctx.quadraticCurveTo(hx, hy - 6.8, hx + 6.8 + side * 1.4, hy - 3.6);
  ctx.quadraticCurveTo(hx + 8 + side * 1.2, hy + 3, hx + 3 + side, hy + 9.4);       // maçã do rosto e queixo suaves
  ctx.quadraticCurveTo(hx + side * 0.6, hy + 10.4, hx - 3 + side, hy + 9.4);
  ctx.quadraticCurveTo(hx - 8 + side * 1.2, hy + 3, hx - 6.8 + side * 1.4, hy - 3.6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba(B.skin.dark, 0.5); ctx.lineWidth = 0.6; ctx.stroke();
  const eyeY = hy + 0.8 + faceY * 0.7;
  const eyes = side === 0 ? [-2.9, 2.9] : [side * 3.6];
  for (const ex of eyes) {
    const x = hx + ex + side * 1.2;
    ellipse(ctx, x, eyeY, 1.8, 1.9 * (1 - closed) + 0.25, B.eyeWhite);
    ellipse(ctx, x + faceX * 0.6, eyeY + faceY * 0.5, 1.25, 1.5 * (1 - closed) + 0.2, B.iris);
    ellipse(ctx, x + faceX * 0.6, eyeY + faceY * 0.5 + 0.3, 1, 0.75 * (1 - closed) + 0.1, B.irisDark);
    ellipse(ctx, x + faceX * 0.6, eyeY + faceY * 0.5, 0.55, 0.85 * (1 - closed) + 0.1, B.pupil);
    if (closed < 0.5) ellipse(ctx, x + 0.45, eyeY - 0.6, 0.4, 0.4, B.glint);
    // pálpebra baixa e sobrancelha inclinada para dentro, que desce ao golpear
    ctx.strokeStyle = tone(B.lash); ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(x - 2.1, eyeY - 1.2 * (1 - closed) - 0.1); ctx.quadraticCurveTo(x, eyeY - 1.9 * (1 - closed) - 0.2, x + 2.1, eyeY - 1.1 * (1 - closed) - 0.1); ctx.stroke();
    const inward = ex < 0 ? 1 : -1;
    ctx.strokeStyle = rgba(B.hair.dark, 0.95); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - 2.3, eyeY - 3.2 - inward * 0.6 + fierce * (ex < 0 ? -0.8 : 0.8)); ctx.lineTo(x + 2.3, eyeY - 3.2 + inward * 0.6 + fierce * (ex < 0 ? 0.8 : -0.8)); ctx.stroke();
  }
  // a pintura de folhas: uma risca na testa e três folhinhas em arco em cada bochecha (uma só, a do lado do olhar, de perfil)
  ctx.strokeStyle = B.paint; ctx.lineWidth = 0.9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(hx + side * 1.4, hy - 5.8); ctx.lineTo(hx + side * 1.4, hy - 3.4); ctx.stroke();
  ctx.lineCap = "butt";
  const cheeks = side === 0 ? [-1, 1] : [side];
  for (const k of cheeks) {
    for (let i = 0; i < 3; i++) {
      const lx = hx + k * (4.6 + i * 0.4) + side * 1.4, ly = hy + 3.4 + i * 1.3, tilt = k * (0.5 + i * 0.25);
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(tilt);
      ellipse(ctx, 0, 0, 1.2, 0.55, B.paint);
      ctx.strokeStyle = B.paintDark; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(-1.1, 0); ctx.lineTo(1.1, 0); ctx.stroke();
      ctx.restore();
    }
  }
  // nariz, orelha de perfil, rubor e boca
  ctx.strokeStyle = rgba(B.skin.dark, 0.8); ctx.lineWidth = 0.6;
  ctx.beginPath(); ctx.moveTo(hx + side * 1.4, hy + 1.6); ctx.quadraticCurveTo(hx + side * 1.4 + 0.7, hy + 3.6, hx + side * 1.4 - 0.5, hy + 4.5); ctx.stroke();
  if (side !== 0) ellipse(ctx, hx + side * 7, hy + 2.8, 1.1, 1.6, tone(B.skin.dark));
  ellipse(ctx, hx - 4.8 + side * 1.4, hy + 5, 1.4, 0.8, rgba(B.blush, 0.14));
  ellipse(ctx, hx + 4.8 + side * 1.4, hy + 5, 1.4, 0.8, rgba(B.blush, 0.14));
  if (shout) ellipse(ctx, hx + side * 1.8, hy + 7.2, 1.3, 0.9 + (hurting ? 0.6 : 0), tone(B.mouthOpen));
  else { ctx.strokeStyle = tone(B.mouth); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(hx + side * 1.8 - 1.4, hy + 7.1); ctx.quadraticCurveTo(hx + side * 1.8, hy + 7.7, hx + side * 1.8 + 1.4, hy + 7.1); ctx.stroke(); }
}
