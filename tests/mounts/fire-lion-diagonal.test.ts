import test from "node:test";
import assert from "node:assert/strict";
import { MOUNT_IDS } from "../../src/actors/MountCatalog.ts";
import { drawLionFrontQuarter, drawLionRearQuarter } from "../../src/render/creatures/mounts/fireLionDiagonal.ts";
import { AXIAL_MOUNTS, axialPainter, mountHasQuarterView } from "../../src/render/creatures/mounts/axialMounts.ts";
import { PALETTES } from "../../src/render/creatures/mounts/geometry.ts";
import { mountBob, type MountRide } from "../../src/render/creatures/shared/anatomy/gait.ts";
import { MOUNT_BOX } from "../../src/render/lighting/lightRig.ts";
import { renderMount, mountRiderLift } from "../../src/render/mounts.ts";
import { rgba, shade } from "../../src/render/draw.ts";
import { Recorder, withFakeDocument } from "../helpers/recordingContext.ts";

/**
 * O Leão do Fogo em três quartos (ADR 0166): o mesmo molde do cavalo (`quarter.ts`) com as medidas do leão, a juba com a cabeça do desenho de lado (virada para quem olha de frente,
 * afastando-se de costas), a cauda de fogo do desenho de lado presa à garupa e a sela do leão estreitada.
 */
const stops: Array<[number, string]> = [];
interface Op { name: string; nums: number[]; oy: number; ox: number; fill: string; stroke: string; width: number }
const P = PALETTES["fire-lion"];
type Painter = typeof drawLionFrontQuarter;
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
const FRONT = (phase = 1, moving = 1, gait = true) => record(drawLionFrontQuarter, phase, moving, gait);
const REAR = (phase = 1, moving = 1, gait = true) => record(drawLionRearQuarter, phase, moving, gait);
/** O pé de pata: a almofada (rx 6,96 × ry 2,6) é desenhada duas vezes (preenchida e contornada); fica um por perna, na ordem em que foram desenhadas. */
const paws = (o: Op[]) => o.filter(p => p.name === "ellipse" && near(p.nums[2]!, 4.8 * 1.45) && near(p.nums[3]!, 2.6)).filter((_, i) => i % 2 === 0);
const legYs = (o: Op[]) => paws(o).map(p => Math.round(p.oy * 1000) / 1000);
const raised = (o: Op[]) => paws(o).map(p => Math.round((-1.4 - p.nums[1]!) * 10) / 10);
const ellipse = (o: Op[], x: number, y: number, rx: number, ry: number) => o.filter(p => p.name === "ellipse" && near(p.nums[0]!, x) && near(p.nums[1]!, y) && near(p.nums[2]!, rx) && near(p.nums[3]!, ry));
const first = (o: Op[], f: (p: Op) => boolean) => o.findIndex(f);
const has = (o: Op[], name: string, nums: number[]) => o.some(p => p.name === name && p.nums.length >= nums.length && nums.every((n, i) => near(p.nums[i]!, n)));
const BOB = mountBob({ phase: 1, moving: 1 });

test("as quatro patas caem nos pontos do chão (reach 14, spread 5,5), na ordem: longe-trás, longe-frente, perto-trás, perto-frente; de frente a frente do leão desce, de costas a garupa", () => {
  const a = 14 * .35, b = 5.5 * .55, r = (l: number[]) => l.map(y => Math.round(y * 1000) / 1000);
  assert.deepEqual(legYs(FRONT(0)), r([-a - b, a - b, -a + b, a + b]));
  assert.deepEqual(legYs(REAR(0)), r([a - b, -a - b, a + b, -a + b]));
});

test("os pés ficam também no x do chão (abrindo para fora) e o casco do lado de longe é mais escuro", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spec = [[-14, -5.5, .7], [14, -5.5, .5], [-14, 5.5, .7], [14, 5.5, .5]] as const;
    paws(o).forEach((f, i) => {
      const [u, v, splay] = spec[i]!, x = u * .8 - s * v * .3;
      assert.ok(near(f.nums[0]!, x + (x < 0 ? -1 : 1) * splay), `${s} pata ${i}: x ${f.nums[0]}`);
      assert.equal(f.fill, i < 2 ? shade(P.dark, -.3) : shade(P.dark, -.12), `pata ${i}: ${i < 2 ? "de longe, escura" : "de perto"}`);
    });
  }
});

