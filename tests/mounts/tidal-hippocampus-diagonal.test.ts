import test from "node:test";
import assert from "node:assert/strict";
import { MOUNT_IDS } from "../../src/actors/MountCatalog.ts";
import { drawHippocampusFrontQuarter, drawHippocampusRearQuarter } from "../../src/render/creatures/mounts/tidalHippocampusDiagonal.ts";
import { drawTidalHippocampus, drawTidalHippocampusLayers, type HippocampusLayer } from "../../src/render/creatures/mounts/tidalHippocampus.ts";
import { AXIAL_MOUNTS, axialPainter, mountHasQuarterView } from "../../src/render/creatures/mounts/axialMounts.ts";
import { PALETTES } from "../../src/render/creatures/mounts/geometry.ts";
import { mountBob, type MountRide } from "../../src/render/creatures/shared/anatomy/gait.ts";
import { MOUNT_BOX } from "../../src/render/lighting/lightRig.ts";
import { renderMount, mountRiderLift } from "../../src/render/mounts.ts";
import { Recorder, withFakeDocument } from "../helpers/recordingContext.ts";

/**
 * O Hipocampo das Marés em três quartos (ADR 0174): não tem pernas e não usa o molde de quatro patas. É o desenho de lado camada por camada (`drawTidalHippocampusLayers`): o corpo inclinado e
 * encurtado em volta do centro, o pescoço, a cabeça e a crina girados em volta da base do pescoço, a sela estreitada e as bolhas no lugar.
 */

const P = PALETTES["tidal-hippocampus"];
const stops: Array<[number, string]> = [];
interface Op { name: string; nums: number[]; oy: number; ox: number; fill: string; stroke: string; width: number }
type Painter = typeof drawHippocampusFrontQuarter;
function record(draw: Painter, phase = 1, moving = 1, withGait = true): Op[] {
  const ops: Op[] = [], st = { ox: 0, oy: 0, fill: "", stroke: "", width: 1 }, stack: Array<[number, number]> = [];
  const ctx = new Proxy({}, {
    get: (_o, name: string) => (...a: unknown[]) => {
      const nums = a.filter((x): x is number => typeof x === "number");
      if (name === "save") stack.push([st.ox, st.oy]);
      if (name === "restore") { const t = stack.pop(); if (t) [st.ox, st.oy] = t; }
      if (name === "translate") { st.ox += nums[0]!; st.oy += nums[1]!; }
      ops.push({ name, nums, ox: st.ox, oy: st.oy, fill: st.fill, stroke: st.stroke, width: st.width });
      return name.startsWith("create") ? { addColorStop(at: number, color: string) { stops.push([at, color]); } } : undefined;
    },
    set: (_o, name: string, v: unknown) => { if (name === "fillStyle" && typeof v === "string") st.fill = v; if (name === "strokeStyle" && typeof v === "string") st.stroke = v; if (name === "lineWidth") st.width = v as number; return true; },
  });
  draw(ctx as unknown as CanvasRenderingContext2D, P, 1.3, withGait ? { phase, moving, facing: 1 } : undefined);
  return ops;
}

const near = (a: number, b: number, e = .01) => Math.abs(a - b) < e;
const FRONT = (phase = 1, moving = 1, gait = true) => record(drawHippocampusFrontQuarter, phase, moving, gait);
const REAR = (phase = 1, moving = 1, gait = true) => record(drawHippocampusRearQuarter, phase, moving, gait);
const BOB = mountBob({ phase: 1, moving: 1 });
const LAYERS: HippocampusLayer[] = ["tail", "neck", "body", "head", "mane", "fins", "saddle", "bubbles"];

