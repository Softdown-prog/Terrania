import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { MOUNT_SPRITES } from "../../src/render/creatures/mounts/sprites/index.ts";
import { MOUNT_SPRITE_VIEWS } from "../../src/render/sprites/mountSpriteCell.ts";

const folder="scripts/sprites3d/mounts";
const sha=(data:Uint8Array|string):string=>createHash("sha256").update(data).digest("hex");
const text=(path:string):string=>readFileSync(path,"utf8").replaceAll("\r\n","\n");
const fingerprint=(inputs:Record<string,string>):string=>sha(JSON.stringify(Object.fromEntries(
  Object.entries(inputs).sort(([a],[b])=>a<b?-1:a>b?1:0))));
interface Recipe {
  contract:string;assetId:string;adr:string;studioPreset:string;canonicalKitCommit:string;
  registry:{cell:number;pxPerUnit:number;footX:number;footY:number;shadowRadius:number};
  render:{resolution:number;samples:number};model:{script:string};
  outputs:{sheet:string;bytes:number;sha256:string;width:number;height:number;decodedRGBABytes:number;bpy:string};
  authoring:{sourceCommit:string;sourceRecipeSha256:string;sourceAdr:string;gameAdr:string;approval:string;previewReport?:string;sourceFiles:Record<string,string>};
}
interface Report {
  contract:string;status:string;assetId:string;blender:string;samples:number;preflightPoses:number;renderedFrames:number;
  sourceFingerprint:string;inputs:Record<string,string>;executionInputs:Record<string,string>;executionFingerprint:string;
  geometrySha256:string;riderSocketsSha256:string;approvalSha256:string;reviewedProxySha256:string;
  sheet:{sha256:string;bytes:number;width:number;height:number;decodedRGBABytes:number};
  distinctWalkCells:Record<string,number>;
  frameEvidence:Record<string,{sha256:string;view:string;column:number;yawDegrees:number;phase:number;moving:number}>;
}
interface Approval {contract?:string;ownerMessageId?:string;previewSha256?:string;gifSha256?:string;proxyReviewed:boolean;sourceFingerprint:string;approvedProxySha256:string;ownerMessage:string;reviewedSourceCommit:string}

test("montarias em atlas, receitas e PNGs formam o mesmo catálogo sem sobras",()=>{
  const ids=Object.keys(MOUNT_SPRITES).sort();
  assert.deepEqual(readdirSync(`${folder}/recipes`).filter(n=>n.endsWith(".recipe.json")).map(n=>n.replace(".recipe.json","")).sort(),ids);
  assert.deepEqual(readdirSync("public/mounts").filter(n=>n.endsWith(".png")).map(n=>n.replace(".png","")).sort(),ids);
});

