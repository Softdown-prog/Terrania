import test from "node:test";
import assert from "node:assert/strict";
import { MOUNT_IDS } from "../../src/actors/MountCatalog.ts";
import { drawGriffinFrontQuarter, drawGriffinRearQuarter } from "../../src/render/creatures/mounts/darkGriffinDiagonal.ts";
import { AXIAL_MOUNTS, axialPainter, mountHasQuarterView } from "../../src/render/creatures/mounts/axialMounts.ts";
import { EDGE, PALETTES } from "../../src/render/creatures/mounts/geometry.ts";
import { mountBob, type MountRide } from "../../src/render/creatures/shared/anatomy/gait.ts";
import { MOUNT_BOX } from "../../src/render/lighting/lightRig.ts";
import { renderMount, mountRiderLift } from "../../src/render/mounts.ts";
import { rgba, shade } from "../../src/render/draw.ts";
import { Recorder, withFakeDocument } from "../helpers/recordingContext.ts";

/**
 * O Grifo Sombrio em três quartos (ADR 0171): o molde comum (`quarter.ts`) com as medidas do grifo (corpo de leão alto no peito, patas de garra), o pescoço com a cabeça e as asas do
 * desenho de lado (girados e encurtados em volta da base do pescoço), a cauda felina com leque de penas e a sela do grifo estreitada.
 */
const stops: Array<[number, string]> = [];
interface Op { name: string; nums: number[]; oy: number; ox: number; fill: string; stroke: string; width: number }
const P = PALETTES["dark-griffin"];
type Painter = typeof drawGriffinFrontQuarter;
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
const FRONT = (phase = 1, moving = 1, gait = true) => record(drawGriffinFrontQuarter, phase, moving, gait);
const REAR = (phase = 1, moving = 1, gait = true) => record(drawGriffinRearQuarter, phase, moving, gait);
/** O casco: o brilho (fillRect de altura 0,9) fica um por perna, na ordem em que foram desenhadas. */
const paws = (o: Op[]) => o.filter(p => p.name === "ellipse" && [3.8, 4.4].some(a => near(p.nums[2]!, a * 1.45)) && near(p.nums[3]!, 2.6)).filter((_, i) => i % 2 === 0);
const legYs = (o: Op[]) => paws(o).map(p => Math.round(p.oy * 1000) / 1000);
const raised = (o: Op[]) => paws(o).map(p => Math.round((-1.4 - p.nums[1]!) * 10) / 10);
const ellipse = (o: Op[], x: number, y: number, rx: number, ry: number) => o.filter(p => p.name === "ellipse" && near(p.nums[0]!, x) && near(p.nums[1]!, y) && near(p.nums[2]!, rx) && near(p.nums[3]!, ry));
const first = (o: Op[], f: (p: Op) => boolean) => o.findIndex(f);
const has = (o: Op[], name: string, nums: number[]) => o.some(p => p.name === name && p.nums.length >= nums.length && nums.every((n, i) => near(p.nums[i]!, n)));
const BOB = mountBob({ phase: 1, moving: 1 });

test("as quatro patas caem nos pontos do chão (reach 14, spread 5,4), na ordem: longe-trás, longe-frente, perto-trás, perto-frente; de frente a frente do grifo desce, de costas a garupa", () => {
  const a = 14 * .35, b = 5.4 * .55, r = (l: number[]) => l.map(y => Math.round(y * 1000) / 1000);
  assert.deepEqual(legYs(FRONT(0)), r([-a - b, a - b, -a + b, a + b]));
  assert.deepEqual(legYs(REAR(0)), r([a - b, -a - b, a + b, -a + b]));
});

test("os pés ficam também no x do chão (abrindo para fora) e o casco do lado de longe é mais escuro", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spec = [[-14, -5.4, 0.7, 4.4], [14, -5.4, 0.5, 3.8], [-14, 5.4, 0.7, 4.4], [14, 5.4, 0.5, 3.8]] as const;
    paws(o).forEach((f, i) => {
      const [u, v, splay] = spec[i]!, x = u * .8 - s * v * .3;
      assert.ok(near(f.nums[0]!, x + (x < 0 ? -1 : 1) * splay), `${s} pata ${i}: x ${f.nums[0]}`);
      assert.equal(f.fill, i < 2 ? shade(P.dark, -.3) : shade(P.dark, -.12), `pata ${i}: ${i < 2 ? "de longe, escura" : "de perto"}`);
    });
  }
});

