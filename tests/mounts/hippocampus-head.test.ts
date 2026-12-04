import test from "node:test";
import assert from "node:assert/strict";
import { drawTidalHippocampus } from "../../src/render/creatures/mounts/tidalHippocampus.ts";
import { EDGE } from "../../src/render/creatures/mounts/geometry.ts";

/**
 * A cabeça do Hipocampo das Marés (ADR 0161): focinho comprido de cavalo com ponta arredondada, crista de nadadeira de cinco raios com membrana (no lugar da franja de
 * espinhos soltos), duas nadadeiras-orelha, olho grande com sobrancelha e pálpebra, opérculo atrás do olho, escamas na bochecha, narinas, boca fina e dois bigodes sob
 * o queixo. Tudo no quadro da cabeça (translate 26,-54).
 */
interface Op { name: string; nums: number[]; fill: string; stroke: string; width: number; ox: number; oy: number }
const PALETTE = { base: "#3fa6a0", dark: "#1f5e66", light: "#8fe0d6", accent: "#5bd0d8", tack: "#774c36" };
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
  drawTidalHippocampus(ctx as unknown as CanvasRenderingContext2D, PALETTE, time);
  // só a cabeça: do translate(26,-54) até o restore que volta ao quadro do corpo
  const from = ops.findIndex(o => o.name === "translate" && o.nums[0] === 26 && o.nums[1] === -54);
  return ops.slice(from, ops.findIndex((o, k) => k > from && o.name === "restore" && o.ox === 0 && o.oy === 0) + 1);
}
const A = record(1), B = record(1 + Math.PI / 3);
const near = (a: number, b: number, e = .01) => Math.abs(a - b) < e;
const after = (o: Op[], p: Op, n = 1) => o[o.indexOf(p) + n]!;
const moves = (o: Op[], x: number, y: number) => o.filter(p => p.name === "moveTo" && near(p.nums[0]!, x) && near(p.nums[1]!, y));
const ellipses = (o: Op[]) => o.filter(x => x.name === "ellipse");

test("o rosto é um focinho comprido de ponta arredondada, recortado num só contorno, com oito escamas em duas fileiras na bochecha", () => {
  const skull = A.slice(A.findIndex(o => o.name === "moveTo" && o.nums[0] === -6 && o.nums[1] === 0)).filter(o => o.name === "bezierCurveTo").slice(0, 6);
  assert.ok(skull[0]!.nums[1]! < -6, "testa que sobe");
  assert.ok(skull[2]!.nums[2]! >= 23 && skull[2]!.nums[4]! >= 20, "ponta do focinho à frente, arredondada");
  assert.ok(skull[2]!.nums[3]! > skull[2]!.nums[1]!, "a ponta desce em curva");
  assert.equal(A.filter(o => o.name === "clip").length, 1, "um recorte");
  const scales = A.filter(o => o.name === "arc" && o.nums[2] === 1.7 && near(o.nums[4]!, Math.PI));
  assert.equal(scales.length, 8);
  assert.deepEqual([...new Set(scales.map(s => s.nums[1]!.toFixed(1)))].sort(), ["3.6", "6.0"], "duas fileiras");
  assert.ok(scales.slice(0, 4).every((s, i) => i === 0 || near(s.nums[0]! - scales[i - 1]!.nums[0]!, 3.2)), "espaçadas por 3,2");
});

test("a crista tem cinco raios ligados por membrana de borda recortada, pontas em duas alturas, e balança com o tempo", () => {
  const start = moves(A, -5.4, -3.2)[0]!, ix = A.indexOf(start);
  const quads = A.slice(ix + 1, ix + 6);
  assert.ok(quads.every(q => q.name === "quadraticCurveTo"), "cinco curvas seguidas, uma por raio");
  const tips = quads.map(q => [q.nums[2]!, q.nums[3]!]);
  assert.ok(tips.every(([, y]) => y! < -11 && y! > -14), "pontas no alto");
  assert.ok(tips.every(([x], i) => i === 0 || x! > tips[i - 1]![0]! - .5), "da nuca para a frente");
  assert.ok(near(tips[1]![1]!, tips[0]![1]! - 1.6, .9) && tips[1]![1]! < tips[0]![1]! - .5 && tips[2]![1]! > tips[1]![1]! + .5, "alturas alternadas");
  assert.ok(quads.every((q, i) => q.nums[1]! > (i ? tips[i - 1]![1]! : -3.2) - 12 && q.nums[1]! > q.nums[3]! + 0), "a borda entre pontas desce (recorte)");
  const rays = A.filter(o => o.name === "moveTo" && o.nums[1] === -3.6 && o.width === .6);
  assert.equal(rays.length, 5, "cinco raios de brilho");
  rays.forEach((r, i) => { const l = after(A, r); assert.ok(near(r.nums[0]!, -4.6 + i * 2.2) && near(l.nums[0]!, tips[i]![0]!) && near(l.nums[1]!, tips[i]![1]! + 1), `o raio ${i} sai da base e vai até a ponta da crista`); });
  const tipsB = (() => { const s = moves(B, -5.4, -3.2)[0]!, k = B.indexOf(s); return B.slice(k + 1, k + 6).map(q => q.nums[2]!); })();
  assert.ok(tips.some(([x], i) => Math.abs(x! - tipsB[i]!) > .3), "balança");
});