for(const [id,spec] of Object.entries(MOUNT_SPRITES)) {
  test(`${id}: atlas 13×8 RGBA carimbado respeita registro, nitidez e orçamento próprio`,()=>{
    assert.ok(spec);
    const r=JSON.parse(text(`${folder}/recipes/${id}.recipe.json`)) as Recipe;
    const budget=JSON.parse(text(`${folder}/budgets/${id}.json`)) as {assetId:string;maxPngBytes:number;maxDecodedRGBABytes:number;columns:number;rows:number;samples:number};
    assert.equal(r.contract,"TERRANIA_MOUNT_RECIPE_V1");assert.equal(r.assetId,id);assert.equal(budget.assetId,id);
    assert.deepEqual(r.registry,{cell:spec.cell,pxPerUnit:spec.pxPerUnit,footX:spec.footX,footY:spec.footY,shadowRadius:spec.shadowRadius});
    assert.equal(r.render.resolution,3*spec.cell);assert.equal(r.render.samples,64);assert.equal(budget.samples,64);
    assert.equal(budget.columns,13);assert.equal(budget.rows,8);assert.ok(spec.pxPerUnit>=1.5);
    assert.equal(r.outputs.sheet,`public/mounts/${id}.png`);
    const png=readFileSync(r.outputs.sheet);
    assert.equal(png.readUInt32BE(16),13*spec.cell);assert.equal(png.readUInt32BE(20),8*spec.cell);assert.equal(png[25],6);
    assert.equal(r.outputs.width,13*spec.cell);assert.equal(r.outputs.height,8*spec.cell);
    assert.equal(r.outputs.sha256,sha(png));assert.equal(r.outputs.bytes,png.length);assert.equal(r.outputs.bpy,"5.3.0");
    assert.ok(png.length<=budget.maxPngBytes);assert.equal(r.outputs.decodedRGBABytes,13*8*spec.cell**2*4);
    assert.ok(r.outputs.decodedRGBABytes<=budget.maxDecodedRGBABytes);
    assert.equal(r.studioPreset,"TERRANIA_CREATURE_STUDIO_V1");
    assert.equal(r.canonicalKitCommit,"fdcaca5b5f9c49c500ce16ee97c6372c9382f993");
    const sockets=JSON.parse(text(`${folder}/sockets/${id}.json`)) as Record<string,{seatWorld:[number,number]}>;
    for(const view of MOUNT_SPRITE_VIEWS)assert.ok(Math.abs(-spec.riderLift-6-sockets[`${view.name}_0.png`]!.seatWorld[1])<1e-5);
    assert.equal(spec.riderShiftX,sockets["side_0.png"]!.seatWorld[0]);
  });

  test(`${id}: folha provém de 104 renders a 64 amostras com aceite preso às fontes`,()=>{
    const report=JSON.parse(text(`${folder}/provenance/${id}.json`)) as Report;
    const r=JSON.parse(text(`${folder}/recipes/${id}.recipe.json`)) as Recipe;
    assert.match(r.authoring.approval,new RegExp(`^${folder}/approvals/${id}\\.preview-[0-9]{3}\\.json$`));
    const approval=JSON.parse(text(r.authoring.approval)) as Approval;
    const png=readFileSync(`public/mounts/${id}.png`);
    assert.equal(report.contract,"CH_TERRANIA_MOUNT_FINAL_V1");assert.equal(report.status,"rendered");
    assert.equal(report.assetId,id);assert.equal(report.blender,"5.3.0");assert.equal(report.samples,64);
    assert.equal(report.preflightPoses,104);assert.equal(report.renderedFrames,104);
    assert.equal(report.sheet.sha256,sha(png));assert.equal(report.sheet.bytes,png.length);
    assert.equal(report.sheet.width,r.outputs.width);assert.equal(report.sheet.height,r.outputs.height);
    assert.equal(report.sheet.decodedRGBABytes,r.outputs.decodedRGBABytes);
    assert.equal(report.sourceFingerprint,fingerprint(report.inputs));
    assert.equal(report.executionFingerprint,fingerprint(report.executionInputs));
    assert.ok(approval.ownerMessage.trim());
    if(approval.contract==="TERRANIA_MOUNT_MOTION_APPROVAL_V1") {
      assert.match(approval.ownerMessageId??"",/^Sentinel_[a-f0-9]+$/);
      assert.match(approval.gifSha256??"",/^[a-f0-9]{64}$/);
      assert.ok(r.authoring.previewReport);
      const previewText=text(r.authoring.previewReport);
      const preview=JSON.parse(previewText) as Report;
      assert.equal(sha(previewText),approval.previewSha256);
      assert.equal(sha(previewText),report.executionInputs["preview-report.json"]);
      assert.equal(preview.assetId,id);
      assert.equal(preview.sourceFingerprint,report.sourceFingerprint);
      assert.equal(preview.renderedFrames,48);
    } else {
      assert.equal(approval.proxyReviewed,true);
      assert.equal(approval.approvedProxySha256,report.reviewedProxySha256);
    }
    assert.equal(approval.sourceFingerprint,report.sourceFingerprint);
    assert.equal(sha(text(r.authoring.approval)),report.approvalSha256);
    assert.equal(sha(text(`${folder}/geometry/${id}.json`)),report.geometrySha256);
    assert.equal(sha(text(`${folder}/sockets/${id}.json`)),report.riderSocketsSha256);
    for(const [path,expected] of Object.entries(r.authoring.sourceFiles))assert.equal(sha(text(path)),expected,path);
    const original=JSON.parse(text(`${folder}/recipes/${id}.recipe.json`)) as Record<string,unknown>;
    delete original.authoring;delete original.outputs;
    assert.equal(r.adr,r.authoring.gameAdr);original.adr=r.authoring.sourceAdr;
    // Mantém também a grafia numérica da autoria Python (6.0 e -1.0).
    // JSON.stringify normaliza esses números e mudaria o hash sem mudar o modelo.
    const stamped=text(`${folder}/recipes/${id}.recipe.json`);
    const metadata=stamped.lastIndexOf('\n  "authoring": {');assert.ok(metadata>0);
    const source=stamped.slice(0,metadata).replace(/,\s*$/,"")
      .replace(`"adr": "${r.adr}"`,`"adr": "${r.authoring.sourceAdr}"`)+"\n}\n";
    assert.deepEqual(JSON.parse(source),original,"somente metadados de integração acrescentados");
    assert.equal(sha(source),r.authoring.sourceRecipeSha256,"bytes da autoria aceita preservados dentro da receita carimbada");
    assert.equal(r.authoring.sourceRecipeSha256,report.inputs[`handoff/${id}.recipe.json`]);
    assert.match(r.authoring.sourceCommit,/^[a-f0-9]{40}$/);
    assert.deepEqual(Object.keys(report.frameEvidence).sort(),MOUNT_SPRITE_VIEWS.flatMap(v=>Array.from({length:13},(_,c)=>`${v.name}_${c}.png`)).sort());
    for(const view of MOUNT_SPRITE_VIEWS)for(let col=0;col<13;col++){
      const frame=report.frameEvidence[`${view.name}_${col}.png`];assert.ok(frame);
      assert.equal(frame.column,col);assert.equal(frame.view,view.name);assert.equal(frame.yawDegrees,view.yawDegrees);
      assert.ok(Math.abs(frame.phase-(col?(col-1)/12*Math.PI*2:0))<1e-12);assert.equal(frame.moving,col?1:0);
      assert.match(frame.sha256,/^[a-f0-9]{64}$/);assert.ok(report.distinctWalkCells[view.name]!>=8);
    }
    const geometry=JSON.parse(text(`${folder}/geometry/${id}.json`)) as {status:string;poses:Record<string,{maximumBoneLengthError:number;maximumJointCenterError:number}>};
    assert.equal(geometry.status,"pass");assert.equal(Object.keys(geometry.poses).length,104);
    for(const pose of Object.values(geometry.poses)){
      assert.ok(pose.maximumBoneLengthError<1e-4);assert.ok(pose.maximumJointCenterError<1e-4);
    }
  });
}
