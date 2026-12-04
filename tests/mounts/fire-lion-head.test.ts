import test from "node:test";
import assert from "node:assert/strict";
import { drawFireLionBehind } from "../../src/render/creatures/mounts/fireLion.ts";

/**
 * A cabeça do Leão de Fogo (ADR 0155): de perfil, olhando para a frente (antes era um círculo visto de frente, com dois olhos, colado num corpo de lado): duas orelhas
 * redondas, testa, focinho que desce até o nariz, boca fechada com uma presa à mostra, três bigodes, um só olho de brasa com sobrancelha brava, tufos de fogo na bochecha
 * e no queixo, e a juba em chamas com ponta curva em volta de um miolo escuro.
 */
interface Op { name: string; nums: number[]; fill: string; width: number }
const PALETTE = { base: "#d98a2b", dark: "#7a3a14", light: "#f2b94f", accent: "#ff7a1c", tack: "#774c36" };
function record(time: number): Op[] {
  const ops: Op[] = [], st = { fill: "", width: 1 };
  const ctx = new Proxy({}, {
    get: (_o, name: string) => (...a: unknown[]) => { ops.push({ name, nums: a.filter((x): x is number => typeof x === "number"), fill: st.fill, width: st.width }); return name.startsWith("create") ? { addColorStop() {} } : undefined; },
    set: (_o, name: string, v: unknown) => { if (name === "fillStyle" && typeof v === "string") st.fill = v; if (name === "lineWidth") st.width = v as number; return true; },
  });
  drawFireLionBehind(ctx as unknown as CanvasRenderingContext2D, PALETTE, time);
  return ops;
}
const A = record(1), B = record(1 + Math.PI / 4), C = record(.2);
const ellipses = (o: Op[]) => o.filter(x => x.name === "ellipse").map(x => x.nums);
const near = (a: number, b: number, e = .01) => Math.abs(a - b) < e;

test("é um rosto de perfil: um só olho de brasa (íris dourada com pupila em fenda) e duas orelhas redondas no alto da nuca", () => {
  const e = ellipses(A);
  assert.equal(e.filter(n => n[2] === 2.9 && n[3] === 1.7).length, 1, "um olho");
  assert.equal(e.filter(n => n[2] === .65 && n[3] === 1.6).length, 1, "uma pupila em fenda");
  const ears = e.filter(n => near(n[2]!, 3.7) && near(n[3]!, 4.1));
  assert.equal(ears.length, 2);
  assert.ok(ears.every(n => n[1]! < -50 && n[0]! > 14 && n[0]! < 22), "orelhas no alto da nuca");
  assert.ok(ears[0]![0]! < ears[1]![0]!, "uma atrás da outra");
});

test("o focinho desce até um nariz escuro na ponta, com boca fechada, uma presa e três bigodes que saem para a frente", () => {
  const skull = A.slice(A.findIndex(o => o.name === "moveTo" && o.nums[0] === 13 && o.nums[1] === -47)).filter(o => o.name === "bezierCurveTo").slice(0, 3).map(o => [o.nums[4]!, o.nums[5]!]);
  assert.ok(skull[0]![0] > 28 && skull[1]![0] > 38 && skull[2]![0] > 38 && skull[1]![1] > skull[0]![1] && skull[2]![1] > skull[1]![1], `contorno da testa à ponta do focinho ${JSON.stringify(skull)}`);
  const nose = A.findIndex(o => o.name === "moveTo" && o.nums[0] === 38 && o.nums[1] === -44.4);
  assert.ok(nose > 0, "nariz");
  const fang = A.filter(o => o.name === "moveTo" && o.nums[0] === 32.6 && o.nums[1] === -36.1);
  assert.equal(fang.length, 1);
  assert.ok(A[A.indexOf(fang[0]!) + 1]!.nums[1]! > -34, "a presa desce da boca");
  const whiskers = A.filter(o => o.name === "quadraticCurveTo" && o.nums.length === 4 && o.nums[2]! > 46);
  assert.equal(whiskers.length, 3);
  assert.ok(whiskers.every((w, i) => i === 0 || w.nums[3]! > whiskers[i - 1]!.nums[3]!), "abertos em leque, de cima para baixo");
});

test("a sobrancelha brava desce em direção ao nariz e fica acima do olho", () => {
  const i = A.findIndex(o => o.name === "moveTo" && o.nums[0] === 22.4 && o.nums[1] === -49.4), q = A[i + 1]!;
  assert.equal(q.name, "quadraticCurveTo");
  assert.ok(q.nums[3]! > -49.4 + 1.5, "a ponta da frente é mais baixa que a de trás");
  assert.equal(A.slice(i, i + 3).find(o => o.name === "stroke")?.width, 2.6, "traço grosso");
  const rot = A.findIndex(o => o.name === "rotate" && o.nums[0] === .3);
  assert.ok(rot > i && A[rot - 1]!.name === "translate" && A[rot - 1]!.nums[1]! > -49.4 + 1.5, "o olho fica abaixo da sobrancelha e inclinado para o nariz");
});

test("seis tufos de fogo caem da bochecha e do queixo e balançam com o tempo", () => {
  const tufts = (o: Op[]) => o.filter(x => x.name === "moveTo" && x.nums[1] === -32.6);
  assert.equal(tufts(A).length, 6);
  const tipY = (o: Op[]) => tufts(o).map(t => o[o.indexOf(t) + 1]!.nums[3]!);
  assert.ok(tipY(A).some((y, i) => Math.abs(y - tipY(B)[i]!) > .3), "balançam");
  assert.ok(Math.max(...tipY(A)) - Math.min(...tipY(A)) > 3, "comprimentos variados");
});

test("a juba tem 44 chamas de ponta curva (duas camadas de 22) em volta de um miolo escuro, e as pontas mexem com o tempo", () => {
  const flames = (o: Op[]) => o.filter(x => x.name === "moveTo" && (x.nums[1] === -3.4 || x.nums[1] === -2.4));
  assert.equal(flames(A).length, 44);
  const tips = (o: Op[]) => flames(o).map(f => o[o.indexOf(f) + 1]!.nums[3]!);
  assert.ok(new Set(tips(A).map(t => t.toFixed(2))).size > 15, "cada chama com sua curva");
  assert.ok(tips(A).some((t, i) => Math.abs(t - tips(C)[i]!) > .3), "mexem com o tempo");
  assert.ok(A.some(o => o.name === "createRadialGradient" && o.nums[0] === 18 && o.nums[1] === -41 && o.nums[5] === 14), "miolo da juba");
  assert.ok(ellipses(A).some(n => n[0] === 18 && n[1] === -41 && n[2] === 13 && n[3] === 13.4), "o miolo é pintado");
  assert.ok(A.filter(o => o.name === "bezierCurveTo" || o.name === "quadraticCurveTo").length >= 120, "curvas");
});
