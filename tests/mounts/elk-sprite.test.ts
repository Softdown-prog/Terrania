import test from "node:test";
import assert from "node:assert/strict";
import { renderMount, mountRiderLift, mountRiderShiftX } from "../../src/render/mounts.ts";
import { MOUNT_SPRITES } from "../../src/render/creatures/mounts/sprites/index.ts";
import { clearMountSpriteSheets, setSpriteSheetForTests } from "../../src/render/sprites/spriteSheet.ts";
import { Recorder, withFakeDocument } from "../helpers/recordingContext.ts";

test("Alce aprovado: célula e assento próprios, preservando a escala da referência",()=>{
  const spec=MOUNT_SPRITES["imperial-elk"];assert.ok(spec,"Alce final registrado");
  assert.equal(spec.cell,256);assert.equal(spec.pxPerUnit,2);
  setSpriteSheetForTests("/mounts/imperial-elk.png",{width:13*256,height:8*256});
  try {
    const recorder=new Recorder(),images:number[][]=[];
    recorder.ctx.drawImage=((_image:CanvasImageSource,...args:number[])=>{images.push(args);}) as typeof recorder.ctx.drawImage;
    renderMount(recorder.ctx,"imperial-elk",0,0,0,{phase:0,moving:0,facing:-1});
    assert.deepEqual(images,[[0,3*256,256,256,-64,-102,128,128]]);
    assert.ok(Math.abs(mountRiderLift("imperial-elk")-45.000030517578125)<1e-8);
    assert.equal(mountRiderShiftX("imperial-elk"),0);
  } finally {clearMountSpriteSheets();}
});

test("Alce sem atlas: conserva desenho e offsets procedurais, sem ampliar o animal",()=>{
  clearMountSpriteSheets();
  const recorder=new Recorder();
  withFakeDocument(recorder,()=>renderMount(recorder.ctx,"imperial-elk",0,0,0,{phase:0,moving:0,facing:-1}));
  assert.ok(recorder.metrics().paintOps>30);
  assert.equal(mountRiderLift("imperial-elk"),45);
  assert.equal(mountRiderShiftX("imperial-elk"),-2);
});
