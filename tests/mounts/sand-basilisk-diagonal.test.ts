import test from "node:test";
import assert from "node:assert/strict";
import { MOUNT_IDS } from "../../src/actors/MountCatalog.ts";
import { drawBasiliskFrontQuarter, drawBasiliskRearQuarter } from "../../src/render/creatures/mounts/sandBasiliskDiagonal.ts";
import { AXIAL_MOUNTS, axialPainter, mountHasQuarterView } from "../../src/render/creatures/mounts/axialMounts.ts";
import { EDGE, PALETTES } from "../../src/render/creatures/mounts/geometry.ts";
import { mountBob, type MountRide } from "../../src/render/creatures/shared/anatomy/gait.ts";
import { MOUNT_BOX } from "../../src/render/lighting/lightRig.ts";
import { renderMount, mountRiderLift } from "../../src/render/mounts.ts";
import { rgba, shade } from "../../src/render/draw.ts";
import { Recorder, withFakeDocument } from "../helpers/recordingContext.ts";

/**
 * O Lagarto das Areias em três quartos (ADR 0172): o molde comum (`quarter.ts`) com as medidas do lagarto (tronco comprido e baixo, pernas curtas e abertas de garra), o pescoço com a cabeça do desenho de lado
 * (girados e encurtados em volta da base do pescoço), a crista de nove espinhos, a cauda grossa de seis anéis e a sela do lagarto estreitada.
 */
const stops: Array<[number, string]> = [];
interface Op { name: string; nums: number[]; oy: number; ox: number; fill: string; stroke: string; width: number }
const P = PALETTES["sand-basilisk"];
type Painter = typeof drawBasiliskFrontQuarter;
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
const FRONT = (phase = 1, moving = 1, gait = true) => record(drawBasiliskFrontQuarter, phase, moving, gait);
const REAR = (phase = 1, moving = 1, gait = true) => record(drawBasiliskRearQuarter, phase, moving, gait);
/** O casco: o brilho (fillRect de altura 0,9) fica um por perna, na ordem em que foram desenhadas. */
const paws = (o: Op[]) => o.filter(p => p.name === "ellipse" && [3.8, 3.8].some(a => near(p.nums[2]!, a * 1.45)) && near(p.nums[3]!, 2.6)).filter((_, i) => i % 2 === 0);
const legYs = (o: Op[]) => paws(o).map(p => Math.round(p.oy * 1000) / 1000);
const raised = (o: Op[]) => paws(o).map(p => Math.round((-1.4 - p.nums[1]!) * 10) / 10);
const ellipse = (o: Op[], x: number, y: number, rx: number, ry: number) => o.filter(p => p.name === "ellipse" && near(p.nums[0]!, x) && near(p.nums[1]!, y) && near(p.nums[2]!, rx) && near(p.nums[3]!, ry));
const first = (o: Op[], f: (p: Op) => boolean) => o.findIndex(f);
const has = (o: Op[], name: string, nums: number[]) => o.some(p => p.name === name && p.nums.length >= nums.length && nums.every((n, i) => near(p.nums[i]!, n)));
const BOB = mountBob({ phase: 1, moving: 1 });

test("as quatro patas caem nos pontos do chão (reach 16, spread 5,6), na ordem: longe-trás, longe-frente, perto-trás, perto-frente; de frente a frente do lagarto desce, de costas a garupa", () => {
  const a = 16 * .35, b = 5.6 * .55, r = (l: number[]) => l.map(y => Math.round(y * 1000) / 1000);
  assert.deepEqual(legYs(FRONT(0)), r([-a - b, a - b, -a + b, a + b]));
  assert.deepEqual(legYs(REAR(0)), r([a - b, -a - b, a + b, -a + b]));
});

