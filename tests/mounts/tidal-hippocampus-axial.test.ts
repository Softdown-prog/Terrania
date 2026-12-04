import test from "node:test";
import assert from "node:assert/strict";
import { drawHippocampusFront, drawHippocampusRear } from "../../src/render/creatures/mounts/tidalHippocampusAxial.ts";
import { PALETTES, EDGE, GLINT } from "../../src/render/creatures/mounts/geometry.ts";
import { shade } from "../../src/render/draw.ts";
import { mountBob } from "../../src/render/creatures/shared/anatomy/gait.ts";

/**
 * O Hipocampo das Marés de frente e de costas (ADR 0164): sem pernas, com duas peitorais que batem em oposição, o tronco escamado visto na ponta, o lombo que sobe e desce, e
 * — de frente — o pescoço, a cabeça de cavalo com focinho redondo, olhos, orelhas-nadadeira, crista, opérculos, narinas e bigodes e as guelras; — de costas — a nuca com os espinhos da crina,
 * as três dorsais abertas em leque e a cauda de anéis com o leque na ponta.
 */
interface Op { name: string; nums: number[]; fill: string; stroke: string; width: number; ox: number; oy: number }
const P = PALETTES["tidal-hippocampus"];
type Painter = typeof drawHippocampusFront;
function record(draw: Painter, phase = 1, moving = 1, time = 1.3, withGait = true): Op[] {
  const ops: Op[] = [], st = { fill: "", stroke: "", width: 1, ox: 0, oy: 0 }, stack: Array<[number, number]> = [];
  const ctx = new Proxy({}, {
    get: (_o, name: string) => (...a: unknown[]) => {
      const nums = a.filter((x): x is number => typeof x === "number");
      if (name === "save") stack.push([st.ox, st.oy]);
      if (name === "restore") { const t = stack.pop(); if (t) [st.ox, st.oy] = t; }
      if (name === "translate") { st.ox += nums[0]!; st.oy += nums[1]!; }
      ops.push({ name, nums, fill: st.fill, stroke: st.stroke, width: st.width, ox: st.ox, oy: st.oy });
      return name.startsWith("create") ? { addColorStop() {} } : undefined;
    },
    set: (_o, name: string, v: unknown) => { if (name === "fillStyle" && typeof v === "string") st.fill = v; if (name === "strokeStyle" && typeof v === "string") st.stroke = v; if (name === "lineWidth") st.width = v as number; return true; },
  });
  draw(ctx as unknown as CanvasRenderingContext2D, P, time, withGait ? { phase, moving, facing: 1 } : undefined);
  return ops;
}
const near = (a: number, b: number, e = .01) => Math.abs(a - b) < e;
const FRONT = (phase = 1, moving = 1, time = 1.3, gait = true) => record(drawHippocampusFront, phase, moving, time, gait);
const REAR = (phase = 1, moving = 1, time = 1.3, gait = true) => record(drawHippocampusRear, phase, moving, time, gait);
const BOB = mountBob({ phase: 1, moving: 1, facing: 1 });
const ellipses = (o: Op[], x: number, y: number, rx: number, ry: number) => o.filter(p => p.name === "ellipse" && near(p.nums[0]!, x) && near(p.nums[1]!, y) && near(p.nums[2]!, rx) && near(p.nums[3]!, ry));
const moves = (o: Op[], x: number, y: number) => o.filter(p => p.name === "moveTo" && near(p.nums[0]!, x) && near(p.nums[1]!, y));
const after = (o: Op[], p: Op, n = 1) => o[o.indexOf(p) + n]!;
const arcs = (o: Op[], r: number) => o.filter(p => p.name === "arc" && near(p.nums[2]!, r, .001));
/** As duas peitorais: translação (−x ou x, −24), escala (±1, 1) e a rotação com a batida. */
const pectorals = (o: Op[]) => o.filter(p => p.name === "scale" && Math.abs(p.nums[0]!) === 1 && p.nums[1] === 1).map(sc => ({ side: sc.nums[0]!, at: o[o.indexOf(sc) - 1]!, rotate: after(o, sc).nums[0]! }));
const beat = (time: number, phase: number, moving: number, side: -1 | 1) => Math.sin(time * 2.4 + (side < 0 ? 0 : 1.2)) * 2 - side * Math.cos(phase) * moving * 3;

