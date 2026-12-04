import test from "node:test";
import assert from "node:assert/strict";
import { MOUNT_IDS } from "../../src/actors/MountCatalog.ts";
import { drawBearFrontQuarter, drawBearRearQuarter } from "../../src/render/creatures/mounts/cavernBearDiagonal.ts";
import { AXIAL_MOUNTS, axialPainter, mountHasQuarterView } from "../../src/render/creatures/mounts/axialMounts.ts";
import { EDGE, PALETTES } from "../../src/render/creatures/mounts/geometry.ts";
import { mountBob, type MountRide } from "../../src/render/creatures/shared/anatomy/gait.ts";
import { MOUNT_BOX } from "../../src/render/lighting/lightRig.ts";
import { renderMount, mountRiderLift } from "../../src/render/mounts.ts";
import { rgba, shade } from "../../src/render/draw.ts";
import { Recorder, withFakeDocument } from "../helpers/recordingContext.ts";

/**
 * O Urso das Cavernas em três quartos (ADR 0170): o molde comum (`quarter.ts`) com as medidas do urso (maciço, patas largas de almofada e garra), o pescoço com a cabeça e as placas de gelo do
 * desenho de lado (girados e encurtados em volta da base do pescoço), o cotoco de rabo do desenho de lado e a sela do urso estreitada.
 */
const stops: Array<[number, string]> = [];
interface Op { name: string; nums: number[]; oy: number; ox: number; fill: string; stroke: string; width: number }
const P = PALETTES["cavern-bear"];
type Painter = typeof drawBearFrontQuarter;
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
const FRONT = (phase = 1, moving = 1, gait = true) => record(drawBearFrontQuarter, phase, moving, gait);
const REAR = (phase = 1, moving = 1, gait = true) => record(drawBearRearQuarter, phase, moving, gait);
/** O casco: o brilho (fillRect de altura 0,9) fica um por perna, na ordem em que foram desenhadas. */
const paws = (o: Op[]) => o.filter(p => p.name === "ellipse" && [7, 7.2].some(a => near(p.nums[2]!, a * 1.45)) && near(p.nums[3]!, 2.6)).filter((_, i) => i % 2 === 0);
const legYs = (o: Op[]) => paws(o).map(p => Math.round(p.oy * 1000) / 1000);
const raised = (o: Op[]) => paws(o).map(p => Math.round((-1.4 - p.nums[1]!) * 10) / 10);
const ellipse = (o: Op[], x: number, y: number, rx: number, ry: number) => o.filter(p => p.name === "ellipse" && near(p.nums[0]!, x) && near(p.nums[1]!, y) && near(p.nums[2]!, rx) && near(p.nums[3]!, ry));
const first = (o: Op[], f: (p: Op) => boolean) => o.findIndex(f);
const has = (o: Op[], name: string, nums: number[]) => o.some(p => p.name === name && p.nums.length >= nums.length && nums.every((n, i) => near(p.nums[i]!, n)));
const BOB = mountBob({ phase: 1, moving: 1 });

test("as quatro patas caem nos pontos do chão (reach 14,5, spread 6,2), na ordem: longe-trás, longe-frente, perto-trás, perto-frente; de frente a frente do urso desce, de costas a garupa", () => {
  const a = 14.5 * .35, b = 6.2 * .55, r = (l: number[]) => l.map(y => Math.round(y * 1000) / 1000);
  assert.deepEqual(legYs(FRONT(0)), r([-a - b, a - b, -a + b, a + b]));
  assert.deepEqual(legYs(REAR(0)), r([a - b, -a - b, a + b, -a + b]));
});

test("os pés ficam também no x do chão (abrindo para fora) e o casco do lado de longe é mais escuro", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spec = [[-14.5, -6.2, 0.8, 7.2], [14.5, -6.2, 0.6, 7], [-14.5, 6.2, 0.8, 7.2], [14.5, 6.2, 0.6, 7]] as const;
    paws(o).forEach((f, i) => {
      const [u, v, splay] = spec[i]!, x = u * .8 - s * v * .3;
      assert.ok(near(f.nums[0]!, x + (x < 0 ? -1 : 1) * splay), `${s} pata ${i}: x ${f.nums[0]}`);
      assert.equal(f.fill, i < 2 ? shade(P.dark, -.3) : shade(P.dark, -.12), `pata ${i}: ${i < 2 ? "de longe, escura" : "de perto"}`);
    });
  }
});

