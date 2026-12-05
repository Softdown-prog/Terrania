import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { CREATURE_CATALOG } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS } from "../../src/monsters/behavior.ts";
import { borealYeti } from "../../src/monsters/north/yetis/boreal-yeti.ts";
import { drawBorealYeti, armSwing, armPoints, throwRaise, BODY_SCALE, CREATURE_PALETTE } from "../../src/render/creatures/north/yetis/borealYeti.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING, mirrored } from "../../src/render/creatures/shared/facing.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Yeti Boreal redesenhado de perfil (ADR 0194): a ficha e o jeito de andar não mudam, só o desenho. */
const sig = (draw: (c: CanvasRenderingContext2D) => void): string => { const r = new Recorder(); draw(r.ctx); return r.metrics().signature; };
const pose = (m: { moving?: number; wound?: number; bite?: number; phase?: number }, time = 1): string =>
  sig(c => drawBorealYeti(c, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }));
const record = (m: { moving?: number; wound?: number; bite?: number; phase?: number }): Array<{ name: string; args: unknown[] }> => {
  const calls: Array<{ name: string; args: unknown[] }> = [];
  const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { calls.push({ name, args }); return undefined; }, set: () => true });
  drawBorealYeti(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, 1, { seed: .3, phase: m.phase ?? 0, moving: m.moving ?? 0, bite: m.bite ?? 0, wound: m.wound ?? 0 });
  return calls;
};

test("a ficha e o jeito de andar continuam os mesmos (só o desenho muda)", () => {
  assert.equal(borealYeti.name, "Yeti Boreal"); assert.equal(borealYeti.maxHp, 380); assert.equal(borealYeti.contactDamage, 36); assert.equal(borealYeti.experience, 280);
  assert.equal(borealYeti.special, "snowball"); assert.equal(borealYeti.status, "freeze"); assert.equal(borealYeti.range, 165);
  assert.deepEqual(SPECIES_BEHAVIORS["boreal-yeti"], { gait: "lumber", pursuit: "direct", cadence: 0.97, weave: 0.02 });
  assert.equal(CREATURE_CATALOG["boreal-yeti"], borealYeti);
});

test("o desenho: olha para a esquerda e é registrado no desenho de criaturas", () => {
  assert.equal(NATURAL_FACING["boreal-yeti"], -1);
  assert.equal(mirrored({ kind: "boreal-yeti", hp: 1, facing: 1 }), true);
  assert.equal(mirrored({ kind: "boreal-yeti", hp: 1, facing: -1 }), false);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "boreal-yeti", hp: 380, id: "y", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 80);
  assert.ok(existsSync("src/render/creatures/north/yetis/borealYeti.ts"));
});

test("o balanço dos braços: parados ficam no meio, andando vão em sentidos opostos e na medida do movimento", () => {
  assert.ok(Math.abs(armSwing(1.3, 0, false)) === 0 && Math.abs(armSwing(1.3, 0, true)) === 0);
  for (const p of [.4, 1.3, 2.2]) { const near = armSwing(p, 1, false), far = armSwing(p, 1, true); assert.ok(Math.abs(near + far) < 1e-9, "opostos"); assert.ok(Math.abs(near - Math.sin(p)) < 1e-9); }
  assert.ok(Math.abs(armSwing(Math.PI / 2, .5, false) - .5) < 1e-9);
});

test("os braços chegam quase ao chão e o da frente sobe sobre a cabeça no arremesso", () => {
  const low = armPoints(false, 0, 0), high = armPoints(false, 0, 1), mid = armPoints(false, 0, .5);
  assert.deepEqual(low.fist, [22, -5]); assert.deepEqual(high.fist, [17, -72]);
  assert.ok(low.fist[1] > -8, "o punho quase toca o chão");
  assert.ok(mid.fist[1] < low.fist[1] && mid.fist[1] > high.fist[1], "meio caminho");
  assert.ok(Math.abs(mid.fist[1] - (low.fist[1] + high.fist[1]) / 2) < 1e-9);
  assert.deepEqual(armPoints(true, 0, 1).fist, armPoints(true, 0, 0).fist, "o braço de longe nunca sobe");
  assert.deepEqual(armPoints(false, 0, -1).fist, low.fist, "sem erguer não sobe");
  assert.ok(armPoints(false, 1, 0).fist[0] > low.fist[0] + 6, "no auge da passada o punho vai mais à frente");
  assert.ok(armPoints(false, -1, 0).fist[1] < low.fist[1] - 3, "e na outra ponta o punho sobe um pouco do chão");
  assert.equal(throwRaise(-1), 0); assert.equal(throwRaise(.4), .4); assert.equal(throwRaise(3), 1);
});

test("o desenho muda com a passada, o arremesso e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(pose({ moving: 0 }), pose({ moving: 1 }), "andando os braços balançam");
  assert.notEqual(pose({ moving: 1 }, 1), pose({ moving: 1 }, 1.4), "o tronco sobe e desce");
  assert.notEqual(pose({ bite: 0 }), pose({ bite: 1 }), "o braço sobe e a boca abre");
  assert.equal(pose({ wound: 0 }), pose({ wound: .35 }));
  assert.notEqual(pose({ wound: .36 }), pose({ wound: 0 }));
  assert.notEqual(pose({ wound: .9 }), pose({ wound: .5 }));
});

