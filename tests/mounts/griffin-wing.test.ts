import test from "node:test";
import assert from "node:assert/strict";
import { drawDarkGriffinBehind } from "../../src/render/creatures/mounts/darkGriffin.ts";
import { PALETTES } from "../../src/render/creatures/mounts/geometry.ts";

/**
 * A asa do Grifo Sombrio de lado (ADR 0152): três camadas de penas (secundárias, primárias em leque, coberteiras em duas fileiras) mais a álula, as de fora mais longas
 * e sobrepostas, não tiras soltas. Os testes medem posição, ângulo, tamanho e largura de cada pena gravadas no desenho.
 */
interface Feather { x: number; y: number; ang: number; len: number; width: number }
function wings(time: number): { far: Feather[]; near: Feather[] } {
  const out: Feather[] = []; let at: [number, number] = [0, 0], cur: Feather | undefined;
  const ctx = new Proxy({}, {
    get: (_o, name: string) => (...a: number[]) => {
      if (name === "translate") at = [a[0]!, a[1]!];
      else if (name === "rotate") cur = { x: at[0], y: at[1], ang: a[0]!, len: NaN, width: NaN };
      else if (name === "createLinearGradient" && a[0] === 0 && a[1] === 0 && a[3] === 0 && cur) { cur.len = a[2]!; out.push(cur); }
      else if (name === "moveTo" && a[0] === 0 && cur && Number.isNaN(cur.width) && out.at(-1) === cur) cur.width = -a[1]! / .4;
      return name.startsWith("create") ? { addColorStop() {} } : undefined;
    },
    set: () => true,
  });
  drawDarkGriffinBehind(ctx as unknown as CanvasRenderingContext2D, PALETTES["dark-griffin"], time);
  // as 54 primeiras penas são as das duas asas; as que vêm depois são a crista e a gola da cabeça (ADR 0157), testadas em griffin-head.test.ts
  return { far: out.slice(0, 27), near: out.slice(27, 54) };
}
const layers = (w: Feather[]) => ({ secondary: w.slice(0, 6), primary: w.slice(6, 13), coverts0: w.slice(13, 19), coverts1: w.slice(19, 24), alula: w.slice(24) });
const tip = (f: Feather): [number, number] => [f.x + Math.cos(f.ang) * f.len, f.y + Math.sin(f.ang) * f.len];
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

test("cada asa tem 27 penas: 6 secundárias, 7 primárias, duas fileiras de coberteiras (6 e 5) e 3 da álula", () => {
  const w = wings(1.3);
  assert.equal(w.far.length, 27); assert.equal(w.near.length, 27);
  for (const f of [...w.far, ...w.near]) assert.ok(f.len > 0 && f.width > 0 && Number.isFinite(f.ang), JSON.stringify(f));
});

test("as primárias abrem em leque (cada uma mais caída que a anterior), as de fora são as mais longas e todas apontam para trás e para cima", () => {
  const { primary } = layers(wings(1.3).near);
  for (let i = 1; i < primary.length; i++) assert.ok(primary[i]!.ang < primary[i - 1]!.ang, `leque ${i}`);
  const span = primary[0]!.ang - primary.at(-1)!.ang;
  assert.ok(span > .5 && span < 1.1, `abertura do leque ${span}`);
  assert.equal(Math.max(...primary.map(f => f.len)), primary[0]!.len, "a de fora é a mais longa");
  assert.ok(primary[0]!.len - primary.at(-1)!.len > 6, "a de dentro é bem mais curta");
  assert.ok(primary.every(f => Math.cos(f.ang) < 0 && Math.sin(f.ang) < 0), "para trás e para cima");
});

