import test from "node:test";
import assert from "node:assert/strict";
import { MOUNT_IDS } from "../../src/actors/MountCatalog.ts";
import { drawWarhorseFrontQuarter, drawWarhorseRearQuarter } from "../../src/render/creatures/mounts/warhorseDiagonal.ts";
import { AXIAL_MOUNTS, axialPainter, mountHasQuarterView } from "../../src/render/creatures/mounts/axialMounts.ts";
import { PALETTES, EDGE } from "../../src/render/creatures/mounts/geometry.ts";
import { neckTop, type NeckSpec } from "../../src/render/creatures/mounts/neck.ts";
import { shade } from "../../src/render/draw.ts";
import { isAxialView, mountBob, stepRide, type MountRide } from "../../src/render/creatures/shared/anatomy/gait.ts";
import { MOUNT_BOX } from "../../src/render/lighting/lightRig.ts";
import { renderMount, mountRiderLift } from "../../src/render/mounts.ts";
import { renderHero } from "../../src/render/actors.ts";
import { resetRideMemory, rideOf } from "../../src/render/hero/ride.ts";
import { resetSmoothing } from "../../src/render/animation.ts";
import { Recorder, withFakeDocument } from "../helpers/recordingContext.ts";

/**
 * O Cavalo de Batalha em três quartos (ADR 0165): para a direita e para baixo (de frente e de lado) e para a direita e para cima (de costas e de lado). As pernas caem no chão
 * em pontos de uma grade inclinada, as do lado de longe atrás do tronco e as de perto por cima; a cabeça vira para quem olha (de frente) ou se afasta (de costas); a escolha da vista sai do
 * ângulo do olhar, com folga.
 */
interface Op { name: string; nums: number[]; oy: number; ox: number; fill: string; stroke: string; width: number }
const P = PALETTES.warhorse;
type Painter = typeof drawWarhorseFrontQuarter;
function record(draw: Painter, phase = 1, moving = 1, withGait = true): Op[] {
  const ops: Op[] = [], st = { ox: 0, oy: 0, fill: "", stroke: "", width: 1 }, stack: Array<[number, number]> = [];
  const ctx = new Proxy({}, {
    get: (_o, name: string) => (...a: unknown[]) => {
      const nums = a.filter((x): x is number => typeof x === "number");
      if (name === "save") stack.push([st.ox, st.oy]);
      if (name === "restore") { const t = stack.pop(); if (t) [st.ox, st.oy] = t; }
      if (name === "translate") { st.ox += nums[0]!; st.oy += nums[1]!; }
      ops.push({ name, nums, ox: st.ox, oy: st.oy, fill: st.fill, stroke: st.stroke, width: st.width });
      return name.startsWith("create") ? { addColorStop() {} } : undefined;
    },
    set: (_o, name: string, v: unknown) => { if (name === "fillStyle" && typeof v === "string") st.fill = v; if (name === "strokeStyle" && typeof v === "string") st.stroke = v; if (name === "lineWidth") st.width = v as number; return true; },
  });
  draw(ctx as unknown as CanvasRenderingContext2D, P, 1.3, withGait ? { phase, moving, facing: 1 } : undefined);
  return ops;
}
const near = (a: number, b: number, e = .01) => Math.abs(a - b) < e;
const FRONT = (phase = 1, moving = 1, gait = true) => record(drawWarhorseFrontQuarter, phase, moving, gait);
const REAR = (phase = 1, moving = 1, gait = true) => record(drawWarhorseRearQuarter, phase, moving, gait);
/** Uma perna é o que se desenha dentro de `translate(0, y)` (só no y): o y de cada uma é o do pé no chão, na ordem em que foram desenhadas. */
const hoofs = (o: Op[]) => o.filter(p => p.name === "fillRect" && near(p.nums[3]!, .9));
const legYs = (o: Op[]) => hoofs(o).map(p => p.oy);
/** O quanto o pé de cada perna está levantado: o brilho do casco (fillRect) fica 2,8 acima do pé. */
const raised = (o: Op[]) => hoofs(o).map(p => Math.round((-2.8 - p.nums[1]!) * 10) / 10);
const ellipse = (o: Op[], x: number, y: number, rx: number, ry: number) => o.filter(p => p.name === "ellipse" && near(p.nums[0]!, x) && near(p.nums[1]!, y) && near(p.nums[2]!, rx) && near(p.nums[3]!, ry));
const first = (o: Op[], f: (p: Op) => boolean) => o.findIndex(f);
const last = (o: Op[]) => o.length - 1;
const calls = (draw: (ctx: CanvasRenderingContext2D) => void): Array<{ name: string; args: number[] }> => {
  const out: Array<{ name: string; args: number[] }> = [];
  const stub = new Proxy({}, { get: (_t, name: string) => (...args: unknown[]) => { out.push({ name, args: args.filter((a): a is number => typeof a === "number") }); return name.startsWith("create") ? { addColorStop() {} } : undefined; }, set: () => true });
  draw(stub as unknown as CanvasRenderingContext2D);
  return out;
};

