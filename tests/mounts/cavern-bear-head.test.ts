import test from "node:test";
import assert from "node:assert/strict";
import { drawCavernBear, drawCavernBearBehind } from "../../src/render/creatures/mounts/cavernBear.ts";

/**
 * A cabeça do Urso das Cavernas (ADR 0156): de perfil, cúpula da testa, focinho comprido que desce até um nariz grande, mandíbula pesada num rosnado com duas presas,
 * sobrancelha pesada franzida sobre um olho de gelo, duas orelhas redondas à vista, dois cristais de gelo na testa (longe das orelhas), pelo gelado sob o queixo e bafo
 * que sai à frente do nariz. Os testes medem onde cada peça cai e o que o desenho faz com o tempo.
 */
interface Op { name: string; nums: number[]; fill: string; width: number; ox: number; oy: number }
const PALETTE = { base: "#b9c6cf", dark: "#52626e", light: "#e4edf2", accent: "#9fd8ff", tack: "#774c36" };
function record(time: number, front = false): Op[] {
  const ops: Op[] = [], st = { fill: "", width: 1 }, stack: Array<[number, number]> = []; let off: [number, number] = [0, 0];
  const ctx = new Proxy({}, {
    get: (_o, name: string) => (...a: unknown[]) => {
      const nums = a.filter((x): x is number => typeof x === "number");
      if (name === "save") stack.push(off); else if (name === "restore") off = stack.pop() ?? [0, 0]; else if (name === "translate") off = [off[0] + nums[0]!, off[1] + nums[1]!];
      ops.push({ name, nums, fill: st.fill, width: st.width, ox: off[0], oy: off[1] });
      return name.startsWith("create") ? { addColorStop() {} } : undefined;
    },
    set: (_o, name: string, v: unknown) => { if (name === "fillStyle" && typeof v === "string") st.fill = v; if (name === "lineWidth") st.width = v as number; return true; },
  });
  (front ? drawCavernBear : drawCavernBearBehind)(ctx as unknown as CanvasRenderingContext2D, PALETTE, time);
  return ops;
}
const A = record(1), B = record(1 + Math.PI / 1.1), HEAD = 33;
const ellipses = (o: Op[]) => o.filter(x => x.name === "ellipse").map(x => ({ x: x.ox + x.nums[0]!, y: x.oy + x.nums[1]!, rx: x.nums[2]!, ry: x.nums[3]! }));

test("um só olho de gelo (íris azul, pupila em fenda) sob uma sobrancelha pesada que desce em direção ao focinho", () => {
  const e = ellipses(A), iris = e.filter(n => n.rx === 2 && n.ry === 1.5), pupil = e.filter(n => n.rx === .8 && n.ry === 1.3);
  assert.equal(iris.length, 1); assert.equal(pupil.length, 1);
  assert.ok(near(iris[0]!.x, HEAD + 6.5) && near(iris[0]!.y, -33 - 4.3), "olho no alto do rosto");
  const i = A.findIndex(o => o.name === "moveTo" && o.nums[0] === 2.2 && o.nums[1] === -7.8), q = A[i + 1]!;
  assert.equal(q.name, "quadraticCurveTo");
  assert.ok(q.nums[3]! - -7.8 > 2, "franzida: a ponta da frente é bem mais baixa");
  assert.equal(A.slice(i, i + 3).find(o => o.name === "stroke")?.width, 2.4, "traço grosso");
  assert.ok(q.nums[3]! < -4.3 && q.nums[1]! < -4.3, "a sobrancelha fica acima do olho");
});
const near = (a: number, b: number, e = .01) => Math.abs(a - b) < e;

test("o contorno vai da cúpula da testa ao focinho comprido, que passa dos 20 e termina num nariz grande à frente de tudo", () => {
  const start = A.findIndex(o => o.name === "moveTo" && o.nums[0] === -8 && o.nums[1] === -6);
  const ends = A.slice(start).filter(o => o.name === "bezierCurveTo").slice(0, 3).map(o => [o.nums[4]!, o.nums[5]!] as const);
  assert.ok(ends[0]![0] > 3 && ends[1]![0] > 13 && ends[2]![0] >= 20, `focinho ${JSON.stringify(ends)}`);
  assert.ok(ends[0]![1] < ends[1]![1] && ends[1]![1] < ends[2]![1], "a testa desce até o nariz");
  const nose = ellipses(A).find(n => n.rx === 3.1 && n.ry === 2.4)!;
  assert.ok(nose && nose.x > HEAD + 18, "nariz grande à frente");
});

test("duas orelhas redondas à vista no alto da nuca e dois cristais de gelo na testa, bem longe delas", () => {
  const ears = ellipses(A).filter(n => n.rx === 3.9 && n.ry === 4);
  assert.equal(ears.length, 2);
  assert.ok(ears[0]!.x < ears[1]!.x && ears.every(n => n.y < -33 - 11), "uma atrás da outra, no alto");
  const crystals = A.filter((o, i) => o.name === "translate" && A[i + 1]?.name === "rotate" && o.nums[1]! <= -9 && o.nums[1]! >= -12.5).map(o => o.ox - HEAD);
  assert.equal(crystals.length, 2);
  assert.ok(crystals.every(x => x - (ears[1]!.x - HEAD) > 3.5), `cristais em ${crystals} não cobrem a orelha em ${ears[1]!.x - HEAD}`);
});

test("a boca rosna com duas presas e abre e fecha com o tempo", () => {
  const fangs = A.filter(o => o.name === "moveTo" && o.fill === "#f4f6f4");
  assert.equal(fangs.length, 2);
  assert.ok(fangs[0]!.nums[0]! > fangs[1]!.nums[0]!, "a presa da frente é a mais à frente");
  const tip = (f: Op) => A[A.indexOf(f) + 1]!.nums[1]! - f.nums[1]!;
  assert.ok(tip(fangs[0]!) > tip(fangs[1]!) + 1, `a da frente é a maior (${tip(fangs[0]!)} contra ${tip(fangs[1]!)})`);
  const mouth = (o: Op[]) => o[o.findIndex(x => x.name === "moveTo" && x.nums[0] === 18.6 && x.nums[1] === 2.4) + 1]!.nums[1]!;
  assert.ok(Math.abs(mouth(A) - mouth(B)) > .5, `${mouth(A)} / ${mouth(B)}`);
});

test("cinco tufos de pelo gelado sob o queixo, de tamanhos diferentes e que balançam, e o bafo sai à frente do nariz", () => {
  const tufts = (o: Op[]) => o.filter(x => x.name === "moveTo" && x.nums[1] === 8.6);
  assert.equal(tufts(A).length, 5);
  const tip = (o: Op[], k: 2 | 3) => tufts(o).map(t => o[o.indexOf(t) + 1]!.nums[k]!);
  assert.ok(tip(A, 2).some((x, i) => Math.abs(x - tip(B, 2)[i]!) > .3), "balançam");
  assert.ok(Math.max(...tip(A, 3)) - Math.min(...tip(A, 3)) > 1.2, "comprimentos variados");
  const puff = ellipses(record(.3, true)).filter(n => n.x > 40 && n.y < -20 && n.y > -34);
  assert.ok(puff.length >= 4 && puff.every(n => n.x >= 53), "bafo à frente do nariz");
  assert.ok(A.filter(o => o.name === "bezierCurveTo" || o.name === "quadraticCurveTo").length >= 30, "curvas");
});