test("as duas peitorais nascem uma de cada lado, por trás do tronco, e batem em oposição: quando uma sobe a outra desce, e parado só ondulam", () => {
  for (const [draw, x] of [[FRONT, 11.6], [REAR, 12.4]] as const) {
    const o = draw(0), [l, r] = pectorals(o);
    assert.deepEqual([l!.side, r!.side], [-1, 1]);
    assert.ok(l!.at.name === "translate" && near(l!.at.ox, -x) && near(l!.at.oy, -24), "esquerda");
    assert.ok(r!.at.name === "translate" && near(r!.at.ox, x), "direita");
    for (const phase of [0, Math.PI, 1, 2.5]) {
      const [a, b] = pectorals(draw(phase, 1, 1.3));
      assert.ok(near(a!.rotate, .35 + beat(1.3, phase, 1, -1) * .05, 1e-9) && near(b!.rotate, .35 + beat(1.3, phase, 1, 1) * .05, 1e-9), `fase ${phase}`);
    }
    const [a0, b0] = pectorals(draw(0)), [a1, b1] = pectorals(draw(Math.PI));
    assert.ok(a0!.rotate > a1!.rotate && b0!.rotate < b1!.rotate, "em oposição");
    const [s0, s1] = [pectorals(draw(0, 0)), pectorals(draw(2, 0))];
    assert.deepEqual(s0.map(q => q.rotate), s1.map(q => q.rotate), "parado a fase não importa");
    assert.ok(s0[0]!.rotate !== s0[1]!.rotate, "mas cada uma ondula a seu tempo");
  }
});

test("o lombo sobe e desce com a passada, só o corpo; sem passada não há lombo; e não há perna nenhuma", () => {
  for (const draw of [FRONT, REAR]) {
    assert.equal(draw(1).filter(o => o.name === "translate" && o.nums[0] === 0 && o.nums[1] === BOB).length, 1);
    assert.equal(draw(1, 1, 1.3, false).filter(o => o.name === "translate" && o.nums[0] === 0 && o.nums[1] === BOB).length, 0);
    assert.ok(draw(1, 1).every(o => !(o.name === "fillRect" && o.nums[1]! > 0)), "nada de pata no chão");
  }
});

test("o tronco é um oval escamado visto na ponta, com sete fileiras de escamas, a barriga clara embaixo e o brilho no ombro", () => {
  for (const [draw, rx] of [[FRONT, 14], [REAR, 14.5]] as const) {
    const o = draw(1);
    assert.equal(o.filter(p => p.name === "ellipse" && p.nums[1] === -26 && p.nums[2] === rx && p.nums[3] === 17).length, 3, "o oval aparece três vezes: preenche, recorta as escamas e contorna");
    assert.equal(arcs(o, 2.3).length, 63, "sete fileiras de nove escamas");
    const belly = o.filter(p => p.name === "fillRect" && p.nums[1] === -22);
    assert.deepEqual(belly.map(b => b.nums), [[-rx, -22, rx * 2, 14]], "a barriga");
    assert.equal(o.filter(p => p.name === "arc" && p.nums[0] === 0 && p.nums[1] === -26 && near(p.nums[2]!, rx - 2.4)).length, 1, "o brilho no ombro");
  }
});

test("de frente as duas dorsais aparecem por trás dos ombros, abertas para fora e pequenas, e a segunda ondula ao contrário da primeira", () => {
  const o = FRONT(1), fans = o.filter(p => p.name === "scale" && p.nums[0] === .7 && p.nums[1] === .7);
  assert.equal(fans.length, 2);
  const [l, r] = fans.map(f => ({ at: o[o.indexOf(f) - 2]!, rotate: o[o.indexOf(f) - 1]!.nums[0]! }));
  assert.ok(near(l!.at.ox, -10.6) && near(r!.at.ox, 10.6) && near(l!.at.oy, BOB - 41) && near(r!.at.oy, BOB - 41));
  assert.deepEqual([l!.rotate, r!.rotate], [-.5, .5], "abertas para fora");
  const tip = (f: Op) => o.slice(o.indexOf(f)).find(p => p.name === "quadraticCurveTo" && p.nums[2] === 0)!.nums[3]!;
  const f = Math.sin(1.3 * 2.6) * 1.8;
  assert.ok(near(tip(fans[0]!), -16 + f, 1e-9) && near(tip(fans[1]!), -16 - f, 1e-9));
});

