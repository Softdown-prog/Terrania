import test from "node:test";
import assert from "node:assert/strict";
import { drawLeg, legOutline, legPose, LEG_OUTLINE_FADE, type FootKind, type LegSpec } from "../../src/render/creatures/shared/anatomy/limbs.ts";
import { EDGE } from "../../src/render/creatures/shared/anatomy/palette.ts";
import { PALETTES } from "../../src/render/creatures/mounts/geometry.ts";

/**
 * A perna numa peça só (ADR 0151): a silhueta segue os ossos e as larguras, o contorno some dentro do tronco (sem riscar a barriga), o casco aponta para a frente com
 * coroa de pelo e a pata tem três dedos com garras. Mede a geometria e as camadas, não a beleza.
 */
const leg = (foot: FootKind, over: Partial<LegSpec> = {}): LegSpec => ({ hipX: 0, hipY: -30, upper: 15, lower: 15, widthTop: 8, widthKnee: 5, widthAnkle: 3, front: true, far: false, foot, stride: 6, lift: 5, ...over });
interface Op { name: string; nums: number[]; stroke: unknown; fill: unknown; width: number }
interface Grad { kind: string; at: number[]; stops: Array<[number, string]> }
function record(spec: LegSpec, phase: number): Op[] {
  const ops: Op[] = [], st = { stroke: "" as unknown, fill: "" as unknown, width: 1 };
  const ctx = new Proxy({}, {
    get: (_o, name: string) => (...a: unknown[]) => {
      ops.push({ name, nums: a.filter((x): x is number => typeof x === "number"), ...st });
      if (name.startsWith("create")) { const g: Grad = { kind: name, at: a as number[], stops: [] }; return Object.assign(g, { addColorStop: (o: number, c: string) => { g.stops.push([o, c]); } }); }
      return undefined;
    },
    set: (_o, name: string, v: unknown) => { if (name === "strokeStyle") st.stroke = v; if (name === "fillStyle") st.fill = v; if (name === "lineWidth") st.width = v as number; return true; },
  });
  drawLeg(ctx as unknown as CanvasRenderingContext2D, PALETTES.warhorse, spec, legPose(spec, phase));
  return ops;
}
const near = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!) < 1e-9;

test("a silhueta passa pelo quadril, pelo joelho e pelo tornozelo com a largura de cada um, em qualquer ponto da passada", () => {
  for (const front of [true, false]) for (let k = 0; k < 12; k++) {
    const s = leg("hoof", { front }), pose = legPose(s, k * Math.PI / 6), o = legOutline(s, pose);
    const across = (i: number) => Math.hypot(o.front[i]![0] - o.back[i]![0], o.front[i]![1] - o.back[i]![1]);
    assert.ok(Math.abs(across(0) - s.widthTop) < 1e-9 && Math.abs(across(2) - s.widthKnee) < 1e-9 && Math.abs(across(4) - s.widthAnkle) < 1e-9, `larguras ${front} ${k}`);
    const mid = (i: number) => [(o.front[i]![0] + o.back[i]![0]) / 2, (o.front[i]![1] + o.back[i]![1]) / 2];
    assert.ok(near(mid(0), [s.hipX, s.hipY]) && near(mid(2), pose.knee) && near(mid(4), [pose.foot[0], pose.foot[1] - 2.2]), `eixo nos ossos ${front} ${k}`);
    // a coxa e a canela ficam um pouco cheias no meio: o ponto de controle sai além da reta entre as larguras das pontas
    assert.ok(Math.hypot(o.front[1]![0] - o.back[1]![0], o.front[1]![1] - o.back[1]![1]) > (s.widthTop + s.widthKnee) / 2, "coxa cheia");
  }
});

