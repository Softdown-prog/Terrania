// Compõe renders reais do CH com os painters atuais. Não registra sprites no jogo.
import { build } from 'esbuild';
import { chromium } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../../..');
if (!process.argv[2]) throw new Error('Uso: preview.mjs <pasta-proxy-CH> [saída]');
const input = resolve(process.argv[2]);

const json = name => JSON.parse(readFileSync(join(input, name), 'utf8'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const report = json('report.json'), sockets = json('rider-sockets.json');
const asset = report.assetId;
if (typeof asset !== 'string' || !/^[a-z]+(?:-[a-z]+)*$/.test(asset)) throw new Error('Id de montaria inválido');
const recipe = json(`source/${asset}.recipe.json`);
const out = resolve(process.argv[3] ?? join(root, 'artifacts/mounts', asset, 'review'));
if (report.contract !== 'CH_TERRANIA_MOUNT_PROXY_V1' || recipe.assetId !== asset ||
    report.preflightPoses !== 104 || report.renderedFrames !== 12 ||
    report.blenderRegression?.appliedOriginMutantRejected !== true) {
  throw new Error('Prévia de montaria sem os portões esperados');
}
const images = {};
for (const [name, key] of [['proxy.png', 'proxySha256'], ['walk-proxy.png', 'walkProxySha256']]) {
  const bytes = readFileSync(join(input, name));
  if (sha(bytes) !== report[key]) throw new Error('Hash divergente: ' + name);
  images[name] = 'data:image/png;base64,' + bytes.toString('base64');
}
if (sha(readFileSync(join(input, 'rider-sockets.json'))) !== report.riderSocketsSha256) {
  throw new Error('Soquetes divergentes');
}
const bundle = await build({ stdin: { contents: `
import {renderMount,mountRiderLift,mountRiderShiftX} from './src/render/mounts.ts';
import {renderHero} from './src/render/actors.ts';
import {softShadow} from './src/render/draw.ts';
import {MOUNTS} from './src/actors/MountCatalog.ts';
import {mountBob} from './src/render/creatures/shared/anatomy/gait.ts';
globalThis.preview={renderMount,renderHero,mountRiderLift,mountRiderShiftX,softShadow,mountBob,MOUNTS};`,
  resolveDir: root, loader: 'ts' }, bundle: true, format: 'iife', write: false });
mkdirSync(out, { recursive: true });
const executablePath = process.env.CHROMIUM_PATH ?? process.env.CHROMIUM;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
try {
  const page = await browser.newPage({ viewport: { width: 1670, height: 950 } });
  await page.setContent('<body style="margin:0"><canvas id="comparison" width="1670" height="950"></canvas><canvas id="walk" width="1100" height="535"></canvas></body>');
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const checks = await page.evaluate(async ({ images, report, sockets, registry, asset }) => {
    const api = preview;
    const mountName = api.MOUNTS[asset]?.name;
    if (!mountName) throw new Error('Montaria fora do catálogo do jogo');
    const load = async src => { const img = new Image(); img.src = src; await img.decode(); return img; };
    const idleImage = await load(images['proxy.png']), walkImage = await load(images['walk-proxy.png']);
    const {cell, pxPerUnit: ppu, footX, footY} = registry;
    if (idleImage.width !== cell * 8 || idleImage.height !== cell || walkImage.width !== cell * 5 || walkImage.height !== cell) {
      throw new Error('Dimensões inesperadas dos PNGs');
    }
    const headings = [
      {name:'front',label:'Frente',view:'front',facing:1,faceX:0,faceY:1},
      {name:'back',label:'Costas',view:'back',facing:1,faceX:0,faceY:-1},
      {name:'side',label:'Leste',view:'side',facing:1,faceX:1,faceY:0},
      {name:'west',label:'Oeste',view:'side',facing:-1,faceX:-1,faceY:0},
      {name:'frontSide',label:'Sudeste',view:'frontSide',facing:1,faceX:.7071,faceY:.7071},
      {name:'frontWest',label:'Sudoeste',view:'frontSide',facing:-1,faceX:-.7071,faceY:.7071},
      {name:'backSide',label:'Nordeste',view:'backSide',facing:1,faceX:.7071,faceY:-.7071},
      {name:'backWest',label:'Noroeste',view:'backSide',facing:-1,faceX:-.7071,faceY:-.7071},
    ];
    if (headings.some((h,i) => report.views[i]?.name !== h.name)) throw new Error('Ordem das vistas divergente');
    const measurements = {};
    for (let col=0;col<headings.length;col++) {
      const sample=document.createElement('canvas');sample.width=sample.height=cell;
      const sc=sample.getContext('2d');sc.drawImage(idleImage,col*cell,0,cell,cell,0,0,cell,cell);
      const pixels=sc.getImageData(0,0,cell,cell).data;
      let left=cell,right=-1,top=cell;
      for(let y=0;y<footY-Math.round(5*ppu);y++)for(let x=0;x<cell;x++)if(pixels[(y*cell+x)*4+3]>=32){
        left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);
      }
      if(right<left)throw new Error('Vista vazia: '+headings[col].name);
      measurements[headings[col].name]={width:(right+1-left)/ppu,heightAboveGround:(footY-top)/ppu};
    }
    const label = (ctx,text,x,y,size=14,align='left') => {
      ctx.fillStyle='#203b51'; ctx.font=`${size >= 18 ? 'bold ' : ''}${size}px sans-serif`;
      ctx.textAlign=align;ctx.fillText(text,x,y);
    };
    function horse3d(ctx,img,col) {
      api.softShadow(ctx,0,3,registry.shadowRadius,9,.42);
      ctx.drawImage(img,col*cell,0,cell,cell,-footX/ppu,-footY/ppu,cell/ppu,cell/ppu);
    }
    function hero(ctx,h,ride,is3d,id) {
      const base=sockets[h.name+'_0.png'].seatWorld;
      const x=is3d?base[0]:h.view==='side'?api.mountRiderShiftX(asset)*h.facing:0;
      // O PNG já contém o bob. renderHero o aplica uma única vez a partir do assento de repouso.
      const y=is3d?base[1]+6:-api.mountRiderLift(asset);
      api.renderHero(ctx,{id,faceX:h.faceX,faceY:h.faceY,vx:0,vy:0,walkTime:0,attackTime:0,ride},x,y,0);
    }
    const canvas=document.querySelector('#comparison'),ctx=canvas.getContext('2d');
    ctx.fillStyle='#e7edf1';ctx.fillRect(0,0,canvas.width,canvas.height);
    label(ctx,mountName+' — prévia Blender e cavaleiro real',18,29,23);
    label(ctx,'Comparação técnica estática • mesma escala 1,6× • oito câmeras reais • prévia de 16 amostras',18,53);
    label(ctx,'Ainda não integrado ao jogo. Aparência, escala, sela e oclusão aguardam revisão.',18,74);
    const rowLabels=['Atual','Blender','Atual + herói','Blender + herói'];
    for(let row=0;row<4;row++){
      const top=108+row*200;
      ctx.fillStyle=row%2?'#dae5e9':'#edf1f4';ctx.fillRect(0,top,canvas.width,200);
      label(ctx,rowLabels[row],12,top+30,15);
      for(let col=0;col<headings.length;col++){
        const h=headings[col],x=150+col*190+95,y=top+177;
        if(row===0)label(ctx,h.label,x,101,14,'center');
        ctx.save();ctx.translate(x,y);ctx.scale(1.6,1.6);
        const ride={phase:0,moving:0,facing:h.facing,view:h.view};
        if(row%2)horse3d(ctx,idleImage,col);else api.renderMount(ctx,asset,0,0,0,ride);
        if(row>=2)hero(ctx,h,ride,row%2===1,'mount-preview-'+row+'-'+col);
        ctx.restore();
      }
    }
    const oldWidth=report.reference.views.side.width,newWidth=measurements.side.width;
    const seat=sockets['side_0.png'].seatWorld[1],oldSeat=-report.reference.riderLift-6;
    label(ctx,`Lateral: ${oldWidth} → ${newWidth} unidades. Sela: ${oldSeat} → ${seat.toFixed(2)}. Revisar proporções nas oito vistas.`,18,930);
    const walk=document.querySelector('#walk'),wc=walk.getContext('2d');
    wc.fillStyle='#e7edf1';wc.fillRect(0,0,walk.width,walk.height);
    label(wc,'Encaixe lateral — repouso e amostra de quatro fases',18,30,21);
    label(wc,'Render CH + renderHero real; não é animação final nem captura de gameplay.',18,54);
    const columns=[0,1,4,7,10],deltaChecks=[];
    for(let col=0;col<columns.length;col++){
      const h=headings[2],column=columns[col],key='side_'+column+'.png',frame=report.frameEvidence[key];
      const ride={phase:frame.phase,moving:frame.moving,facing:1,view:'side'};
      const socket=sockets[key];
      const delta=socket.seatWorld[1]-sockets['side_0.png'].seatWorld[1];
      const error=Math.abs(delta-api.mountBob(ride));
      if(error>1e-4)throw new Error('Bob da sela divergente: '+key);
      deltaChecks.push({frame:key,seatDelta:delta,heroBob:api.mountBob(ride),error});
      const x=col*220+110;
      label(wc,column===0?'Repouso':'Fase '+column,x,85,15,'center');
      for(let row=0;row<2;row++){
        wc.save();wc.translate(x,264+row*230);wc.scale(1.8,1.8);
        horse3d(wc,walkImage,col);
        if(row)hero(wc,h,ride,true,'mount-walk-preview-'+col);
        wc.restore();
      }
    }
    label(wc,'O bob da sela é comparado numericamente ao bob do herói em cada amostra.',18,524,13);
    return {dimensions:[idleImage.width,idleImage.height],measurements,deltaChecks};
  }, { images, report, sockets, registry: recipe.registry, asset });
  for (const [id,name] of [['comparison','comparison.png'],['walk','rider-walk.png']]) {
    await page.locator('#'+id).screenshot({path:join(out,name)});
  }
  const evidence={contract:'TERRANIA_MOUNT_COMPARISON_V1',assetId:asset,status:'review-required-not-gameplay',
    sourceFingerprint:report.sourceFingerprint,gameContractCommit:report.gameCommit,
    proxySha256:report.proxySha256,walkProxySha256:report.walkProxySha256,
    previewScriptSha256:sha(readFileSync(import.meta.filename,'utf8').replaceAll('\r\n','\n')),
    rendererBundleSha256:sha(bundle.outputFiles[0].contents),
    checks,screenshots:Object.fromEntries(['comparison.png','rider-walk.png'].map(name=>[name,sha(readFileSync(join(out,name)))]))};
  writeFileSync(join(out,'comparison.json'),JSON.stringify(evidence,null,2)+'\n');
  console.log(JSON.stringify(evidence,null,2));
} finally { await browser.close(); }
