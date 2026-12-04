import test from "node:test";
import assert from "node:assert/strict";
import { drawImperialElkBehind } from "../../src/render/creatures/mounts/imperialElk.ts";
import { EDGE } from "../../src/render/creatures/mounts/geometry.ts";

/**
 * A cabeça do Alce Imperial (ADR 0158): galhada de dois lados com haste curva, quatro pontas, coroa de duas pontas e pontas claras; duas orelhas de folha
 * (a de trás mais escura, a da frente com um tremor); testa abaulada, focinho comprido e claro com focinheira escura, boca fina, sobrancelha, olho com pálpebra,
 * glândula sob o olho e quatro tufos que balançam na bochecha. Tudo no quadro da cabeça (translate 30,-68).
 */
interface Op { name: string; nums: number[]; fill: string; stroke: string; width: number; ox: number; oy: number }
const PALETTE = { base: "#8a6a4a", dark: "#4e3926", light: "#c9a77f", accent: "#d9b24a", tack: "#774c36" };
function record(time: number): Op[] {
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
  drawImperialElkBehind(ctx as unknown as CanvasRenderingContext2D, PALETTE, time);
  // só o que vem depois do translate(30,-68), no quadro da cabeça
  return ops.slice(ops.findIndex(o => o.name === "translate" && o.nums[0] === 30 && o.nums[1] === -68));
}
const A = record(1), B = record(1 + Math.PI / 4), FLICK = record(.634), STILL = record(4);
const near = (a: number, b: number, e = .01) => Math.abs(a - b) < e;
const moves = (o: Op[], x: number, y: number) => o.filter(p => p.name === "moveTo" && near(p.nums[0]!, x) && near(p.nums[1]!, y));
const after = (o: Op[], p: Op) => o[o.indexOf(p) + 1]!;
const ellipses = (o: Op[]) => o.filter(x => x.name === "ellipse");

test("a galhada tem dois lados, cada um com uma haste curva e quatro pontas, a da testa apontando para a frente e as outras subindo", () => {
  for (const dx of [-3.4, 1.2]) {
    const beams = moves(A, dx, -1);
    assert.equal(beams.length, 2, `haste do lado ${dx}: contorno e miolo`);
    const q = after(A, beams[1]!);
    assert.equal(q.name, "quadraticCurveTo");
    assert.ok(q.nums[3]! < -27 && q.nums[0]! < dx - 7, "haste curva que sobe");
    const tines = ([[-.4, -3], [-4, -8.6], [-5.6, -15], [-5.2, -20.4]] as const).map(([bx, by]) => moves(A, dx + bx, by));
    for (const t of tines) assert.equal(t.length, 2, "cada ponta: contorno e miolo");
    const ends = tines.map(t => after(A, t[1]!).nums.slice(2));
    assert.ok(ends[0]![0]! > dx + 5 && ends[0]![1]! > -9, "a da testa vai para a frente e fica baixa");
    assert.ok(ends[1]![1]! < ends[0]![1]! && ends[2]![1]! < ends[1]![1]! && ends[3]![1]! < ends[2]![1]!, "as outras sobem, cada uma mais alta");
    assert.ok(ends[3]![0]! < dx - 10, "a de cima aponta para trás");
  }
});

test("no alto de cada haste há uma coroa de duas pontas, e as doze pontas ganham uma tampa clara", () => {
  for (const dx of [-3.4, 1.2]) {
    const crown = moves(A, dx - 4.4, -27.6).filter(p => A[A.indexOf(p) + 1]!.name === "lineTo");
    assert.equal(crown.length, 2, "duas pontas da coroa");
    const [a, b] = crown.map(p => after(A, p).nums);
    assert.ok(near(a![0]!, dx - 1.6) && near(a![1]!, -30.2) && near(b![0]!, dx - 7.8) && near(b![1]!, -29.6), "uma para cada lado");
  }
  const caps = ellipses(A).filter(e => e.nums[2] === 1 && e.nums[3] === 1 && e.fill.startsWith("rgba"));
  assert.equal(caps.length, 12);
  assert.ok(Math.min(...caps.map(c => c.nums[1]!)) < -30, "as da coroa são as mais altas");
  for (const dx of [-3.4, 1.2]) for (const [tx, ty] of [[-1.6, -30.2], [-7.8, -29.6]] as const) assert.ok(caps.some(c => near(c.nums[0]!, dx + tx) && near(c.nums[1]!, ty)), `tampa na ponta da coroa ${dx + tx}`);
});

test("o lado de trás da galhada é mais escuro que o da frente, e as hastes têm um fio de brilho", () => {
  const gold = (dx: number) => moves(A, dx, -1)[1]!.stroke;
  assert.notEqual(gold(-3.4), gold(1.2));
  const shine = moves(A, -3.4 + .5, -3);
  assert.equal(shine.length, 1);
  assert.ok(shine[0]!.width < 1, "fio fino");
});

test("as duas orelhas são folhas pontudas viradas para trás: a de trás é mais escura e a da frente tem forro claro", () => {
  const far = moves(A, 1.4, -1)[0]!, nearEar = moves(A, .6, -1.2)[0]!;
  assert.ok(far && nearEar);
  assert.notEqual(far.fill, nearEar.fill);
  assert.ok(far.ox === -3 + 0 + 30 && far.oy === 1 - 68, "a de trás nasce na nuca");
  assert.equal(after(A, far).nums[2]!, -12.4);
  assert.equal(after(A, nearEar).nums[2]!, -15.6, "a da frente é mais longa");
  assert.ok(moves(A, -.6, -.4).length === 1, "forro interno");
  assert.ok(A.filter(o => o.name === "stroke" && o.stroke.startsWith("rgba") && o.width === .7).length >= 1, "pelos claros na orelha");
});