test("as nadadeiras-orelha são duas folhas de membrana com quatro raios cada, a de trás menor e mais escura, que ondulam", () => {
  const scales = A.filter(o => o.name === "scale" && o.ox !== 26 && (o.nums[0] === .85 || o.nums[0] === 1) && o.nums.length === 2);
  assert.deepEqual(scales.map(s => s.nums[0]), [.85, 1], "a de trás é 85% da da frente");
  const fills = scales.map(s => { const f = A.slice(A.indexOf(s), A.indexOf(s) + 12).find(o => o.name === "fill")!; return f.fill; });
  assert.notEqual(fills[0], fills[1], "cores diferentes");
  for (const s of scales) assert.ok(near(s.oy, -54 - 1.4), "saem da nuca");
  assert.ok(near(scales[0]!.ox, 26 - 3.4) && near(scales[1]!.ox, 26 - 1.4), "uma atrás da outra");
  for (const s of scales) {
    const from = A.indexOf(s), rays = A.slice(from, A.findIndex((o, k) => k > from && o.name === "restore")).filter(o => o.name === "lineTo" && o.nums[0]! < -8);
    assert.ok(rays.length >= 4, "quatro raios");
  }
  const tipY = (o: Op[]) => o.filter(p => p.name === "quadraticCurveTo" && near(p.nums[2]!, -12.4)).map(p => p.nums[1]!);
  assert.ok(tipY(A).length === 2 && tipY(A).some((y, i) => Math.abs(y - tipY(B)[i]!) > .3), "ondulam");
});

test("atrás do olho ficam duas curvas do opérculo (a tampa da guelra) sem passar por cima dele", () => {
  const arcs = A.filter(o => o.name === "arc" && near(o.nums[0]!, -3.4) && o.nums[1] === 3 && near(o.nums[3]!, -.9));
  assert.deepEqual(arcs.map(a => a.nums[2]), [5.6, 4.6]);
  for (const a of arcs) assert.ok(a.nums[0]! + a.nums[2]! * Math.cos(a.nums[3]!) < .4, "termina atrás do olho (a borda de trás do olho fica em -0,6)");
});

test("o focinho tem duas narinas (a da frente maior), boca fina que vai até debaixo do olho e dois bigodes de cores diferentes que balançam sob o queixo", () => {
  const n = ellipses(A).filter(e => (e.nums[2] === 1.5 && e.nums[3] === .9) || (e.nums[2] === .7 && e.nums[3] === .45));
  assert.equal(n.length, 2);
  assert.ok(n[0]!.nums[0]! > n[1]!.nums[0]! && n[0]!.nums[2]! > n[1]!.nums[2]!, "a da frente é maior");
  const mouth = moves(A, 9, 5.2)[0]!, q = after(A, mouth);
  assert.equal(mouth.width, .9);
  assert.ok(q.nums[2]! > 20 && mouth.nums[0]! < 12, "vai da bochecha à ponta");
  const w = [moves(A, 13.4, 6.6)[0]!, moves(A, 10.4, 6.9)[0]!];
  assert.ok(w.every(Boolean));
  assert.notEqual(w[0]!.stroke, w[1]!.stroke, "cores diferentes");
  const tips = (o: Op[]) => [moves(o, 13.4, 6.6)[0]!, moves(o, 10.4, 6.9)[0]!].map(p => after(o, p).nums.slice(2));
  const a = tips(A), b = tips(B);
  assert.ok(a.every(t => t[1]! > 13), "pendem bem abaixo do queixo");
  assert.ok(a.some((t, i) => Math.abs(t[0]! - b[i]![0]!) > .3), "balançam");
  assert.ok(a[1]![1]! > a[0]![1]!, "o de trás é mais comprido");
});

test("o olho grande tem contorno escuro, íris, pupila alta, sobrancelha acima e pálpebra arqueada", () => {
  const eye = ([[2.6, -1, 3.2, 3], [2.5, -1.1, 2.4, 2.3], [2.6, -1.1, 1.2, 1.6]] as const).map(k => ellipses(A).find(e => k.every((v, i) => near(e.nums[i]!, v)))!);
  assert.ok(eye.every(Boolean), "contorno, íris e pupila");
  assert.deepEqual(eye.map(e => e.fill), [EDGE, PALETTE.accent, EDGE]);
  const pupil = eye.find(e => e.nums[2] === 1.2)!;
  assert.ok(pupil.nums[3]! > pupil.nums[2]!, "pupila alta");
  const brow = moves(A, -1.4, -4.4)[0]!, bq = after(A, brow);
  assert.equal(brow.width, 1.3);
  assert.ok(bq.nums[1]! < -6 && bq.nums[3]! < -3, "sobrancelha acima do olho (topo do olho em -4)");
  const lid = moves(A, -.4, -2.6)[0]!, lq = after(A, lid);
  assert.equal(lid.width, .8);
  assert.ok(lq.nums[1]! < -4 && lq.nums[3]! < lid.nums[1]! + .1, "pálpebra arqueada sobre o olho");
});
