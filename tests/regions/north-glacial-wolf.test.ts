import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { CREATURE_CATALOG } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS } from "../../src/monsters/behavior.ts";
import { glacialWolf } from "../../src/monsters/north/wolves/glacial-wolf.ts";
import { drawGlacialWolf, frostBreath, SPINE_COUNT, GLACIAL_WOLF_BODY, CREATURE_PALETTE } from "../../src/render/creatures/north/wolves/glacialWolf.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING, mirrored } from "../../src/render/creatures/shared/facing.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Lobo de Cristal Glacial redesenhado (ADR 0197): a ficha e o jeito de andar não mudam, só o desenho. */
type Pose = { moving?: number; wound?: number; bite?: number; phase?: number };
const sig = (m: Pose, time = 1): string => { const r = new Recorder(); drawGlacialWolf(r.ctx, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics().signature; };
const record = (m: Pose, time = 1): Array<{ name: string; args: unknown[] }> => {
  const calls: Array<{ name: string; args: unknown[] }> = [];
  const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { calls.push({ name, args }); return undefined; }, set: (_t, name: string, value: unknown) => { calls.push({ name: "set:" + name, args: [value] }); return true; } });
  drawGlacialWolf(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 0, moving: m.moving ?? 0, bite: m.bite ?? 0, wound: m.wound ?? 0 });
  return calls;
};
const near = (a: unknown, b: number): boolean => typeof a === "number" && Math.abs(a - b) < 1e-6;
const ellipses = (m: Pose, time = 1): Array<{ x: number; y: number; rx: number; ry: number }> =>
  record(m, time).filter(c => c.name === "ellipse").map(c => ({ x: c.args[0] as number, y: c.args[1] as number, rx: c.args[2] as number, ry: c.args[3] as number }));

test("a ficha e o jeito de andar continuam os mesmos (só o desenho muda)", () => {
  assert.equal(glacialWolf.name, "Lobo de Cristal Glacial"); assert.equal(glacialWolf.maxHp, 140); assert.equal(glacialWolf.contactDamage, 25); assert.equal(glacialWolf.experience, 110);
  assert.equal(glacialWolf.special, "frost-bite");
  assert.deepEqual(glacialWolf.loot.map(l => l.item), ["Presa Afiada", "Couro Ártico"]);
  assert.deepEqual(SPECIES_BEHAVIORS["glacial-wolf"], { gait: "gallop", pursuit: "rush", cadence: 1.92, weave: 0.12 });
  assert.equal(CREATURE_CATALOG["glacial-wolf"], glacialWolf);
});

test("o desenho: olha para a direita (sem espelhar ao desenhar) e é registrado", () => {
  assert.equal(NATURAL_FACING["glacial-wolf"], 1);
  assert.equal(mirrored({ kind: "glacial-wolf", hp: 1, facing: -1 }), true); assert.equal(mirrored({ kind: "glacial-wolf", hp: 1, facing: 1 }), false);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "glacial-wolf", hp: 140, id: "w", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 100);
  assert.ok(existsSync("src/render/creatures/north/wolves/glacialWolf.ts"));
  assert.ok(!record({}).some(c => c.name === "scale"), "nunca espelha: o espelho é da tabela de lados");
});

test("o corpo é de lobo grande: ombro mais alto que a garupa, patas de almofada e as de trás mais grossas", () => {
  assert.ok(GLACIAL_WOLF_BODY.torso.withers < GLACIAL_WOLF_BODY.torso.croup, "ombro mais alto (y negativo: para cima)");
  assert.equal(GLACIAL_WOLF_BODY.frontLeg.foot, "paw"); assert.equal(GLACIAL_WOLF_BODY.rearLeg.foot, "paw");
  assert.ok(GLACIAL_WOLF_BODY.rearLeg.widthTop > GLACIAL_WOLF_BODY.frontLeg.widthTop);
  assert.ok(GLACIAL_WOLF_BODY.torso.front - GLACIAL_WOLF_BODY.torso.rear >= 42, "tronco comprido, maior que o lobo comum (42)");
});

