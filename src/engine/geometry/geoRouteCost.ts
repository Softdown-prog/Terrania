// Adaptação de rota para o núcleo Geo Notebook original da Softdown.
import {parse,add,mul,sub,type Rational} from "./geo-notebook/rational.ts";
import {compareRadicalSums} from "./geo-notebook/radicals.ts";
type Point=Readonly<{x:number;y:number}>;

function decimal(value:number):Rational {
  if(!Number.isFinite(value))throw new RangeError("invalid_route_coordinate");
  const match=/^(-?)([0-9]+)(?:\.([0-9]+))?(?:e([+-]?[0-9]+))?$/.exec(String(value));
  if(!match||match[2]===undefined)throw new RangeError("invalid_route_coordinate");
  const fraction=match[3]??"",power=Number(match[4]??"0")-fraction.length;
  if(Math.abs(power)>127)throw new RangeError("route_coordinate_out_of_range");
  const digits=(match[1]??"")+match[2]+fraction;
  return power>=0?parse(digits+"0".repeat(power)):parse(digits+"/1"+"0".repeat(-power));
}
function radicands(origin:Point,route:readonly Point[]):Rational[]{
  let previous=[decimal(origin.x),decimal(origin.y)] as const;
  return route.map(point=>{
    const current=[decimal(point.x),decimal(point.y)] as const;
    const dx=sub(current[0],previous[0]),dy=sub(current[1],previous[1]);
    previous=current;
    return add(mul(dx,dx),mul(dy,dy));
  });
}
/** L(nova)+1 px < L(atual); empate ou inconclusivo preserva a preferência.
 * Não comprova colisões: estas permanecem sob autoridade do jogo.
 */
export function isGeoRouteShorter(origin:Point,candidate:readonly Point[],current:readonly Point[]):boolean{
  if(!candidate.length||!current.length||candidate.length>63||current.length>64)return false;
  try{
    const left=radicands(origin,candidate);left.push(parse("1"));
    return compareRadicalSums(left,radicands(origin,current),128)===-1;
  }catch(error){
    if(error instanceof RangeError)return false;
    throw error;
  }
}
