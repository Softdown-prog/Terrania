import test from "node:test";
import assert from "node:assert/strict";
import { renderMount, mountRiderLift, mountRiderShiftX } from "../../src/render/mounts.ts";
import { paintMountSheet, mountSpriteBobCorrection } from "../../src/render/sprites/mountSprite.ts";
import { MOUNT_SPRITES } from "../../src/render/creatures/mounts/sprites/index.ts";
import { mountSpriteCell } from "../../src/render/sprites/mountSpriteCell.ts";
import { mountBob, stepRide, type MountRide } from "../../src/render/creatures/shared/anatomy/gait.ts";
import { clearMountSpriteSheets, setSpriteSheetForTests } from "../../src/render/sprites/spriteSheet.ts";
import { Recorder, withFakeDocument } from "../helpers/recordingContext.ts";

const spec = MOUNT_SPRITES.warhorse!;
const sheet = { width: spec.cell * 13, height: spec.cell * 8 };
const url = "/mounts/warhorse.png";
const views: MountRide[] = [
  {phase:0,moving:1,facing:1,view:"front"},{phase:0,moving:1,facing:1,view:"back"},
  {phase:0,moving:1,facing:1},{phase:0,moving:1,facing:-1},
  {phase:0,moving:1,facing:1,view:"frontSide"},{phase:0,moving:1,facing:-1,view:"frontSide"},
  {phase:0,moving:1,facing:1,view:"backSide"},{phase:0,moving:1,facing:-1,view:"backSide"},
];
const probe = () => {
  const r = new Recorder(), images: number[][] = [], flips: number[][] = [];
  const draw = r.ctx.drawImage.bind(r.ctx), scale = r.ctx.scale.bind(r.ctx);
  r.ctx.drawImage = ((image: CanvasImageSource, ...args: number[]) => {
    images.push(args); Reflect.apply(draw, r.ctx, [image, ...args]);
  }) as typeof r.ctx.drawImage;
  r.ctx.scale = (x,y) => { if (x<0 || y<0) flips.push([x,y]); scale(x,y); };
  return {r,images,flips};
};

test("montaria: atlas escolhe as 104 células reais, uma imagem por quadro e nenhum flip", () => {
  for (const [row,view] of views.entries()) for (let col=0;col<13;col++) {
    const ride={...view,moving:col?1:0,phase:col?(col-1)/12*Math.PI*2:2.4};
    const p=probe(); assert.equal(paintMountSheet(p.r.ctx,sheet,spec,ride,12,34),true);
    assert.deepEqual(p.images,[[col*spec.cell,row*spec.cell,spec.cell,spec.cell,
      -spec.footX/spec.pxPerUnit,-spec.footY/spec.pxPerUnit,spec.cell/spec.pxPerUnit,spec.cell/spec.pxPerUnit]]);
    assert.deepEqual(p.flips,[]); assert.equal(p.r.metrics().saves,p.r.metrics().restores);
  }
});

test("montaria: dimensões erradas recusam o atlas e mantêm o painter de reserva", () => {
  for (const image of [{width:spec.cell*8,height:spec.cell*4},{width:1,height:1}]) {
    const p=probe(); assert.equal(paintMountSheet(p.r.ctx,image,spec,views[0]!,0,0),false);
    assert.equal(p.images.length,0);
    setSpriteSheetForTests(url,image);
    try {
      const r=new Recorder();withFakeDocument(r,()=>renderMount(r.ctx,"warhorse",0,0,0,views[0]));
      assert.ok(r.metrics().paintOps>30);assert.equal(mountRiderLift("warhorse"),41);
      assert.equal(mountRiderShiftX("warhorse"),-2);
    } finally { clearMountSpriteSheets(); }
  }
});

test("montaria: renderMount usa o atlas carregado e o mesmo assento da prévia aceita", () => {
  setSpriteSheetForTests(url,sheet);
  try {
    const p=probe();renderMount(p.r.ctx,"warhorse",100,200,0,views[3]);
    assert.equal(p.images.length,1);assert.equal(p.images[0]![1],3*spec.cell);
    assert.ok(Math.abs(mountRiderLift("warhorse")-41.0202818)<1e-5);
    assert.equal(mountRiderShiftX("warhorse"),0);assert.deepEqual(p.flips,[]);
  } finally { clearMountSpriteSheets(); }
  assert.equal(mountRiderShiftX("warhorse"),-2);
});

test("montaria: o bob da sela coincide com o herói nos décimos de movimento sem duplicação", () => {
  for (const view of views) for(let frame=0;frame<12;frame++) for(let step=0;step<=10;step++) {
    const ride=stepRide({...view,phase:frame/12*Math.PI*2,moving:step/10});
    const cell=mountSpriteCell(ride);
    const baked=cell.col===0?0:mountBob({...ride,moving:1});
    const seat=-spec.riderLift-6+baked+mountSpriteBobCorrection(ride);
    const hero=-spec.riderLift-6+mountBob(ride);
    assert.ok(Math.abs(seat-hero)<1e-9);
    assert.ok(Math.abs(mountSpriteBobCorrection(ride))<=1.1);
  }
});