test("o quadril de cada pata fica na altura do grifo (−26) e na largura do osso: a de trás é a mais grossa", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spec = [[-14, -5.4, 11], [14, -5.4, 8.4], [-14, 5.4, 11], [14, 5.4, 8.4]] as const;
    paws(o).forEach((f, i) => {
      const [u, v, top] = spec[i]!, x = u * .8 - s * v * .3;
      assert.ok(o.some(p => p.name === "moveTo" && near(p.oy, f.oy) && near(p.nums[0]!, x - top / 2) && near(p.nums[1]!, -26)), `${s} pata ${i}: quadril em −26 com a coxa de ${top}`);
    });
  }
});

test("as patas levantam em diagonal (perto da frente com a de longe de trás), 4,8 no ar; parado e na virada, todas no chão", () => {
  for (const [name, draw] of [["frente", FRONT], ["costas", REAR]] as const) {
    assert.deepEqual(raised(draw(0)), [4.8, 0, 0, 4.8], name + ": fase 0");
    assert.deepEqual(raised(draw(Math.PI)), [0, 4.8, 4.8, 0], name + ": meio passo depois");
    assert.deepEqual(raised(draw(0, 0)), [0, 0, 0, 0], name + ": parado");
    assert.deepEqual(raised(draw(Math.PI / 2)), [0, 0, 0, 0], name + ": na virada");
  }
});

test("as patas de longe vêm antes do tronco e as de perto depois", () => {
  for (const o of [FRONT(), REAR()]) {
    const barrel = first(o, p => p.name === "ellipse" && near(p.nums[2]!, 18) && near(p.nums[3]!, 9.6));
    const idx = paws(o).map(p => o.indexOf(p));
    assert.equal(idx.length, 4); assert.ok(barrel > 0);
    assert.ok(idx[0]! < barrel && idx[1]! < barrel && idx[2]! > barrel && idx[3]! > barrel);
  }
});

test("o tronco do grifo: dorso 18×9,6 inclinado, garupa e peito (o lado de quem olha é o maior), músculos, linha do dorso e barriga", () => {
  const f = FRONT(), r = REAR();
  for (const [o, tilt] of [[f, 0.3], [r, -0.3]] as const) {
    const barrel = o.filter(p => p.name === "ellipse" && near(p.nums[2]!, 18) && near(p.nums[3]!, 9.6));
    assert.equal(barrel.length, 1);
    assert.ok(near(barrel[0]!.ox, -1) && near(barrel[0]!.oy, -31 + BOB), "centrado");
    const at = o.indexOf(barrel[0]!);
    assert.ok(o[at - 3]!.name === "rotate" && near(o[at - 3]!.nums[0]!, tilt), "inclinado, logo antes de desenhar o dorso");
  }
  assert.equal(ellipse(f, -9.96, -35.42, 11, 10.4).length, 1, "garupa de frente"); assert.equal(ellipse(f, 9.96, -28.58, 11, 12.1).length, 1, "peito de frente, maior");
  assert.equal(ellipse(r, -9.96, -27.58, 12.32, 11.648).length, 1, "garupa de costas, maior"); assert.equal(ellipse(r, 9.96, -36.42, 9, 9.9).length, 1, "peito de costas, menor");
  assert.ok(has(f, "ellipse", [-7.96, -34.92, 5.8, 7]) && has(f, "ellipse", [11.36, -28.08, 5.5, 7.7]), "músculos de frente");
  assert.ok(has(r, "ellipse", [-7.96, -27.08, 6.496, 7.84]) && has(r, "ellipse", [11.36, -35.92, 4.5, 6.3]), "músculos de costas");
  assert.ok(has(f, "moveTo", [-7.96, -46.32]) && has(r, "moveTo", [-7.96, -38.48]), "a linha do dorso");
  // a linha do dorso passa por cima do meio e termina no alto do peito
  assert.ok(has(f, "quadraticCurveTo", [0, -44, 6.96, -39.48]) && has(r, "quadraticCurveTo", [0, -44, 6.96, -47.32]), "a linha do dorso acaba no alto do peito");
  assert.ok(has(f, "createLinearGradient", [0, -26, 0, -18]), "a sombra da barriga começa um acima do centro e desce oito");
  stops.length = 0; FRONT(); assert.ok(stops.some(([at, c]) => at === 1 && c === rgba(P.dark, .4)) && stops.some(([at, c]) => at === 0 && c === rgba(P.dark, 0)), "e escurece até 40 %");
  assert.ok(has(f, "ellipse", [0, -27, 16.4, 7, .3, 0, Math.PI]) && has(r, "ellipse", [0, -27, 16.4, 7, -.3, 0, Math.PI]), "a barriga");
});

