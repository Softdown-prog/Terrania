import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { CREATURE_CATALOG } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS } from "../../src/monsters/behavior.ts";
import { tundraMammoth } from "../../src/monsters/north/mammoths/tundra-mammoth.ts";
import { drawTundraMammoth, legLift, stompRaise, BODY_SCALE, CREATURE_PALETTE } from "../../src/render/creatures/north/mammoths/tundraMammoth.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING, mirrored } from "../../src/render/creatures/shared/facing.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Mamute Blindado redesenhado (ADR 0195): a ficha e o jeito de andar não mudam, só o desenho. */
const sig = (draw: (c: CanvasRenderingContext2D) => void): string => { const r = new Recorder(); draw(r.ctx); return r.metrics().signature; };
const pose = (m: { moving?: number; wound?: number; bite?: number; phase?: number }, time = 1): string =>
  sig(c => drawTundraMammoth(c, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }));
const record = (m: { moving?: number; wound?: number; bite?: number; phase?: number }): Array<{ name: string; args: unknown[] }> => {
  const calls: Array<{ name: string; args: unknown[] }> = [];
  const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { calls.push({ name, args }); return undefined; }, set: () => true });
  drawTundraMammoth(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: m.phase ?? 0, moving: m.moving ?? 0, bite: m.bite ?? 0, wound: m.wound ?? 0 });
  return calls;
};

test("a ficha e o jeito de andar continuam os mesmos (só o desenho muda)", () => {
  assert.equal(tundraMammoth.name, "Mamute Blindado da Tundra"); assert.equal(tundraMammoth.maxHp, 450); assert.equal(tundraMammoth.contactDamage, 40); assert.equal(tundraMammoth.experience, 340);
  assert.equal(tundraMammoth.special, "trample"); assert.equal(tundraMammoth.status, "stun");
  assert.deepEqual(SPECIES_BEHAVIORS["tundra-mammoth"], { gait: "stomp", pursuit: "direct", cadence: 0.75, weave: 0.01 });
  assert.equal(CREATURE_CATALOG["tundra-mammoth"], tundraMammoth);
});

test("o desenho: olha para a direita (sem espelhar ao desenhar) e é registrado", () => {
  assert.equal(NATURAL_FACING["tundra-mammoth"], 1);
  assert.equal(mirrored({ kind: "tundra-mammoth", hp: 1, facing: -1 }), true); assert.equal(mirrored({ kind: "tundra-mammoth", hp: 1, facing: 1 }), false);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "tundra-mammoth", hp: 450, id: "m", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 100);
  assert.ok(existsSync("src/render/creatures/north/mammoths/tundraMammoth.ts"));
  const calls = record({});
  assert.equal(calls[0]!.name, "save"); assert.deepEqual(calls[1], { name: "scale", args: [BODY_SCALE, BODY_SCALE] }); assert.equal(BODY_SCALE, .8);
  assert.ok(!calls.some(c => c.name === "scale" && (c.args[0] as number) < 0), "nunca espelha: o espelho é da tabela de lados");
});

test("as quatro patas pisam em fases diferentes, uma de cada vez, e só levantam andando", () => {
  for (let i = 0; i < 4; i++) assert.ok(Math.abs(legLift(1.3, 0, i)) === 0, "parado, nenhuma levanta");
  // com a fase em 0, só a pata de índice 1 está no ponto mais alto; a de índice 3 e a 2 não levantam
  assert.ok(Math.abs(legLift(0, 1, 1) - 1) < 1e-9); assert.ok(legLift(0, 1, 0) < 1e-9 && legLift(0, 1, 2) < 1e-9 && legLift(0, 1, 3) < 1e-9);
  assert.ok(Math.abs(legLift(Math.PI / 2, 1, 0) - 1) < 1e-9, "a seguinte, um quarto de volta depois");
  let ups = 0; for (let t = 0; t < 6.3; t += .01) { const lifted = [0, 1, 2, 3].filter(i => legLift(t, 1, i) > .999).length; ups = Math.max(ups, lifted); }
  assert.equal(ups, 1, "nunca duas no ponto mais alto ao mesmo tempo");
  assert.ok(Math.abs(legLift(Math.PI / 2, .5, 0) - .5) < 1e-9, "proporcional ao quanto anda");
  assert.equal(stompRaise(-1), 0); assert.equal(stompRaise(.4), .4); assert.equal(stompRaise(3), 1);
});

test("o desenho muda com a passada, o pisão e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(pose({ moving: 0 }), pose({ moving: 1 }), "andando as pernas levantam");
  assert.notEqual(pose({ moving: 1 }, 1), pose({ moving: 1 }, 1.4), "o corpo balança");
  assert.notEqual(pose({ bite: 0 }), pose({ bite: 1 }), "a pata se ergue e a cabeça baixa");
  assert.equal(pose({ wound: 0 }), pose({ wound: .35 }));
  assert.notEqual(pose({ wound: .36 }), pose({ wound: 0 }));
  assert.notEqual(pose({ wound: .9 }), pose({ wound: .5 }));
});

