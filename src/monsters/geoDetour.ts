import {clearPath,type CollisionMap} from "../world/collision.ts";
import {isGeoRouteShorter} from "../engine/geometry/geoRouteCost.ts";

type Point=Readonly<{x:number;y:number}>;
type Side=1|-1;
/** Examina somente quando o motor detecta um novo empaque, não a cada frame.
 * Sondas laterais limitadas; ambas usam o próprio validador de colisões.
 * Se ambas ligam ao herói, Geo Notebook compara o comprimento de duas rotas.
 * Empates, ambiguidades, ausência de saída e entradas inválidas preservam o lado antigo.
 */
export function geoDetourSide(current:Point,goal:Point,step:Point,preferred:Side,
  probeDistance:number,collision:CollisionMap):Side{
  if(![current.x,current.y,goal.x,goal.y,step.x,step.y,probeDistance].every(Number.isFinite) ||
    probeDistance<=0)return preferred;
  const norm=Math.hypot(step.x,step.y);
  if(norm<.001||!collision.canMove(current.x,current.y))return preferred;
  const distance=Math.min(96,Math.max(12,probeDistance));
  const other:Side=preferred===1?-1:1;
  const sidePoint=(side:Side)=>({x:current.x-step.y/norm*distance*side,y:current.y+step.x/norm*distance*side});
  const a=sidePoint(preferred),b=sidePoint(other);
  const aLegal=clearPath(current,a,collision),bLegal=clearPath(current,b,collision);
  // Uma rota inteira bloqueada não significa que a criatura esteja impedida
  // de dar um passo em segurança. Preserve a recuperação original se nenhuma sonda passar.
  if(!aLegal&&!bLegal)return preferred;
  if(!aLegal)return other;
  if(!bLegal)return preferred;
  const aGoal=clearPath(a,goal,collision),bGoal=clearPath(b,goal,collision);
  if(aGoal!==bGoal)return bGoal?other:preferred;
  if(!aGoal)return preferred;
  return isGeoRouteShorter(current,[b,goal],[a,goal])?other:preferred;
}
