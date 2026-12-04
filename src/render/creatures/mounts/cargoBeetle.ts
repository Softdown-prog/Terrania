/**
 * Escaravelho de Carga: corpo hexápode, élitros, ferragens e bagagem.
 * A carga é desenho do arnês, não inventário real ou capacidade simulada.
 */
import type { Palette } from "./geometry.ts";
import { drawLeg, legPose, type LegSpec } from "../shared/anatomy/limbs.ts";
import type { MountGaitState } from "../shared/anatomy/gait.ts";
import { ellipse, rgba, shade, TAU } from "../../draw.ts";
export const C={
  shell:"#8d8868", shellLight:"#d6d0a0",shellDark:"#403e36",gold:"#d4ad68",
  bronze:"#a87b48", bone:"#efe0b7", leather:"#77513c", wood:"#775c44",
  shadow:"#252c2c", glint:"#fff3d6", green:"#668473",
} as const;
/** Seis pernas de inseto (três de cada lado), articuladas: o joelho sobe, a pata desce em garra; passo alternado em tripés. */
function legs(ctx:CanvasRenderingContext2D,time:number,far:boolean,gait?:MountGaitState):void{
  for(let i=0;i<3;i++){
    const front=i<2,hipX=-16+i*15+(far?-2:0);
    const spec:LegSpec={hipX,hipY:-20,upper:11+i%2,lower:13,widthTop:6.5,widthKnee:4.6,widthAnkle:3,front,far,foot:"claw",stride:(5+i*.4)*(gait?.moving??1),lift:4.4*(gait?.moving??1)};
    const tripod=(i%2===0)===far?0:Math.PI;
    drawLeg(ctx,PALETTE,spec,legPose(spec,(gait?gait.phase:time*4)+tripod));
  }
}
/** Clareia ou escurece um tom hexadecimal (a cor da bolsa vem do bronze da paleta). */
const shadeHex=(hex:string,k:number):string=>shade(hex,k);
export const PALETTE:Palette={base:C.shell,dark:C.shellDark,light:C.shellLight,accent:C.gold,tack:C.leather};
/** O casco (élitros) visto de lado (ADR 0153): uma cúpula brilhante com a luz no alto, estrias que seguem a curva, a sutura da junção, uma faixa de bronze rebitada na borda e o reflexo. Por baixo, o ventre escuro entre as pernas. */
function elytra(ctx:CanvasRenderingContext2D):void{
  // ventre e abdômen, escuros, entre as pernas
  const belly=ctx.createLinearGradient(0,-26,0,-8);
  belly.addColorStop(0,C.shellDark);belly.addColorStop(1,C.shadow);
  ctx.fillStyle=belly;ctx.strokeStyle=C.shadow;ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(-27,-24);ctx.quadraticCurveTo(-30,-13,-18,-11);ctx.quadraticCurveTo(0,-8,20,-11);ctx.quadraticCurveTo(28,-14,25,-25);ctx.closePath();ctx.fill();ctx.stroke();
  for(let i=0;i<5;i++){ctx.strokeStyle=rgba(C.shellLight,.22);ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(-20+i*10,-23);ctx.quadraticCurveTo(-19+i*10,-17,-21+i*10,-12);ctx.stroke();}
  // a cúpula
  const dome=ctx.createLinearGradient(-8,-56,6,-14);
  dome.addColorStop(0,"#e3dca6");dome.addColorStop(.26,"#a8a164");dome.addColorStop(.62,"#625f3e");dome.addColorStop(1,C.shadow);
  ctx.fillStyle=dome;ctx.strokeStyle=C.shadow;ctx.lineWidth=2;
  const outline=():void=>{ctx.beginPath();ctx.moveTo(-31,-25);ctx.bezierCurveTo(-33,-45,-17,-56,2,-54);ctx.bezierCurveTo(17,-53,27,-44,27,-30);ctx.bezierCurveTo(26,-22,22,-17,16,-16);ctx.quadraticCurveTo(-8,-12,-24,-17);ctx.bezierCurveTo(-29,-19,-31,-22,-31,-25);ctx.closePath();};
  outline();ctx.fill();ctx.stroke();
  ctx.save();outline();ctx.clip();
  // estrias: linhas que correm de trás para a frente acompanhando a curva da cúpula
  for(let k=1;k<=5;k++){
    const y=-54+k*7.2;
    ctx.strokeStyle=rgba(C.shadow,.78-k*.05);ctx.lineWidth=1.4;
    ctx.beginPath();ctx.moveTo(-31,y+14);ctx.bezierCurveTo(-26,y-6+k,-4,y-9+k*1.2,14,y-3+k);ctx.quadraticCurveTo(24,y-1+k*1.2,28,y+8+k);ctx.stroke();
    ctx.strokeStyle=rgba(C.glint,.34);ctx.lineWidth=.7;
    ctx.beginPath();ctx.moveTo(-30,y+13);ctx.bezierCurveTo(-25,y-7+k,-4,y-10+k*1.2,14,y-4+k);ctx.stroke();
  }
  // a sutura onde as duas metades do casco se encontram, caindo do alto para trás
  ctx.strokeStyle=rgba(C.shadow,.8);ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-4,-54);ctx.bezierCurveTo(-12,-44,-18,-30,-22,-17);ctx.stroke();
  // reflexo no alto da cúpula
  ctx.save();ctx.translate(-6,-47);ctx.rotate(-.18);
  const sheen=ctx.createRadialGradient(0,0,1,0,0,15);sheen.addColorStop(0,rgba(C.glint,.62));sheen.addColorStop(1,rgba(C.glint,0));
  ctx.fillStyle=sheen;ctx.beginPath();ctx.ellipse(0,0,15,5,0,0,TAU);ctx.fill();ctx.restore();
  ctx.restore();
  // faixa de bronze rebitada na borda de baixo
  ctx.strokeStyle=C.shadow;ctx.lineWidth=4.4;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-29,-24);ctx.quadraticCurveTo(-8,-12,24,-20);ctx.stroke();
  ctx.strokeStyle=C.bronze;ctx.lineWidth=2.8;ctx.stroke();ctx.strokeStyle=rgba(C.glint,.5);ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(-29,-25);ctx.quadraticCurveTo(-8,-13.4,24,-21.4);ctx.stroke();ctx.lineCap="butt";
  // rebites de latão sobre a faixa (pontos da própria curva de bronze)
  for(let i=0;i<7;i++){const t=.04+i/6*.92,u=1-t,x=u*u*-29+2*u*t*-8+t*t*24,y=u*u*-24+2*u*t*-12+t*t*-20;ellipse(ctx,x,y,.95,.95,C.gold);ellipse(ctx,x-.3,y-.3,.3,.3,C.glint);}
}
/** A cabeça (ADR 0153): o escudo do tórax que desce do casco, a cabeça baixa com um chifre curvo de ponta bifurcada, o olho composto, as mandíbulas em pinça e as antenas com clava. */
export function drawCargoBeetleHead(ctx:CanvasRenderingContext2D,time:number):void{
  // escudo do tórax (pronoto)
  const shield=ctx.createLinearGradient(20,-50,34,-20);
  shield.addColorStop(0,C.shellLight);shield.addColorStop(.5,C.shell);shield.addColorStop(1,C.shellDark);
  ctx.fillStyle=shield;ctx.strokeStyle=C.shadow;ctx.lineWidth=1.8;
  ctx.beginPath();ctx.moveTo(21,-48);ctx.bezierCurveTo(30,-47,36,-39,36,-30);ctx.bezierCurveTo(36,-24,31,-20,24,-20);ctx.bezierCurveTo(20,-28,19,-40,21,-48);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle=rgba(C.glint,.4);ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(24,-45);ctx.quadraticCurveTo(31,-42,33,-34);ctx.stroke();
  ctx.strokeStyle=rgba(C.shadow,.55);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(26,-43);ctx.quadraticCurveTo(24,-33,27,-23);ctx.stroke();
  // as covinhas do escudo do tórax, onde a luz some
  for(const [x,y] of [[29,-41],[31.6,-36],[29.8,-30.6],[27.4,-26]] as const){ctx.strokeStyle=rgba(C.shadow,.5);ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(x,y,1.1,.8,.5,0,TAU);ctx.stroke();}
  // chifre curvo, bifurcado na ponta
  ctx.lineCap="round";ctx.strokeStyle=C.shadow;ctx.lineWidth=6.4;ctx.beginPath();ctx.moveTo(33,-35);ctx.bezierCurveTo(37,-40,43,-44,48,-45);ctx.stroke();
  ctx.strokeStyle=C.shellDark;ctx.lineWidth=4.2;ctx.stroke();ctx.strokeStyle=C.shell;ctx.lineWidth=2.4;ctx.stroke();ctx.strokeStyle=rgba(C.glint,.5);ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(34,-37);ctx.bezierCurveTo(38,-42,43,-45.4,47.4,-46.2);ctx.stroke();
  for(const d of [-1,1]){ctx.strokeStyle=C.shadow;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(47,-45.2);ctx.quadraticCurveTo(50,-45.6+d*1.2,51.4,-45+d*4.4-2.2);ctx.stroke();ctx.strokeStyle=C.shell;ctx.lineWidth=1.2;ctx.stroke();}
  ctx.lineCap="butt";
  // cabeça baixa
  const g=ctx.createLinearGradient(30,-38,46,-22);
  g.addColorStop(0,C.shellLight);g.addColorStop(.6,C.shell);g.addColorStop(1,C.shellDark);
  ctx.fillStyle=g;ctx.strokeStyle=C.shadow;ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(31,-37);ctx.bezierCurveTo(37,-40,44,-36,44,-29);ctx.bezierCurveTo(44,-23,40,-20,35,-21);ctx.bezierCurveTo(30,-22,28.6,-31,31,-37);ctx.closePath();ctx.fill();ctx.stroke();
  // olho composto, escuro e brilhante
  ellipse(ctx,38,-32,4.6,3.6,C.shadow);ellipse(ctx,38.4,-32.3,3.4,2.6,C.green);ellipse(ctx,37.4,-33.4,1.5,1,C.glint);
  ctx.strokeStyle=rgba(C.shadow,.45);ctx.lineWidth=.5;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(35.4+i*1.4,-34.4);ctx.lineTo(36+i*1.6,-30.2);ctx.stroke();}
  // a sobrancelha dura sobre o olho e o brilho da bochecha
  ctx.strokeStyle=C.shadow;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(34,-36);ctx.quadraticCurveTo(38.5,-38.6,42.6,-35);ctx.stroke();
  ctx.strokeStyle=rgba(C.glint,.4);ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(33,-35);ctx.quadraticCurveTo(36,-37.6,40,-36);ctx.stroke();
  // mandíbulas em pinça
  ctx.lineCap="round";for(const d of [0,1]){ctx.strokeStyle=C.shadow;ctx.lineWidth=3.8-d;ctx.beginPath();ctx.moveTo(41,-25+d*2.4);ctx.quadraticCurveTo(48,-26.6+d*3,48.6,-20.6+d*1.4);ctx.stroke();ctx.strokeStyle=d?C.shellDark:C.bone;ctx.lineWidth=2-d*.6;ctx.stroke();}ctx.lineCap="butt";
  // antena com clava de três lâminas
  const sway=Math.sin(time*1.8)*.8;
  // a antena de longe, atrás da cabeça: mais fina e escura, com a clava fechada
  ctx.lineCap="round";ctx.strokeStyle=C.shadow;ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(40,-35);ctx.quadraticCurveTo(44,-41+sway*.6,47,-40.6+sway*.6);ctx.stroke();ctx.strokeStyle=C.bronze;ctx.lineWidth=.9;ctx.stroke();ctx.lineCap="butt";
  for(let i=0;i<3;i++){ctx.save();ctx.translate(47,-40.6+sway*.6);ctx.rotate(-1+i*.5);ctx.beginPath();ctx.ellipse(2.4,0,2.6,1,0,0,TAU);ctx.fillStyle=C.shellDark;ctx.fill();ctx.strokeStyle=C.shadow;ctx.lineWidth=.6;ctx.stroke();ctx.restore();}
  ctx.strokeStyle=C.shadow;ctx.lineWidth=2.2;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(41,-34.4);ctx.quadraticCurveTo(46,-38+sway,50,-36.4+sway);ctx.stroke();ctx.strokeStyle=C.gold;ctx.lineWidth=1.1;ctx.stroke();ctx.lineCap="butt";
  for(let i=0;i<3;i++){ctx.save();ctx.translate(50,-36.4+sway);ctx.rotate(-.7+i*.55);ctx.beginPath();ctx.ellipse(2.8,0,3.2,1.2,0,0,TAU);ctx.fillStyle=i%2?C.gold:C.bronze;ctx.fill();ctx.strokeStyle=C.shadow;ctx.lineWidth=.7;ctx.stroke();ctx.restore();}
}
/** A cilha de couro que dá a volta no casco, acompanhando a curva da cúpula, com fivela de latão. */
function girth(ctx:CanvasRenderingContext2D,x:number,lean:number):void{
  ctx.lineCap="round";
  ctx.strokeStyle=C.shadow;ctx.lineWidth=5.4;ctx.beginPath();ctx.moveTo(x,-53+Math.abs(x)*.05);ctx.bezierCurveTo(x+lean,-42,x+lean*1.4,-30,x+lean*.4,-14);ctx.stroke();
  ctx.strokeStyle=C.leather;ctx.lineWidth=3.4;ctx.stroke();
  ctx.strokeStyle=rgba(C.glint,.35);ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x-1,-52);ctx.bezierCurveTo(x+lean-1,-42,x+lean*1.4-1,-30,x+lean*.4-1,-15);ctx.stroke();
  ctx.setLineDash([1.4,1.4]);ctx.strokeStyle=rgba(C.bone,.4);ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(x+.8,-50);ctx.bezierCurveTo(x+lean+.8,-42,x+lean*1.4+.8,-30,x+lean*.4+.8,-16);ctx.stroke();ctx.setLineDash([]);
  ctx.lineCap="butt";
  const bx=x+lean*1.15,by=-27;ctx.fillStyle=C.shadow;ctx.fillRect(bx-3,by-3.6,6,7.2);ctx.fillStyle=C.gold;ctx.fillRect(bx-2.2,by-2.8,4.4,5.6);ctx.fillStyle=C.shadow;ctx.fillRect(bx-1.1,by-1.6,2.2,3.2);ellipse(ctx,bx-.9,by-2,.7,.5,C.glint);
}
function harness(ctx:CanvasRenderingContext2D):void{
  girth(ctx,-14,-1.5);girth(ctx,12,2.5);
  // cabresto de peito, à frente do tórax, e rabicho atrás: duas correias curtas
  ctx.lineCap="round";ctx.strokeStyle=C.shadow;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(22,-34);ctx.quadraticCurveTo(25,-28,22,-21);ctx.stroke();ctx.strokeStyle=C.leather;ctx.lineWidth=2.4;ctx.stroke();ctx.lineCap="butt";
  ellipse(ctx,23,-28,1.9,1.9,C.gold);ellipse(ctx,22.6,-28.5,.6,.5,C.glint);
}
/**
 * Uma bolsa de couro pendurada na cilha: a barriga que incha embaixo, a aba de cima com o recorte em curva, a correia com fivela, o pesponto e as dobras, em vez de uma caixa reta.
 * `tilt` a inclina um pouco para fora, como uma bolsa cheia que balança.
 */
