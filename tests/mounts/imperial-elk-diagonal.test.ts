import test from "node:test";
import assert from "node:assert/strict";
import { MOUNT_IDS } from "../../src/actors/MountCatalog.ts";
import { drawElkFrontQuarter, drawElkRearQuarter } from "../../src/render/creatures/mounts/imperialElkDiagonal.ts";
import { AXIAL_MOUNTS, axialPainter, mountHasQuarterView } from "../../src/render/creatures/mounts/axialMounts.ts";
import { PALETTES } from "../../src/render/creatures/mounts/geometry.ts";
import { mountBob, type MountRide } from "../../src/render/creatures/shared/anatomy/gait.ts";
import { MOUNT_BOX } from "../../src/render/lighting/lightRig.ts";
import { renderMount, mountRiderLift } from "../../src/render/mounts.ts";
import { rgba, shade } from "../../src/render/draw.ts";
import { Recorder, withFakeDocument } from "../helpers/recordingContext.ts";

/**
 * O Alce Imperial em três quartos (ADR 0167): o molde comum (`quarter.ts`) com as medidas do alce (alto e estreito, patas longas de casco fendido), o pescoço com a cabeça e a galhada do
 * desenho de lado (girados e encurtados em volta da base do pescoço), o rabo curto do desenho de lado e a sela do alce estreitada.
 */
const stops: Array<[number, string]> = [];
interface Op { name: string; nums: number[]; oy: number; ox: number; fill: string; stroke: string; width: number }
const P = PALETTES["imperial-elk"];
type Painter = typeof drawElkFrontQuarter;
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
const FRONT = (phase = 1, moving = 1, gait = true) => record(drawElkFrontQuarter, phase, moving, gait);
const REAR = (phase = 1, moving = 1, gait = true) => record(drawElkRearQuarter, phase, moving, gait);
/** O casco: o brilho (fillRect de altura 0,9) fica um por perna, na ordem em que foram desenhadas. */
const paws = (o: Op[]) => o.filter(p => p.name === "fillRect" && near(p.nums[3]!, .9));
const legYs = (o: Op[]) => paws(o).map(p => Math.round(p.oy * 1000) / 1000);
const raised = (o: Op[]) => paws(o).map(p => Math.round((-2.8 - p.nums[1]!) * 10) / 10);
const ellipse = (o: Op[], x: number, y: number, rx: number, ry: number) => o.filter(p => p.name === "ellipse" && near(p.nums[0]!, x) && near(p.nums[1]!, y) && near(p.nums[2]!, rx) && near(p.nums[3]!, ry));
const first = (o: Op[], f: (p: Op) => boolean) => o.findIndex(f);
const has = (o: Op[], name: string, nums: number[]) => o.some(p => p.name === name && p.nums.length >= nums.length && nums.every((n, i) => near(p.nums[i]!, n)));
const BOB = mountBob({ phase: 1, moving: 1 });

test("as quatro patas caem nos pontos do chão (reach 14, spread 4,6), na ordem: longe-trás, longe-frente, perto-trás, perto-frente; de frente a frente do alce desce, de costas a garupa", () => {
  const a = 14 * .35, b = 4.6 * .55, r = (l: number[]) => l.map(y => Math.round(y * 1000) / 1000);
  assert.deepEqual(legYs(FRONT(0)), r([-a - b, a - b, -a + b, a + b]));
  assert.deepEqual(legYs(REAR(0)), r([a - b, -a - b, a + b, -a + b]));
});

test("os pés ficam também no x do chão (abrindo para fora) e o casco do lado de longe é mais escuro", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spec = [[-14, -4.6, .5, 2.6], [14, -4.6, .4, 2.5], [-14, 4.6, .5, 2.6], [14, 4.6, .4, 2.5]] as const;
    paws(o).forEach((f, i) => {
      const [u, v, splay, ankle] = spec[i]!, x = u * .8 - s * v * .3;
      assert.ok(near(f.nums[0]! + ankle * .4, x + (x < 0 ? -1 : 1) * splay), `${s} pata ${i}: x ${f.nums[0]}`);
      const fillOp = o.slice(0, o.indexOf(f)).reverse().find(p => p.name === "fill")!;
      assert.equal(fillOp.fill, i < 2 ? shade(P.dark, -.3) : shade(P.dark, -.12), `casco ${i}: ${i < 2 ? "de longe, escuro" : "de perto"}`);
    });
  }
});

test("o quadril de cada pata fica na altura do alce (−33) e na largura do osso: a de trás é a mais grossa", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spec = [[-14, -4.6, 9], [14, -4.6, 6.8], [-14, 4.6, 9], [14, 4.6, 6.8]] as const;
    paws(o).forEach((f, i) => {
      const [u, v, top] = spec[i]!, x = u * .8 - s * v * .3;
      assert.ok(o.some(p => p.name === "moveTo" && near(p.oy, f.oy) && near(p.nums[0]!, x - top / 2) && near(p.nums[1]!, -33)), `${s} pata ${i}: quadril em −33 com a coxa de ${top}`);
    });
  }
});

