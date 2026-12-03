import test from "node:test";
import assert from "node:assert/strict";
import { drawSilverUnicornBehind } from "../../src/render/creatures/mounts/silverUnicorn.ts";

/**
 * O chifre e o rosto do Unicórnio de Prata (ADR 0160): o chifre deixa de ser um triângulo riscado e vira um cone que afina e entorta para trás, com oito sulcos em
 * diagonal que formam a espiral, aro dourado na raiz e um brilho que pulsa na ponta; e o olho ganha três cílios (que somem quando ele pisca). A cabeça de cavalo em si
 * é a do Cavalo de Batalha (equineHead.ts) e não mudou.
 */
interface Op { name: string; nums: number[]; fill: string; stroke: string; width: number; ox: number; oy: number; color?: string }
const PALETTE = { base: "#b9c4d8", dark: "#6b7a99", light: "#e8eefc", accent: "#8fb6ff", tack: "#774c36" };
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
  drawSilverUnicornBehind(ctx as unknown as CanvasRenderingContext2D, PALETTE, time);
  return ops;
}
const A = record(1), B = record(1 + Math.PI / 3), BLINK = record(Math.PI / 2 / .7);
const near = (a: number, b: number, e = .01) => Math.abs(a - b) < e;
const after = (o: Op[], p: Op, n = 1) => o[o.indexOf(p) + n]!;
const hornStart = A.findIndex(o => o.name === "translate" && o.nums[0] === 30 && o.nums[1] === -62);

function outline(o: Op[]): Array<[number, number]> {
  const from = o.findIndex((p, k) => k > o.findIndex(q => q.name === "translate" && q.nums[0] === 30 && q.nums[1] === -62) && p.name === "moveTo");
  const pts: Array<[number, number]> = [];
  for (let k = from; o[k]!.name === "moveTo" || o[k]!.name === "lineTo"; k++) pts.push([o[k]!.nums[0]!, o[k]!.nums[1]!]);
  return pts;
}

test("o chifre é um cone de 22 pontos, grosso na raiz e fino como agulha na ponta, de 23 de comprimento, entortando para trás", () => {
  const pts = outline(A);
  assert.equal(pts.length, 22);
  const rootW = Math.hypot(pts[0]![0] - pts[21]![0], pts[0]![1] - pts[21]![1]), tipW = Math.hypot(pts[10]![0] - pts[11]![0], pts[10]![1] - pts[11]![1]);
  assert.ok(near(rootW, 6.3, .05), `raiz ${rootW}`); assert.ok(tipW < .6, `ponta ${tipW}`);
  assert.ok(near(pts[10]![1], -23, .01), "comprimento");
  assert.ok(pts[10]![0] < -1 && pts[0]![0] < 0, "entorta para trás (x diminui para cima)");
  const mid = [(pts[5]![0] + pts[16]![0]) / 2, (pts[5]![1] + pts[16]![1]) / 2];
  assert.ok(mid[0]! < -.3 && mid[0]! > pts[10]![0]!, "curva suave, não reta de ponta a ponta");
  const widths = Array.from({ length: 11 }, (_, i) => Math.hypot(pts[i]![0] - pts[21 - i]![0], pts[i]![1] - pts[21 - i]![1]));
  assert.ok(widths.every((w, i) => i === 0 || w < widths[i - 1]!), "afina em toda a altura");
});