test("de costas as três dorsais abrem em leque sobre o dorso, a do meio maior, e a base fica escondida atrás do tronco", () => {
  const o = REAR(1), fans = o.filter(p => p.name === "scale" && p.nums[0] === p.nums[1] && [.8, .9].includes(p.nums[0]!));
  assert.deepEqual(fans.map(f => f.nums[0]), [.8, .8, .9]);
  assert.deepEqual(fans.map(f => o[o.indexOf(f) - 1]!.nums[0]), [-.3, .3, 0]);
  assert.deepEqual(fans.map(f => [o[o.indexOf(f) - 2]!.ox, +(o[o.indexOf(f) - 2]!.oy - BOB).toFixed(2)]), [[-4.4, -43], [4.4, -43], [0, -42]]);
  const trunkAt = o.findIndex(p => p.name === "ellipse" && p.nums[1] === -26), lastFan = o.indexOf(fans[2]!);
  assert.ok(lastFan < trunkAt, "as dorsais são desenhadas antes do tronco, que cobre a base");
  assert.ok(o.indexOf(pectorals(o)[0]!.at) < trunkAt, "as peitorais também");
});

test("de frente o pescoço sobe do peito até a cabeça afinando, com quatro riscos de guelra de cada lado, e as guelras não existem de costas", () => {
  const o = FRONT(1);
  assert.equal(moves(o, -10, -30).length, 2, "o pescoço (preenchido e o contorno do lado esquerdo)");
  assert.equal(moves(o, 10, -30).length, 1);
  const neck = after(o, moves(o, -10, -30)[0]!).nums;
  assert.deepEqual(neck, [-9, -38, -6.6, -42, -6.2, -50], "afina até a cabeça");
  const gills = [] as Op[];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) gills.push(...moves(o, s * (9.4 + i * .6), -35 + i * 2.6));
  assert.equal(gills.length, 8);
  assert.deepEqual(gills.slice(0, 4).map(g => g.stroke === P.dark), [false, true, false, true], "alternando dourado e escuro");
  assert.ok(gills[0]!.stroke.startsWith("rgba") && gills[2]!.stroke === gills[0]!.stroke);
  assert.equal(moves(REAR(1), -9.4, -35).length, 0);
});

test("de frente o crânio é largo no alto e afina até o focinho redondo, e a cabeça fica sobre o pescoço, no meio", () => {
  const o = FRONT(1), skull = moves(o, -7, -3).filter(p => after(o, p).name === "bezierCurveTo");
  assert.equal(skull.length >= 3, true);
  assert.ok(skull.every(p => p.ox === 0 && near(p.oy, BOB - 50)), "centrada, a −50");
  const b = o.slice(o.indexOf(skull[0]!), o.indexOf(skull[0]!) + 8).filter(p => p.name === "bezierCurveTo").map(p => p.nums);
  assert.deepEqual(b[0], [-7, -9, -3, -10.4, 0, -10.4], "testa");
  assert.deepEqual(b[2], [7.4, 2, 6, 6, 4.4, 9], "afina");
  assert.deepEqual(b[3], [3.6, 12.6, -3.6, 12.6, -4.4, 9], "focinho redondo");
});