test("as quatro pernas caem nos pontos do chão da grade inclinada: de frente o par da frente fica mais baixo na tela e as de perto mais baixo que as de longe", () => {
  // y de cada pé = ±14,5 × ,35 (ao longo) ± 5 × ,55 (de lado); ordem desenhada: longe-trás, longe-frente, perto-trás, perto-frente
  const a = 14.5 * .35, b = 5 * .55;
  assert.deepEqual(legYs(FRONT(0)).map(y => Math.round(y * 1000) / 1000), [-a - b, a - b, -a + b, a + b].map(y => Math.round(y * 1000) / 1000), "de frente: a frente do cavalo vem para baixo");
  assert.deepEqual(legYs(REAR(0)).map(y => Math.round(y * 1000) / 1000), [a - b, -a - b, a + b, -a + b].map(y => Math.round(y * 1000) / 1000), "de costas: a garupa vem para baixo");
});

test("as pernas levantam em diagonal: a de perto da frente com a de longe de trás, e a outra dupla no passo seguinte; parado, todas no chão", () => {
  for (const [name, draw] of [["frente", FRONT], ["costas", REAR]] as const) {
    assert.deepEqual(raised(draw(0)), [5.5, 0, 0, 5.5], name + ": fase 0");
    assert.deepEqual(raised(draw(Math.PI)), [0, 5.5, 5.5, 0], name + ": meio passo depois");
    assert.deepEqual(raised(draw(0, 0)), [0, 0, 0, 0], name + ": parado");
    assert.deepEqual(raised(draw(Math.PI / 2)), [0, 0, 0, 0], name + ": na virada todas apoiam");
  }
});

test("só duas pernas têm o casco do lado de longe mais escuro: as primeiras duas desenhadas (antes do tronco) e as outras duas depois dele", () => {
  for (const o of [FRONT(), REAR()]) {
    const barrel = first(o, p => p.name === "ellipse" && near(p.nums[2]!, 19) && near(p.nums[3]!, 11.4));
    const hooves = o.map((p, i) => [p, i] as const).filter(([p]) => p.name === "fillRect" && near(p.nums[3]!, .9)).map(([, i]) => i);
    assert.equal(hooves.length, 4); assert.ok(barrel > 0);
    assert.ok(hooves[0]! < barrel && hooves[1]! < barrel, "as de longe vêm antes do tronco");
    assert.ok(hooves[2]! > barrel && hooves[3]! > barrel, "as de perto vêm depois");
  }
});