test("a espiral tem oito sulcos escuros, cada um subindo da esquerda para a direita e mais alto que o anterior, com um fio de luz ao lado", () => {
  const grooves = A.filter((p, k) => k > hornStart && p.name === "stroke" && p.width === .9 && p.stroke.startsWith("rgba") && A[k - 1]!.name === "quadraticCurveTo").slice(0, 8);
  assert.equal(grooves.length, 8);
  const g = grooves.map(p => { const q = after(A, p, -1), m = after(A, p, -2); return { ax: m.nums[0]!, ay: m.nums[1]!, cx: q.nums[2]!, cy: q.nums[3]!, my: q.nums[1]! }; });
  for (const [i, s] of g.entries()) {
    assert.ok(s.cy < s.ay - 1.5, `sulco ${i} sobe da esquerda para a direita (${s.ay.toFixed(1)} -> ${s.cy.toFixed(1)})`);
    assert.ok(s.cx > s.ax, `sulco ${i} vai da esquerda para a direita`);
    if (i) assert.ok(s.ay < g[i - 1]!.ay - 1.5, `sulco ${i} mais alto que o anterior`);
  }
  const span = g.map(s => s.cx - s.ax);
  assert.ok(span.every((w, i) => i === 0 || w < span[i - 1]!), "os sulcos encurtam junto com o chifre");
  const lights = A.filter(p => p.name === "stroke" && p.width === .5 && p.stroke.startsWith("rgba") && A.indexOf(p) > hornStart);
  assert.equal(lights.length, 8, "um fio de luz por sulco");
});

test("o aro dourado da raiz é mais largo que o chifre e tem um fio de brilho", () => {
  const ring = A.find(p => p.name === "moveTo" && p.nums[0] === -3.6 && p.nums[1] === 1.2 && A.indexOf(p) > hornStart)!;
  assert.ok(ring);
  const fill = A.slice(A.indexOf(ring), A.indexOf(ring) + 8).find(o => o.name === "fill")!;
  assert.equal(fill.fill, "#d8b658");
  assert.ok(Math.abs(ring.nums[0]!) > 2.9 + .3, "mais largo que a base do chifre (3,15 de meia largura)");
  assert.ok(A.some(o => o.name === "moveTo" && o.nums[0] === -2.4 && o.nums[1] === -1.4 && o.width === .6), "brilho no aro");
});

test("a ponta tem um brilho que pulsa: um halo de raio 6 na ponta, que fica mais forte e mais fraco com o tempo", () => {
  const halo = (o: Op[]) => { const g = o.find(p => p.name === "createRadialGradient" && p.nums[5] === 6)!; return { g, alpha: o[o.indexOf(g) + 1]!.color! }; };
  const h = halo(A);
  assert.ok(h.g && near(h.g.nums[0]!, -1.6, .01) && near(h.g.nums[1]!, -23, .01), "no ponto da ponta");
  assert.ok(A.some(o => o.name === "arc" && o.nums[2] === 6 && near(o.nums[0]!, -1.6) && near(o.nums[1]!, -23)), "o halo é pintado");
  assert.notEqual(h.alpha, halo(B).alpha, "pulsa");
  const a = Number(/,([\d.]+)\)$/.exec(h.alpha)![1]); assert.ok(a >= .6 && a <= .9, `força ${a} (entre 0,6 e 0,9)`);
});

test("o olho ganha três cílios curtos que saem para cima e para a frente da pálpebra e somem quando o olho pisca", () => {
  const lash = (o: Op[]) => o.filter(p => p.name === "moveTo" && p.width === .7 && p.ox === 0 && p.oy === 0 && p.nums[0]! > 26 && p.nums[0]! < 32 && p.nums[1]! > -55 && p.nums[1]! < -53).map(p => ({ x: p.nums[0]!, y: p.nums[1]!, ex: after(o, p).nums[0]!, ey: after(o, p).nums[1]! }));
  const l = lash(A);
  assert.equal(l.length, 3);
  for (const s of l) { assert.ok(s.ey < s.y - 1 && s.ex > s.x + .8, `cílio para cima e para a frente ${JSON.stringify(s)}`); }
  assert.ok(l.every((s, i) => i === 0 || s.x > l[i - 1]!.x), "espalhados da raiz para a frente");
  const len = l.map(s => Math.hypot(s.ex - s.x, s.ey - s.y));
  assert.ok(len[1]! > len[0]! && len[1]! > len[2]!, "o do meio é o mais longo");
  assert.equal(lash(BLINK).length, 0, "pisca: sem cílios");
});