test("a orelha da frente treme de tempos em tempos e a de trás acompanha mais pouco; fora do tremor ficam quase paradas", () => {
  const rot = (o: Op[]) => o.filter(p => p.name === "rotate").map(p => p.nums[0]!).slice(0, 2); // as duas orelhas; o terceiro rotate é da focinheira
  const f = rot(FLICK), s = rot(STILL);
  assert.equal(f.length, 2); assert.equal(s.length, 2);
  assert.ok(near(f[0]!, .16, .005) && near(f[1]!, .16 * 1.4, .005), `tremor ${f}`);
  assert.ok(s.every(v => v < .001), `parada ${s}`);
});

test("o rosto é uma testa abaulada que desce num focinho comprido: o contorno acaba bem à frente do olho e a cabeça é recortada pelo mesmo contorno", () => {
  const skull = A.slice(A.findIndex(o => o.name === "moveTo" && o.nums[0] === -5.4 && o.nums[1] === 0)).filter(o => o.name === "bezierCurveTo");
  assert.ok(skull[0]!.nums[1]! < -4, "testa que sobe antes de descer");
  assert.ok(skull[1]!.nums[4]! >= 19 && skull[2]!.nums[4]! >= 18, "focinho até a frente");
  assert.ok(skull.length >= 8, "contorno em curvas");
  assert.equal(A.filter(o => o.name === "clip").length, 1, "o focinho claro é recortado no contorno da cabeça");
  assert.ok(A.some(o => o.name === "createLinearGradient" && o.nums[0] === 9 && o.nums[1] === 2 && o.nums[2] === 21 && o.nums[3] === 9), "focinho mais claro");
});

test("o focinho termina numa focinheira escura inclinada com brilho, e a boca é uma linha fina que não sobe nas pontas", () => {
  const pad = ellipses(A).find(e => e.nums[2] === 3.1 && e.nums[3] === 2.7)!;
  assert.ok(pad && near(pad.ox, 30 + 19.2) && near(pad.oy, -68 + 7.2), "focinheira na ponta");
  const rot = A.findIndex(o => o.name === "rotate" && o.nums[0] === .5);
  assert.ok(rot > 0 && A[rot - 1]!.name === "translate", "inclinada");
  assert.ok(ellipses(A).some(e => e.nums[2] === 1 && e.nums[3] === .7 && e.ox === pad.ox), "brilho na focinheira");
  const mouth = moves(A, 20.4, 9.6)[0]!, q = after(A, mouth);
  assert.equal(mouth.width, .9);
  assert.ok(q.nums[3]! > mouth.nums[1]! && q.nums[1]! > mouth.nums[1]!, "a boca não sobe para o canto (nada de sorriso)");
  assert.ok(q.nums[2]! < 8, "vai até debaixo do olho");
});

test("o olho tem pálpebra e pupila alta, a sobrancelha fica acima dele e há uma glândula escura sob o olho", () => {
  const eye = ellipses(A).filter(e => near(e.nums[0]!, 4.8) && near(e.nums[1]!, 3.3) || near(e.nums[0]!, 4.7) && near(e.nums[1]!, 3.2));
  assert.equal(eye.length, 3, "contorno, íris e pupila");
  assert.deepEqual(eye.map(e => e.fill), [EDGE, PALETTE.accent, EDGE], "contorno escuro, íris dourada, pupila escura");
  const pupil = eye.find(e => e.nums[2] === .8)!;
  assert.ok(pupil.nums[3]! > pupil.nums[2]!, "pupila mais alta que larga");
  const brow = moves(A, 1.2, .2)[0]!, bq = after(A, brow);
  assert.equal(brow.width, 1.3);
  assert.ok(bq.nums[1]! < 0 && bq.nums[3]! < 3.3 - 2, "sobrancelha bem acima do olho");
  const lid = moves(A, 2.2, 2.2)[0]!;
  assert.ok(lid && after(A, lid).nums[1]! < 2.2, "pálpebra arqueada sobre o olho");
  const gland = moves(A, 3.8, 5.6)[0]!;
  assert.ok(gland && after(A, gland).nums[3]! > 8, "a glândula desce sob o olho");
});

test("quatro tufos pendem da bochecha, cada um mais baixo que o anterior, e balançam com o tempo", () => {
  const tufts = (o: Op[]) => [0, 1, 2, 3].map(i => moves(o, -4.6 + i * 2.1, 9.4 + i * .5)[0]!);
  assert.ok(tufts(A).every(Boolean));
  const tip = (o: Op[]) => tufts(o).map(t => after(o, t).nums.slice(2));
  const a = tip(A), b = tip(B);
  assert.ok(a.every((p, i) => i === 0 || p[1]! > a[i - 1]![1]!), "cada um mais baixo que o anterior");
  assert.ok(a.some((p, i) => Math.abs(p[0]! - b[i]![0]!) > .3), "balançam");
  assert.ok(a.every(p => p[1]! > 14), "pendem abaixo da mandíbula");
  assert.ok(near(a[3]![1]!, 15.2 + .9, .01) && near(a[0]![1]!, 15.2, .01), "as pontas descem de 15,2 em 0,3");
  assert.notEqual(tufts(A)[0]!.stroke, tufts(A)[1]!.stroke, "cores alternadas");
});