test("o tronco é o dorso inclinado mais a garupa e o peito; o lado de quem olha é o maior (a garupa de costas, o peito de frente)", () => {
  const f = FRONT(), r = REAR();
  // dorso: elipse 19×11,4 no centro (−1, −35), inclinada
  for (const [o, tilt] of [[f, .3], [r, -.3]] as const) {
    const barrel = o.filter(p => p.name === "ellipse" && near(p.nums[2]!, 19) && near(p.nums[3]!, 11.4));
    assert.equal(barrel.length, 1, "uma elipse do dorso (a sombra da barriga é outra)");
    assert.ok(barrel.every(p => near(p.ox, -1) && near(p.oy, -35 + mountBob({ phase: 1, moving: 1 }))), "centrada");
    const at = o.indexOf(barrel[0]!);
    assert.ok(o[at - 3]!.name === "rotate" && near(o[at - 3]!.nums[0]!, tilt), "inclinada para o lado certo, logo antes de desenhar o dorso");
  }
  const bob = mountBob({ phase: 1, moving: 1 });
  // de frente: garupa longe (acima, à esquerda), peito perto e maior
  assert.equal(ellipse(f, -10.28, -40.56, 11.6, 12).length, 1, "garupa de frente");
  assert.equal(ellipse(f, 10.28, -31.44, 11, 13.64).length, 1, "peito de frente, maior");
  // de costas: garupa perto (embaixo, maior), peito longe e menor
  assert.equal(ellipse(r, -10.28, -32.44, 11.6 * 1.12, 12 * 1.12).length, 1, "garupa de costas, maior");
  assert.equal(ellipse(r, 10.28, -39.56, 9, 11.16).length, 1, "peito de costas, menor");
  assert.ok(bob < 0, "o corpo sobe com o lombo");
  for (const o of [f, r]) assert.ok(o.filter(p => p.name === "ellipse" && near(p.oy, bob) && p.nums[2]! > 5).length >= 4);
});

test("a cabeça de frente vira para quem olha (por cima do tronco) e a de costas se afasta (por trás do tronco)", () => {
  const f = FRONT(), r = REAR();
  const barrelF = first(f, p => p.name === "ellipse" && near(p.nums[2]!, 19)), barrelR = first(r, p => p.name === "ellipse" && near(p.nums[2]!, 19));
  const headF = first(f, p => p.name === "rotate" && near(p.nums[0]!, .5)), headR = first(r, p => p.name === "rotate" && near(p.nums[0]!, -.6));
  assert.ok(headF > barrelF, "de frente a cabeça vem depois do tronco");
  assert.ok(headR >= 0 && headR < barrelR, "de costas a cabeça vem antes do tronco");
  assert.ok(f.some(p => p.name === "scale" && near(p.nums[0]!, .84) && near(p.nums[1]!, .96)), "de frente: encurtada no sentido do olhar");
  assert.ok(r.some(p => p.name === "scale" && near(p.nums[0]!, .8) && near(p.nums[1]!, .86)), "de costas: menor, mais longe");
  // o pescoço (o de frente com a crina) sai do peito: a nuca é o ponto da cabeça
  assert.ok(f.some(p => p.name === "translate" && near(p.nums[0]!, 20.5) && near(p.nums[1]!, -57.5)));
  assert.ok(r.some(p => p.name === "translate" && near(p.nums[0]!, 21) && near(p.nums[1]!, -62)));
});

