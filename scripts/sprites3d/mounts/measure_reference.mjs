// Mede os painters atuais e fotografa o Cavalo de Batalha com o cavaleiro real.
// Requer Node 24 e Chromium Playwright. Não altera o jogo ou o save.
import { build } from 'esbuild';
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
const root = resolve(import.meta.dirname, '../../..');
const out = resolve(process.argv[2] ?? join(root, 'artifacts/mounts/reference'));
mkdirSync(out, { recursive: true });
const bundle = await build({ stdin: { contents: `
import {renderMount,mountRiderLift,mountRiderShiftX} from './src/render/mounts.ts';
import {renderHero} from './src/render/actors.ts';
import {MOUNTS,MOUNT_IDS} from './src/actors/MountCatalog.ts';
globalThis.reference={renderMount,renderHero,mountRiderLift,mountRiderShiftX,MOUNTS,MOUNT_IDS};`,
resolveDir: root, loader: 'ts' }, bundle: true, format: 'iife', write: false });
const executablePath = process.env.CHROMIUM_PATH ?? process.env.CHROMIUM;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 520 } });
  await page.setContent('<body style="margin:0"><canvas width="1600" height="520"></canvas></body>');
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const result = await page.evaluate(() => {
    const api = reference;
    const views = [
      { name: 'front', view: 'front', facing: 1, faceX: 0, faceY: 1 },
      { name: 'back', view: 'back', facing: 1, faceX: 0, faceY: -1 },
      { name: 'side', view: 'side', facing: 1, faceX: 1, faceY: 0 },
      { name: 'west', view: 'side', facing: -1, faceX: -1, faceY: 0 },
      { name: 'frontSide', view: 'frontSide', facing: 1, faceX: .7071, faceY: .7071 },
      { name: 'frontWest', view: 'frontSide', facing: -1, faceX: -.7071, faceY: .7071 },
      { name: 'backSide', view: 'backSide', facing: 1, faceX: .7071, faceY: -.7071 },
      { name: 'backWest', view: 'backSide', facing: -1, faceX: -.7071, faceY: -.7071 },
    ];
    const mounts = {};
    for (const id of api.MOUNT_IDS) {
      const entries = {};
      for (const heading of views) {
        const canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = 256;
        const ctx = canvas.getContext('2d');
        ctx.scale(2,2);
        api.renderMount(ctx,id,80,110,0,{phase:0,moving:0,facing:heading.facing,view:heading.view});
        const pixels=ctx.getImageData(0,0,320,256).data;
        let left=320,right=-1,top=256,bottom=-1;
        // Mede a silhueta acima da sombra, que não faz parte do corpo.
        for(let y=0;y<210;y++)for(let x=0;x<320;x++)if(pixels[(y*320+x)*4+3]>=32){
          left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
        }
        if(right<left)throw new Error('Painter vazio: '+id);
        entries[heading.name]={bounds:[(left-160)/2,(top-220)/2,(right+1-160)/2,(bottom+1-220)/2],width:(right+1-left)/2,
          heroOrigin:{x:heading.view==='side'?api.mountRiderShiftX(id)*heading.facing:0,y:-api.mountRiderLift(id)}};
      }
      mounts[id]={name:api.MOUNTS[id].name,riderLift:api.mountRiderLift(id),riderShiftX:api.mountRiderShiftX(id),views:entries};
    }
    const ctx=document.querySelector('canvas').getContext('2d');
    ctx.fillStyle='#e3e9ef';ctx.fillRect(0,0,1600,520);
    ctx.fillStyle='#183149';ctx.font='bold 20px sans-serif';ctx.fillText('Referência atual — Cavalo de Batalha, oito direções',20,28);
    for(let col=0;col<views.length;col++){
      const heading=views[col],x=col*200+100,ride={phase:0,moving:0,facing:heading.facing,view:heading.view};
      ctx.fillStyle='#183149';ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText(heading.name,x,57);
      for(let row=0;row<2;row++){
        const y=238+row*230;
        ctx.save();ctx.translate(x,y);ctx.scale(1.6,1.6);
        api.renderMount(ctx,'warhorse',0,0,0,ride);
        if(row)api.renderHero(ctx,{id:'mount-reference-'+col,faceX:heading.faceX,faceY:heading.faceY,vx:0,vy:0,walkTime:0,attackTime:0,ride},
          heading.view==='side'?api.mountRiderShiftX('warhorse')*heading.facing:0,-api.mountRiderLift('warhorse'),0);
        ctx.restore();
      }
    }
    return {contract:'TERRANIA_MOUNT_REFERENCE_V1',method:'Canvas real, escala 2; alpha >=32; exclui cinco unidades junto ao chão/sombra',mounts};
  });
  const files=['src/render/mounts.ts','src/render/hero/ride.ts','src/render/creatures/shared/anatomy/gait.ts',
    'src/render/creatures/mounts/warhorse.ts','src/render/creatures/mounts/quadrupeds.ts','src/render/creatures/mounts/saddle.ts'];
  result.sources=Object.fromEntries(files.map(name=>[name,createHash('sha256').update(readFileSync(join(root,name),'utf8').replaceAll('\r\n','\n')).digest('hex')]));
  writeFileSync(join(out,'reference.json'),JSON.stringify(result,null,2)+'\n');
  await page.locator('canvas').screenshot({path:join(out,'warhorse-current.png')});
  console.log(JSON.stringify(result.mounts.warhorse,null,2));
} finally { await browser.close(); }