test("as patas levantam em diagonal (perto da frente com a de longe de trás), 6 no ar; parado e na virada, todas no chão", () => {
  for (const [name, draw] of [["frente", FRONT], ["costas", REAR]] as const) {
    assert.deepEqual(raised(draw(0)), [6, 0, 0, 6], name + ": fase 0");
    assert.deepEqual(raised(draw(Math.PI)), [0, 6, 6, 0], name + ": meio passo depois");
    assert.deepEqual(raised(draw(0, 0)), [0, 0, 0, 0], name + ": parado");
    assert.deepEqual(raised(draw(Math.PI / 2)), [0, 0, 0, 0], name + ": na virada");
  }
});

test("as patas de longe vêm antes do tronco e as de perto depois", () => {
  for (const o of [FRONT(), REAR()]) {
    const barrel = first(o, p => p.name === "ellipse" && near(p.nums[2]!, 18.5) && near(p.nums[3]!, 8.4));
    const idx = paws(o).map(p => o.indexOf(p));
    assert.equal(idx.length, 4); assert.ok(barrel > 0);
    assert.ok(idx[0]! < barrel && idx[1]! < barrel && idx[2]! > barrel && idx[3]! > barrel);
  }
});

test("o tronco do alce: dorso 18,5×8,4 inclinado, garupa e peito (o lado de quem olha é o maior), músculos, linha do dorso e barriga", () => {
  const f = FRONT(), r = REAR();
  for (const [o, tilt] of [[f, .3], [r, -.3]] as const) {
    const barrel = o.filter(p => p.name === "ellipse" && near(p.nums[2]!, 18.5) && near(p.nums[3]!, 8.4));
    assert.equal(barrel.length, 1);
    assert.ok(near(barrel[0]!.ox, -1) && near(barrel[0]!.oy, -40 + BOB), "centrado");
    const at = o.indexOf(barrel[0]!);
    assert.ok(o[at - 3]!.name === "rotate" && near(o[at - 3]!.nums[0]!, tilt), "inclinado, logo antes de desenhar o dorso");
  }
  assert.equal(ellipse(f, -9.96, -41.92, 9.4, 9.6).length, 1, "garupa de frente"); assert.equal(ellipse(f, 9.96, -38.08, 9.68, 11.44).length, 1, "peito de frente, maior");
  assert.equal(ellipse(r, -9.96, -34.08, 10.528, 10.752).length, 1, "garupa de costas, maior"); assert.equal(ellipse(r, 9.96, -45.92, 7.92, 9.36).length, 1, "peito de costas, menor");
  assert.ok(has(f, "ellipse", [-7.96, -40.92, 5, 7]) && has(f, "ellipse", [11.36, -37.08, 4.84, 7.26]), "músculos de frente");
  assert.ok(has(r, "ellipse", [-7.96, -33.08, 5.6, 7.84]) && has(r, "ellipse", [11.36, -44.92, 3.96, 5.94]), "músculos de costas");
  assert.ok(has(f, "moveTo", [-7.96, -52.92]) && has(r, "moveTo", [-7.96, -45.08]), "a linha do dorso");
  // a linha do dorso passa por cima do meio e termina no alto do peito
  assert.ok(has(f, "quadraticCurveTo", [0, -50.5, 6.96, -47.08]) && has(r, "quadraticCurveTo", [0, -50.5, 6.96, -54.92]), "a linha do dorso acaba no alto do peito");
  assert.ok(has(f, "createLinearGradient", [0, -35, 0, -27]), "a sombra da barriga começa um acima do centro e desce oito");
  stops.length = 0; FRONT(); assert.ok(stops.some(([at, c]) => at === 1 && c === rgba(P.dark, .4)) && stops.some(([at, c]) => at === 0 && c === rgba(P.dark, 0)), "e escurece até 40 %");
  assert.ok(has(f, "ellipse", [0, -36, 17, 6.5, .3, 0, Math.PI]) && has(r, "ellipse", [0, -36, 17, 6.5, -.3, 0, Math.PI]), "a barriga");
});

