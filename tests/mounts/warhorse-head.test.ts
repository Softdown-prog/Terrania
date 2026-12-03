import test from "node:test";
import assert from "node:assert/strict";
import { drawWarhorseBehind } from "../../src/render/creatures/mounts/warhorse.ts";
import { drawSilverUnicornBehind } from "../../src/render/creatures/mounts/silverUnicorn.ts";
import { EDGE } from "../../src/render/creatures/mounts/geometry.ts";

/**
 * O arreio e o rosto do Cavalo de Batalha (ADR 0162): a correia da cabeçada atravessava o olho; agora a cabeçada desce atrás dele até o freio, a testeira passa acima, a
 * focinheira dá uma volta no focinho, e há argola do freio e fivelas douradas. O rosto ganha osso da mandíbula e asa da narina (isso vale também para o Unicórnio,
 * que usa a mesma cabeça mas não leva arreio). Tudo no quadro da cabeça (translate 27,-58).
 */
interface Op { name: string; nums: number[]; fill: string; stroke: string; width: number; ox: number; oy: number }
const PALETTE = { base: "#8a5a3a", dark: "#4a2e1c", light: "#c28b60", accent: "#8fb0c8", tack: "#a8602a" };
function record(draw: (c: CanvasRenderingContext2D) => void): Op[] {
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
  draw(ctx as unknown as CanvasRenderingContext2D);
  return ops;
}
const H = record(c => drawWarhorseBehind(c, PALETTE, 1));
const U = record(c => drawSilverUnicornBehind(c, PALETTE, 1));
const near = (a: number, b: number, e = .01) => Math.abs(a - b) < e;
const after = (o: Op[], p: Op, n = 1) => o[o.indexOf(p) + n]!;
const moves = (o: Op[], x: number, y: number) => o.filter(p => p.name === "moveTo" && near(p.nums[0]!, x) && near(p.nums[1]!, y));
const EYE = { x: 3.6, y: 3.6, rx: 2.8, ry: 2.4 };

/** Pontos da curva da cabeçada (cúbica de (0,-1.6) com controles (-2,3), (-1,9) e fim (5,12.6)). */
function cheek(): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40, u = 1 - t; pts.push([u ** 3 * 0 + 3 * u * u * t * -2 + 3 * u * t * t * -1 + t ** 3 * 5, u ** 3 * -1.6 + 3 * u * u * t * 3 + 3 * u * t * t * 9 + t ** 3 * 12.6]); }
  return pts;
}

test("a cabeçada desce atrás do olho e nunca passa por cima dele (o defeito de antes), indo até o canto da boca", () => {
  const start = moves(H, 0, -1.6)[0]!, bez = after(H, start);
  assert.equal(bez.name, "bezierCurveTo");
  assert.deepEqual(bez.nums, [-2, 3, -1, 9, 5, 12.6], "mesma curva que o teste amostra");
  for (const [x, y] of cheek()) {
    const inside = ((x - EYE.x) / (EYE.rx + .8)) ** 2 + ((y - EYE.y) / (EYE.ry + .8)) ** 2 < 1;
    assert.ok(!inside, `a correia passa por cima do olho em (${x.toFixed(1)}, ${y.toFixed(1)})`);
  }
  assert.ok(cheek().filter(([, y]) => y > 1 && y < 6).every(([x]) => x < EYE.x - EYE.rx), "na altura do olho a correia fica inteira atrás dele");
  const end = after(H, start, 2);
  assert.equal(end.name, "lineTo"); assert.deepEqual(end.nums, [9.4, 15.2], "termina na argola do freio");
});