test("o sopro de geada vai de 0 a 1 com o golpe, limitado nas pontas", () => {
  assert.equal(frostBreath(0), 0); assert.equal(frostBreath(.4), .4); assert.equal(frostBreath(1), 1);
  assert.equal(frostBreath(3), 1); assert.equal(frostBreath(-2), 0);
});

test("onze lascas de gelo: oito no dorso, uma na ponta da cauda e uma em cada orelha (duas)", () => {
  assert.equal(SPINE_COUNT, 8);
  const accentFills = record({}, 1).filter(c => c.name === "set:fillStyle" && String(c.args[0]).startsWith("rgba(127,224,255,")).length;
  assert.equal(accentFills, SPINE_COUNT + 1 + 2);
});

test("o brilho das lascas oscila com o tempo e a olho acende no golpe", () => {
  assert.notEqual(sig({ moving: 0 }, 1), sig({ moving: 0 }, 1.7), "as lascas e o olho pulsam");
  const eyeGlow = (bite: number, time: number): number => { const g = Math.max(0, Math.min(1, .55 + Math.sin(time * 2.4 + .3 * 6) * .15 + bite * .3)); return 4.2 + g * 1.6; };
  for (const bite of [0, 1]) assert.ok(ellipses({ bite }, 1).some(e => near(e.x, 33.6) && near(e.y, -35.2) && near(e.rx, eyeGlow(bite, 1))), `halo do olho no golpe ${bite}`);
  assert.ok(eyeGlow(1, 1) > eyeGlow(0, 1) + .4);
});

test("o desenho muda com a passada, a mordida e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }), "andando as patas e a cauda mexem");
  assert.notEqual(sig({ moving: 1, phase: 0 }), sig({ moving: 1, phase: 1.5 }), "a passada avança");
  assert.notEqual(sig({ bite: 0 }), sig({ bite: 1 }), "a boca abre");
  assert.equal(sig({ wound: 0 }), sig({ wound: .35 }));
  assert.notEqual(sig({ wound: .36 }), sig({ wound: 0 }));
  assert.notEqual(sig({ wound: .9 }), sig({ wound: .5 }));
});

test("na mordida a mandíbula gira 0,5, os dentes crescem e a língua aparece", () => {
  const jaw = (bite: number): number | undefined => record({ bite }).find(c => c.name === "rotate")?.args[0] as number | undefined;
  assert.ok(near(jaw(1), .5) && near(jaw(0), 0));
  const upperTooth = (bite: number): number => record({ bite }).filter(c => c.name === "lineTo" && near(c.args[0], 41.4)).map(c => c.args[1] as number).find(y => y > -29.2 + 1)!;
  assert.ok(near(upperTooth(0), -29.3 + 3.4) && near(upperTooth(1), -29.3 + 3.4 + 1.2), "presa de cima");
  const tongue = (bite: number) => ellipses({ bite }).find(e => near(e.x, 8.4) && near(e.rx, 5.4));
  assert.equal(tongue(0), undefined);
  assert.ok(tongue(1) && near(tongue(1)!.y, 1.6) && near(tongue(1)!.ry, 2));
});

test("o sopro de geada: sete nuvens só no golpe (acima de 2 %), que crescem com ele", () => {
  const n = (bite: number): number => ellipses({ bite }).length;
  assert.equal(n(.02), n(0), "golpe de 2 % ainda não solta geada");
  assert.equal(n(.03) - n(0), 7, "sete nuvens");
  assert.equal(n(1) - n(.03), 1, "no golpe cheio só a língua se soma");
  const widest = (bite: number): number => Math.max(...ellipses({ bite }).filter(e => e.x > 46).map(e => e.rx));
  assert.ok(widest(1) > widest(.1) + .5, "a nuvem cresce com o golpe");
  assert.ok(ellipses({ bite: 1 }).filter(e => e.x > 46).length >= 7);
});