test("os pés ficam também no x do chão (abrindo para fora) e o casco do lado de longe é mais escuro", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spec = [[-16, -5.6, 6, 3.8], [16, -5.6, 5, 3.8], [-16, 5.6, 6, 3.8], [16, 5.6, 5, 3.8]] as const;
    paws(o).forEach((f, i) => {
      const [u, v, splay] = spec[i]!, x = u * .8 - s * v * .3;
      assert.ok(near(f.nums[0]!, x + (x < 0 ? -1 : 1) * splay), `${s} pata ${i}: x ${f.nums[0]}`);
      assert.equal(f.fill, i < 2 ? shade(P.dark, -.3) : shade(P.dark, -.12), `pata ${i}: ${i < 2 ? "de longe, escura" : "de perto"}`);
    });
  }
});

test("o quadril de cada pata fica na altura do lagarto (−19) e na largura do osso: a de trás é a mais grossa", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spec = [[-16, -5.6, 10], [16, -5.6, 8], [-16, 5.6, 10], [16, 5.6, 8]] as const;
    paws(o).forEach((f, i) => {
      const [u, v, top] = spec[i]!, x = u * .8 - s * v * .3;
      assert.ok(o.some(p => p.name === "moveTo" && near(p.oy, f.oy) && near(p.nums[0]!, x - top / 2) && near(p.nums[1]!, -19)), `${s} pata ${i}: quadril em −19 com a coxa de ${top}`);
    });
  }
});

test("as patas levantam em diagonal (perto da frente com a de longe de trás), 4,2 no ar; parado e na virada, todas no chão", () => {
  for (const [name, draw] of [["frente", FRONT], ["costas", REAR]] as const) {
    assert.deepEqual(raised(draw(0)), [4.2, 0, 0, 4.2], name + ": fase 0");
    assert.deepEqual(raised(draw(Math.PI)), [0, 4.2, 4.2, 0], name + ": meio passo depois");
    assert.deepEqual(raised(draw(0, 0)), [0, 0, 0, 0], name + ": parado");
    assert.deepEqual(raised(draw(Math.PI / 2)), [0, 0, 0, 0], name + ": na virada");
  }
});

test("as patas de longe vêm antes do tronco e as de perto depois", () => {
  for (const o of [FRONT(), REAR()]) {
    const barrel = first(o, p => p.name === "ellipse" && near(p.nums[2]!, 21) && near(p.nums[3]!, 7.6));
    const idx = paws(o).map(p => o.indexOf(p));
    assert.equal(idx.length, 4); assert.ok(barrel > 0);
    assert.ok(idx[0]! < barrel && idx[1]! < barrel && idx[2]! > barrel && idx[3]! > barrel);
  }
});

test("o tronco do lagarto: dorso 21×7,6 inclinado, garupa e peito (o lado de quem olha é o maior), músculos, linha do dorso e barriga", () => {
  const f = FRONT(), r = REAR();
  for (const [o, tilt] of [[f, 0.3], [r, -0.3]] as const) {
    const barrel = o.filter(p => p.name === "ellipse" && near(p.nums[2]!, 21) && near(p.nums[3]!, 7.6));
    assert.equal(barrel.length, 1);
    assert.ok(near(barrel[0]!.ox, -2) && near(barrel[0]!.oy, -25 + BOB), "centrado");
    const at = o.indexOf(barrel[0]!);
    assert.ok(o[at - 3]!.name === "rotate" && near(o[at - 3]!.nums[0]!, tilt), "inclinado, logo antes de desenhar o dorso");
  }
  assert.equal(ellipse(f, -11.24, -29.48, 9.4, 8.4).length, 1, "garupa de frente"); assert.equal(ellipse(f, 11.24, -21.12, 9.46, 9.68).length, 1, "peito de frente, maior");
  assert.equal(ellipse(r, -11.24, -20.52, 10.34, 9.24).length, 1, "garupa de costas, maior"); assert.equal(ellipse(r, 11.24, -30.08, 7.74, 7.92).length, 1, "peito de costas, menor");
  assert.ok(has(f, "ellipse", [-9.24, -28.88, 5.6, 6]) && has(f, "ellipse", [12.24, -20.52, 5.5, 6.82]), "músculos de frente");
  assert.ok(has(r, "ellipse", [-9.24, -19.92, 6.16, 6.6]) && has(r, "ellipse", [12.24, -29.48, 4.5, 5.58]), "músculos de costas");
  assert.ok(has(f, "moveTo", [-9.24, -37.48]) && has(r, "moveTo", [-9.24, -28.52]), "a linha do dorso");
  // a linha do dorso passa por cima do meio e termina no alto do peito
  assert.ok(has(f, "quadraticCurveTo", [0, -34.4, 8.24, -30.12]) && has(r, "quadraticCurveTo", [0, -34.4, 8.24, -39.08]), "a linha do dorso acaba no alto do peito");
  assert.ok(has(f, "createLinearGradient", [0, -20, 0, -12]), "a sombra da barriga começa um acima do centro e desce oito");
  stops.length = 0; FRONT(); assert.ok(stops.some(([at, c]) => at === 1 && c === rgba(P.dark, .4)) && stops.some(([at, c]) => at === 0 && c === rgba(P.dark, 0)), "e escurece até 40 %");
  assert.ok(has(f, "ellipse", [0, -21, 19, 5, .3, 0, Math.PI]) && has(r, "ellipse", [0, -21, 19, 5, -.3, 0, Math.PI]), "a barriga");
});