test("a cauda tem dez mechas: atrás do tronco de frente e por cima dele de costas, saindo do alto da garupa", () => {
  const isStrand = (p: Op): boolean => p.name === "bezierCurveTo" && p.nums[5]! - p.nums[1]! > 20;
  for (const [name, o] of [["frente", FRONT()], ["costas", REAR()]] as const) {
    const strands = o.map((p, i) => [p, i] as const).filter(([p]) => isStrand(p));
    assert.equal(strands.length, 20, name + ": 10 mechas, cada uma com contorno e fio");
    // cada mecha nasce no moveTo logo antes: perto do x da garupa (−14,5 × 1,25 × ,8 = −14,5) e no alto dela
    for (const [, i] of strands) {
      const start = o[i - 1]!;
      assert.equal(start.name, "moveTo");
      assert.ok(start.nums[0]! > -17 && start.nums[0]! < -12, name + ": nasce na garupa " + start.nums[0]);
    }
    // a ponta cai bem abaixo do começo, para trás (x menor)
    for (const [p, i] of strands) assert.ok(p.nums[4]! < o[i - 1]!.nums[0]! && p.nums[5]! - o[i - 1]!.nums[1]! > 24, name + ": cai para trás e para baixo");
  }
  const f = FRONT(), r = REAR(), idx = (o: Op[]) => o.map((p, i) => p.name === "fillRect" && near(p.nums[3]!, .9) ? i : -1).filter(i => i >= 0);
  assert.ok(first(f, isStrand) < idx(f)[0]!, "de frente a cauda é a primeira coisa");
  assert.ok(first(r, isStrand) > idx(r).pop()!, "de costas vem por último, por cima das pernas");
  // de frente a garupa fica no alto (y menor) e a cauda nasce mais alto; de costas, mais baixo (perto de quem olha)
  const y = (o: Op[]) => o[first(o, isStrand) - 1]!.nums[1]!;
  assert.ok(y(f) < y(r) - 5, "a cauda de costas nasce mais baixa na tela");
});

const ground = (s: 1 | -1, u: number, v: number): [number, number] => [u * .8 - s * v * .3, s * u * .35 + v * .55];

test("cada pé fica no ponto do chão em x também (o casco à esquerda é o das de trás, abrindo para fora), e o casco do lado de longe é o mais escuro", () => {
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const spec = [[-14.5, -5, .5, 3.2], [14.5, -5, .35, 3], [-14.5, 5, .5, 3.2], [14.5, 5, .35, 3]] as const;
    const hf = hoofs(o);
    hf.forEach((h, i) => {
      const [u, v, splay, ankle] = spec[i]!, [x] = ground(s, u, v);
      const footX = x + (x < 0 ? -1 : 1) * splay;
      assert.ok(near(h.nums[0]! + ankle * .4, footX), `${s} perna ${i}: x do casco ${h.nums[0]! + ankle * .4} ≠ ${footX}`);
      const fill = o[o.indexOf(h) - 1]!;
      assert.equal(fill.name, "stroke"); // o contorno do casco vem logo antes do brilho
      const fillOp = o.slice(0, o.indexOf(h)).reverse().find(p => p.name === "fill")!;
      assert.equal(fillOp.fill, i < 2 ? shade(P.dark, -.3) : shade(P.dark, -.12), `perna ${i}: casco ${i < 2 ? "de longe, escuro" : "de perto"}`);
    });
  }
});

test("os músculos da garupa e do peito, a linha do dorso e a sombra da barriga ficam onde o tronco está", () => {
  const front = FRONT(), rear = REAR();
  const has = (o: Op[], name: string, nums: number[]) => o.some(p => p.name === name && p.nums.length >= nums.length && nums.every((n, i) => near(p.nums[i]!, n)));
  assert.ok(has(front, "ellipse", [-8.28, -39.06, 6, 8]) && has(front, "ellipse", [11.68, -30.44, 5.72, 8.36]), "músculos de frente");
  assert.ok(has(rear, "ellipse", [-8.28, -30.94, 6.72, 8.96]) && has(rear, "ellipse", [11.68, -38.56, 4.68, 6.84]), "músculos de costas");
  assert.ok(has(front, "moveTo", [-8.28, -50.46]) && has(rear, "moveTo", [-8.28, -42.34]), "a linha do dorso começa no alto da garupa");
  assert.ok(has(front, "ellipse", [0, -31, 17.5, 8, .3, 0, Math.PI]) && has(rear, "ellipse", [0, -31, 17.5, 8, -.3, 0, Math.PI]), "a barriga é a meia elipse de baixo, inclinada como o dorso");
});

