import test from "node:test";
import assert from "node:assert/strict";
import { renderMount, mountRiderLift, mountRiderShiftX } from "../../src/render/mounts.ts";
import { MOUNT_SPRITES } from "../../src/render/creatures/mounts/sprites/index.ts";
import { clearMountSpriteSheets, setSpriteSheetForTests } from "../../src/render/sprites/spriteSheet.ts";
import { Recorder, withFakeDocument } from "../helpers/recordingContext.ts";

test("bode aprovado: usa sua célula 192 e o assento medido, sem trocar pela escala equina",()=>{
  const spec=MOUNT_SPRITES["mountain-goat"];assert.ok(spec,"bode final registrado");
  assert.equal(spec.cell,192);assert.equal(spec.pxPerUnit,2);
  setSpriteSheetForTests("/mounts/mountain-goat.png",{width:13*192,height:8*192});
  try {
    const recorder=new Recorder(),images:number[][]=[];
    recorder.ctx.drawImage=((_image:CanvasImageSource,...args:number[])=>{images.push(args);}) as typeof recorder.ctx.drawImage;
    renderMount(recorder.ctx,"mountain-goat",0,0,0,{phase:0,moving:0,facing:-1});
    assert.deepEqual(images,[[0,3*192,192,192,-48,-75.5,96,96]]);
    assert.ok(Math.abs(mountRiderLift("mountain-goat")-32.000017166137695)<1e-8);
    assert.equal(mountRiderShiftX("mountain-goat"),0);
  } finally {clearMountSpriteSheets();}
});

test("bode sem atlas: conserva anatomia, tamanho e deslocamento procedurais",()=>{
  clearMountSpriteSheets();
  const recorder=new Recorder();
  withFakeDocument(recorder,()=>renderMount(recorder.ctx,"mountain-goat",0,0,0,{phase:0,moving:0,facing:-1}));
  assert.ok(recorder.metrics().paintOps>30);
  assert.equal(mountRiderLift("mountain-goat"),32);
  assert.equal(mountRiderShiftX("mountain-goat"),-1.5);
});