test("a bola de neve só aparece com o braço bem erguido e cresce com ele", () => {
  const circles = (bite: number): Array<number[]> => record({ bite }).filter(c => c.name === "ellipse" && (c.args[2] as number) === (c.args[3] as number) && (c.args[2] as number) >= 3.4).map(c => c.args as number[]);
  assert.equal(circles(.3).length, 0, "com 30 % do arremesso ainda não há bola");
  assert.ok(circles(.31).length >= 1, "passou de 30 %: aparece");
  const radius = (bite: number): number => circles(bite)[0]![2]!;
  assert.ok(Math.abs(radius(1) - (3.4 + 4.6)) < 1e-9 && radius(.5) < radius(1) && radius(.5) > 3.4);
});

test("a boca abre no golpe, a cabeça avança e as presas crescem", () => {
  const headShift = (bite: number): number => (record({ bite }).filter(c => c.name === "translate").find(c => (c.args[1] as number) !== undefined && Math.abs((c.args[0] as number) - 5) < 3)!.args[0] as number);
  assert.ok(Math.abs(headShift(1) - headShift(0) - 1.6) < 1e-9, "a cabeça avança 1,6");
  const fills = (bite: number): number => record({ bite }).filter(c => c.name === "fill").length;
  assert.ok(fills(1) >= fills(0));
});

test("as cicatrizes crescem: três riscos acima de 35 % de ferimento, cinco acima de 60 %", () => {
  const strokes = (wound: number): number => record({ wound }).filter(c => c.name === "stroke").length;
  assert.equal(strokes(.36) - strokes(.3), 3); assert.equal(strokes(.61) - strokes(.6), 2);
});

test("o pelo é branco-azulado, o rosto é escuro e o olho brilha em azul-gelo", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  const [r, , b] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.base.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(lum(CREATURE_PALETTE.base) > 200 && b > r, "branco azulado");
  assert.ok(lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base));
  assert.ok(lum(CREATURE_PALETTE.extra) < 80, "rosto escuro");
  const [er, , eb] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.eye.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(eb > 200 && eb > er + 60, "olho azul-gelo");
});

test("o corpo é montado olhando para a direita, espelhado e reduzido logo no começo", () => {
  const calls = record({});
  assert.equal(calls[0]!.name, "save"); assert.deepEqual(calls[1], { name: "scale", args: [-1, 1] }); assert.deepEqual(calls[2], { name: "scale", args: [BODY_SCALE, BODY_SCALE] });
  assert.equal(calls.at(-1)!.name, "restore"); assert.equal(BODY_SCALE, .86);
});

test("o desenho usa a mesma vida cheia da ficha para medir o ferimento", () => {
  const src = readFileSync("src/render/creatures/north/yetis/borealYeti.ts", "utf8");
  assert.match(src, new RegExp(`const MAX_HP = ${borealYeti.maxHp};`));
  assert.match(src, /creatureMotion\(actor, "boreal-yeti", MAX_HP\)/);
});

test("o ombro de longe fica atrás do ombro de perto, e o braço de longe parte dele", () => {
  assert.deepEqual(armPoints(true, 0, 0).shoulder, [8, -44]); assert.deepEqual(armPoints(false, 0, 0).shoulder, [11, -42]);
});

test("o tronco sobe ao andar no auge da passada e a boca abre 3,6 no golpe", () => {
  const bobs = (phase: number, moving: number): number => (record({ phase, moving }).filter(c => c.name === "translate")[0]!.args[1] as number);
  assert.ok(bobs(Math.PI, 1) < bobs(0, 1) - 1.2, "no auge da passada o tronco sobe mais de uma unidade");
  assert.ok(Math.abs(bobs(Math.PI, 0) - bobs(0, 0)) < 1e-9, "parado, o tronco não sobe com a passada");
  const mouthY = (bite: number): number => { const q = record({ bite }).filter(c => c.name === "quadraticCurveTo" && Math.abs((c.args[0] as number) - 24) < 1e-9 && (c.args[2] as number) === 30); return q[0]!.args[1] as number; };
  assert.ok(Math.abs(mouthY(1) - mouthY(0) - 3.6) < 1e-9);
  const fangs = (bite: number): number[] => record({ bite }).filter(c => c.name === "lineTo" && Math.abs((c.args[0] as number) - 23) < 1e-9).map(c => c.args[1] as number);
  assert.ok(Math.abs((fangs(1)[0]! - fangs(0)[0]!) - (3.6 * .6 + 1.4)) < 1e-9, "as presas ficam 1,4 mais compridas e descem 60 % da abertura da boca");
});

test("o pelo tem mechas no dorso, na cabeça e nos braços, e sete mechas pesadas no peito", () => {
  const moves = record({}).filter(c => c.name === "moveTo").length;
  assert.equal(moves, 96, "traços");
});