test("o pescoço e a crina nascem do peito: o degradê vai da base à nuca e são quinze fios da crina pelo contorno de cima", () => {
  const nf: NeckSpec = { baseX: 9, baseY: -36, baseWidth: 16, topX: 20, topY: -58, topWidth: 8, arch: 2.2 };
  const nr: NeckSpec = { baseX: 11, baseY: -41, baseWidth: 14, topX: 21, topY: -62, topWidth: 7.5, arch: 2 };
  for (const [o, n] of [[FRONT(), nf], [REAR(), nr]] as const) {
    assert.ok(o.some(p => p.name === "createLinearGradient" && near(p.nums[0]!, n.baseX) && near(p.nums[1]!, n.baseY - n.baseWidth) && near(p.nums[2]!, n.topX) && near(p.nums[3]!, n.topY + n.topWidth)), "degradê do pescoço");
    const starts = o.filter(p => p.name === "moveTo");
    for (let i = 0; i < 15; i++) { const [x, y] = neckTop(n, i / 14); assert.ok(starts.some(p => near(p.nums[0]!, x) && near(p.nums[1]!, y)), `fio ${i} da crina`); }
    const [x15, y15] = neckTop(n, 15 / 16);
    assert.ok(!starts.some(p => near(p.nums[0]!, x15) && near(p.nums[1]!, y15)), "e não há um fio a mais");
  }
});

test("a cauda: cada mecha nasce no alto da garupa (y exato), balança com o relógio e alterna o fio claro e o escuro com o contorno por baixo", () => {
  const isStrand = (p: Op): boolean => p.name === "bezierCurveTo" && p.nums[5]! - p.nums[1]! > 20;
  for (const [s, o] of [[1, FRONT()], [-1, REAR()]] as const) {
    const [bx, by] = ground(s, -14.5 * 1.25, 0), strands = o.map((p, i) => [p, i] as const).filter(([p]) => isStrand(p));
    strands.forEach(([p, idx], j) => {
      const i = Math.floor(j / 2), start = o[idx - 1]!, sway = Math.sin(1.3 * 2 + i * .35) * 1.8, ox = bx + (i % 4 - 1.5) * .7;
      assert.ok(near(start.nums[0]!, ox) && near(start.nums[1]!, by - 44 + i * .45), `mecha ${i} nasce na garupa`);
      assert.ok(near(p.nums[2]!, ox - 9 + sway), `mecha ${i} balança com o relógio`);
      assert.ok(near(p.nums[5]! - start.nums[1]!, 26 + (i % 3) * 2), `mecha ${i} tem o comprimento dela`);
      const stroke = o[idx + 1]!;
      assert.equal(stroke.name, "stroke");
      assert.equal(stroke.width, j % 2 ? 1.9 : 3.2, `mecha ${i}: o contorno é o grosso, o fio é o fino`);
      assert.equal(stroke.stroke, j % 2 ? (i % 3 ? P.dark : shade(P.dark, .35)) : EDGE, `mecha ${i}: cor`);
    });
  }
});

test("a sela do cavalo fica no centro do tronco, estreitada pela perspectiva, e acompanha o lombo", () => {
  for (const o of [FRONT(), REAR()]) {
    const squeeze = first(o, p => p.name === "scale" && near(p.nums[0]!, .78) && near(p.nums[1]!, 1));
    assert.ok(squeeze > 0, "sela encolhida na largura");
    assert.ok(o.some((p, i) => i > squeeze && p.name === "translate" && p.nums[0] === 2 && p.nums[1] === 0), "e recentrada no tronco");
    assert.ok(o.slice(squeeze).some(p => p.name === "fill" || p.name === "stroke"), "a sela desenha depois");
  }
});

test("sem passo dado o corpo não sobe, e o relógio mexe a crina, a cauda e as orelhas, nunca a posição das pernas", () => {
  for (const draw of [drawWarhorseFrontQuarter, drawWarhorseRearQuarter]) {
    assert.ok(raised(record(draw, 1, 1, false)).some(x => x > 0), "sem passo dado, anda com o relógio");
    const still = record(draw, 1, 1, false), t = still.filter(p => p.name === "translate" && p.nums[0] === 0 && p.nums[1]! < 0 && p.nums[1]! > -1.2);
    assert.equal(t.length, 0, "sem passo, sem lombo subindo");
    assert.deepEqual(legYs(still), legYs(record(draw, 2, 0, false)), "pernas no mesmo chão");
  }
});