test("a testeira cruza a testa acima do olho, e a focinheira dá a volta no focinho de cima a baixo", () => {
  const brow = moves(H, .2, -.6)[0]!, q = after(H, brow);
  assert.equal(q.name, "quadraticCurveTo");
  assert.ok(q.nums[1]! < -1.5 && q.nums[3]! > -.6, "arqueada: sobe e desce");
  assert.ok(q.nums[3]! < EYE.y - EYE.ry, "acaba acima do olho");
  const nose = moves(H, 10.6, 2.4)[0]!, l = after(H, nose);
  assert.equal(l.name, "lineTo"); assert.deepEqual(l.nums, [12.4, 16.6]);
  assert.ok(l.nums[1]! - nose.nums[1]! > 12, "da ponte do nariz ao queixo");
  assert.ok(nose.nums[0]! > 10, "perto da ponta do focinho, à frente do olho");
});

test("cada correia é desenhada em duas passadas, contorno escuro por baixo e couro por cima, e as larguras são 1,7 (focinheira), 1,9 (cabeçada) e 1,6 (testeira)", () => {
  for (const [x, y, w] of [[10.6, 2.4, 1.7], [0, -1.6, 1.9], [.2, -.6, 1.6]] as const) {
    const m = moves(H, x, y);
    assert.equal(m.length, 2, `correia em ${x},${y}`);
    assert.ok(m[0]!.stroke === EDGE && near(m[0]!.width, w + 1.5), "contorno");
    assert.ok(m[1]!.stroke === PALETTE.tack && near(m[1]!.width, w), "couro");
  }
});

test("a argola do freio é dourada, em volta do canto da boca, e há duas fivelas douradas (na testeira com a cabeçada e na bochecha)", () => {
  const rings = H.filter(o => o.name === "arc" && near(o.nums[0]!, 9.8) && near(o.nums[1]!, 15.2) && o.nums[2] === 1.5);
  assert.equal(rings.length, 2, "contorno e ouro");
  assert.equal(rings[1]!.stroke, "#d6bb82"); assert.equal(rings[0]!.stroke, EDGE);
  const gold = H.filter(o => o.name === "ellipse" && o.fill === "#d6bb82");
  assert.ok(gold.some(e => near(e.nums[0]!, .3) && near(e.nums[1]!, -.8) && e.nums[2] === 1.3), "fivela de cima");
  assert.ok(gold.some(e => near(e.nums[0]!, -.9) && near(e.nums[1]!, 5.6) && e.nums[3] === 1.3), "fivela da bochecha");
  assert.ok(H.some(o => o.name === "ellipse" && near(o.nums[0]!, -.1) && near(o.nums[1]!, -1.2)), "brilho na fivela de cima");
});

test("o unicórnio usa a mesma cabeça mas não leva arreio: nenhuma correia, nenhuma argola, nenhuma fivela", () => {
  assert.equal(U.filter(o => o.stroke === PALETTE.tack).length, 0);
  assert.equal(U.filter(o => o.name === "arc" && near(o.nums[0]!, 9.8) && near(o.nums[1]!, 15.2)).length, 0);
  assert.equal(U.filter(o => o.name === "ellipse" && o.fill === "#d6bb82").length, 0);
});

test("os dois ganham osso da mandíbula e asa da narina, num traço fino e redondo", () => {
  for (const [name, ops] of [["cavalo", H], ["unicórnio", U]] as const) {
    const jaw = moves(ops, 3.2, 4.8)[0]!, q = after(ops, jaw);
    assert.ok(jaw && q.name === "quadraticCurveTo" && near(q.nums[2]!, 8.4) && near(q.nums[3]!, 12.8), `${name}: osso da mandíbula`);
    assert.ok(near(jaw.width, .8) && jaw.stroke.startsWith("rgba"), `${name}: traço fino`);
    const wing = moves(ops, 16, 9.4)[0]!, w = after(ops, wing);
    assert.ok(wing && w.name === "quadraticCurveTo" && near(w.nums[2]!, 19.8) && near(w.nums[3]!, 10.2), `${name}: asa da narina`);
    assert.ok(w.nums[1]! < wing.nums[1]!, `${name}: a asa sobe antes de cair`);
  }
});