function bag(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,tilt:number,seed:number):void{
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
  const L=-w/2,R=w/2,T=-h/2,B=h/2;
  const leather=ctx.createLinearGradient(L,T,R,B);
  leather.addColorStop(0,shadeHex(C.bronze,.3));leather.addColorStop(.5,C.leather);leather.addColorStop(1,C.shadow);
  ctx.fillStyle=leather;ctx.strokeStyle=C.shadow;ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(L+3,T);ctx.lineTo(R-3,T);ctx.bezierCurveTo(R+2,T+h*.18,R+4,T+h*.6,R-1,B-3);ctx.quadraticCurveTo(R-3,B+1.4,0,B+1);ctx.quadraticCurveTo(L+3,B+1.4,L+1,B-3);ctx.bezierCurveTo(L-4,T+h*.6,L-2,T+h*.18,L+3,T);ctx.closePath();ctx.fill();ctx.stroke();
  // dobras e o brilho do couro esticado
  ctx.strokeStyle=rgba(C.shadow,.4);ctx.lineWidth=.8;
  for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(L+3+i*3,T+h*.4);ctx.quadraticCurveTo(L+5+i*3+seed,T+h*.62,L+3+i*3.4,B-3);ctx.stroke();}
  ctx.strokeStyle=rgba(C.glint,.34);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(R-4,T+h*.34);ctx.quadraticCurveTo(R-1.4,T+h*.58,R-4,B-6);ctx.stroke();
  // aba de cima
  const flap=ctx.createLinearGradient(0,T,0,T+h*.5);flap.addColorStop(0,C.leather);flap.addColorStop(1,C.shellDark);
  ctx.fillStyle=flap;ctx.strokeStyle=C.shadow;ctx.lineWidth=1.2;
  ctx.beginPath();ctx.moveTo(L+3,T);ctx.lineTo(R-3,T);ctx.bezierCurveTo(R+1,T+h*.1,R+1.4,T+h*.3,R-1,T+h*.46);ctx.quadraticCurveTo(0,T+h*.58,L+1,T+h*.46);ctx.bezierCurveTo(L-1.4,T+h*.3,L-1,T+h*.1,L+3,T);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle=rgba(C.bone,.55);ctx.lineWidth=.6;ctx.setLineDash([1.4,1.2]);ctx.beginPath();ctx.moveTo(L+3,T+1.8);ctx.lineTo(R-3,T+1.8);ctx.moveTo(L+2.6,T+h*.38);ctx.quadraticCurveTo(0,T+h*.5,R-2.6,T+h*.38);ctx.stroke();ctx.setLineDash([]);
  // correia com fivela
  ctx.fillStyle=C.shadow;ctx.fillRect(-1.9,T+h*.2,3.8,h*.52);ctx.fillStyle=C.leather;ctx.fillRect(-1.2,T+h*.2+.4,2.4,h*.52-.8);
  ctx.fillStyle=C.shadow;ctx.fillRect(-3.2,T+h*.4,6.4,5.4);ctx.fillStyle=C.gold;ctx.fillRect(-2.4,T+h*.4+.8,4.8,3.8);ctx.fillStyle=C.shadow;ctx.fillRect(-1,T+h*.4+1.8,2,1.8);
  ctx.restore();
}
/** O rolo de coberta amarrado em cima da bolsa de trás: um cilindro listrado com duas cordas. */
function bedroll(ctx:CanvasRenderingContext2D,x:number,y:number,w:number):void{
  ctx.save();ctx.translate(x,y);ctx.rotate(-.06);
  const g=ctx.createLinearGradient(0,-4.4,0,4.4);g.addColorStop(0,C.shellLight);g.addColorStop(.5,C.green);g.addColorStop(1,C.shellDark);
  ctx.fillStyle=g;ctx.strokeStyle=C.shadow;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-w/2,-3.6);ctx.lineTo(w/2,-3.6);ctx.quadraticCurveTo(w/2+2.6,0,w/2,3.6);ctx.lineTo(-w/2,3.6);ctx.quadraticCurveTo(-w/2-2.6,0,-w/2,-3.6);ctx.closePath();ctx.fill();ctx.stroke();
  ellipse(ctx,w/2,0,2.2,3.5,C.shellDark);ctx.strokeStyle=C.shadow;ctx.lineWidth=.9;ctx.beginPath();ctx.ellipse(w/2,0,2.2,3.5,0,0,TAU);ctx.stroke();
  ctx.strokeStyle=rgba(C.bone,.7);ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(w/2-1.4,0);ctx.bezierCurveTo(w/2-3,-1.4,w/2-3.4,1.4,w/2-2,2.4);ctx.stroke();
  for(const cx of [-w*.28,w*.24]){ctx.strokeStyle=C.shadow;ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(cx,-3.8);ctx.lineTo(cx,3.8);ctx.stroke();ctx.strokeStyle=C.bronze;ctx.lineWidth=1.2;ctx.stroke();}
  ctx.restore();
}
/** O cantil pendurado na bolsa da frente: bojo de couro, gargalo e rolha, com a alça presa. */
function flask(ctx:CanvasRenderingContext2D,x:number,y:number):void{
  ctx.save();ctx.translate(x,y);ctx.rotate(.14);
  ctx.strokeStyle=C.shadow;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(-1,-8);ctx.quadraticCurveTo(-3,-12,-.4,-13);ctx.stroke();ctx.strokeStyle=C.leather;ctx.lineWidth=1.2;ctx.stroke();
  const g=ctx.createRadialGradient(-1.6,-1.6,1,0,0,7.4);g.addColorStop(0,C.shellLight);g.addColorStop(.6,C.wood);g.addColorStop(1,C.shellDark);
  ctx.fillStyle=g;ctx.strokeStyle=C.shadow;ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(0,0,5.2,7,0,0,TAU);ctx.fill();ctx.stroke();
  ctx.fillStyle=C.wood;ctx.fillRect(-1.5,-10,3,3.4);ctx.strokeRect(-1.5,-10,3,3.4);ellipse(ctx,0,-10,1.6,.8,C.bone);
  ctx.strokeStyle=rgba(C.bone,.6);ctx.lineWidth=.6;ctx.setLineDash([1.2,1]);ctx.beginPath();ctx.ellipse(0,0,3.6,5.4,0,0,TAU);ctx.stroke();ctx.setLineDash([]);
  ctx.restore();
}
function load(ctx:CanvasRenderingContext2D,time:number):void{
  const sway=(side:number):number=>Math.sin(time*1.4+side)*.35;
  ctx.save();ctx.translate(0,sway(-1));bag(ctx,-23,-31,20,24,-.07,.6);bedroll(ctx,-23,-45,21);ctx.restore();
  ctx.save();ctx.translate(0,sway(1));bag(ctx,17,-27,17,21,.07,-.4);flask(ctx,27,-21);ctx.restore();
}
function dust(ctx:CanvasRenderingContext2D,time:number):void{
  for(let i=0;i<12;i++){
    const x=-32+i*5.6,y=3+Math.sin(time*1.1+i)*2;
    ellipse(ctx,x,y,1+i%3*.6,.7,rgba(i%2?C.bronze:C.shellLight,(1-i/12)*.24));
  }
}
export function renderCargoBeetleDetail(ctx:CanvasRenderingContext2D,time:number,gait?:MountGaitState):void{
  legs(ctx,time,true,gait);elytra(ctx);legs(ctx,time,false,gait);drawCargoBeetleHead(ctx,time);harness(ctx);load(ctx,time);dust(ctx,time);
}