test("as vistas e o registro: o Cavalo e o Leão têm as diagonais e cada nome de vista aponta para o seu desenho", () => {
  assert.deepEqual(MOUNT_IDS.filter(mountHasQuarterView).sort(), ["cargo-beetle", "cavern-bear", "dark-griffin", "fire-lion", "imperial-elk", "mountain-goat", "sand-basilisk", "silver-unicorn", "tidal-hippocampus", "warhorse"]);
  assert.equal(AXIAL_MOUNTS.warhorse!.quarter!.front, drawWarhorseFrontQuarter); assert.equal(AXIAL_MOUNTS.warhorse!.quarter!.rear, drawWarhorseRearQuarter);
  assert.equal(axialPainter("warhorse", "frontSide"), drawWarhorseFrontQuarter); assert.equal(axialPainter("warhorse", "backSide"), drawWarhorseRearQuarter);
  assert.equal(axialPainter("warhorse", "front"), AXIAL_MOUNTS.warhorse!.front); assert.equal(axialPainter("warhorse", "back"), AXIAL_MOUNTS.warhorse!.rear);
  assert.equal(axialPainter("warhorse", "side"), undefined); assert.equal(axialPainter("tidal-hippocampus", "frontSide"), AXIAL_MOUNTS["tidal-hippocampus"]!.quarter!.front);
  assert.ok(isAxialView("front") && isAxialView("back") && !isAxialView("side") && !isAxialView("frontSide") && !isAxialView("backSide") && !isAxialView(undefined));
});

const ride = (over: Partial<MountRide> = {}): MountRide => ({ phase: 1, moving: 1, facing: 1, ...over });
const sig = (r?: MountRide, id: "warhorse" | "tidal-hippocampus" = "warhorse") => { const rec = new Recorder(); return withFakeDocument(rec, () => { renderMount(rec.ctx, id, 0, 0, 1, r); return rec.metrics(); }); };

test("renderMount: em três quartos desenha o painter certo, espelha para a esquerda, e guarda cada lado e vista no cache", () => {
  const side = sig(ride()).signature, fs = sig(ride({ view: "frontSide" })).signature, bs = sig(ride({ view: "backSide" })).signature;
  assert.equal(new Set([side, fs, bs]).size, 3, "de lado, frente-lado e costas-lado são imagens diferentes");
  const fsLeft = sig(ride({ view: "frontSide", facing: -1 })).signature;
  assert.notEqual(fsLeft, fs, "para a esquerda é outra imagem (espelhada)");
  assert.equal(sig(ride({ view: "frontSide" })).signature, fs, "determinismo");
  assert.notEqual(sig(ride({ view: "frontSide", phase: 4 })).signature, fs, "a passada anda");
  // uma montaria sem as diagonais (aqui, o Hipocampo com a entrada tirada por um instante) continua de lado, para onde o olhar vai
  const entry = AXIAL_MOUNTS["tidal-hippocampus"]! as { quarter?: unknown }, saved = entry.quarter;
  entry.quarter = undefined;
  try {
    assert.equal(sig(ride({ view: "frontSide" }), "tidal-hippocampus").signature, sig(ride(), "tidal-hippocampus").signature);
    assert.equal(sig(ride({ view: "backSide", facing: -1 }), "tidal-hippocampus").signature, sig(ride({ facing: -1 }), "tidal-hippocampus").signature);
  } finally { entry.quarter = saved; }
});