test("o quadril de cada pata fica na altura do leão (−24) e na largura do osso: a de trás é a mais grossa", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spec = [[-14, -5.5, 11.5], [14, -5.5, 9.4], [-14, 5.5, 11.5], [14, 5.5, 9.4]] as const;
    paws(o).forEach((f, i) => {
      const [u, v, top] = spec[i]!, x = u * .8 - s * v * .3;
      assert.ok(o.some(p => p.name === "moveTo" && near(p.oy, f.oy) && near(p.nums[0]!, x - top / 2) && near(p.nums[1]!, -24)), `${s} pata ${i}: quadril em −24 com a coxa de ${top}`);
    });
  }
});

test("as patas levantam em diagonal (perto da frente com a de longe de trás), 4,6 no ar; parado e na virada, todas no chão", () => {
  for (const [name, draw] of [["frente", FRONT], ["costas", REAR]] as const) {
    assert.deepEqual(raised(draw(0)), [4.6, 0, 0, 4.6], name + ": fase 0");
    assert.deepEqual(raised(draw(Math.PI)), [0, 4.6, 4.6, 0], name + ": meio passo depois");
    assert.deepEqual(raised(draw(0, 0)), [0, 0, 0, 0], name + ": parado");
    assert.deepEqual(raised(draw(Math.PI / 2)), [0, 0, 0, 0], name + ": na virada");
  }
});

test("as patas de longe vêm antes do tronco e as de perto depois", () => {
  for (const o of [FRONT(), REAR()]) {
    const barrel = first(o, p => p.name === "ellipse" && near(p.nums[2]!, 17.5) && near(p.nums[3]!, 9));
    const idx = paws(o).map(p => o.indexOf(p));
    assert.equal(idx.length, 4); assert.ok(barrel > 0);
    assert.ok(idx[0]! < barrel && idx[1]! < barrel && idx[2]! > barrel && idx[3]! > barrel);
  }
});

test("o tronco do leão: dorso 17,5×9 inclinado, garupa e peito (o lado de quem olha é o maior), músculos, linha do dorso e barriga", () => {
  const f = FRONT(), r = REAR();
  for (const [o, tilt] of [[f, .3], [r, -.3]] as const) {
    const barrel = o.filter(p => p.name === "ellipse" && near(p.nums[2]!, 17.5) && near(p.nums[3]!, 9));
    assert.equal(barrel.length, 1);
    assert.ok(near(barrel[0]!.ox, -1) && near(barrel[0]!.oy, -28 + BOB), "centrado");
    const at = o.indexOf(barrel[0]!);
    assert.ok(o[at - 3]!.name === "rotate" && near(o[at - 3]!.nums[0]!, tilt), "inclinado, logo antes de desenhar o dorso");
  }
  assert.equal(ellipse(f, -9.96, -32.92, 10.8, 9.4).length, 1, "garupa de frente"); assert.equal(ellipse(f, 9.96, -27.08, 10.78, 11.44).length, 1, "peito de frente, maior");
  assert.equal(ellipse(r, -9.96, -25.08, 12.096, 10.528).length, 1, "garupa de costas, maior"); assert.equal(ellipse(r, 9.96, -34.92, 8.82, 9.36).length, 1, "peito de costas, menor");
  assert.ok(has(f, "ellipse", [-7.96, -31.92, 5.6, 6.8]) && has(f, "ellipse", [11.36, -26.08, 5.28, 7.04]), "músculos de frente");
  assert.ok(has(r, "ellipse", [-7.96, -24.08, 6.272, 7.616]) && has(r, "ellipse", [11.36, -33.92, 4.32, 5.76]), "músculos de costas");
  assert.ok(has(f, "moveTo", [-7.96, -43.92]) && has(r, "moveTo", [-7.96, -36.08]), "a linha do dorso");
  // a linha do dorso passa por cima do meio e termina no alto do peito
  assert.ok(has(f, "quadraticCurveTo", [0, -41.6, 6.96, -35.08]) && has(r, "quadraticCurveTo", [0, -41.6, 6.96, -42.92]), "a linha do dorso acaba no alto do peito");
  assert.ok(has(f, "createLinearGradient", [0, -24, 0, -16]), "a sombra da barriga começa um acima do centro e desce oito");
  stops.length = 0; FRONT(); assert.ok(stops.some(([at, c]) => at === 1 && c === rgba(P.dark, .4)) && stops.some(([at, c]) => at === 0 && c === rgba(P.dark, 0)), "e escurece até 40 %");
  assert.ok(has(f, "ellipse", [0, -25, 16, 7.4, .3, 0, Math.PI]) && has(r, "ellipse", [0, -25, 16, 7.4, -.3, 0, Math.PI]), "a barriga");
});

