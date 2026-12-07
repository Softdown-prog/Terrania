// Revisa as quatro classes com a prévia real do CH e o renderHero canônico.
import { build } from 'esbuild';
import { chromium } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root=resolve(import.meta.dirname,'../../..');
if(!process.argv[2])throw new Error('Uso: review_riders.mjs <proxy CH> [saída]');
const input=resolve(process.argv[2]),out=resolve(process.argv[3]??join(root,'artifacts/mounts/rider-review'));
const read=name=>JSON.parse(readFileSync(join(input,name),'utf8'));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const report=read('report.json'),asset=report.assetId;
if(typeof asset!=='string'||!/^[a-z]+(?:-[a-z]+)*$/.test(asset)||report.contract!=='CH_TERRANIA_MOUNT_PROXY_V1'||
  report.preflightPoses!==104||report.renderedFrames!==12||report.blenderRegression?.appliedOriginMutantRejected!==true)
  throw new Error('Prévia sem os portões de montaria');
const recipe=read(`source/${asset}.recipe.json`),sockets=read('rider-sockets.json');
if(recipe.assetId!==asset||sha(readFileSync(join(input,'rider-sockets.json')))!==report.riderSocketsSha256)
  throw new Error('Receita ou soquetes divergentes');
const images={};
for(const [name,key] of [['proxy.png','proxySha256'],['walk-proxy.png','walkProxySha256']]){
  const data=readFileSync(join(input,name));if(sha(data)!==report[key])throw new Error('PNG divergente: '+name);
  images[name]='data:image/png;base64,'+data.toString('base64');
}
const bundle=await build({stdin:{contents:`
import {renderHero} from './src/render/actors.ts';
import {softShadow} from './src/render/draw.ts';
import {mountBob} from './src/render/creatures/shared/anatomy/gait.ts';
import {MOUNTS} from './src/actors/MountCatalog.ts';
import {ARCHER_STARTING_GEAR,DRUID_STARTING_GEAR} from './src/engine/character/Equipment.ts';
globalThis.riderReview={renderHero,softShadow,mountBob,MOUNTS,ARCHER_STARTING_GEAR,DRUID_STARTING_GEAR};`,
  resolveDir:root,loader:'ts'},bundle:true,format:'iife',write:false});