test("as secundárias do antebraço são mais curtas que as primárias, saem para trás e descem a partir do pulso", () => {
  const { secondary, primary } = layers(wings(1.3).near);
  assert.ok(Math.max(...secondary.map(f => f.len)) < Math.min(...primary.map(f => f.len)));
  for (let i = 1; i < secondary.length; i++) { assert.ok(secondary[i]!.len < secondary[i - 1]!.len, `encurta ${i}`); assert.ok(secondary[i]!.y > secondary[i - 1]!.y, `desce ${i}`); }
  assert.ok(secondary.every(f => Math.cos(f.ang) < -.9), "quase retas para trás");
});

test("as penas se sobrepõem: pontas vizinhas das primárias e das secundárias ficam mais perto que a largura de uma pena (não é persiana com frestas)", () => {
  const { primary, secondary } = layers(wings(1.3).near);
  for (const row of [primary, secondary]) for (let i = 1; i < row.length; i++) {
    const [ax, ay] = tip(row[i - 1]!), [bx, by] = tip(row[i]!);
    assert.ok(Math.hypot(ax - bx, ay - by) < row[i]!.width, `pontas ${i}: ${Math.hypot(ax - bx, ay - by).toFixed(1)} < ${row[i]!.width}`);
  }
});

test("as coberteiras são duas fileiras: a de cima é menor e fica mais alta, e ambas cobrem só a base (curtas diante das primárias)", () => {
  const { coverts0, coverts1, primary } = layers(wings(1.3).near);
  assert.ok(mean(coverts0.map(f => f.len)) > mean(coverts1.map(f => f.len)) + 1.5, "fileira de cima menor");
  assert.ok(mean(coverts1.map(f => f.y)) < mean(coverts0.map(f => f.y)) - 1.5, "fileira de cima mais alta");
  assert.ok(Math.max(...coverts0.map(f => f.len)) < Math.min(...primary.map(f => f.len)) - 8, "curtas diante das primárias");
  for (const row of [coverts0, coverts1]) for (let i = 1; i < row.length; i++) {
    const [ax, ay] = tip(row[i - 1]!), [bx, by] = tip(row[i]!);
    assert.ok(row[i]!.width >= 6 && Math.hypot(ax - bx, ay - by) < row[i]!.width, `coberteiras ${i} sobrepostas`);
  }
});

test("a álula do pulso aponta para a frente, e a asa distante é a mesma asa deslocada para trás e para cima", () => {
  const w = wings(1.3), { alula } = layers(w.near);
  assert.ok(alula.every(f => Math.cos(f.ang) > 0), "para a frente");
  for (let i = 0; i < 27; i++) {
    assert.ok(Math.abs(w.far[i]!.x - (w.near[i]!.x - 9)) < 1e-9 && Math.abs(w.far[i]!.y - (w.near[i]!.y - 4)) < 1e-9, `deslocamento ${i}`);
    assert.ok(Math.abs(w.far[i]!.ang - w.near[i]!.ang) < 1e-9 && w.far[i]!.len === w.near[i]!.len, `mesma pena ${i}`);
  }
});

test("a asa bate com o tempo: as primárias e as secundárias mudam de ângulo, o pulso sobe e desce só no y e a raiz dos coberteiros acompanha o braço", () => {
  const still = layers(wings(0).near), flap = layers(wings(.56).near);
  for (const key of ["primary", "secondary"] as const) for (let i = 0; i < still[key].length; i++) assert.ok(Math.abs(still[key][i]!.ang - flap[key][i]!.ang) > .02, `${key} ${i}`);
  // a batida em t = .56 é sen(1,568) * 3 ≈ 3, e o pulso se move a metade disso
  const dy = flap.alula[0]!.y - still.alula[0]!.y, dx = flap.alula[0]!.x - still.alula[0]!.x;
  assert.ok(Math.abs(dy - 1.5) < .01 && Math.abs(dx) < 1e-9, `pulso ${dx}, ${dy}`);
  assert.ok(flap.alula.every((f, i) => Math.abs(f.ang - still.alula[i]!.ang) < 1e-9), "a álula não gira");
  assert.ok(flap.coverts0.every((f, i) => Math.abs(f.ang - still.coverts0[i]!.ang) < 1e-9), "as coberteiras não giram");
});