test("a juba com a cabeça vem depois do tronco de frente (virada para quem olha) e antes de costas (afastando-se, menor); a cauda de lado é presa à garupa", () => {
  const f = FRONT(), r = REAR();
  const barrelF = first(f, p => p.name === "ellipse" && near(p.nums[2]!, 17.5)), barrelR = first(r, p => p.name === "ellipse" && near(p.nums[2]!, 17.5));
  const headF = first(f, p => p.name === "rotate" && near(p.nums[0]!, .45)), headR = first(r, p => p.name === "rotate" && near(p.nums[0]!, -.45));
  assert.ok(headF > barrelF, "de frente depois do tronco"); assert.ok(headR >= 0 && headR < barrelR, "de costas antes do tronco");
  assert.ok(has(f, "translate", [13, -40]) && has(f, "scale", [.82, .95]) && has(f, "translate", [-19, 41]), "de frente: ancorada no peito, encurtada");
  assert.ok(has(r, "translate", [14, -44]) && has(r, "scale", [.78, .9]) && has(r, "translate", [-19, 41]), "de costas: ancorada atrás, menor");
  const tailF = first(f, p => p.name === "translate" && near(p.nums[0]!, 13) && near(p.nums[1]!, -7));
  const tailR = first(r, p => p.name === "translate" && near(p.nums[0]!, 13) && near(p.nums[1]!, 1));
  const pawsF = paws(f).map(p => f.indexOf(p)), pawsR = paws(r).map(p => r.indexOf(p));
  assert.ok(tailF >= 0 && tailF < pawsF[0]!, "de frente a cauda é a primeira coisa"); assert.ok(tailR > pawsR[3]!, "de costas, por último");
});

test("a sela do leão fica no centro do tronco, estreitada, depois do tronco e antes das patas de perto", () => {
  for (const o of [FRONT(), REAR()]) {
    const squeeze = first(o, p => p.name === "scale" && near(p.nums[0]!, .78) && near(p.nums[1]!, 1));
    assert.ok(squeeze > 0); assert.ok(o.some((p, i) => i > squeeze && p.name === "translate" && p.nums[0] === 2 && p.nums[1] === 0), "recentrada");
    assert.ok(o.slice(squeeze).some(p => p.name === "fill" || p.name === "stroke"));
  }
});

test("sem passo dado o corpo não sobe, e as patas ficam no mesmo chão qualquer fase", () => {
  for (const draw of [drawLionFrontQuarter, drawLionRearQuarter]) {
    assert.ok(raised(record(draw, 1, 1, false)).some(x => x > 0), "sem passo dado, anda com o relógio");
    assert.deepEqual(legYs(record(draw, 1, 1, false)), legYs(record(draw, 2, 0, false)));
    assert.equal(record(draw, 1, 1, false).filter(p => p.name === "translate" && p.nums[0] === 0 && p.nums[1]! < 0 && p.nums[1]! > -1.2).length, 0);
  }
});

test("o registro: o Leão tem as diagonais (com o Cavalo) e cada vista aponta para o seu desenho", () => {
  assert.deepEqual(MOUNT_IDS.filter(mountHasQuarterView).sort(), ["cargo-beetle", "cavern-bear", "dark-griffin", "fire-lion", "imperial-elk", "mountain-goat", "sand-basilisk", "silver-unicorn", "tidal-hippocampus", "warhorse"]);
  assert.equal(AXIAL_MOUNTS["fire-lion"]!.quarter!.front, drawLionFrontQuarter); assert.equal(AXIAL_MOUNTS["fire-lion"]!.quarter!.rear, drawLionRearQuarter);
  assert.equal(axialPainter("fire-lion", "frontSide"), drawLionFrontQuarter); assert.equal(axialPainter("fire-lion", "backSide"), drawLionRearQuarter);
});

const ride = (over: Partial<MountRide> = {}): MountRide => ({ phase: 1, moving: 1, facing: 1, ...over });
const sig = (r?: MountRide) => { const rec = new Recorder(); return withFakeDocument(rec, () => { renderMount(rec.ctx, "fire-lion", 0, 0, 1, r); return rec.metrics(); }); };

test("renderMount: o leão em três quartos tem imagem própria, espelha para a esquerda e anda; e cabe na caixa da luz comum", () => {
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
  assert.equal(mountRiderLift("fire-lion"), 31);
});