test("o pescoço com a cabeça e as asas vêm depois do tronco de frente (virada para quem olha) e antes de costas (afastando-se, menores); o rabo de lado é preso à garupa", () => {
  const f = FRONT(), r = REAR();
  const barrelF = first(f, p => p.name === "ellipse" && near(p.nums[2]!, 18)), barrelR = first(r, p => p.name === "ellipse" && near(p.nums[2]!, 18));
  const headF = first(f, p => p.name === "scale" && near(p.nums[0]!, 0.86) && near(p.nums[1]!, 0.95)), headR = first(r, p => p.name === "scale" && near(p.nums[0]!, 0.8) && near(p.nums[1]!, 0.86));
  const turned = (o: Op[], x: number, y: number, a: number): boolean => o.some((p, i) => p.name === "translate" && near(p.nums[0]!, x) && near(p.nums[1]!, y) && o[i + 1]?.name === "rotate" && near(o[i + 1]!.nums[0]!, a) && o[i + 2]?.name === "scale");
  assert.ok(turned(f, 10, -34, 0.35) && turned(r, 11, -39, -0.45), "girados 0,35 e -0,45, em volta do ponto de preso");
  assert.ok(headF > barrelF, "de frente depois do tronco"); assert.ok(headR >= 0 && headR < barrelR, "de costas antes do tronco");
  assert.ok(has(f, "translate", [10, -34]) && has(f, "scale", [0.86, 0.95]) && has(f, "translate", [-15, 33]), "de frente: presos ao peito, encurtados");
  assert.ok(has(r, "translate", [11, -39]) && has(r, "scale", [0.8, 0.86]) && has(r, "translate", [-15, 33]), "de costas: presos atrás, menores");
  const tailF = first(f, p => p.name === "translate" && near(p.nums[0]!, 16) && near(p.nums[1]!, -9));
  const tailR = first(r, p => p.name === "translate" && near(p.nums[0]!, 16) && near(p.nums[1]!, -1));
  const pawsF = paws(f).map(p => f.indexOf(p)), pawsR = paws(r).map(p => r.indexOf(p));
  assert.ok(tailF >= 0 && tailF < pawsF[0]!, "de frente a cauda é a primeira coisa"); assert.ok(tailR > pawsR[3]!, "de costas, por último");
});

test("a sela do grifo fica no centro do tronco, estreitada, depois do tronco e antes das patas de perto", () => {
  for (const o of [FRONT(), REAR()]) {
    const squeeze = first(o, p => p.name === "scale" && near(p.nums[0]!, .78) && near(p.nums[1]!, 1));
    assert.ok(squeeze > 0); assert.ok(o[squeeze + 1]?.name === "translate" && o[squeeze + 1]!.nums[0] === 2 && o[squeeze + 1]!.nums[1] === 0, "recentrada logo depois de estreitar");
    assert.ok(o.slice(squeeze).some(p => p.name === "fill" || p.name === "stroke"));
  }
});

test("sem passo dado o corpo não sobe, e as patas ficam no mesmo chão qualquer fase", () => {
  for (const draw of [drawGriffinFrontQuarter, drawGriffinRearQuarter]) {
    assert.ok(raised(record(draw, 1, 1, false)).some(x => x > 0), "sem passo dado, anda com o relógio");
    assert.deepEqual(legYs(record(draw, 1, 1, false)), legYs(record(draw, 2, 0, false)));
    assert.equal(record(draw, 1, 1, false).filter(p => p.name === "translate" && p.nums[0] === 0 && p.nums[1]! < 0 && p.nums[1]! > -1.2).length, 0);
  }
});

test("o registro: o Grifo tem as diagonais (com o Cavalo e o Leão) e cada vista aponta para o seu desenho", () => {
  assert.deepEqual(MOUNT_IDS.filter(mountHasQuarterView).sort(), ["cargo-beetle", "cavern-bear", "dark-griffin", "fire-lion", "imperial-elk", "mountain-goat", "sand-basilisk", "silver-unicorn", "tidal-hippocampus", "warhorse"]);
  assert.equal(AXIAL_MOUNTS["dark-griffin"]!.quarter!.front, drawGriffinFrontQuarter); assert.equal(AXIAL_MOUNTS["dark-griffin"]!.quarter!.rear, drawGriffinRearQuarter);
  assert.equal(axialPainter("dark-griffin", "frontSide"), drawGriffinFrontQuarter); assert.equal(axialPainter("dark-griffin", "backSide"), drawGriffinRearQuarter);
});

