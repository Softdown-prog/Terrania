import test from "node:test";
import assert from "node:assert/strict";
import { drawDarkGriffinBehind } from "../../src/render/creatures/mounts/darkGriffin.ts";

/**
 * A cabeça do Grifo Sombrio (ADR 0157): cabeça de águia de perfil (antes, uma bola branca com um bico colado e uma crista de espetos pretos): cinco penas de crista que
 * balançam, crânio afilado com penas em escama, sobrancelha pesada, olho dourado de pupila redonda, bico em gancho com cera e narina, bico de baixo que abre e fecha, e uma
 * gola de quatro penas na garganta. Os testes medem onde cada peça cai e o que o desenho faz com o tempo.
 */
interface Op { name: string; nums: number[]; width: number }
const PALETTE = { base: "#8a6a47", dark: "#3b2c1e", light: "#e8dcc4", accent: "#c39a52", tack: "#774c36" };
function record(time: number): Op[] {
  const ops: Op[] = [], st = { width: 1 };
  const ctx = new Proxy({}, {
    get: (_o, name: string) => (...a: unknown[]) => { ops.push({ name, nums: a.filter((x): x is number => typeof x === "number"), width: st.width }); return name.startsWith("create") ? { addColorStop() {} } : undefined; },
    set: (_o, name: string, v: unknown) => { if (name === "lineWidth") st.width = v as number; return true; },
  });
  drawDarkGriffinBehind(ctx as unknown as CanvasRenderingContext2D, PALETTE, time);
  return ops;
}
const A = record(1), B = record(1 + Math.PI / .9);
const ellipses = (o: Op[]) => o.filter(x => x.name === "ellipse").map(x => x.nums);
/** As penas postas por `put`: translate, rotate e o degradê, que dá o comprimento (de 0 a len). */
function feathers(o: Op[], x0: number, x1: number, y0: number, y1: number) {
  return o.flatMap((x, i) => x.name === "translate" && x.nums[0]! >= x0 && x.nums[0]! <= x1 && x.nums[1]! >= y0 && x.nums[1]! <= y1 && o[i + 1]?.name === "rotate" && o[i + 2]?.name === "createLinearGradient"
    ? [{ x: x.nums[0]!, y: x.nums[1]!, ang: o[i + 1]!.nums[0]!, len: o[i + 2]!.nums[2]! }] : []);
}
const crest = (o: Op[]) => feathers(o, 21.3, 28.8, -57.6, -56.2), ruff = (o: Op[]) => feathers(o, 19.7, 29.6, -43.4, -42.6);

test("cinco penas de crista saem do alto da cabeça para cima e para trás, cada uma mais curta e mais deitada, e balançam com o tempo", () => {
  const c = crest(A);
  assert.equal(c.length, 5);
  assert.ok(c.every(f => f.ang < -1.9 && f.ang > -3.2), "para cima e para trás");
  assert.ok(c.every((f, i) => i === 0 || (f.len < c[i - 1]!.len && f.ang < c[i - 1]!.ang)), "mais curtas e mais deitadas a cada pena");
  assert.ok(c[0]!.len > 9 && c[4]!.len < 6.5, `comprimentos ${c.map(f => f.len)}`);
  assert.ok(crest(B).some((f, i) => Math.abs(f.ang - c[i]!.ang) > .05), "balançam");
});

test("o olho dourado de pupila redonda fica sob uma sobrancelha pesada em arco", () => {
  const e = ellipses(A), iris = e.filter(n => n[2] === 2.3 && n[3] === 2), pupil = e.filter(n => n[2] === 1.1 && n[3] === 1.3);
  assert.equal(iris.length, 1); assert.equal(pupil.length, 1);
  assert.ok(pupil[0]![3]! / pupil[0]![2]! < 1.4, "pupila redonda, não em fenda");
  const i = A.findIndex(o => o.name === "moveTo" && o.nums[0] === 24.2 && o.nums[1] === -56.2), q = A[i + 1]!;
  assert.equal(q.name, "quadraticCurveTo");
  assert.ok(q.nums[1]! < iris[0]![1]! - 4 && q.nums[3]! < iris[0]![1]! - 1, "o arco passa acima do olho");
  assert.equal(A.slice(i, i + 3).find(o => o.name === "stroke")?.width, 3.2, "traço grosso");
});

test("o bico de cima faz um gancho: desce à frente do rosto e a ponta volta para dentro; a cera e a narina ficam no alto do bico, pequenas", () => {
  const top = A.slice(A.findIndex(o => o.name === "moveTo" && o.nums[0] === 33.4 && o.nums[1] === -55.4)).filter(o => o.name === "bezierCurveTo").slice(0, 3).map(o => [o.nums[4]!, o.nums[5]!] as const);
  assert.ok(top[0]![0] > 44 && top[0]![1] > -48 && top[1]![1] > top[0]![1] + 4, `desce em gancho ${JSON.stringify(top)}`);
  assert.ok(top[1]![0] < top[0]![0] + .5 && top[2]![0] < top[1]![0], "a ponta volta para dentro");
  const e = ellipses(A), cere = e.find(n => n[2] === 2.5 && n[3] === 1.2)!, eye = e.find(n => n[2] === 2.3 && n[3] === 2)!;
  assert.ok(cere && cere[0]! > 34 && cere[1]! < -52, "cera no alto do bico");
  assert.ok(cere[3]! < eye[3]! && cere[0]! - eye[0]! > 6, "pequena e longe do olho: não pode parecer um segundo olho");
  assert.ok(e.some(n => n[2] === .8 && n[3] === .45), "narina");
});

test("o bico de baixo abre e fecha com o tempo", () => {
  const gape = (o: Op[]) => o.find(x => x.name === "moveTo" && Math.abs(x.nums[0]! - 33.4) < .01 && x.nums[1]! > -46.3 && x.nums[1]! < -45)!.nums[1]!;
  assert.ok(Math.abs(gape(A) - gape(B)) > .4, `${gape(A)} / ${gape(B)}`);
});

test("a gola: quatro penas maiores na garganta, para trás e para baixo; e o crânio é escamado de penas pequenas", () => {
  const r = ruff(A);
  assert.equal(r.length, 4);
  assert.ok(r.every(f => f.ang > 1.5 && f.ang < 2.6), "para baixo e para trás");
  assert.ok(r.every((f, i) => i === 0 || (f.len < r[i - 1]!.len && f.x > r[i - 1]!.x)), "mais curtas e mais à frente");
  assert.equal(A.filter(o => o.name === "clip").length, 1, "as penas pequenas são recortadas no crânio");
  const scallops = A.filter(o => o.name === "quadraticCurveTo" && Math.abs(o.nums[1]! - o.nums[3]! - 2.4) < 1e-9);
  assert.equal(scallops.length, 12);
  assert.ok(A.filter(o => o.name === "bezierCurveTo" || o.name === "quadraticCurveTo").length >= 270, "curvas");
});