mkdirSync(out,{recursive:true});
const executablePath=process.env.CHROMIUM_PATH??process.env.CHROMIUM;
const browser=await chromium.launch(executablePath?{executablePath}:{});
try{
  const page=await browser.newPage({viewport:{width:1500,height:940}});
  await page.setContent('<body style="margin:0"><canvas id="views" width="1500" height="940"></canvas><canvas id="walk" width="1100" height="940"></canvas></body>');
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  const checks=await page.evaluate(async({images,report,sockets,registry,asset})=>{
    const api=riderReview,name=api.MOUNTS[asset]?.name;if(!name)throw new Error('Montaria fora do catálogo');
    const load=async src=>{const im=new Image();im.src=src;await im.decode();return im;};
    const idle=await load(images['proxy.png']),walk=await load(images['walk-proxy.png']);
    const {cell,pxPerUnit:ppu,footX,footY}=registry;
    if(idle.width!==cell*8||idle.height!==cell||walk.width!==cell*5||walk.height!==cell)throw new Error('Dimensões de prévia inválidas');
    const headings=[
      {name:'front',label:'Frente',view:'front',facing:1,faceX:0,faceY:1},
      {name:'back',label:'Costas',view:'back',facing:1,faceX:0,faceY:-1},
      {name:'side',label:'Leste',view:'side',facing:1,faceX:1,faceY:0},
      {name:'west',label:'Oeste',view:'side',facing:-1,faceX:-1,faceY:0},
      {name:'frontSide',label:'Sudeste',view:'frontSide',facing:1,faceX:.7071,faceY:.7071},
      {name:'frontWest',label:'Sudoeste',view:'frontSide',facing:-1,faceX:-.7071,faceY:.7071},
      {name:'backSide',label:'Nordeste',view:'backSide',facing:1,faceX:.7071,faceY:-.7071},
      {name:'backWest',label:'Noroeste',view:'backSide',facing:-1,faceX:-.7071,faceY:-.7071},
    ];
    if(headings.some((h,i)=>report.views[i]?.name!==h.name))throw new Error('Ordem das vistas divergente');
    const heroes=[
      {id:'knight',label:'Cavaleiro',gear:{head:'trail-helm',chest:'quilted-vest',shield:'willow-shield',feet:'trail-boots',legs:'travel-trousers'}},
      {id:'mage',label:'Mago',gear:{head:'apprentice-hat',chest:'apprentice-robe',feet:'apprentice-boots',legs:'apprentice-trousers'}},
      {id:'archer',label:'Arqueiro',gear:api.ARCHER_STARTING_GEAR},
      {id:'druid',label:'Druida',gear:api.DRUID_STARTING_GEAR},
    ];
    const label=(ctx,text,x,y,size=14,align='left')=>{
      ctx.fillStyle='#203b51';ctx.font=`${size>=19?'bold ':''}${size}px sans-serif`;ctx.textAlign=align;ctx.fillText(text,x,y);
    };
    const prepare=(selector,title)=>{
      const canvas=document.querySelector(selector),ctx=canvas.getContext('2d');
      ctx.fillStyle='#e7edf1';ctx.fillRect(0,0,canvas.width,canvas.height);label(ctx,title,18,30,22);
      label(ctx,'Prévia estática CH + renderHero real; poses montadas procedurais das quatro classes.',18,54);
      label(ctx,'As folhas novas de herói cobrem estados a pé. Não é captura de gameplay nem folha final.',18,76);
      return ctx;
    };
    function compose(ctx,hero,h,ride,image,column,id){
      api.softShadow(ctx,0,3,registry.shadowRadius,9,.42);
      ctx.drawImage(image,column*cell,0,cell,cell,-footX/ppu,-footY/ppu,cell/ppu,cell/ppu);
      const base=sockets[h.name+'_0.png'].seatWorld;
      api.renderHero(ctx,{id,heroClass:hero.id,gear:hero.gear,faceX:h.faceX,faceY:h.faceY,
        vx:0,vy:0,walkTime:0,attackTime:0,ride},base[0],base[1]+6,0);
    }
    const vc=prepare('#views',name+' — quatro classes e oito vistas');
    for(let row=0;row<heroes.length;row++){
      const top=112+row*200;vc.fillStyle=row%2?'#dae5e9':'#edf1f4';vc.fillRect(0,top,1500,200);
      label(vc,heroes[row].label,12,top+27,15);
      for(let col=0;col<headings.length;col++){
        const h=headings[col],x=125+col*170+70;
        if(!row)label(vc,h.label,x,104,13,'center');
        vc.save();vc.translate(x,top+176);vc.scale(1.65,1.65);
        compose(vc,heroes[row],h,{phase:0,moving:0,facing:h.facing,view:h.view},idle,col,`rider-views-${row}-${col}`);vc.restore();
      }
    }
    const wc=prepare('#walk','Quatro classes — repouso e amostra lateral da passada');
    const columns=[0,1,4,7,10],deltaChecks=[];
    for(let col=0;col<columns.length;col++){
      const key='side_'+columns[col]+'.png',frame=report.frameEvidence[key];
      const ride={phase:frame.phase,moving:frame.moving,facing:1,view:'side'};
      const bobError=Math.abs(sockets[key].seatWorld[1]-sockets['side_0.png'].seatWorld[1]-api.mountBob(ride));
      if(bobError>1e-4)throw new Error('Bob do cavaleiro divergente');
      deltaChecks.push({frame:key,error:bobError});
      label(wc,col?'Fase '+columns[col]:'Repouso',col*220+110,104,14,'center');
      for(let row=0;row<heroes.length;row++){
        if(!col)label(wc,heroes[row].label,10,134+row*200,14);
        wc.save();wc.translate(col*220+110,288+row*200);wc.scale(1.7,1.7);
        compose(wc,heroes[row],headings[2],ride,walk,col,`rider-walk-${row}-${col}`);wc.restore();
      }
    }
    return {heroes:heroes.map(h=>h.id),views:headings.map(h=>h.name),compositions:52,deltaChecks};
  },{images,report,sockets,registry:recipe.registry,asset});
  for(const [id,file] of [['views','riders-eight-views.png'],['walk','riders-walk.png']])await page.locator('#'+id).screenshot({path:join(out,file)});
  const evidence={contract:'TERRANIA_MOUNT_RIDERS_REVIEW_V1',assetId:asset,status:'review-required-not-gameplay',
    sourceFingerprint:report.sourceFingerprint,gameContractCommit:report.gameCommit,
    proxySha256:report.proxySha256,walkProxySha256:report.walkProxySha256,
    scriptSha256:sha(readFileSync(import.meta.filename,'utf8').replaceAll('\r\n','\n')),
    rendererBundleSha256:sha(bundle.outputFiles[0].contents),checks,
    screenshots:Object.fromEntries(['riders-eight-views.png','riders-walk.png'].map(name=>[name,sha(readFileSync(join(out,name)))]))};
  writeFileSync(join(out,'riders-review.json'),JSON.stringify(evidence,null,2)+'\n');
  console.log(JSON.stringify(evidence,null,2));
}finally{await browser.close();}
