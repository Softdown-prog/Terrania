import { expect, test } from "@playwright/test";
import { MAP_VERSION } from "../../src/world/mapSize.ts";
import { SeedCollision, clearPath } from "../../src/world/collision.ts";

const origin={x:272,y:80}, seed=842136, cell=224;
const headings=[
  {name:"front",row:0,dx:0,dy:1,keys:["s"]},{name:"back",row:1,dx:0,dy:-1,keys:["w"]},
  {name:"side",row:2,dx:1,dy:0,keys:["d"]},{name:"west",row:3,dx:-1,dy:0,keys:["a"]},
  {name:"frontSide",row:4,dx:1,dy:1,keys:["d","s"]},{name:"frontWest",row:5,dx:-1,dy:1,keys:["a","s"]},
  {name:"backSide",row:6,dx:1,dy:-1,keys:["d","w"]},{name:"backWest",row:7,dx:-1,dy:-1,keys:["a","w"]},
] as const;
interface Draw {row:number;col:number;determinant:number;center:boolean}
interface Probe { mountSpriteDraws: Draw[] }

for(const heading of headings) test(`Cavalo 3D: ${heading.name}, passada, repouso e controle real`,async({page},info)=>{
  test.setTimeout(90_000);
  const length=Math.hypot(heading.dx,heading.dy);
  expect(clearPath(origin,{x:origin.x+heading.dx/length*160,y:origin.y+heading.dy/length*160},new SeedCollision(seed))).toBe(true);
  const errors:string[]=[],requests:string[]=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("request",request=>{if(request.url().endsWith("/mounts/warhorse.png"))requests.push(request.url());});
  await page.addInitScript(({origin,seed,mapVersion,cell})=>{
    localStorage.setItem("terrania-origins-v1",JSON.stringify({mapVersion,seed,...origin,hp:9999,kills:0,defeated:[],
      experience:15*40*39,heroClass:"knight",mounts:{stableTier:1,ridingTier:1,owned:["warhorse"],saddled:["warhorse"],active:"warhorse",stamina:180}}));
    localStorage.setItem("terrania-preferences-v1",JSON.stringify({zoom:1,effects:true,cameraMotion:false}));
    const draws:Draw[]=[];Object.assign(window,{mountSpriteDraws:draws});
    const original=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(...args:Parameters<typeof original>):void {
      const image=args[0];
      if(image instanceof HTMLImageElement&&image.src.endsWith("/mounts/warhorse.png")&&args.length===9){
        const m=this.getTransform();
        draws.push({row:Number(args[2])/cell,col:Number(args[1])/cell,determinant:m.a*m.d-m.b*m.c,
          center:Math.abs(m.e-this.canvas.width/2)<8&&Math.abs(m.f-this.canvas.height/2)<8});
        if(draws.length>3000)draws.shift();
      }
      Reflect.apply(original,this,args);
    };
  },{origin,seed,mapVersion:MAP_VERSION,cell});
  await page.clock.install({time:new Date("2026-01-01T00:00:00Z")});
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("/jogar/?modo=solo");
  await expect.poll(async()=>{await page.clock.runFor(32);return page.locator("canvas#game").count();},{timeout:40_000}).toBe(1);
  await expect.poll(async()=>{
    await page.clock.runFor(32);
    return page.evaluate(()=>(window as unknown as Probe).mountSpriteDraws.length>0);
  },{timeout:40_000,message:"atlas real carregado no herói montado"}).toBe(true);
  await expect(page.locator("#mountStatus")).toContainText("Cavalo de Batalha");
  const tip=page.getByRole("button",{name:"Fechar dica"});if(await tip.count())await tip.click();
  const android=info.project.name==="android";
  const touch=android?await page.context().newCDPSession(page):null;
  if(touch){
    const stick=(await page.locator("#joystick").boundingBox())!;
    const radius=Math.min(stick.width,stick.height)*.31;
    await touch.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      x:stick.x+stick.width/2+heading.dx/length*radius,y:stick.y+stick.height/2+heading.dy/length*radius,id:1,radiusX:3,radiusY:3,force:1}]});
  }else for(const key of heading.keys)await page.keyboard.down(key);
  await expect.poll(async()=>{
    await page.clock.runFor(64);
    // O save já possui o cavalo: não nasce o garrano selvagem. O único atlas
    // de montaria observado é o do herói, sem depender do atraso da câmera.
    return page.evaluate(row=>new Set((window as unknown as Probe).mountSpriteDraws
      .filter(d=>d.row===row&&d.col>0).map(d=>d.col)).size,heading.row);
  },{timeout:25_000,message:"passada verdadeira na direção pedida"}).toBeGreaterThan(2);
  await page.screenshot({path:info.outputPath(`warhorse-${heading.name}-walk.png`)});
  if(touch){await touch.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await touch.detach();}
  else for(const key of heading.keys)await page.keyboard.up(key);
  await page.clock.runFor(600);
  const recent=await page.evaluate(()=>(window as unknown as Probe).mountSpriteDraws.slice(-5));
  expect(recent.length).toBeGreaterThan(0);expect(recent.every(d=>d.row===heading.row&&d.col===0)).toBe(true);
  await page.screenshot({path:info.outputPath(`warhorse-${heading.name}-idle.png`)});
  if(heading.name==="side"){
    await page.setViewportSize({width:851,height:393});await page.clock.runFor(256);
    await expect(page.locator("canvas#game")).toBeVisible();
    await expect(page.locator("#mountStatus")).toContainText("Cavalo de Batalha");
    await page.screenshot({path:info.outputPath("warhorse-side-landscape.png")});
  }
  const draws=await page.evaluate(()=>(window as unknown as Probe).mountSpriteDraws);
  expect(draws.every(d=>d.determinant>0),"nenhuma vista espelha o cavalo").toBe(true);
  expect(requests).toHaveLength(1);expect(errors).toEqual([]);
  await info.attach("mount-sprite-draws",{body:JSON.stringify(draws),contentType:"application/json"});
});

test("Cavalo 3D: falha de imagem mantém o jogo e não repete download a cada quadro",async({page})=>{
  test.setTimeout(90_000);let requests=0;
  await page.route("**/mounts/warhorse.png",route=>{requests++;return route.abort();});
  await page.addInitScript(({mapVersion})=>localStorage.setItem("terrania-origins-v1",JSON.stringify({mapVersion,seed:842136,x:272,y:80,hp:100,kills:0,defeated:[],
    experience:15*40*39,heroClass:"knight",mounts:{stableTier:1,ridingTier:1,owned:["warhorse"],saddled:["warhorse"],active:"warhorse",stamina:180}})),{mapVersion:MAP_VERSION});
  const errors:string[]=[];page.on("pageerror",error=>errors.push(error.message));
  await page.goto("/jogar/?modo=solo");
  await expect(page.locator("#mountStatus")).toContainText("Cavalo de Batalha");
  await expect.poll(()=>requests).toBe(1);
  await page.keyboard.press("d");
  await expect(page.locator("canvas#game")).toBeVisible();
  expect(errors).toEqual([]);expect(requests).toBe(1);
});