test("o desenho de lado é as mesmas camadas na mesma ordem (cauda, pescoço, corpo, cabeça, crina, nadadeiras, sela, bolhas), cada uma pintada só quando quem chama manda", () => {
  const seen: HippocampusLayer[] = [], sizes: number[] = [], rec: Op[] = [];
  const ctx = new Proxy({}, { get: (_o, name: string) => (...a: unknown[]) => { rec.push({ name, nums: a.filter((x): x is number => typeof x === "number") } as Op); return name.startsWith("create") ? { addColorStop() {} } : undefined; }, set: () => true });
  drawTidalHippocampusLayers(ctx as unknown as CanvasRenderingContext2D, P, 1.3, (layer, paint) => { seen.push(layer); sizes.push(rec.length); });
  assert.deepEqual(seen, LAYERS); assert.equal(rec.length, 0, "nada é pintado sem chamar paint");
  const order: number[] = [];
  drawTidalHippocampusLayers(ctx as unknown as CanvasRenderingContext2D, P, 1.3, (_layer, paint) => { const before = rec.length; paint(); order.push(rec.length - before); });
  assert.ok(order.every(n => n > 0), "cada camada pinta alguma coisa");
  const a = record(((c, p, t) => drawTidalHippocampus(c, p, t)) as typeof drawHippocampusFrontQuarter, 1, 1, false), b = record(((c, p, t) => drawTidalHippocampusLayers(c, p, t, (_l, paint) => paint())) as typeof drawHippocampusFrontQuarter, 1, 1, false);
  assert.deepEqual(a.map(p => [p.name, p.nums]), b.map(p => [p.name, p.nums]), "o desenho de lado é o mesmo com camadas soltas");
});

test("cada camada (menos as bolhas) é inclinada ±0,17 e encurtada a 0,9 em volta do centro do corpo (0, −26)", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const heads = o.map((p, i) => [p, i] as const).filter(([p, i]) => p.name === "translate" && p.nums[0] === 0 && p.nums[1] === -26 && o[i + 1]?.name === "rotate" && near(o[i + 1]!.nums[0]!, s * .17) && o[i + 2]?.name === "scale" && near(o[i + 2]!.nums[0]!, .9) && o[i + 2]!.nums[1] === 1 && o[i + 3]?.name === "translate" && o[i + 3]!.nums[0] === 0 && o[i + 3]!.nums[1] === 26);
    assert.equal(heads.length, 7, `${s} sete camadas inclinadas (todas menos as bolhas)`);
    const follow = heads.map(([, i]) => o[i + 4]!.name === "translate" && o[i + 4]!.nums[0] === 15 && o[i + 4]!.nums[1] === -30 ? "pescoço" : o[i + 4]!.name === "scale" ? "sela" : "reta");
    assert.deepEqual(follow, ["reta", "pescoço", "reta", "pescoço", "pescoço", "reta", "sela"], `${s} quais camadas giram o pescoço ou estreitam a sela, na ordem das camadas`);
  }
});

test("o pescoço, a cabeça e a crina giram em volta de (15, −30): de frente 0,3 e 0,92×0,95; de costas −0,34 e 0,84×0,9; e voltam ao centro", () => {
  for (const [o, tilt, sx, sy] of [[FRONT(), .3, .92, .95], [REAR(), -.34, .84, .9]] as const) {
    const turns = o.map((p, i) => [p, i] as const).filter(([p, i]) => p.name === "translate" && p.nums[0] === 15 && p.nums[1] === -30 && o[i + 1]?.name === "rotate" && near(o[i + 1]!.nums[0]!, tilt) && o[i + 2]?.name === "scale" && near(o[i + 2]!.nums[0]!, sx) && near(o[i + 2]!.nums[1]!, sy) && o[i + 3]?.name === "translate" && o[i + 3]!.nums[0] === -15 && o[i + 3]!.nums[1] === 30);
    assert.equal(turns.length, 3, "pescoço, cabeça e crina");
  }
});