test("o pescoço com a cabeça e a galhada vêm depois do tronco de frente (virada para quem olha) e antes de costas (afastando-se, menores); o rabo de lado é preso à garupa", () => {
  const f = FRONT(), r = REAR();
  const barrelF = first(f, p => p.name === "ellipse" && near(p.nums[2]!, 18.5)), barrelR = first(r, p => p.name === "ellipse" && near(p.nums[2]!, 18.5));
  const headF = first(f, p => p.name === "scale" && near(p.nums[0]!, .85) && near(p.nums[1]!, .94)), headR = first(r, p => p.name === "scale" && near(p.nums[0]!, .8) && near(p.nums[1]!, .85));
  const turned = (o: Op[], x: number, y: number, a: number): boolean => o.some((p, i) => p.name === "translate" && near(p.nums[0]!, x) && near(p.nums[1]!, y) && o[i + 1]?.name === "rotate" && near(o[i + 1]!.nums[0]!, a) && o[i + 2]?.name === "scale");
  assert.ok(turned(f, 10, -40, .3) && turned(r, 11, -46, -.3), "girados 0,3 para cada lado, em volta do ponto de preso");
  assert.ok(headF > barrelF, "de frente depois do tronco"); assert.ok(headR >= 0 && headR < barrelR, "de costas antes do tronco");
  assert.ok(has(f, "translate", [10, -40]) && has(f, "scale", [.85, .94]) && has(f, "translate", [-15, 38]), "de frente: presos ao peito, encurtados");
  assert.ok(has(r, "translate", [11, -46]) && has(r, "scale", [.8, .85]) && has(r, "translate", [-15, 38]), "de costas: presos atrás, menores");
  const tailF = first(f, p => p.name === "translate" && near(p.nums[0]!, 11) && near(p.nums[1]!, -4));
  const tailR = first(r, p => p.name === "translate" && near(p.nums[0]!, 11) && near(p.nums[1]!, 5));
  const pawsF = paws(f).map(p => f.indexOf(p)), pawsR = paws(r).map(p => r.indexOf(p));
  assert.ok(tailF >= 0 && tailF < pawsF[0]!, "de frente a cauda é a primeira coisa"); assert.ok(tailR > pawsR[3]!, "de costas, por último");
});

test("a sela do alce fica no centro do tronco, estreitada, depois do tronco e antes das patas de perto", () => {
  for (const o of [FRONT(), REAR()]) {
    const squeeze = first(o, p => p.name === "scale" && near(p.nums[0]!, .78) && near(p.nums[1]!, 1));
    assert.ok(squeeze > 0); assert.ok(o[squeeze + 1]?.name === "translate" && o[squeeze + 1]!.nums[0] === 2 && o[squeeze + 1]!.nums[1] === 0, "recentrada logo depois de estreitar");
    assert.ok(o.slice(squeeze).some(p => p.name === "fill" || p.name === "stroke"));
  }
});

test("sem passo dado o corpo não sobe, e as patas ficam no mesmo chão qualquer fase", () => {
  for (const draw of [drawElkFrontQuarter, drawElkRearQuarter]) {
    assert.ok(raised(record(draw, 1, 1, false)).some(x => x > 0), "sem passo dado, anda com o relógio");
    assert.deepEqual(legYs(record(draw, 1, 1, false)), legYs(record(draw, 2, 0, false)));
    assert.equal(record(draw, 1, 1, false).filter(p => p.name === "translate" && p.nums[0] === 0 && p.nums[1]! < 0 && p.nums[1]! > -1.2).length, 0);
  }
});

test("o registro: o Alce tem as diagonais (com o Cavalo e o Leão) e cada vista aponta para o seu desenho", () => {
  assert.deepEqual(MOUNT_IDS.filter(mountHasQuarterView).sort(), ["cargo-beetle", "cavern-bear", "dark-griffin", "fire-lion", "imperial-elk", "mountain-goat", "sand-basilisk", "silver-unicorn", "tidal-hippocampus", "warhorse"]);
  assert.equal(AXIAL_MOUNTS["imperial-elk"]!.quarter!.front, drawElkFrontQuarter); assert.equal(AXIAL_MOUNTS["imperial-elk"]!.quarter!.rear, drawElkRearQuarter);
  assert.equal(axialPainter("imperial-elk", "frontSide"), drawElkFrontQuarter); assert.equal(axialPainter("imperial-elk", "backSide"), drawElkRearQuarter);
});

const ride = (over: Partial<MountRide> = {}): MountRide => ({ phase: 1, moving: 1, facing: 1, ...over });
const sig = (r?: MountRide) => { const rec = new Recorder(); return withFakeDocument(rec, () => { renderMount(rec.ctx, "imperial-elk", 0, 0, 1, r); return rec.metrics(); }); };

test("renderMount: o alce em três quartos tem imagem própria, espelha para a esquerda e anda; e cabe na caixa da luz comum", () => {
  const side = sig(ride()).signature, fs = sig(ride({ view: "frontSide" })).signature, bs = sig(ride({ view: "backSide" })).signature;
  assert.equal(new Set([side, fs, bs]).size, 3);
  assert.notEqual(sig(ride({ view: "frontSide", facing: -1 })).signature, fs);
  assert.notEqual(sig(ride({ view: "backSide", phase: 4 })).signature, bs);
  const width = MOUNT_BOX.right - MOUNT_BOX.left, height = MOUNT_BOX.bottom - MOUNT_BOX.top;
  for (const view of ["frontSide", "backSide"] as const) for (const phase of [0, 1, 3, 5]) {
    const m = sig(ride({ view, phase }));
    assert.ok(m.width <= width + 30 && m.height <= height + 10, `${view} ${phase}: ${m.width}x${m.height}`);
    assert.ok(m.width > 45 && m.height > 40); assert.equal(m.saves, m.restores);
  }
  assert.equal(mountRiderLift("imperial-elk"), 45);
});
