/** Export REAL Terrania terrain and prop sprites (no HUD or gameplay edits).
 * Uses the same WorldRenderer + renderScenery as the game.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from '@playwright/test';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const out = resolve(process.argv[2] ?? '/tmp/terrania-native');
mkdirSync(out,{recursive:true});
const bundle = await build({
  stdin:{
    contents:[
      "import { WorldRenderer } from './src/render/WorldRenderer.ts';",
      "import { renderScenery } from './src/render/scenery.ts';",
      "globalThis.EXPORT_TERRANIA = { WorldRenderer, renderScenery };",
    ].join('\n'),
    resolveDir:root,
    loader:'ts',
  }, bundle:true,format:'iife',write:false,logLevel:'error',
});
const browser = await chromium.launch({headless:true,args:['--no-sandbox']});
try {
 const page = await browser.newPage({viewport:{width:800,height:600},deviceScaleFactor:1});
 await page.setContent('<html><body></body></html>');
 await page.addScriptTag({content:bundle.outputFiles[0].text});
 const result=await page.evaluate(()=>{
   const { WorldRenderer, renderScenery }=globalThis.EXPORT_TERRANIA;
   const W=640,H=480,seed=842136,centerX=-640,centerY=0;
   const world=new WorldRenderer(seed);
   const c=document.createElement('canvas'); c.width=W;c.height=H;
   const cx=c.getContext('2d',{willReadFrequently:true});
   world.render(cx,centerX,centerY,W,H,0,false);
   const image = (canvas)=>canvas.toDataURL('image/png').split(',')[1];
   const props=world.objects(centerX,centerY,W,H)
     .filter(p=>p.kind==='tree'||p.kind==='rock')
     .sort((a,b)=>a.y-b.y).slice(0,64);
   const images=[];
   for (let i=0;i<props.length;i++) {
      const p=props[i];
      const layer=document.createElement('canvas');
      layer.width=W;layer.height=H;
      const ctx=layer.getContext('2d',{willReadFrequently:true});
      const sx=p.x-(centerX-W/2),sy=p.y-(centerY-H/2);
      renderScenery(ctx,p,sx,sy,0,false);
      const data=ctx.getImageData(0,0,W,H).data;
      let minx=W,miny=H,maxx=-1,maxy=-1;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        if(data[(y*W+x)*4+3]===0)continue;
        minx=Math.min(minx,x);miny=Math.min(miny,y);maxx=Math.max(maxx,x);maxy=Math.max(maxy,y);
      }
      if(maxx<minx||maxy<miny)continue;
      const isolated=document.createElement('canvas');
      isolated.width=maxx-minx+1;isolated.height=maxy-miny+1;
      isolated.getContext('2d').drawImage(layer,-minx,-miny);
      images.push({
        id:'prop-'+String(i).padStart(3,'0'),
        kind:p.kind,variant:p.variant,x:p.x,y:p.y,
        bbox:[minx,miny,isolated.width,isolated.height],
        pngBase64:image(isolated),
      });
   }
   return {W,H,seed,centerX,centerY,terrainBase64:image(c),images};
 });
 const save=(file,base64)=>writeFileSync(join(out,file),Buffer.from(base64,'base64'));
 save('terrain-from-game.png',result.terrainBase64);
 const manifest={contract:'TERRANIA_NATIVE_WORLD_SLICE_V1',seed:result.seed,center:[result.centerX,result.centerY],width:result.W,height:result.H,
  note:'Art extracted from real renderer; no actors, fake trees or screenshot source. Experimental Blender only.',
  props:result.images.map(({pngBase64,...entry})=>({...entry,file:entry.id+'.png'}))};
 // Fixed native reference from this very export; never use hand-drawn mockups.
 const broadleaf=result.images.find(item=>item.kind==='tree' && item.variant<0.9 && item.bbox[2]>=60);
 if(!broadleaf)throw new Error('No complete broadleaf reference found in native game slice');
 save('original-broadleaf.png',broadleaf.pngBase64);
 writeFileSync(join(out,'broadleaf-reference.json'),JSON.stringify({
   contract:'TERRANIA_BROADLEAF_REFERENCE_V1',source:'src/render/scenery.ts',
   id:broadleaf.id,variant:broadleaf.variant,bbox:broadleaf.bbox,
   seed:result.seed,worldX:broadleaf.x,worldY:broadleaf.y,
 },null,2));
 console.log('TERRANIA_NATIVE_BROADLEAF',JSON.stringify({id:broadleaf.id,variant:broadleaf.variant,bbox:broadleaf.bbox}));
 for(const item of result.images)save(item.id+'.png',item.pngBase64);
 writeFileSync(join(out,'manifest.json'),JSON.stringify(manifest,null,2));
 console.log('TERRANIA_NATIVE_EXPORTED',JSON.stringify({size:[result.W,result.H],objects:manifest.props.length,kind_counts:manifest.props.reduce((a,x)=>(a[x.kind]=(a[x.kind]||0)+1,a),{})}));
}finally{await browser.close()}