const ride = (over: Partial<MountRide> = {}): MountRide => ({ phase: 1, moving: 1, facing: 1, ...over });
const sig = (r?: MountRide) => { const rec = new Recorder(); return withFakeDocument(rec, () => { renderMount(rec.ctx, "dark-griffin", 0, 0, 1, r); return rec.metrics(); }); };

test("renderMount: o grifo em três quartos tem imagem própria, espelha para a esquerda e anda; e cabe na caixa da luz comum", () => {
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
  assert.equal(mountRiderLift("dark-griffin"), 35);
});

test("o joelho de cada pata fica a um osso do quadril (menos o que ela levanta) e tem a largura do osso; o degradê do dorso escurece na medida da espécie", () => {
  for (const [sg, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spec = [[-14, -5.4, { splay: 0.7, hipY: -26, upper: 12, knee: 6 }], [14, -5.4, { splay: 0.5, hipY: -26, upper: 12, knee: 5.2 }], [-14, 5.4, { splay: 0.7, hipY: -26, upper: 12, knee: 6 }], [14, 5.4, { splay: 0.5, hipY: -26, upper: 12, knee: 5.2 }]] as const, up = paws(o).map(p => -1.4 - p.nums[1]!);
    paws(o).forEach((paw, i) => {
      const [u, v, leg] = spec[i]!, x = u * .8 - sg * v * .3, dir = x < 0 ? -1 : 1;
      const kx = x + dir * (leg.splay * .4 + up[i]! * .12), ky = leg.hipY + leg.upper - up[i]! * .55;
      assert.ok(o.some(p => p.name === "ellipse" && near(p.nums[0]!, kx) && near(p.nums[1]!, ky) && near(p.nums[2]!, leg.knee * .62) && near(p.nums[3]!, leg.knee * .5) && near(p.oy, paw.oy)), `${sg} pata ${i}: joelho em (${kx}, ${ky}) com ${leg.knee}`);
    });
  }
  stops.length = 0; FRONT(); assert.ok(stops.some(([at, c]) => at === 1 && c === shade(P.dark, .1 + 0.05)), "o dorso escurece até o escuro da espécie");
});

test("as duas asas do desenho de lado são giradas e encurtadas, e ficam sempre atrás do tronco: de frente no lugar da cauda (antes de tudo), de costas no da cabeça (antes do tronco e da cabeça)", () => {
  const turned = (o: Op[], x: number, y: number, a: number, sx: number, sy: number): number => o.findIndex((p, i) => p.name === "translate" && near(p.nums[0]!, x) && near(p.nums[1]!, y) && o[i + 1]?.name === "rotate" && near(o[i + 1]!.nums[0]!, a) && o[i + 2]?.name === "scale" && near(o[i + 2]!.nums[0]!, sx) && near(o[i + 2]!.nums[1]!, sy));
  const f = FRONT(), r = REAR();
  const wf = turned(f, -2, -4, -.12, .9, 1), wr = turned(r, 1, -3, .12, .84, .96);
  assert.ok(wf >= 0 && wr >= 0, "as asas de cada vista");
  const barrelF = first(f, p => p.name === "ellipse" && near(p.nums[2]!, 18) && near(p.nums[3]!, 9.6)), barrelR = first(r, p => p.name === "ellipse" && near(p.nums[2]!, 18) && near(p.nums[3]!, 9.6));
  assert.ok(wf < paws(f).map(p => f.indexOf(p))[0]! && wf < barrelF, "de frente: antes das patas e do tronco");
  assert.ok(wr < barrelR && wr > paws(r).map(p => r.indexOf(p))[1]!, "de costas: depois das patas de longe, antes do tronco");
  const headR = r.findIndex((p, i) => p.name === "translate" && near(p.nums[0]!, 11) && near(p.nums[1]!, -39) && r[i + 1]?.name === "rotate");
  assert.ok(wr < headR, "de costas: antes da cabeça");
  const wrists = (o: Op[], from: number) => o.filter((p, i) => i > from && p.name === "arc" && near(p.nums[2]!, 3));
  assert.equal(wrists(f, wf).length >= 2 && wrists(r, wr).length >= 2, true, "cada asa desenha o pulso com raio 3 (as duas asas)");
  const arms = (o: Op[], from: number) => o.filter((p, i) => i > from && p.name === "stroke" && near(p.width, 5.2));
  assert.equal(arms(f, wf).length, 2, "dois braços de asa de frente"); assert.equal(arms(r, wr).length, 2, "e de costas");
});
