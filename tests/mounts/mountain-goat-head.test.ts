import test from "node:test";
import assert from "node:assert/strict";
import { drawMountainGoatBehind } from "../../src/render/creatures/mounts/mountainGoat.ts";
import { EDGE } from "../../src/render/creatures/mounts/geometry.ts";

/**
 * A cabeça da Cabra da Montanha (ADR 0159): dois chifres grossos que sobem e voltam para trás afinando até a ponta, com sete anéis de crescimento; duas orelhas curtas
 * de lado (a da frente dá um tranco); testa larga, perfil arqueado, focinho claro com narina, boca e lábio; sobrancelha, olho de pupila horizontal, topete,
 * pelos na bochecha e uma barbicha pontuda que balança. Tudo no quadro da cabeça (translate 23,-45).
 */
interface Op { name: string; nums: number[]; fill: string; stroke: string; width: number; ox: number; oy: number; color?: string }
const PALETTE = { base: "#8a7f72", dark: "#4a4238", light: "#cbbfa8", accent: "#e8dcc0", tack: "#774c36" };
function record(time: number): Op[] {
  const ops: Op[] = [], st = { fill: "", stroke: "", width: 1, ox: 0, oy: 0 }, stack: Array<[number, number]> = [];
  const ctx = new Proxy({}, {
    get: (_o, name: string) => (...a: unknown[]) => {
      const nums = a.filter((x): x is number => typeof x === "number");
      if (name === "save") stack.push([st.ox, st.oy]);
      if (name === "restore") { const t = stack.pop(); if (t) [st.ox, st.oy] = t; }
      if (name === "translate") { st.ox += nums[0]!; st.oy += nums[1]!; }
      ops.push({ name, nums, fill: st.fill, stroke: st.stroke, width: st.width, ox: st.ox, oy: st.oy });
      return name.startsWith("create") ? { addColorStop: (_p: number, c: string) => { ops.push({ name: "stop", nums: [], fill: "", stroke: "", width: 0, ox: 0, oy: 0, color: c }); } } : undefined;
    },
    set: (_o, name: string, v: unknown) => { if (name === "fillStyle" && typeof v === "string") st.fill = v; if (name === "strokeStyle" && typeof v === "string") st.stroke = v; if (name === "lineWidth") st.width = v as number; return true; },
  });
  drawMountainGoatBehind(ctx as unknown as CanvasRenderingContext2D, PALETTE, time);
  return ops.slice(ops.findIndex(o => o.name === "translate" && o.nums[0] === 23 && o.nums[1] === -45));
}
const A = record(1), B = record(1 + Math.PI / 4), FLICK = record(5.32), STILL = record(3);
const near = (a: number, b: number, e = .01) => Math.abs(a - b) < e;
const moves = (o: Op[], x: number, y: number) => o.filter(p => p.name === "moveTo" && near(p.nums[0]!, x) && near(p.nums[1]!, y));
const after = (o: Op[], p: Op, n = 1) => o[o.indexOf(p) + n]!;
const ellipses = (o: Op[]) => o.filter(x => x.name === "ellipse");

/** Os 26 vértices do contorno de um chifre: moveTo + 12 lineTo do lado de dentro e 13 lineTo de volta pelo lado de fora. */
function horn(o: Op[], i: number): Array<[number, number]> {
  const start = o.findIndex(p => p.name === "createLinearGradient" && p.nums.length === 4 && p.nums[1] === -12);
  const starts = o.map((p, k) => [p, k] as const).filter(([p, k]) => p.name === "moveTo" && k > start && o[k + 1]!.name === "lineTo" && o[k + 2]!.name === "lineTo" && o[k + 12]!.name === "lineTo");
  const from = starts[i]![1];
  const pts: Array<[number, number]> = []; for (let k = from; o[k]!.name === "moveTo" || o[k]!.name === "lineTo"; k++) pts.push([o[k]!.nums[0]!, o[k]!.nums[1]!]);
  return pts;
}

test("são dois chifres, cada um um contorno de 26 pontos que sobe e volta para trás: grosso na raiz, fino como agulha na ponta", () => {
  for (const i of [0, 1]) {
    const pts = horn(A, i), n = pts.length;
    assert.equal(n, 26, `chifre ${i}`);
    const rootW = Math.hypot(pts[0]![0] - pts[n - 1]![0], pts[0]![1] - pts[n - 1]![1]), tipW = Math.hypot(pts[12]![0] - pts[13]![0], pts[12]![1] - pts[13]![1]);
    assert.ok(rootW > 6, `raiz grossa ${rootW}`); assert.ok(tipW < 1, `ponta fina ${tipW}`);
    const root = [(pts[0]![0] + pts[n - 1]![0]) / 2, (pts[0]![1] + pts[n - 1]![1]) / 2], tip = [(pts[12]![0] + pts[13]![0]) / 2, (pts[12]![1] + pts[13]![1]) / 2];
    assert.ok(tip[0]! < root[0]! - 9 && tip[1]! < root[1]! - 8, `a ponta fica atrás e bem acima da raiz ${root} -> ${tip}`);
  }
  const [a, b] = [horn(A, 0), horn(A, 1)];
  assert.ok(Math.abs(a[0]![0] - b[0]![0]) > 4, "um chifre atrás do outro, não colados");
});