test("a cauda balança com a passada e com o tempo: a ponta sobe 1 ponto correndo e oscila 4 com a fase e 1,1 com o relógio", () => {
  const tailTip = (moving: number, phase: number, time: number): number => record({ moving, phase }, time).filter(c => c.name === "quadraticCurveTo" && near(c.args[2], -38)).map(c => c.args[3] as number)[0]!;
  const expected = (moving: number, phase: number, time: number): number => -17 - moving * 5 * .2 + Math.sin(phase * 1.2) * 4 * moving + Math.sin(time * 1.4) * 1.1;
  for (const [moving, phase, time] of [[0, 0, 1], [1, 0, 1], [1, 2, 1], [1, 2, 3], [.5, 1, 2]] as const) assert.ok(near(tailTip(moving, phase, time), expected(moving, phase, time)), `ponta da cauda (${moving}, ${phase}, ${time})`);
});

test("o peito respira (o tronco sobe e desce 0,3 do balanço) e o brilho de cada lasca segue a própria fase", () => {
  const breath = (time: number): number => Math.sin(time * 1.9 + .3 * 5) * .45 * .3;
  for (const time of [1, 2.4]) assert.ok(record({}, time).some(c => c.name === "translate" && near(c.args[0], 0) && near(c.args[1], breath(time))), `respiração em ${time}`);
  const alphas = (time: number): number[] => record({}, time).filter(c => c.name === "set:fillStyle" && String(c.args[0]).startsWith("rgba(127,224,255,")).map(c => Number(String(c.args[0]).split(",")[3]!.replace(")", "")));
  for (const time of [1, 2.2]) {
    const got = alphas(time);
    for (let i = 0; i < SPINE_COUNT; i++) { const g = (Math.sin(time * 1.3 + i * .9 + .3 * 4) + 1) / 2; const want = Math.round((.55 + g * .6 * .4) * 1000) / 1000; assert.ok(got.some(a => near(a, want)), `lasca ${i} no tempo ${time}: alfa ${want}`); }
  }
});

test("as cicatrizes crescem: três riscos acima de 35 % de ferimento, cinco acima de 60 %", () => {
  const strokes = (wound: number): number => record({ wound }).filter(c => c.name === "stroke").length;
  assert.equal(strokes(.36) - strokes(.3), 3); assert.equal(strokes(.61) - strokes(.6), 2);
});

test("o pelo é azul-aço de peito claro, as lascas são azul-gelo e o olho é quase branco", () => {
  const rgb = (hex: string): [number, number, number] => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
  const lum = (hex: string): number => { const [r, g, b] = rgb(hex); return r * .299 + g * .587 + b * .114; };
  const [r, , b] = rgb(CREATURE_PALETTE.base);
  assert.ok(b > r + 40, "azulado");
  assert.ok(lum(CREATURE_PALETTE.light) > 200 && lum(CREATURE_PALETTE.dark) < 70);
  const [ar, , ab] = rgb(CREATURE_PALETTE.accent);
  assert.ok(ab > 220 && ab > ar + 80, "azul-gelo");
  assert.ok(lum(CREATURE_PALETTE.eye) > 230, "olho quase branco");
});

test("o desenho usa a mesma vida cheia da ficha para medir o ferimento e a sombra do bicho", () => {
  const src = readFileSync("src/render/creatures/north/wolves/glacialWolf.ts", "utf8");
  assert.match(src, new RegExp(`const MAX_HP = ${glacialWolf.maxHp};`));
  assert.match(src, /creatureMotion\(actor, "glacial-wolf", MAX_HP\)/);
  assert.match(src, /drawGlacialWolf\(surface, colors, t, motion\), 23\)/, "sombra de raio 23");
});