test("a sela é estreitada a 0,82 e fica depois do corpo e da cabeça; as bolhas ficam fora das camadas inclinadas e são dez círculos", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const squeeze = o.findIndex(p => p.name === "scale" && near(p.nums[0]!, .82) && p.nums[1] === 1);
    assert.ok(squeeze > 0, `${s} sela estreitada`);
    const bubbles = o.filter(p => p.name === "arc" && p.nums.length === 5 && p.ox === 0 && near(p.oy, BOB));
    for (let i = 0; i < 10; i++) assert.ok(bubbles.some(p => near(p.nums[0]!, -29 + i * 8) && near(p.nums[3]!, 0) && near(p.nums[4]!, Math.PI * 2) && near(p.nums[1]!, -45 + (i % 4) * 8 + Math.sin(1.3 * 1.5 + i) * 2) && near(p.nums[2]!, 1 + i % 3 * .7)), `${s} bolha ${i}`);
  }
});

test("o lombo sobe e desce com o passo (a mesma translação para as duas vistas); sem passo dado, nada balança", () => {
  for (const o of [FRONT(), REAR()]) assert.ok(o[1]!.name === "translate" && o[1]!.nums[0] === 0 && near(o[1]!.nums[1]!, BOB), "o primeiro passo é o balanço do lombo");
  for (const draw of [drawHippocampusFrontQuarter, drawHippocampusRearQuarter]) {
    const o = record(draw, 1, 1, false);
    assert.equal(o.filter(p => p.name === "translate" && p.nums[0] === 0 && p.nums[1]! < 0 && p.nums[1]! > -1.2).length, 0, "sem passo, sem lombo subindo");
  }
  assert.notEqual(FRONT(0).filter(p => p.name === "translate").map(p => p.nums[1]).join(), FRONT(2).filter(p => p.name === "translate").map(p => p.nums[1]).join());
});

test("o registro: o Hipocampo tem as diagonais (as dez montarias) e cada vista aponta para o seu desenho", () => {
  assert.deepEqual(MOUNT_IDS.filter(mountHasQuarterView).sort(), ["cargo-beetle", "cavern-bear", "dark-griffin", "fire-lion", "imperial-elk", "mountain-goat", "sand-basilisk", "silver-unicorn", "tidal-hippocampus", "warhorse"]);
  assert.equal(MOUNT_IDS.filter(mountHasQuarterView).length, MOUNT_IDS.length, "nenhuma montaria fica de fora");
  assert.equal(AXIAL_MOUNTS["tidal-hippocampus"]!.quarter!.front, drawHippocampusFrontQuarter); assert.equal(AXIAL_MOUNTS["tidal-hippocampus"]!.quarter!.rear, drawHippocampusRearQuarter);
  assert.equal(axialPainter("tidal-hippocampus", "frontSide"), drawHippocampusFrontQuarter); assert.equal(axialPainter("tidal-hippocampus", "backSide"), drawHippocampusRearQuarter);
});

const ride = (over: Partial<MountRide> = {}): MountRide => ({ phase: 1, moving: 1, facing: 1, ...over });
const sig = (r?: MountRide) => { const rec = new Recorder(); return withFakeDocument(rec, () => { renderMount(rec.ctx, "tidal-hippocampus", 0, 0, 1, r); return rec.metrics(); }); };

test("renderMount: o hipocampo em três quartos tem imagem própria, espelha para a esquerda e anda; e cabe na caixa da luz comum", () => {
  const side = sig(ride()).signature, fs = sig(ride({ view: "frontSide" })).signature, bs = sig(ride({ view: "backSide" })).signature;
  assert.equal(new Set([side, fs, bs]).size, 3);
  assert.notEqual(sig(ride({ view: "frontSide", facing: -1 })).signature, fs);
  assert.notEqual(sig(ride({ view: "backSide", phase: 0 })).signature, bs, "o lombo sobe com o passo");
  const width = MOUNT_BOX.right - MOUNT_BOX.left, height = MOUNT_BOX.bottom - MOUNT_BOX.top;
  for (const view of ["frontSide", "backSide"] as const) for (const phase of [0, 1, 3, 5]) {
    const m = sig(ride({ view, phase }));
    assert.ok(m.width <= width + 30 && m.height <= height + 10, `${view} ${phase}: ${m.width}x${m.height}`);
    assert.ok(m.width > 45 && m.height > 40); assert.equal(m.saves, m.restores);
  }
  assert.equal(mountRiderLift("tidal-hippocampus"), 19);
});