test("de frente os olhos ficam um de cada lado, com contorno, íris dourada, pupila alta, brilho e sobrancelha acima", () => {
  const o = FRONT(1);
  for (const s of [-1, 1]) {
    assert.equal(ellipses(o, s * 5.2, -3.4, 2.6, 2.8).filter(e => e.fill === EDGE).length, 1, "contorno");
    assert.equal(ellipses(o, s * 5.1, -3.5, 1.9, 2.1).filter(e => e.fill === P.accent).length, 1, "íris");
    const pupil = ellipses(o, s * 5.2, -3.5, .8, 1.5)[0]!;
    assert.ok(pupil.fill === EDGE && pupil.nums[3]! > pupil.nums[2]!, "pupila mais alta que larga");
    assert.equal(ellipses(o, s * 4.6, -4.4, .6, .55).filter(e => e.fill === GLINT).length, 1, "brilho");
    const brow = moves(o, s * 2.4, -7)[0]!;
    assert.deepEqual(after(o, brow).nums, [s * 5.4, -8.6, s * 7.6, -5.4]);
    assert.equal(brow.width, 1.3);
    const lid = moves(o, s * 2.8, -5.4)[0]!;
    assert.ok(after(o, lid).nums[1]! < -5.4, "pálpebra arqueada");
  }
});

test("de frente as narinas ficam no focinho, a boca é quase reta (sem sorriso), há um opérculo em cada bochecha e dois bigodes de cada lado que balançam", () => {
  const o = FRONT(1), b = FRONT(1, 1, 1.3 + Math.PI / 2.2);
  for (const s of [-1, 1]) assert.equal(ellipses(o, s * 2.2, 8.6, 1.3, .9).length, 1, "narina");
  const mouth = moves(o, -3.4, 10.6)[0]!, q = after(o, mouth).nums;
  assert.deepEqual(q, [0, 11.2, 3.4, 10.6]);
  assert.ok(Math.abs(q[1]! - 10.6) < 1, "quase reta");
  assert.equal(mouth.width, .9);
  const gills = o.filter(p => p.name === "arc" && near(p.nums[2]!, 4.4, .001) && p.nums[1] === 3.4);
  assert.deepEqual(gills.map(g => [g.nums[0], g.nums[3], g.nums[4]]), [[-6.6, Math.PI - .95, Math.PI + .95], [6.6, -.95, .95]], "opérculo de cada lado, abrindo para fora");
  const whisker = (op: Op[], s: number) => { const m = moves(op, s * 2.6, 12)[0]!; return after(op, m).nums; };
  for (const s of [-1, 1]) {
    const [a, c] = [whisker(o, s), whisker(b, s)];
    assert.ok(a[3]! === 18.6 && a[1]! === 15.4, "desce sob o queixo");
    assert.ok(near(a[2]!, s * 3 + Math.sin(1.3 * 2.2 + s * 1.3) * 1.2, 1e-9), "o bigode balança com o tempo");
    assert.ok(a[2] !== c[2]);
  }
  assert.notEqual(moves(o, -2.6, 12)[0]!.stroke, moves(o, 2.6, 12)[0]!.stroke, "um escuro e um dourado");
});

test("as orelhas-nadadeira abrem para cima e para os lados da cabeça, a crista tem cinco raios entre elas, e tudo ondula", () => {
  for (const draw of [FRONT, REAR]) {
    const t = 1.3, o = draw(1, 1, t), oy = o.find(p => p.name === "translate" && p.nums[0] === 0 && (p.nums[1] === -50 || p.nums[1] === -54))!;
    for (const s of [-1, 1]) {
      const ear = moves(o, s * 3.4, -5)[0]!, tip = after(o, ear).nums, w = Math.sin(t * 2 + s) * .9;
      assert.ok(near(tip[2]!, s * 14.6) && near(tip[3]!, -16 + w, 1e-9), "a ponta da orelha " + s);
      assert.ok(Math.abs(tip[2]!) > 12 && tip[3]! < -14, "sobe e abre");
    }
    const crest = moves(o, -5.6, -5)[0]!, tips = [1, 2, 3, 4, 5].map(i => after(o, crest, i).nums);
    assert.ok(tips.every(q => q.length === 4), "cinco curvas");
    tips.forEach((q, i) => { assert.ok(near(q[2]!, -4.8 + i * 2.4 + Math.sin(t * 2.4 + i) * .6, 1e-9) && near(q[3]!, -13 - (i % 2) * 1.8), "raio " + i); });
    assert.equal(oy.ox, 0);
  }
});