test("o pescoço com a cabeça e a crista vêm depois do tronco de frente (virada para quem olha) e antes de costas (afastando-se, menores); o rabo de lado é preso à garupa", () => {
  const f = FRONT(), r = REAR();
  const barrelF = first(f, p => p.name === "ellipse" && near(p.nums[2]!, 21)), barrelR = first(r, p => p.name === "ellipse" && near(p.nums[2]!, 21));
  const headF = first(f, p => p.name === "scale" && near(p.nums[0]!, 0.84) && near(p.nums[1]!, 0.94)), headR = first(r, p => p.name === "scale" && near(p.nums[0]!, 0.78) && near(p.nums[1]!, 0.86));
  const turned = (o: Op[], x: number, y: number, a: number): boolean => o.some((p, i) => p.name === "translate" && near(p.nums[0]!, x) && near(p.nums[1]!, y) && o[i + 1]?.name === "rotate" && near(o[i + 1]!.nums[0]!, a) && o[i + 2]?.name === "scale");
  assert.ok(turned(f, 12, -27, 0.42) && turned(r, 13, -31, -0.42), "girados 0,42 e -0,42, em volta do ponto de preso");
  assert.ok(headF > barrelF, "de frente depois do tronco"); assert.ok(headR >= 0 && headR < barrelR, "de costas antes do tronco");
  assert.ok(has(f, "translate", [12, -27]) && has(f, "scale", [0.84, 0.94]) && has(f, "translate", [-14, 27]), "de frente: presos ao peito, encurtados");
  assert.ok(has(r, "translate", [13, -31]) && has(r, "scale", [0.78, 0.86]) && has(r, "translate", [-14, 27]), "de costas: presos atrás, menores");
  const tailF = first(f, p => p.name === "ellipse" && near(p.nums[2]!, 5.4) && near(p.nums[3]!, 4.644));
  const tailR = first(r, p => p.name === "ellipse" && near(p.nums[2]!, 5.4) && near(p.nums[3]!, 4.644));
  const pawsF = paws(f).map(p => f.indexOf(p)), pawsR = paws(r).map(p => r.indexOf(p));
  assert.ok(has(f, "ellipse", [-16, -29, 5.4, 4.644]) && has(r, "ellipse", [-16, -15, 5.4, 4.644]), "o cotoco nasce atrás do alto da garupa"); assert.ok(tailF >= 0 && tailF < pawsF[0]!, "de frente a cauda é a primeira coisa"); assert.ok(tailR > pawsR[3]!, "de costas, por último");
});