test("os chifres têm sete anéis de crescimento cada, cada anel mais curto que o anterior, e o chifre de trás é mais escuro", () => {
  const rings = A.filter(p => p.name === "stroke" && p.stroke.startsWith("rgba(") && p.width === 1 && A[A.indexOf(p) - 1]!.name === "lineTo" && A[A.indexOf(p) - 2]!.name === "moveTo");
  assert.equal(rings.length, 14, "sete por chifre");
  for (let h = 0; h < 2; h++) {
    const len = rings.slice(h * 7, h * 7 + 7).map(r => { const l = A[A.indexOf(r) - 1]!, m = A[A.indexOf(r) - 2]!; return Math.hypot(l.nums[0]! - m.nums[0]!, l.nums[1]! - m.nums[1]!); });
    for (let i = 1; i < len.length; i++) assert.ok(len[i]! < len[i - 1]!, `anel ${i} do chifre ${h}: ${len[i]!.toFixed(2)} < ${len[i - 1]!.toFixed(2)}`);
  }
  for (let h = 0; h < 2; h++) {
    const pts = horn(A, h), first = rings[h * 7]!, m = A[A.indexOf(first) - 2]!, l = A[A.indexOf(first) - 1]!;
    assert.ok(near(m.nums[0]!, pts[1]![0]) && near(m.nums[1]!, pts[1]![1]) && near(l.nums[0]!, pts[24]![0]) && near(l.nums[1]!, pts[24]![1]), `o primeiro anel do chifre ${h} fica logo depois da raiz`);
  }
  const grads = A.map((p, i) => [p, i] as const).filter(([p]) => p.name === "createLinearGradient" && p.nums[1] === -12);
  assert.equal(grads.length, 2);
  const colors = grads.map(([, i]) => [A[i + 1]!.color, A[i + 2]!.color]);
  assert.notDeepEqual(colors[0], colors[1], "lados de cores diferentes");
  assert.ok(grads[0]![0].nums[0] < grads[1]![0].nums[0], "o de trás vem primeiro");
});

test("as duas orelhas são lâminas curtas viradas para trás, a de trás mais escura e mais curta, a da frente com forro claro", () => {
  const far = moves(A, 1, -.4)[0]!, nearEar = moves(A, .8, -1)[0]!;
  assert.ok(far && nearEar);
  assert.notEqual(far.fill, nearEar.fill);
  assert.ok(near(far.ox, 21) && near(far.oy, -44.4) && near(nearEar.ox, 20.6) && near(nearEar.oy, -43.6), "nascem na nuca");
  assert.equal(after(A, far).nums[2], -11.6);
  assert.equal(after(A, nearEar).nums[2], -13.4, "a da frente é mais comprida");
  assert.ok(moves(A, -.8, -.2).length === 1, "forro claro");
});

test("a orelha da frente dá um tranco de tempos em tempos (a de trás acompanha menos); fora dele ficam paradas", () => {
  const rot = (o: Op[]) => o.filter(p => p.name === "rotate").map(p => p.nums[0]!).slice(0, 2);
  const f = rot(FLICK), s = rot(STILL);
  assert.equal(f.length, 2);
  assert.ok(f[0]! < -.04 && f[1]! < -.15, `tranco ${f}`);
  assert.ok(near(f[0]!, f[1]! * .6, 1e-9), "a de trás gira 60% da da frente");
  assert.ok(s.every(v => Math.abs(v) < 1e-9), `parada ${s}`);
});

test("o rosto é uma testa larga num perfil arqueado até o focinho, recortada num só contorno, com focinho mais claro", () => {
  const skull = A.slice(A.findIndex(o => o.name === "moveTo" && o.nums[0] === -5.4 && o.nums[1] === 0)).filter(o => o.name === "bezierCurveTo");
  assert.ok(skull[0]!.nums[1]! < -4, "testa sobe");
  assert.ok(skull[1]!.nums[4]! >= 13 && skull[2]!.nums[2]! >= 14, "focinho à frente");
  assert.ok(skull.length >= 12, "contorno em curvas");
  assert.equal(A.filter(o => o.name === "clip").length, 1);
  assert.ok(A.some(o => o.name === "createLinearGradient" && o.nums[0] === 7 && o.nums[1] === 2 && o.nums[2] === 15 && o.nums[3] === 10), "focinho claro");
});