test("as duas diagonais cabem na caixa da luz comum e deixam o save e o restore em par", () => {
  const width = MOUNT_BOX.right - MOUNT_BOX.left, height = MOUNT_BOX.bottom - MOUNT_BOX.top;
  for (const view of ["frontSide", "backSide"] as const) for (const phase of [0, 1, 3, 5]) {
    const m = sig(ride({ view, phase }));
    assert.ok(m.width <= width + 30 && m.height <= height + 10, `${view} ${phase}: ${m.width}x${m.height}`);
    assert.ok(m.width > 45 && m.height > 40);
    assert.equal(m.saves, m.restores);
  }
});

const walk = (faceX: number, faceY: number) => ({ faceX, faceY, walkTime: 1, vx: faceX * 70, vy: faceY * 70 });
const reset = () => { resetRideMemory(); resetSmoothing(); };
const angle = (deg: number, down = true, right = true) => { const r = deg * Math.PI / 180; return walk((right ? 1 : -1) * Math.sin(r), (down ? 1 : -1) * Math.cos(r)); };
const viewAt = (id: string, w: ReturnType<typeof walk>) => rideOf(w, id, 0, true, true).view;

test("com as diagonais, a vista sai do ângulo do olhar: reto vertical, 45° em três quartos, de lado a partir de 72°", () => {
  reset();
  assert.equal(viewAt("a", angle(0)), "front"); assert.equal(viewAt("b", angle(0, false)), "back");
  assert.equal(viewAt("c", angle(20)), "front"); assert.equal(viewAt("d", angle(20, false)), "back");
  assert.equal(viewAt("e", angle(45)), "frontSide"); assert.equal(viewAt("f", angle(45, false)), "backSide");
  assert.equal(viewAt("g", angle(45, true, false)), "frontSide", "para a esquerda é a mesma vista, o lado vem do facing");
  assert.equal(viewAt("h", angle(80)), undefined); assert.equal(viewAt("i", angle(90)), undefined);
  assert.equal(viewAt("j", walk(1, 0)), undefined); assert.equal(viewAt("k", walk(-1, 0)), undefined);
  // os limites exatos das faixas
  assert.equal(viewAt("l", angle(27)), "front"); assert.equal(viewAt("m", angle(39)), "frontSide"); assert.equal(viewAt("n", angle(61)), "frontSide"); assert.equal(viewAt("o", angle(73)), undefined);
});

test("entre as faixas fica a vista de antes (sem piscar), a menos que ela já não combine com o sentido", () => {
  reset();
  assert.equal(viewAt("a", angle(10)), "front");
  assert.equal(viewAt("a", angle(33)), "front", "na folga entre frente e diagonal, continua a frente");
  assert.equal(viewAt("a", angle(45)), "frontSide");
  assert.equal(viewAt("a", angle(33)), "frontSide", "e da diagonal, na mesma folga, continua a diagonal");
  assert.equal(viewAt("a", angle(67)), "frontSide", "entre a diagonal e o lado também");
  assert.equal(viewAt("a", angle(85)), undefined);
  assert.equal(viewAt("a", angle(67)), undefined, "do lado, na folga, continua de lado");
  // virou para o outro sentido dentro da folga: a vista de antes não serve
  reset();
  assert.equal(viewAt("b", angle(10)), "front");
  assert.equal(viewAt("b", angle(33, false)), "back", "perto da vertical: de costas");
  reset();
  assert.equal(viewAt("c", angle(45)), "frontSide");
  assert.equal(viewAt("c", angle(66, false)), "backSide", "perto do lado: de costas em diagonal");
  reset();
  assert.equal(viewAt("d", angle(10)), "front");
  assert.equal(viewAt("d", angle(70, false)), "backSide", "salto grande: vale a mais próxima");
});

test("parado (olhar quase nulo) a vista não muda; vertical sem força (|y| ≤ 0,3) não vira frente nem costas", () => {
  reset();
  assert.equal(viewAt("a", angle(45)), "frontSide");
  assert.equal(viewAt("a", walk(0, 0)), "frontSide");
  assert.equal(viewAt("a", walk(.1, .1)), "frontSide", "o olhar menor que 0,3 não troca");
  assert.equal(viewAt("a", walk(.01, .29)), "frontSide", "nem pouco acima do limite de força");
  reset();
  assert.equal(viewAt("b", walk(.05, .35)), "front", "força suficiente: frente");
  reset();
  assert.equal(viewAt("c", walk(.4, .3)), "frontSide", "(0,4; 0,3) é de uns 53°");
});