test("a sela do lagarto fica no centro do tronco, estreitada, depois do tronco e antes das patas de perto", () => {
  for (const o of [FRONT(), REAR()]) {
    const squeeze = first(o, p => p.name === "scale" && near(p.nums[0]!, .8) && near(p.nums[1]!, 1));
    assert.ok(squeeze > 0); assert.ok(o[squeeze + 1]?.name === "translate" && o[squeeze + 1]!.nums[0] === 1 && o[squeeze + 1]!.nums[1] === 0, "recentrada logo depois de estreitar");
    assert.ok(o.slice(squeeze).some(p => p.name === "fill" || p.name === "stroke"));
  }
});

test("sem passo dado o corpo não sobe, e as patas ficam no mesmo chão qualquer fase", () => {
  for (const draw of [drawBasiliskFrontQuarter, drawBasiliskRearQuarter]) {
    assert.ok(raised(record(draw, 1, 1, false)).some(x => x > 0), "sem passo dado, anda com o relógio");
    assert.deepEqual(legYs(record(draw, 1, 1, false)), legYs(record(draw, 2, 0, false)));
    assert.equal(record(draw, 1, 1, false).filter(p => p.name === "translate" && p.nums[0] === 0 && p.nums[1]! < 0 && p.nums[1]! > -1.2).length, 0);
  }
});

test("o registro: o Lagarto tem as diagonais (com o Cavalo e o Leão) e cada vista aponta para o seu desenho", () => {
  assert.deepEqual(MOUNT_IDS.filter(mountHasQuarterView).sort(), ["cargo-beetle", "cavern-bear", "dark-griffin", "fire-lion", "imperial-elk", "mountain-goat", "sand-basilisk", "silver-unicorn", "tidal-hippocampus", "warhorse"]);
  assert.equal(AXIAL_MOUNTS["sand-basilisk"]!.quarter!.front, drawBasiliskFrontQuarter); assert.equal(AXIAL_MOUNTS["sand-basilisk"]!.quarter!.rear, drawBasiliskRearQuarter);
  assert.equal(axialPainter("sand-basilisk", "frontSide"), drawBasiliskFrontQuarter); assert.equal(axialPainter("sand-basilisk", "backSide"), drawBasiliskRearQuarter);
});

const ride = (over: Partial<MountRide> = {}): MountRide => ({ phase: 1, moving: 1, facing: 1, ...over });
const sig = (r?: MountRide) => { const rec = new Recorder(); return withFakeDocument(rec, () => { renderMount(rec.ctx, "sand-basilisk", 0, 0, 1, r); return rec.metrics(); }); };

test("renderMount: o lagarto em três quartos tem imagem própria, espelha para a esquerda e anda; e cabe na caixa da luz comum", () => {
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
  assert.equal(mountRiderLift("sand-basilisk"), 29);
});