test("de costas a nuca é um oval com cinco espinhos de crina que descem pelo meio, e a cabeça fica por cima do dorso", () => {
  const o = REAR(1), nape = ellipses(o, 0, 0, 6.8, 7.2);
  assert.equal(nape.length, 1, "o oval da nuca");
  assert.ok(near(nape[0]!.oy, BOB - 54) && nape[0]!.ox === 0);
  for (let i = 0; i < 5; i++) {
    const y = 3 + i * 2.8, sway = Math.sin(1.3 * 2.4 + i) * .5, m = moves(o, -2.4 + sway, y)[0]!;
    assert.ok(m, "espinho " + i);
    assert.deepEqual(after(o, m).nums.map(v => +v.toFixed(6)), [+sway.toFixed(6), +(y + 3.6).toFixed(6)], "a ponta do espinho");
    assert.equal(m.fill, shade(P.accent, -.1), "espinho dourado escuro");
  }
  assert.equal(ellipses(FRONT(1), 0, 0, 6.8, 7.2).length, 0);
});

test("de costas a cauda é uma fila de onze anéis que desce do traseiro enrolando e afinando, com o leque de três lóbulos na ponta, e balança com o tempo", () => {
  const t = 1.3, o = REAR(1, 1, t), curl = Math.sin(t * 1.8) * 2;
  const ringsOf = (op: Op[]) => op.filter(p => p.name === "arc" && p.oy === BOB && p.nums[3] === 0 && near(p.nums[4]!, Math.PI * 2, 1e-9));
  const rings = ringsOf(o);
  assert.equal(rings.length, 11);
  rings.forEach((r, i) => {
    const k = i / 10;
    assert.ok(near(r.nums[0]!, Math.sin(k * Math.PI * 1.3) * 7 + curl * k, 1e-9) && near(r.nums[1]!, -14 + k * 14, 1e-9) && near(r.nums[2]!, 6.6 - k * 4.4, 1e-9), "anel " + i);
  });
  assert.ok(rings[10]!.nums[2]! < rings[0]!.nums[2]! / 2, "afina");
  const tipAt = o.filter(p => p.name === "translate" && near(p.ox, Math.sin(Math.PI * 1.3) * 7 + curl) && near(p.oy, BOB - 14 + 14));
  assert.equal(tipAt.length, 3, "três lóbulos na ponta");
  assert.deepEqual(tipAt.map(p => +(after(o, p).nums[0]! - curl * .03).toFixed(6)), [-.55, 0, .55]);
  const other = ringsOf(REAR(1, 1, t + Math.PI / 1.8 / 2));
  assert.equal(other.length, 11);
  assert.ok(other.some((r, i) => r.nums[0] !== rings[i]!.nums[0]), "balança");
  assert.equal(FRONT(1).filter(p => p.name === "arc" && near(p.nums[2]!, 6.6, .001)).length, 0, "de frente não há cauda");
});

test("as bolhas sobem em volta, dez anéis que oscilam com o tempo", () => {
  for (const draw of [FRONT, REAR]) {
    const a = draw(1, 1, 1), b = draw(1, 1, 2);
    const bubbles = (o: Op[]) => o.filter(p => p.name === "arc" && p.ox === 0 && p.oy === 0 && p.nums[3] === 0 && near(p.nums[4]!, Math.PI * 2, 1e-9));
    assert.equal(bubbles(a).length, 10);
    bubbles(a).forEach((p, i) => { assert.ok(near(p.nums[0]!, -27 + i * 6, 1e-9) && near(p.nums[2]!, 1 + i % 3 * .7, 1e-9) && near(p.nums[1]!, -45 + (i % 4) * 8 + Math.sin(1 * 1.5 + i) * 2, 1e-9), "bolha " + i); });
    assert.ok(bubbles(a).some((p, i) => p.nums[1] !== bubbles(b)[i]!.nums[1]));
  }
});