test("o quadril de cada pata fica na altura do urso (−25) e na largura do osso: a de trás é a mais grossa", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spec = [[-14.5, -6.2, 14], [14.5, -6.2, 13], [-14.5, 6.2, 14], [14.5, 6.2, 13]] as const;
    paws(o).forEach((f, i) => {
      const [u, v, top] = spec[i]!, x = u * .8 - s * v * .3;
      assert.ok(o.some(p => p.name === "moveTo" && near(p.oy, f.oy) && near(p.nums[0]!, x - top / 2) && near(p.nums[1]!, -25)), `${s} pata ${i}: quadril em −25 com a coxa de ${top}`);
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
    const barrel = first(o, p => p.name === "ellipse" && near(p.nums[2]!, 19) && near(p.nums[3]!, 11.4));
    const idx = paws(o).map(p => o.indexOf(p));
    assert.equal(idx.length, 4); assert.ok(barrel > 0);
    assert.ok(idx[0]! < barrel && idx[1]! < barrel && idx[2]! > barrel && idx[3]! > barrel);
  }
});

test("o tronco do urso: dorso 19×11,4 inclinado, garupa e peito (o lado de quem olha é o maior), músculos, linha do dorso e barriga", () => {
  const f = FRONT(), r = REAR();
  for (const [o, tilt] of [[f, 0.3], [r, -0.3]] as const) {
    const barrel = o.filter(p => p.name === "ellipse" && near(p.nums[2]!, 19) && near(p.nums[3]!, 11.4));
    assert.equal(barrel.length, 1);
    assert.ok(near(barrel[0]!.ox, -1) && near(barrel[0]!.oy, -30 + BOB), "centrado");
    const at = o.indexOf(barrel[0]!);
    assert.ok(o[at - 3]!.name === "rotate" && near(o[at - 3]!.nums[0]!, tilt), "inclinado, logo antes de desenhar o dorso");
  }
  assert.equal(ellipse(f, -10.28, -34.06, 12, 12).length, 1, "garupa de frente"); assert.equal(ellipse(f, 10.28, -27.44, 12.76, 14.74).length, 1, "peito de frente, maior");
  assert.equal(ellipse(r, -10.28, -25.94, 13.44, 13.44).length, 1, "garupa de costas, maior"); assert.equal(ellipse(r, 10.28, -35.56, 10.44, 12.06).length, 1, "peito de costas, menor");
  assert.ok(has(f, "ellipse", [-8.28, -33.06, 6.6, 8]) && has(f, "ellipse", [11.68, -26.94, 6.82, 9.24]), "músculos de frente");
  assert.ok(has(r, "ellipse", [-8.28, -24.94, 7.392, 8.96]) && has(r, "ellipse", [11.68, -35.06, 5.58, 7.56]), "músculos de costas");
  assert.ok(has(f, "moveTo", [-8.28, -47.06]) && has(r, "moveTo", [-8.28, -38.94]), "a linha do dorso");
  // a linha do dorso passa por cima do meio e termina no alto do peito
  assert.ok(has(f, "quadraticCurveTo", [0, -45.4, 7.28, -41.94]) && has(r, "quadraticCurveTo", [0, -45.4, 7.28, -50.06]), "a linha do dorso acaba no alto do peito");
  assert.ok(has(f, "createLinearGradient", [0, -25, 0, -17]), "a sombra da barriga começa um acima do centro e desce oito");
  stops.length = 0; FRONT(); assert.ok(stops.some(([at, c]) => at === 1 && c === rgba(P.dark, .4)) && stops.some(([at, c]) => at === 0 && c === rgba(P.dark, 0)), "e escurece até 40 %");
  assert.ok(has(f, "ellipse", [0, -26, 17.5, 8, .3, 0, Math.PI]) && has(r, "ellipse", [0, -26, 17.5, 8, -.3, 0, Math.PI]), "a barriga");
});

test("o pescoço com a cabeça e as placas de gelo vêm depois do tronco de frente (virada para quem olha) e antes de costas (afastando-se, menores); o rabo de lado é preso à garupa", () => {
  const f = FRONT(), r = REAR();
  const barrelF = first(f, p => p.name === "ellipse" && near(p.nums[2]!, 19)), barrelR = first(r, p => p.name === "ellipse" && near(p.nums[2]!, 19));
  const headF = first(f, p => p.name === "scale" && near(p.nums[0]!, 0.86) && near(p.nums[1]!, 0.95)), headR = first(r, p => p.name === "scale" && near(p.nums[0]!, 0.8) && near(p.nums[1]!, 0.86));
  const turned = (o: Op[], x: number, y: number, a: number): boolean => o.some((p, i) => p.name === "translate" && near(p.nums[0]!, x) && near(p.nums[1]!, y) && o[i + 1]?.name === "rotate" && near(o[i + 1]!.nums[0]!, a) && o[i + 2]?.name === "scale");
  assert.ok(turned(f, 11, -37, 0.4) && turned(r, 12, -42, -0.45), "girados 0,4 e -0,45, em volta do ponto de preso");
  assert.ok(headF > barrelF, "de frente depois do tronco"); assert.ok(headR >= 0 && headR < barrelR, "de costas antes do tronco");
  assert.ok(has(f, "translate", [11, -37]) && has(f, "scale", [0.86, 0.95]) && has(f, "translate", [-14, 36]), "de frente: presos ao peito, encurtados");
  assert.ok(has(r, "translate", [12, -42]) && has(r, "scale", [0.8, 0.86]) && has(r, "translate", [-14, 36]), "de costas: presos atrás, menores");
  const tailF = first(f, p => p.name === "ellipse" && near(p.nums[2]!, 3.6) && near(p.nums[3]!, 3.2));
  const tailR = first(r, p => p.name === "ellipse" && near(p.nums[2]!, 3.6) && near(p.nums[3]!, 3.2));
  const pawsF = paws(f).map(p => f.indexOf(p)), pawsR = paws(r).map(p => r.indexOf(p));
  assert.ok(has(f, "ellipse", [-14.5, -33.3438, 3.6, 3.2]) && has(r, "ellipse", [-14.5, -20.6562, 3.6, 3.2]), "o cotoco nasce atrás do alto da garupa"); assert.ok(tailF >= 0 && tailF < pawsF[0]!, "de frente a cauda é a primeira coisa"); assert.ok(tailR > pawsR[3]!, "de costas, por último");
});