test("o focinho tem narina inclinada com brilho e uma boca fina que não sobe nas pontas", () => {
  const nostril = ellipses(A).find(e => e.nums[2] === 1.9 && e.nums[3] === 1.6)!;
  assert.ok(nostril && near(nostril.ox, 36.2) && near(nostril.oy, -38.2), "narina na ponta");
  const rot = A.findIndex(o => o.name === "rotate" && o.nums[0] === .55);
  assert.ok(rot > 0 && A[rot - 1]!.name === "translate", "inclinada");
  assert.ok(ellipses(A).some(e => e.nums[2] === .55 && e.nums[3] === .4 && e.ox === nostril.ox), "brilho");
  const mouth = moves(A, 14.2, 9.4)[0]!, q = after(A, mouth);
  assert.equal(mouth.width, .8);
  assert.ok(q.nums[1]! > mouth.nums[1]! && q.nums[3]! > mouth.nums[1]!, "sem sorriso");
  assert.ok(q.nums[2]! < 8, "vai até debaixo do olho");
});

test("o olho tem pupila horizontal (bem mais larga que alta), a sobrancelha fica acima e há pálpebra", () => {
  const eye = ellipses(A).filter(e => near(e.nums[0]!, 3.8) && near(e.nums[1]!, 2.7) || near(e.nums[0]!, 3.7) && near(e.nums[1]!, 2.6) && e.nums[2]! > 1);
  assert.deepEqual(eye.map(e => e.fill), [EDGE, "#d8c46a", EDGE], "contorno escuro, íris dourada, pupila escura");
  const pupil = ellipses(A).find(e => e.nums[2] === 1.3 && e.nums[3] === .45)!;
  assert.ok(pupil && pupil.nums[2]! > pupil.nums[3]! * 2.5 && pupil.fill === EDGE, "pupila horizontal escura");
  const brow = moves(A, .8, .2)[0]!, bq = after(A, brow);
  assert.equal(brow.width, 1.2);
  assert.ok(bq.nums[1]! < 0 && bq.nums[3]! < 2.7 - 1.5, "sobrancelha bem acima do olho");
  const lid = moves(A, 1.6, 1.8)[0]!;
  assert.ok(lid && after(A, lid).nums[1]! < 1.8, "pálpebra arqueada");
});

test("o topete (3 mechas) e os pelos da bochecha (3) balançam com o tempo", () => {
  const top = (o: Op[]) => [0, 1, 2].map(i => after(o, moves(o, -1.6 + i * 1.8, -2.6 - i * .2)[0]!).nums);
  const cheek = (o: Op[]) => [0, 1, 2].map(i => after(o, moves(o, -3.6 + i * 1.8, 8.2 + i * .3)[0]!).nums);
  for (const get of [top, cheek]) { const a = get(A), b = get(B); assert.ok(a.some((p, i) => Math.abs(p[2]! - b[i]![2]!) > .15), "balança"); }
  assert.ok(top(A).every(p => p[3] === -5.6), "mechas sobem até -5,6");
  assert.ok(cheek(A).every(p => p[3]! > 12 && p[3]! < 13.1), "pelos pendem abaixo da mandíbula");
  const tops = [0, 1, 2].map(i => moves(A, -1.6 + i * 1.8, -2.6 - i * .2)[0]!.stroke);
  assert.notEqual(tops[0], tops[1]); assert.equal(tops[0], tops[2]);
});

test("a barbicha é uma mecha pontuda que pende 9 abaixo do queixo e balança de um lado para o outro", () => {
  const beard = (o: Op[]) => moves(o, 8.2, 10.8)[0]!;
  const q1 = (o: Op[]) => after(o, beard(o)), q2 = (o: Op[]) => after(o, beard(o), 2);
  assert.ok(q1(A).nums[3]! > 19.5 && q1(A).nums[3]! < 20.5, "ponta bem abaixo do queixo");
  assert.ok(Math.abs(q1(A).nums[2]! - q1(B).nums[2]!) > .4, "a ponta balança");
  assert.ok(q2(A).nums[3]! < 12 && q2(A).nums[2]! > 10, "a segunda curva volta ao queixo, do lado de fora");
  assert.ok(q1(A).nums[3]! - 10.8 > 8.5, "comprida");
  assert.ok(A.some(o => o.name === "moveTo" && near(o.nums[0]!, 8.4) && near(o.nums[1]!, 12) && o.stroke.startsWith("rgba")), "fios escuros na barbicha");
});
