import test from "node:test";
import assert from "node:assert/strict";
import { QUADRUPED_MOUNTS } from "../../src/render/creatures/mounts/quadrupeds.ts";
import { drawSaddle, saddleCenterX } from "../../src/render/creatures/mounts/saddle.ts";
import { PALETTES } from "../../src/render/creatures/mounts/geometry.ts";
import type { TorsoSpec } from "../../src/render/creatures/shared/anatomy/torso.ts";

/**
 * A sela redesenhada (ADR 0150): manta com galão, aba, assento com arção e patilha, loro com estribo e cilha. Os testes medem onde cada peça cai no
 * corpo de cada espécie — o estribo onde o pé do cavaleiro alcança, a cilha até a barriga, o arção à frente — e a ordem das camadas.
 */
interface Op { name: string; nums: number[]; stroke: string; fill: string; width: number }
const IRON = "#9aa3a8", BRASS = "#d9c58b";
function record(t: TorsoSpec): Op[] {
  const ops: Op[] = [], state = { stroke: "", fill: "", width: 1 };
  const ctx = new Proxy({}, {
    get: (_o, name: string) => (...a: unknown[]) => {
      ops.push({ name, nums: a.filter((x): x is number => typeof x === "number"), ...state });
      return name.startsWith("create") ? { addColorStop() {} } : undefined;
    },
    set: (_o, name: string, v: unknown) => {
      if (name === "strokeStyle" && typeof v === "string") state.stroke = v;
      if (name === "fillStyle" && typeof v === "string") state.fill = v;
      if (name === "lineWidth" && typeof v === "number") state.width = v;
      return true;
    },
  });
  drawSaddle(ctx as unknown as CanvasRenderingContext2D, PALETTES.warhorse, t);
  return ops;
}
/** Os y dos pontos de caminho riscados com uma cor (pontos finais e de controle). */
const ys = (ops: Op[], stroke: string, drawOp = "stroke"): number[] => {
  const out: number[] = []; let path: number[] = [];
  for (const o of ops) {
    if (o.name === "beginPath") path = [];
    else if (/^(moveTo|lineTo|quadraticCurveTo|bezierCurveTo)$/.test(o.name)) for (let i = 1; i < o.nums.length; i += 2) path.push(o.nums[i]!);
    else if (o.name === drawOp && o.stroke === stroke) out.push(...path);
  }
  return out;
};
const torsos = Object.entries(QUADRUPED_MOUNTS).map(([id, m]) => [id, m.body.torso] as const);

test("o estribo fica à mesma altura abaixo do lombo em toda montaria funda o bastante: a perna do cavaleiro é a mesma em todas", () => {
  const depths = new Set<number>();
  for (const [id, t] of torsos) {
    const tread = Math.max(...ys(record(t), IRON)), drop = Math.min(15, t.bellyFront - t.back - 5);
    assert.ok(tread < t.bellyFront + 1, `${id}: o estribo não passa da barriga (${tread} vs ${t.bellyFront})`);
    if (drop + 1.5 >= 13) depths.add(Math.round((tread - t.back) * 10) / 10);
  }
  assert.equal(depths.size, 1, `alturas diferentes: ${[...depths].join(", ")}`);
  assert.ok([...depths][0]! > 13 && [...depths][0]! < 17, "o pé alcança o estribo (entre 13 e 17 abaixo do lombo)");
});

test("o estribo pende perto do centro da sela, sob o pé, e não na anca nem no peito", () => {
  for (const [id, t] of torsos) {
    const iron = record(t).filter(o => o.stroke === IRON && /To$/.test(o.name)).flatMap(o => o.nums.filter((_, i) => i % 2 === 0));
    const mid = (Math.min(...iron) + Math.max(...iron)) / 2, x0 = saddleCenterX(t);
    assert.ok(mid > x0 && mid < x0 + 4, `${id}: estribo em ${mid}, centro da sela em ${x0}`);
  }
});

test("a cilha desce do assento até a barriga de cada espécie", () => {
  for (const [id, t] of torsos) {
    const girth = record(t).filter(o => o.name === "quadraticCurveTo" && o.width === 3.4);
    assert.equal(girth.length, 1, id);
    assert.equal(girth[0]!.nums[3], t.bellyFront + 1, `${id}: a cilha termina na barriga`);
  }
});

test("o arção da frente é mais alto que a patilha de trás, e a cabeça de latão fica no topo dele", () => {
  for (const [id, t] of torsos) {
    const ops = record(t), x0 = saddleCenterX(t), top = t.back - .5;
    const seatStart = ops.findIndex(o => o.name === "moveTo" && o.nums[0] === x0 - 11 && Math.abs(o.nums[1]! - (top + 2.5)) < 1e-9);
    assert.ok(seatStart > 0, `${id}: assento desenhado`);
    const pts: Array<[number, number]> = [];
    for (const o of ops.slice(seatStart)) { if (o.name === "closePath") break; if (o.nums.length >= 2) pts.push([o.nums.at(-2)!, o.nums.at(-1)!]); } // só os pontos por onde a curva passa, não os de controle
    const front = Math.min(...pts.filter(([x]) => x > x0).map(([, y]) => y)), back = Math.min(...pts.filter(([x]) => x < x0).map(([, y]) => y));
    assert.ok(front < back, `${id}: arção ${front} acima da patilha ${back}`);
    const knob = ops.find(o => o.fill === BRASS && o.name === "ellipse");
    assert.ok(knob && knob.nums[0]! > x0 + 6 && knob.nums[1]! <= front, `${id}: cabeça do arção`);
  }
});

test("as camadas vão de baixo para cima: manta, aba, cilha, assento e por fim o estribo por cima da aba", () => {
  const t = QUADRUPED_MOUNTS.warhorse.body.torso, ops = record(t), x0 = saddleCenterX(t), top = t.back - .5;
  const at = (pred: (o: Op) => boolean, what: string) => { const i = ops.findIndex(pred); assert.ok(i >= 0, what); return i; };
  const blanket = at(o => o.name === "moveTo" && o.nums[0] === x0 - 13, "manta");
  const fender = at(o => o.name === "moveTo" && o.nums[0] === x0 - 8, "aba");
  const girth = at(o => o.width === 3.4 && o.name === "quadraticCurveTo", "cilha");
  const seat = at(o => o.name === "moveTo" && o.nums[0] === x0 - 11 && Math.abs(o.nums[1]! - (top + 2.5)) < 1e-9, "assento");
  const stirrup = at(o => o.stroke === IRON && o.name === "stroke", "estribo");
  assert.ok(blanket < fender && fender < girth && girth < seat && seat < stirrup, [blanket, fender, girth, seat, stirrup].join(" < "));
});

test("a sela desfaz o que mudou no pincel (traço tracejado, ponta da linha) para não vazar no resto da montaria", () => {
  const ops = record(QUADRUPED_MOUNTS.warhorse.body.torso);
  assert.equal(ops[0]!.name, "save"); assert.equal(ops.at(-1)!.name, "restore");
  const dashes = ops.filter(o => o.name === "setLineDash");
  assert.ok(dashes.length >= 3 && dashes.length % 2 === 0, "cada tracejado é desligado depois");
});