test("a sela do urso fica no centro do tronco, estreitada, depois do tronco e antes das patas de perto", () => {
  for (const o of [FRONT(), REAR()]) {
    const squeeze = first(o, p => p.name === "scale" && near(p.nums[0]!, .78) && near(p.nums[1]!, 1));
    assert.ok(squeeze > 0); assert.ok(o[squeeze + 1]?.name === "translate" && o[squeeze + 1]!.nums[0] === 2 && o[squeeze + 1]!.nums[1] === 0, "recentrada logo depois de estreitar");
    assert.ok(o.slice(squeeze).some(p => p.name === "fill" || p.name === "stroke"));
  }
});

test("sem passo dado o corpo não sobe, e as patas ficam no mesmo chão qualquer fase", () => {
  for (const draw of [drawBearFrontQuarter, drawBearRearQuarter]) {
    assert.ok(raised(record(draw, 1, 1, false)).some(x => x > 0), "sem passo dado, anda com o relógio");
    assert.deepEqual(legYs(record(draw, 1, 1, false)), legYs(record(draw, 2, 0, false)));
    assert.equal(record(draw, 1, 1, false).filter(p => p.name === "translate" && p.nums[0] === 0 && p.nums[1]! < 0 && p.nums[1]! > -1.2).length, 0);
  }
});

test("o registro: o Urso tem as diagonais (com o Cavalo e o Leão) e cada vista aponta para o seu desenho", () => {
  assert.deepEqual(MOUNT_IDS.filter(mountHasQuarterView).sort(), ["cargo-beetle", "cavern-bear", "dark-griffin", "fire-lion", "imperial-elk", "mountain-goat", "sand-basilisk", "silver-unicorn", "tidal-hippocampus", "warhorse"]);
  assert.equal(AXIAL_MOUNTS["cavern-bear"]!.quarter!.front, drawBearFrontQuarter); assert.equal(AXIAL_MOUNTS["cavern-bear"]!.quarter!.rear, drawBearRearQuarter);
  assert.equal(axialPainter("cavern-bear", "frontSide"), drawBearFrontQuarter); assert.equal(axialPainter("cavern-bear", "backSide"), drawBearRearQuarter);
});

const ride = (over: Partial<MountRide> = {}): MountRide => ({ phase: 1, moving: 1, facing: 1, ...over });
const sig = (r?: MountRide) => { const rec = new Recorder(); return withFakeDocument(rec, () => { renderMount(rec.ctx, "cavern-bear", 0, 0, 1, r); return rec.metrics(); }); };

test("renderMount: o urso em três quartos tem imagem própria, espelha para a esquerda e anda; e cabe na caixa da luz comum", () => {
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
  assert.equal(mountRiderLift("cavern-bear"), 36);
});

