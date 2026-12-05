import { monsterPose } from "../../monsterMotion.ts";
import { CREATURE_CATALOG } from "../../../actors/CreatureCatalog.ts";
import { ellipse, hashString, rgba, softShadow } from "../../draw.ts";
import type { RegionalCreatureVisual } from "../../regionalCreatures.ts";
import type { Palette } from "./southGeometry.ts";
import { GLOW } from "./southGeometry.ts";
import { drawCastRing, drawHealthBar, drawHurtGlow } from "./creatureOverlays.ts";
import { drawLit } from "../../lighting/litSprite.ts";
import { visualGroup } from "../../lighting/visualKey.ts";
import { facingKey, paintFacing } from "./facing.ts";
/** Animação e indicador visual compartilhados, sem selecionar anatomias. */
export function renderWave3Frame(ctx:CanvasRenderingContext2D,
 actor:RegionalCreatureVisual,sx:number,sy:number,time:number,c:Palette,
 draw:(ctx:CanvasRenderingContext2D,c:Palette,time:number)=>void,shadowRadius=16):void {
  const seed=hashString(actor.id??actor.kind);
  ctx.save();ctx.translate(sx,sy);
  softShadow(ctx,0,3,shadowRadius,5,.3);
  const pose=monsterPose(actor,time);ctx.translate(pose.sway,pose.lift);ctx.rotate(pose.tilt);ctx.scale(pose.stretchX,pose.stretchY);
  drawLit({key:facingKey(actor,time),group:visualGroup(actor)},ctx,lit=>{
    paintFacing(actor,lit,()=>draw(lit,c,time));
    // Stable micro-highlights supply material structure even on the smallest actors.
    for(let i=0;i<13;i++){
      const x=Math.sin(i*9.31+seed*7)*11,y=-12-Math.abs(Math.cos(i*5.71+seed))*19;
      ellipse(lit,x,y,1+i%3*.25,.55,rgba(i%2?c.accent:c.light,.64));
      ellipse(lit,x-.4,y-.4,.42,.3,rgba(GLOW,.62));
    }
  });
  drawHurtGlow(ctx,actor.hurtTime??0);
  drawCastRing(ctx,c,actor.casting??0);
  ctx.restore();
  drawHealthBar(ctx,sx,sy,actor.hp,CREATURE_CATALOG[actor.kind].maxHp);
}
