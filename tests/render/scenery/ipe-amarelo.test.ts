import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { IPE_AMARELO_3D_ASSET, setSpriteSheetForTests } from "../../../src/render/sprites/spriteSheet.ts";
import { renderScenery } from "../../../src/render/scenery.ts";
import { clearSpriteCache } from "../../../src/render/props/spriteCache.ts";
import { Recorder } from "../../helpers/recordingContext.ts";

const TREE={kind:"north-ipe" as const,x:8,y:-80000,variant:.5};
function paint(image:{width:number;height:number}|null) {
  clearSpriteCache();setSpriteSheetForTests(IPE_AMARELO_3D_ASSET,image);
  const recorder=new Recorder(), images:unknown[][]=[];
  const ctx=recorder.ctx as unknown as {drawImage:(...a:unknown[])=>void};
  const original=ctx.drawImage.bind(ctx);
  ctx.drawImage=(...a:unknown[])=>{images.push(a);original(...a);};
  try {renderScenery(recorder.ctx,TREE,100,100,2); return {images,metric:recorder.metrics()};}
  finally {setSpriteSheetForTests(IPE_AMARELO_3D_ASSET,null);clearSpriteCache();}
}
test("ipê 3D usa um único PNG alinhado pelos pés, sem tronco duplicado",()=>{
  const img={width:164,height:174};
  const {images,metric}=paint(img);
  assert.equal(images.length,1);
  assert.equal(images[0]![0],img);
  assert.deepEqual(images[0]!.slice(1),[-40.52,-79.74,82,87]);
  assert.equal(metric.saves,metric.restores);
});
test("falha e imagem inválida nunca deixam a árvore invisível",()=>{
  for (const img of [null,{width:0,height:0},{width:164,height:175}]) {
    const {images,metric}=paint(img);
    assert.equal(images.length,0);
    assert.ok(metric.paintOps>25);
    assert.equal(metric.saves,metric.restores);
  }
});
test("ipê Blender PNG mantém RGBA, dimensão e orçamento e proveniência",()=>{
  const file=`public${IPE_AMARELO_3D_ASSET}`;
  const buf=readFileSync(file);
  assert.equal(buf.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
  assert.deepEqual([buf.readUInt32BE(16),buf.readUInt32BE(20)],[164,174]);
  assert.equal(buf[25],6);
  assert.ok(statSync(file).size>=12000 && statSync(file).size<=81920);
  const recipe=JSON.parse(readFileSync("scripts/scenery3d/ipe-amarelo.recipe.json","utf8"));
  assert.equal(recipe.source.recipe.seed,73191);
  assert.equal(recipe.source.recipe.broadleafStructure.species,"ipe_amarelo");
});