test("o joelho de cada pata fica a um osso do quadril (menos o que ela levanta) e tem a largura do osso; o degradê do dorso escurece na medida da espécie", () => {
  for (const [sg, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spec = [[-14.5, -6.2, { splay: 0.8, hipY: -25, upper: 11, knee: 9.6 }], [14.5, -6.2, { splay: 0.6, hipY: -25, upper: 11, knee: 9.4 }], [-14.5, 6.2, { splay: 0.8, hipY: -25, upper: 11, knee: 9.6 }], [14.5, 6.2, { splay: 0.6, hipY: -25, upper: 11, knee: 9.4 }]] as const, up = paws(o).map(p => -1.4 - p.nums[1]!);
    paws(o).forEach((paw, i) => {
      const [u, v, leg] = spec[i]!, x = u * .8 - sg * v * .3, dir = x < 0 ? -1 : 1;
      const kx = x + dir * (leg.splay * .4 + up[i]! * .12), ky = leg.hipY + leg.upper - up[i]! * .55;
      assert.ok(o.some(p => p.name === "ellipse" && near(p.nums[0]!, kx) && near(p.nums[1]!, ky) && near(p.nums[2]!, leg.knee * .62) && near(p.nums[3]!, leg.knee * .5) && near(p.oy, paw.oy)), `${sg} pata ${i}: joelho em (${kx}, ${ky}) com ${leg.knee}`);
    });
  }
  stops.length = 0; FRONT(); assert.ok(stops.some(([at, c]) => at === 1 && c === shade(P.dark, .1 + 0.05)), "o dorso escurece até o escuro da espécie");
});

const ground = (s: 1 | -1, u: number, v: number): [number, number] => [u * .8 - s * v * .3, s * u * .35 + v * .55];

test("as oito placas de gelo ficam sobre a linha do dorso, da garupa ao ombro, uma mais alta que a outra e inclinadas; depois do tronco e antes das patas de perto, com a sela por cima", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const plates = o.map((p, i) => [p, i] as const).filter(([p, i]) => p.name === "moveTo" && near(p.nums[0]!, -2.4) && near(p.nums[1]!, 0) && o[i - 1]!.name === "beginPath" && o[i - 2]!.name === "rotate");
    assert.equal(plates.length, 8, "oito placas");
    plates.forEach(([, i], k) => {
      const t = k / 7, [x, y0] = ground(s, (t * 2 - 1) * 14.5 * .8, 0), y = y0 - 43 + (-46 + 43) * t + 2, h = 6 + (k % 3) * 2, tilt = -.2 + (k % 3) * .12;
      assert.ok(o[i - 3]!.name === "translate" && near(o[i - 3]!.nums[0]!, x) && near(o[i - 3]!.nums[1]!, y), `placa ${k} na linha do dorso (${x}, ${y})`);
      assert.ok(near(o[i - 2]!.nums[0]!, tilt), `placa ${k} inclinada ${tilt}`);
      assert.ok(near(o[i + 1]!.nums[0]!, -.8) && near(o[i + 1]!.nums[1]!, -h) && near(o[i + 2]!.nums[1]!, -h * .62) && near(o[i + 3]!.nums[0]!, 3.4), `placa ${k} com ${h} de altura`);
      assert.ok(near(o[i - 5]!.nums[0]!, x) && near(o[i - 5]!.nums[1]!, y) && near(o[i - 5]!.nums[2]!, x + 4) && near(o[i - 5]!.nums[3]!, y - h), `placa ${k}: o degradê sobe da base ao topo`);
      assert.ok(near(o[i + 2]!.nums[0]!, 2.8) && near(o[i + 3]!.nums[1]!, 0) && o[i + 4]!.name === "closePath", `placa ${k}: a ponta e o pé`);
      assert.ok(o[i + 5]!.name === "fill" && o[i + 6]!.name === "stroke" && o[i + 6]!.width === 1 && o[i + 6]!.stroke === EDGE, `placa ${k}: contorno fino`);
    });
    const barrel = first(o, p => p.name === "ellipse" && near(p.nums[2]!, 19) && near(p.nums[3]!, 11.4)), squeeze = first(o, p => p.name === "scale" && near(p.nums[0]!, .78) && near(p.nums[1]!, 1));
    assert.ok(plates[0]![1] > barrel && plates[7]![1] < squeeze, "depois do tronco e antes da sela");
    assert.ok(plates[7]![1] < o.indexOf(paws(o)[2]!), "antes das patas de perto");
  }
  stops.length = 0; FRONT(); assert.ok(stops.filter(([at, c]) => at === 1 && c === "#ffffff").length >= 8 && stops.filter(([at, c]) => at === 0 && c === P.accent).length >= 8, "o gelo vai do claro do bioma ao branco");
});

test("o cotoco de rabo é uma elipse cheia com contorno fino, atrás do alto da garupa", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const [bx, by] = ground(s, -14.5 * 1.25, 0), at = [bx, by - 27, 3.6, 3.2];
    const stump = o.filter(p => p.name === "ellipse" && at.every((n, i) => near(p.nums[i]!, n)));
    assert.equal(stump.length, 2, "uma cheia e uma só do contorno");
    assert.equal(stump[0]!.fill, P.base, "a cor do pelo"); assert.deepEqual(stump.map(p => p.nums.slice(4)), [[0, 0, Math.PI * 2], [0, 0, Math.PI * 2]], "elipse inteira, sem giro");
    assert.ok(stump[1]!.stroke === EDGE && stump[1]!.width === 1, "contorno fino");
  }
});