test("cada peitoral é um leque que abre para fora com a batida na ponta e quatro raios; cada dorsal tem cinco raios e a ondulação certa de cada lado", () => {
  for (const [draw, x] of [[FRONT, 11.6], [REAR, 12.4]] as const) {
    const o = draw(1, 1, 1.3);
    for (const q of pectorals(o)) {
      const side = q.side as -1 | 1, b = beat(1.3, 1, 1, side), root = o.slice(o.indexOf(q.at)).find(p => p.name === "moveTo" && p.nums[0] === 0 && p.nums[1] === 0)!;
      assert.deepEqual(after(o, root).nums, [10, -3, 17, 8 + b], "a borda de cima acaba na ponta que bate");
      assert.deepEqual(after(o, root, 2).nums, [8, 11, 0, 4]);
      const rays = o.slice(o.indexOf(root), o.indexOf(root) + 30).filter(p => p.name === "moveTo" && p.nums[0] === 1 && p.nums[1] === 1.4);
      assert.equal(rays.length, 4, "quatro raios");
      assert.deepEqual(after(o, rays[3]!).nums, [8 + 9, 1 + 7.5 + b * .5]);
      assert.equal(Math.abs(q.at.ox), x);
    }
  }
  const f = Math.sin(1.3 * 2.6) * 1.8, rear = REAR(1, 1, 1.3), tips = rear.filter(p => p.name === "quadraticCurveTo" && p.nums[0] === -7 && p.nums[2] === 0 && p.nums[1]! > -17 && p.nums[1]! < -13).map(p => p.nums[3]);
  assert.deepEqual(tips.map(v => +v!.toFixed(6)), [-16 + f, -16 - f, -16 + f].map(v => +v.toFixed(6)), "esquerda, direita ao contrário e meio");
  assert.equal(rear.filter(p => p.name === "moveTo" && p.nums[0] === 0 && p.nums[1] === 4).length, 15, "cinco raios em cada uma das três");
  assert.equal(FRONT(1).filter(p => p.name === "moveTo" && p.nums[0] === 0 && p.nums[1] === 4).length, 10, "e nas duas de frente");
});

test("a orelha de trás é mais escura que a da frente e cada uma tem três raios; o rosto tem um fio de brilho, a placa clara do focinho e oito escamas na bochecha", () => {
  for (const draw of [FRONT, REAR]) {
    const o = draw(1);
    const fillOf = (s: number) => o.slice(o.indexOf(moves(o, s * 3.4, -5)[0]!)).find(p => p.name === "fill")!.fill;
    assert.deepEqual([fillOf(-1), fillOf(1)], [shade(P.accent, -.2), shade(P.accent, 0)], "esquerda mais escura");
    for (const s of [-1, 1]) assert.equal(moves(o, s * 4, -6.4).length, 3, "três raios");
  }
  const o = FRONT(1);
  assert.deepEqual(after(o, moves(o, 0, -9)[0]!).nums, [0, 2], "o fio de brilho no meio da testa");
  assert.equal(ellipses(o, 0, 7.8, 4.4, 4).length, 1, "placa clara do focinho");
  const scales = arcs(o, 1.7).filter(a => a.nums[4] === Math.PI && a.nums[3] === 0);
  assert.equal(scales.length, 8, "duas fileiras de quatro");
  const want: Array<[number, number]> = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) want.push([+(-4.8 + c * 3.2 + r * 1.6).toFixed(2), +(1.4 + r * 2.4).toFixed(2)]);
  assert.deepEqual(scales.map(a => [+a.nums[0]!.toFixed(2), +a.nums[1]!.toFixed(2)]), want);
});

test("cada lóbulo do leque da cauda é uma gota que desce da ponta, e a ponta é pintada de dourado no do meio ao contrário dos lados", () => {
  const t = 1.3, curl = Math.sin(t * 1.8) * 2, o = REAR(1, 1, t);
  const tips = o.filter(p => p.name === "translate" && near(p.ox, Math.sin(Math.PI * 1.3) * 7 + curl) && near(p.oy, BOB));
  assert.equal(tips.length, 3);
  for (const m of tips) {
    const i = o.indexOf(m), shape = o.slice(i, i + 8).filter(p => p.name === "quadraticCurveTo").map(p => p.nums);
    assert.deepEqual(shape, [[-2.4, 4, 0, 8], [2.4, 4, 0, 0]], "gota");
  }
  const fills = tips.map(m => o.slice(o.indexOf(m), o.indexOf(m) + 12).find(p => p.name === "fill")!.fill);
  assert.deepEqual(fills, [P.accent, P.light, P.accent], "os lados dourados e o do meio claro");
});