test("no pisão a cabeça baixa quatro unidades e avança duas, e a pata da frente de perto sobe seis", () => {
  const trans = (bite: number): Array<[number, number]> => record({ bite }).filter(c => c.name === "translate").map(c => c.args as [number, number]);
  const t0 = trans(0), t1 = trans(1);
  const headIdx = t0.length - 1;
  assert.ok(Math.abs(t1[headIdx]![0] - t0[headIdx]![0] - 2) < 1e-9, "avança 2");
  assert.ok(Math.abs(t1[headIdx]![1] - t0[headIdx]![1] - 4) < 1e-9, "baixa 4");
  // a pata erguida: o pé da frente de perto é pintado mais alto
  const ellipseYs = (bite: number): number[] => record({ bite }).filter(c => c.name === "ellipse" && Math.abs((c.args[2] as number) - 9.8) < 1e-9).map(c => c.args[1] as number);
  assert.ok(Math.abs(Math.min(...ellipseYs(1)) - (-3 - 6)) < 1e-9, "o pé sobe 6 no pisão");
  assert.ok(Math.abs(Math.min(...ellipseYs(0)) - -3) < 1e-9, "sem pisão fica no chão");
});

test("a tromba balança com o tempo e com a passada", () => {
  const tip = (phase: number, moving: number): number => { const c = record({ phase, moving }).find(x => x.name === "bezierCurveTo" && (x.args[5] as number) === -10)!; return c.args[4] as number; };
  assert.ok(Math.abs(tip(0, 0) - tip(Math.PI / 2, 0)) < 1e-9, "parada, só o tempo mexe");
  assert.ok(Math.abs(tip(Math.PI / 2, 1) - tip(Math.PI / 2, 0) - 2.2) < 1e-9, "andando, o balanço soma 2,2 no auge");
});

test("as cinco placas de gelo cobrem o lombo, claras e azuladas", () => {
  const plates = record({}).filter(c => c.name === "rotate").length;
  assert.equal(plates, 5);
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  const [r, , b] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.extra.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(b > r + 40 && lum(CREATURE_PALETTE.accent) > 220, "placas e marfim claros de gelo");
});

test("as cicatrizes crescem: três riscos acima de 35 % de ferimento, cinco acima de 60 %", () => {
  const strokes = (wound: number): number => record({ wound }).filter(c => c.name === "stroke").length;
  assert.equal(strokes(.36) - strokes(.3), 3); assert.equal(strokes(.61) - strokes(.6), 2);
});

test("o pelo é marrom, com sombra escura e luz clara", () => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.base.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(r > g && g > b, "marrom");
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  assert.ok(lum(CREATURE_PALETTE.dark) < lum(CREATURE_PALETTE.base) - 25 && lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base) + 25);
});

test("o desenho usa a mesma vida cheia da ficha para medir o ferimento", () => {
  const src = readFileSync("src/render/creatures/north/mammoths/tundraMammoth.ts", "utf8");
  assert.match(src, new RegExp(`const MAX_HP = ${tundraMammoth.maxHp};`));
  assert.match(src, /creatureMotion\(actor, "tundra-mammoth", MAX_HP\)/);
});

test("cada uma das quatro patas levanta na sua vez, e só ela", () => {
  const feet = (phase: number): Array<[number, number]> => record({ phase, moving: 1 }).filter(c => c.name === "ellipse" && Math.abs((c.args[2] as number) - 9.8) < 1e-9).map(c => [c.args[0] as number, c.args[1] as number]);
  const footX = [16.6, -21.4, 12.6, -17.4]; // frente de perto, trás de longe, frente de longe, trás de perto
  for (let i = 0; i < 4; i++) {
    const raised = feet(Math.PI / 2 - i * Math.PI / 2).filter(([, y]) => y < -8);
    assert.equal(raised.length, 1, `pata ${i}`); assert.ok(Math.abs(raised[0]![0] - footX[i]!) < 1e-9, `a pata ${i} é a de x ${footX[i]}`);
    assert.ok(Math.abs(raised[0]![1] - -9) < 1e-9);
  }
});

test("o corpo balança com a passada e com o tempo; a tromba balança com o tempo", () => {
  const sway = (phase: number, moving: number): number => record({ phase, moving }).filter(c => c.name === "translate")[0]!.args[1] as number;
  assert.ok(Math.abs(sway(0, 0) - Math.sin(1.3 + .3 * 3) * .4) < 1e-9, "parado, só o tempo mexe");
  assert.ok(Math.abs(sway(Math.PI, 1) - sway(Math.PI, 0) - .8) < 1e-9, "andando, o balanço soma 0,8 no auge");
  const tip = (): number => record({}).find(x => x.name === "bezierCurveTo" && (x.args[5] as number) === -10)!.args[4] as number;
  assert.ok(Math.abs(tip() - (52 + Math.sin(1.6 + .3 * 2) * 1.6)) < 1e-9, "parada, a ponta da tromba balança com o tempo");
});