test("as bordas das faixas: 29° e 37° ainda são folga (ficam como estavam), 74° já é de lado, e olhar fraco com a vertical sem força não vira frente", () => {
  reset();
  assert.equal(viewAt("a", angle(29)), undefined, "29°: folga, e antes era de lado");
  assert.equal(viewAt("b", angle(37)), undefined, "37°: folga");
  assert.equal(viewAt("c", angle(63)), undefined, "63°: folga");
  assert.equal(viewAt("d", angle(26)), "front", "26° já é frente");
  assert.equal(viewAt("e", walk(.14, .28)), undefined, "faceY 0,28 é fraco: não vira frente (mesmo com o olhar de 0,31)");
  reset();
  assert.equal(viewAt("f", angle(45)), "frontSide");
  assert.equal(viewAt("f", angle(71)), "frontSide", "71°: folga, continua a diagonal");
  assert.equal(viewAt("f", angle(74)), undefined, "74°: de lado");
  reset();
  assert.equal(viewAt("g", walk(.2, .2)), undefined, "olhar de 0,28 é fraco demais: fica como estava");
  assert.equal(viewAt("g", walk(.3, .3)), "frontSide", "0,42 já vale");
  assert.equal(viewAt("h", walk(.2, .2)), undefined, "e o fraco não vira a vista de ninguém");
});

test("sem as diagonais (mountHasQuarterView falso) o escolhedor é o de antes: nada de três quartos", () => {
  reset();
  assert.equal(rideOf(walk(.7, .7), "x", 0, true, false).view, undefined, "45° sem diagonais é de lado");
  assert.equal(rideOf(walk(.2, .9), "y", 0, true, false).view, "front");
  assert.equal(rideOf(walk(.7, .7), "z", 0, false, true).view, undefined, "sem as vistas retas, nem as diagonais");
});

const heroDraw = (r: MountRide) => calls(c => renderHero(c, { faceX: .7, faceY: .7, walkTime: 0, attackTime: 0, vx: 0, vy: 0, id: "h", equippedWeapon: "starter", ride: r }, 0, 0, 1));
const hands = (list: ReturnType<typeof heroDraw>) => list.filter(c => c.name === "ellipse" && c.args[2] === 2.4 && c.args[3] === 2.4).map(c => c.args[0]!);
const boots = (list: ReturnType<typeof heroDraw>) => list.filter(c => c.name === "ellipse" && c.args[2] === 4.4 && c.args[3] === 2.5).map(c => c.args[0]!);

test("o cavaleiro em três quartos senta como de lado (uma perna, mão da rédea para a frente do lado em que olha), não como de frente", () => {
  const side = heroDraw(ride({ facing: 1 })), quarter = heroDraw(ride({ facing: 1, view: "frontSide" })), front = heroDraw(ride({ view: "front" }));
  assert.deepEqual(hands(quarter), hands(side), "a mão da rédea vai 3,2 para a frente, como de lado");
  assert.deepEqual(boots(quarter), boots(side), "uma bota só, a do lado da tela");
  assert.notDeepEqual(boots(front), boots(side), "de frente são duas botas, uma de cada lado");
  assert.deepEqual(hands(heroDraw(ride({ facing: -1, view: "backSide" }))), hands(heroDraw(ride({ facing: -1 }))), "e para a esquerda também");
});

test("a altura do cavaleiro não muda com as diagonais: o Cavalo continua em 41", () => {
  assert.equal(mountRiderLift("warhorse"), 41);
  assert.deepEqual(stepRide(ride({ view: "backSide", facing: -1, phase: 1, moving: .46 })), { phase: stepRide(ride()).phase, moving: .5, facing: -1, view: "backSide" });
});