test("dentro do tronco a perna não tem contorno firme: o traço começa transparente no quadril e só fica escuro a partir do meio da coxa", () => {
  for (const foot of ["hoof", "cloven", "paw"] as const) for (const phase of [0, 1.1, 2.6, 4]) {
    const s = leg(foot), pose = legPose(s, phase), ops = record(s, phase);
    const fadeY = s.hipY + (pose.knee[1] - s.hipY) * LEG_OUTLINE_FADE;
    let path: number[][] = [];
    for (const o of ops) {
      if (o.name === "beginPath") path = [];
      else if (/To$/.test(o.name)) for (let i = 0; i + 1 < o.nums.length; i += 2) path.push([o.nums[i]!, o.nums[i + 1]!]);
      else if (o.name === "stroke" && o.stroke === EDGE) assert.ok(path.every(([, y]) => y! > fadeY), `${foot} ${phase}: traço escuro dentro do tronco`);
    }
    const sides = ops.filter(o => o.name === "stroke" && typeof o.stroke === "object" && (o.stroke as Grad).stops.some(([, c]) => /rgba\(.*,\s*0\)$/.test(c)));
    assert.equal(sides.length, 2, `${foot} ${phase}: os dois lados da perna`);
    const g = sides[0]!.stroke as Grad;
    assert.ok(near(g.at.slice(0, 2), [s.hipX, s.hipY]), "o sumiço começa no quadril");
    assert.ok(near(g.at.slice(2, 4), [s.hipX + (pose.knee[0] - s.hipX) * LEG_OUTLINE_FADE, fadeY]), "e termina no meio da coxa");
    assert.ok(LEG_OUTLINE_FADE >= .3 && LEG_OUTLINE_FADE <= .7, "nem riscando o tronco, nem apagando a coxa");
    assert.deepEqual(g.stops.map(([o]) => o), [0, 1]); assert.equal(g.stops[1]![1], EDGE);
  }
});

test("a perna é preenchida de uma vez, sem a bola do joelho nem emenda entre os ossos", () => {
  const s = leg("hoof"), pose = legPose(s, 1.1), ops = record(s, 1.1);
  const linearFills = ops.filter(o => o.name === "fill" && typeof o.fill === "object" && (o.fill as Grad).kind === "createLinearGradient");
  assert.equal(linearFills.length, 2, "a perna inteira e o casco");
  assert.ok(!ops.some(o => o.name === "ellipse" && near(o.nums.slice(0, 2), pose.knee)), "nenhuma bola desenhada sobre o joelho");
});

/** Os pontos dos caminhos preenchidos depois do contorno da perna (o pé). */
function footPoints(ops: Op[]): number[][] {
  const start = ops.map(o => o.name).lastIndexOf("ellipse"), pts: number[][] = [];
  for (const o of ops.slice(start + 1)) if (/^(moveTo|lineTo|quadraticCurveTo)$/.test(o.name)) pts.push([o.nums.at(-2)!, o.nums.at(-1)!]);
  return pts;
}

test("o casco aponta para a frente (a pinça arredondada fica do lado para onde o bicho olha) e tem a coroa de pelo por cima", () => {
  for (const foot of ["hoof", "cloven"] as const) {
    const s = leg(foot), pose = legPose(s, 0), ops = record(s, 0), xs = footPoints(ops).map(([x]) => x! - pose.foot[0]);
    assert.ok(Math.max(...xs) > -Math.min(...xs), `${foot}: frente maior que trás`);
    const crown = ops.filter(o => o.name === "stroke" && o.width === 1.3);
    assert.equal(crown.length, 1, `${foot}: coroa`);
    const toes = ops.filter(o => o.name === "closePath").length;
    assert.equal(toes, foot === "cloven" ? 3 : 2, `${foot}: perna + ${foot === "cloven" ? "duas unhas" : "um casco"}`);
  }
});

test("a pata tem três dedos apoiados no chão, cada um com sua garra clara", () => {
  for (const far of [false, true]) {
    const s = leg("paw", { far }), pose = legPose(s, 0), ops = record(s, 0);
    const toes = ops.filter(o => o.name === "quadraticCurveTo" && Math.abs(o.nums[3]! - (pose.foot[1] + .5)) < 1e-9);
    assert.equal(toes.length, 3, `dedos (${far})`);
    const claws = ops.filter(o => o.name === "stroke" && (o.stroke === "#e8dfc6" || o.stroke === "#a89f88"));
    assert.equal(claws.length, 3, `garras (${far})`);
    assert.ok(claws.every(c => c.stroke === (far ? "#a89f88" : "#e8dfc6")), "do lado distante as garras ficam na sombra");
  }
});
