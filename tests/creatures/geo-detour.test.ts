import test from "node:test";
import assert from "node:assert/strict";
import {geoDetourSide} from "../../src/engine/movement/geoDetour.ts";
import {isGeoRouteShorter} from "../../src/engine/geometry/geoRouteCost.ts";
import {RegionalMonster} from "../../src/actors/RegionalMonster.ts";
import {Player} from "../../src/actors/Player.ts";

const origin={x:0,y:0},goal={x:80,y:0},east={x:1,y:0};
test("o comparador Geo decide comprimento com margem estrita e empate",()=>{
  assert.equal(isGeoRouteShorter(origin,[{x:3,y:4}],[{x:7,y:0}]),true);
  assert.equal(isGeoRouteShorter(origin,[{x:3,y:4}],[{x:6,y:0}]),false);
  assert.equal(isGeoRouteShorter(origin,[{x:1,y:1}],[{x:-1,y:1}]),false);
  assert.equal(isGeoRouteShorter(origin,[{x:NaN,y:0}],[goal]),false);
});
test("lado livre substitui lado bloqueado; ambos bloqueados mantêm semente",()=>{
  const upOnly={canMove:(_x:number,y:number)=>y<=0};
  assert.equal(geoDetourSide(origin,goal,east,1,32,upOnly),-1);
  assert.equal(geoDetourSide(origin,goal,east,-1,32,upOnly),-1);
  assert.equal(geoDetourSide(origin,goal,east,1,32,{canMove:(_x,y)=>y===0}),1);
});
test("apenas a rota que chega ao objetivo sem cortar parede vence",()=>{
  const wall={canMove:(x:number,y:number)=>!(x>9&&x<42&&y>=-3)};
  assert.equal(geoDetourSide(origin,goal,east,1,32,wall),-1);
});
test("duas rotas válidas: núcleo Geo seleciona a mais curta, preserva empate",()=>{
  const free={canMove:()=>true};
  assert.equal(geoDetourSide(origin,goal,{x:1,y:.5},1,32,free),-1);
  assert.equal(geoDetourSide(origin,goal,east,1,32,free),1);
  assert.equal(geoDetourSide(origin,goal,east,-1,32,free),-1);
});
test("entradas inválidas preservam escolha e não consultam colisão",()=>{
  assert.equal(geoDetourSide(origin,goal,{x:NaN,y:0},-1,32,{canMove:()=>{throw Error("não consultar")}}),-1);
});
test("RegionalMonster contorna pela única lateral livre no seu ciclo real",()=>{
  const hero=new Player();hero.x=80;hero.y=0;
  // id é escolhido com semente preferindo desvio para y positivo.
  const id=Array.from({length:20},(_,i)=>"geo"+i).find(id=>Math.abs([...id].reduce((h,ch)=>Math.imul(h^ch.charCodeAt(0),16777619),2166136261))%2===1)!;
  const creature=new RegionalMonster(id,"snow-golem",0,0);
  const collision={canMove:(x:number,y:number)=>x<=.01&&y<=.01||y<-18||x>=30};
  let minY=0;
  for(let k=0;k<9;k++){creature.update(.05,hero,collision,0,false);assert.ok(collision.canMove(creature.x,creature.y));minY=Math.min(minY,creature.y);}
  assert.ok(minY< -1,"a criatura deve começar a contornar antes de gastar o desvio no lado bloqueado");
});

// O seletor só pode orientar o início da recuperação; reescolher o lado
// a cada tentativa interrompia a progressão em paredes largas.
test("Geo preserva os desvios repetidos de criaturas que não saem na primeira tentativa",()=>{
  for(const scenario of [
    {id:"wall:walking-mushroom",kind:"walking-mushroom",min:60,max:92,half:26,steps:240},
    {id:"around",kind:"ice-elemental",min:20,max:40,half:60,steps:600},
  ] as const){
    const hero=new Player();hero.x=200;hero.y=0;
    const creature=new RegionalMonster(scenario.id,scenario.kind,0,0);
    const wall={canMove:(x:number,y:number)=>!(x>scenario.min&&x<scenario.max&&Math.abs(y)<scenario.half),speedAt:()=>1};
    let passed=false;
    for(let i=0;i<scenario.steps&&!passed;i++){
      creature.update(.05,hero,wall,0,false);
      assert.ok(wall.canMove(creature.x,creature.y));
      passed=creature.x>=scenario.max||(scenario.kind==="walking-mushroom"&&Math.abs(creature.y)>=scenario.half);
    }
    assert.ok(passed,scenario.kind+": não contornou a parede");
  }
});