test("o joelho de cada pata fica a um osso do quadril (menos o que ela levanta) e tem a largura do osso; o degradê do dorso escurece na medida da espécie", () => {
  for (const [sg, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spec = [[-16, -5.6, { splay: 6, hipY: -19, upper: 9, knee: 5 }], [16, -5.6, { splay: 5, hipY: -19, upper: 9, knee: 5 }], [-16, 5.6, { splay: 6, hipY: -19, upper: 9, knee: 5 }], [16, 5.6, { splay: 5, hipY: -19, upper: 9, knee: 5 }]] as const, up = paws(o).map(p => -1.4 - p.nums[1]!);
    paws(o).forEach((paw, i) => {
      const [u, v, leg] = spec[i]!, x = u * .8 - sg * v * .3, dir = x < 0 ? -1 : 1;
      const kx = x + dir * (leg.splay * .4 + up[i]! * .12), ky = leg.hipY + leg.upper - up[i]! * .55;
      assert.ok(o.some(p => p.name === "ellipse" && near(p.nums[0]!, kx) && near(p.nums[1]!, ky) && near(p.nums[2]!, leg.knee * .62) && near(p.nums[3]!, leg.knee * .5) && near(p.oy, paw.oy)), `${sg} pata ${i}: joelho em (${kx}, ${ky}) com ${leg.knee}`);
    });
  }
  stops.length = 0; FRONT(); assert.ok(stops.some(([at, c]) => at === 1 && c === shade(P.dark, .1 + 0.04)), "o dorso escurece até o escuro da espécie");
});

const ground = (s: 1 | -1, u: number, v: number): [number, number] => [u * .8 - s * v * .3, s * u * .35 + v * .55];
const GOLD = "#d6aa6d", LIT = "#c3d7a1", DEEP = "#2c4238";

test("a cauda é uma fila de seis anéis que afinam (5,4 menos 0,7 a cada um), saem do alto da garupa para trás e balançam mais na ponta; os anéis alternam o pelo e o escuro; cada um leva um contorno fino", () => {
  const sway = Math.sin(1.3 * 1.6) * 2;
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    for (let i = 0; i < 6; i++) {
      const [x, y] = ground(s, -16 * 1.25 - i * 4.6, 0), r = 5.4 - i * .7, at = [x, y - 22 + sway * i / 6, r, r * .86];
      const rings = o.map((p, k) => [p, k] as const).filter(([p]) => p.name === "ellipse" && at.every((n, j) => near(p.nums[j]!, n)));
      assert.equal(rings.length, 2, `${s} anel ${i}: um cheio e um de contorno`);
      assert.equal(rings[0]![0].fill, i % 2 ? P.dark : P.base, `${s} anel ${i}: tom`);
      assert.deepEqual(rings.map(([p]) => p.nums.slice(4)), [[0, 0, Math.PI * 2], [0, 0, Math.PI * 2]], "elipse inteira");
      assert.ok(rings[1]![0].stroke === EDGE && rings[1]![0].width === 1, `${s} anel ${i}: contorno fino`);
    }
  }
});

test("a crista tem nove espinhos sobre a linha do dorso, da garupa ao ombro, mais altos no meio (4,6 a 7), ouro de três em três e verde-claro nos outros; ficam depois do tronco e antes da sela e das patas de perto", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spikes = o.map((p, i) => [p, i] as const).filter(([p, i]) => p.name === "moveTo" && o[i - 1]!.name === "beginPath" && o[i + 1]!.name === "lineTo" && o[i + 2]!.name === "lineTo" && o[i + 3]!.name === "closePath" && near(o[i + 1]!.nums[0]! - p.nums[0]!, 3.8) && near(o[i + 2]!.nums[0]! - p.nums[0]!, 6) && near(p.nums[1]!, o[i + 2]!.nums[1]!));
    assert.equal(spikes.length, 9, `${s} nove espinhos`);
    spikes.forEach(([p, i], k) => {
      const t = k / 8, [cx, y0] = ground(s, (t * 2 - 1) * 16 * .8, 0), y = y0 - 33 + (-34.6 + 33) * t + 1.6, h = 4.6 + Math.sin(t * Math.PI) * 2.4;
      assert.ok(near(p.nums[0]!, cx - 2.8) && near(p.nums[1]!, y), `espinho ${k} na linha do dorso (${cx}, ${y})`);
      assert.ok(near(o[i + 1]!.nums[1]!, y - h), `espinho ${k} com ${h} de altura`);
      assert.equal(p.fill, k % 3 === 0 ? GOLD : LIT, `espinho ${k}: cor`);
      assert.ok(o[i + 4]!.name === "fill" && o[i + 5]!.name === "stroke" && o[i + 5]!.stroke === DEEP && near(o[i + 5]!.width, .8), `espinho ${k}: contorno`);
    });
    const barrel = first(o, p => p.name === "ellipse" && near(p.nums[2]!, 21) && near(p.nums[3]!, 7.6)), squeeze = first(o, p => p.name === "scale" && near(p.nums[0]!, .8) && near(p.nums[1]!, 1));
    assert.ok(spikes[0]![1] > barrel && spikes[8]![1] < squeeze, "depois do tronco e antes da sela");
    assert.ok(spikes[8]![1] < o.indexOf(paws(o)[2]!), "antes das patas de perto");
  }
});
