import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { CREATURE_CATALOG } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS } from "../../src/monsters/behavior.ts";
import { frostSpirit } from "../../src/monsters/north/spirits/frost-spirit.ts";
import { drawFrostSpirit, hoverHeight, surge, coreGlow, BANDS, ORBIT_SHARDS, CREATURE_PALETTE } from "../../src/render/creatures/north/spirits/frostSpirit.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING, mirrored } from "../../src/render/creatures/shared/facing.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Espírito da Geada redesenhado (ADR 0199): a ficha e o jeito de andar não mudam, só o desenho. */
type Pose = { moving?: number; wound?: number; bite?: number; phase?: number };
const SEED = .3;
const sig = (m: Pose, time = 1): string => { const r = new Recorder(); drawFrostSpirit(r.ctx, CREATURE_PALETTE, time, { seed: SEED, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics().signature; };
type Call = { name: string; args: unknown[] };
const record = (m: Pose, time = 1): Call[] => {
  const calls: Call[] = [];
  const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { calls.push({ name, args }); return undefined; }, set: (_t, name: string, value: unknown) => { calls.push({ name: "set:" + name, args: [value] }); return true; } });
  drawFrostSpirit(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, time, { seed: SEED, phase: m.phase ?? 0, moving: m.moving ?? 0, bite: m.bite ?? 0, wound: m.wound ?? 0 });
  return calls;
};
const near = (a: unknown, b: number): boolean => typeof a === "number" && Math.abs(a - b) < 1e-6;
const ellipses = (m: Pose, time = 1): Array<{ x: number; y: number; rx: number; ry: number }> =>
  record(m, time).filter(c => c.name === "ellipse").map(c => ({ x: c.args[0] as number, y: c.args[1] as number, rx: c.args[2] as number, ry: c.args[3] as number }));
const leanOf = (moving: number, phase: number, time: number): number => Math.sin(phase) * 3 * moving + Math.sin(time * 1.1 + SEED * 3) * 1.2;

test("a ficha e o jeito de andar continuam os mesmos (só o desenho muda)", () => {
  assert.equal(frostSpirit.name, "Espírito da Geada"); assert.equal(frostSpirit.maxHp, 160); assert.equal(frostSpirit.contactDamage, 32); assert.equal(frostSpirit.experience, 150);
  assert.equal(frostSpirit.special, "ice-shards"); assert.equal(frostSpirit.range, 185); assert.equal(frostSpirit.status, "attack-slow"); assert.equal(frostSpirit.statusSeconds, 3);
  assert.deepEqual(frostSpirit.loot.map(l => l.chance), [.5, .2]);
  assert.deepEqual(SPECIES_BEHAVIORS["frost-spirit"], { gait: "hover", pursuit: "flank", cadence: 1.13, weave: 0.27 });
  assert.equal(CREATURE_CATALOG["frost-spirit"], frostSpirit);
});

test("o desenho é de frente: fora da tabela de lados, nunca espelha e é registrado", () => {
  assert.equal((NATURAL_FACING as Record<string, number>)["frost-spirit"], undefined);
  assert.equal(mirrored({ kind: "frost-spirit", hp: 1, facing: -1 }), false); assert.equal(mirrored({ kind: "frost-spirit", hp: 1, facing: 1 }), false);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "frost-spirit", hp: 160, id: "s", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 80);
  assert.ok(existsSync("src/render/creatures/north/spirits/frostSpirit.ts"));
  assert.ok(!record({}).some(c => c.name === "scale"), "nunca espelha");
});

test("ele paira: altura de −5 com balanço de 1,4 que depende do tempo e do indivíduo", () => {
  for (const [t, s] of [[0, 0], [1, .3], [2.5, .9]] as const) assert.ok(near(hoverHeight(t, s), -5 + Math.sin(t * 1.6 + s * 4) * 1.4));
  let lo = 0, hi = -99; for (let t = 0; t < 8; t += .01) { const h = hoverHeight(t, .3); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  assert.ok(lo >= -6.4 - 1e-9 && hi <= -3.6 + 1e-9 && hi - lo > 2.4, `pairando entre ${lo} e ${hi}`);
  assert.notEqual(hoverHeight(1, .3), hoverHeight(1, .7));
  assert.ok(record({}).some(c => c.name === "translate" && near(c.args[0], leanOf(0, 0, 1) * .2) && near(c.args[1], hoverHeight(1, SEED))), "o corpo se desloca 20 % da inclinação");
});

test("o ataque vai de 0 a 1 e o coração de cristal brilha: base 0,5, pulso ±0,18, ataque +0,32, limitado", () => {
  assert.equal(surge(0), 0); assert.equal(surge(.4), .4); assert.equal(surge(7), 1); assert.equal(surge(-1), 0);
  assert.ok(near(coreGlow(0, 0, 0), .5) && near(coreGlow(1, 0, 0), .82) && near(coreGlow(.5, 0, 0), .66));
  assert.ok(near(coreGlow(0, 1, .3), .5 + Math.sin(2 + 1.8) * .18));
  let lo = 2, hi = -1; for (let t = 0; t < 6; t += .01) { const g = coreGlow(0, t, .3); lo = Math.min(lo, g); hi = Math.max(hi, g); }
  assert.ok(hi - lo > .34 && hi - lo < .37, `pulsa ±0,18: ${lo}..${hi}`);
  assert.ok(coreGlow(0, 1, .3) !== coreGlow(0, 1, .9));
  for (let t = 0; t < 6; t += .1) assert.ok(coreGlow(5, t, .3) <= 1 && coreGlow(0, t, .3) >= 0);
});

test("o redemoinho tem seis anéis, cada um mais largo que o de baixo, e os trechos claros giram em ritmos diferentes", () => {
  assert.equal(BANDS, 6);
  const rings = (time: number) => record({}, time).filter(c => c.name === "ellipse" && c.args.length === 7 && near(c.args[4], 0) && Math.abs((c.args[3] as number) - (c.args[2] as number) * .28) < 1e-9).map(c => ({ x: c.args[0] as number, y: c.args[1] as number, w: c.args[2] as number, a0: c.args[5] as number }));
  const r = rings(1);
  assert.equal(r.length, BANDS * 2, "cada anel é riscado duas vezes: a volta toda e o trecho claro");
  const faint = r.filter((_, i) => i % 2 === 0), bright = r.filter((_, i) => i % 2 === 1);
  faint.forEach((p, k) => { assert.ok(near(p.w, 5 + k / 5 * 16), `largura do anel ${k}`); assert.ok(near(p.y, -8 - k * 7.2), `altura do anel ${k}`); });
  assert.ok(faint.every((p, k) => k === 0 || p.w > faint[k - 1]!.w));
  bright.forEach((p, k) => assert.ok(near(p.a0, 1 * (1.1 + k * .2) + k * 1.3 + SEED * 5), `trecho claro do anel ${k}`));
  assert.ok(rings(2)[1]!.a0 !== rings(1)[1]!.a0);
});

test("o redemoinho se inclina com a fase da passada e com o relógio, mais no alto que embaixo", () => {
  const topX = (m: Pose, time: number): number => record(m, time).filter(c => c.name === "ellipse" && c.args.length === 7 && near(c.args[2], 21))[0]!.args[0] as number;
  const bottomX = (m: Pose, time: number): number => record(m, time).filter(c => c.name === "ellipse" && c.args.length === 7 && near(c.args[2], 5))[0]!.args[0] as number;
  for (const [moving, phase, time] of [[0, 0, 1], [1, 1, 1], [1, 2.2, 3], [.5, 1, 2]] as const) {
    assert.ok(near(topX({ moving, phase }, time), leanOf(moving, phase, time) + Math.sin(time * 1.3 + 5 * .7 + SEED * 3) * 1.6), `topo (${moving}, ${phase}, ${time})`);
    assert.ok(near(bottomX({ moving, phase }, time), Math.sin(time * 1.3 + SEED * 3) * 1.6), "a base não se inclina");
  }
});

test("o coração é um diamante de cristal no meio, com halo que cresce com o brilho", () => {
  const halo = (bite: number) => ellipses({ bite }).find(e => near(e.y, -29) && e.rx > 8 && e.rx < 15);
  const g = (bite: number): number => coreGlow(bite, 1, SEED);
  for (const bite of [0, 1]) assert.ok(near(halo(bite)!.rx, 8 + g(bite) * 6) && near(halo(bite)!.ry, 11 + g(bite) * 6), `halo golpe ${bite}`);
  const x = (m: Pose): number => leanOf(m.moving ?? 0, m.phase ?? 0, 1) * .5;
  assert.equal(record({}).filter(c => c.name === "moveTo" && near(c.args[0], x({})) && near(c.args[1], -42)).length, 2, "ponta de cima do diamante e do fio de luz");
  for (const side of [-1, 1]) assert.ok(record({}).some(c => c.name === "lineTo" && near(c.args[0], x({}) + side * 6) && near(c.args[1], -31)), "lados do diamante");
  assert.ok(record({}).some(c => c.name === "lineTo" && near(c.args[0], x({})) && near(c.args[1], -17)), "ponta de baixo");
});

test("a máscara tem olhos em fenda que brilham com o coração e dois chifres de gelo", () => {
  const eyeGlow = (bite: number): number => coreGlow(bite, 1, SEED);
  const lean = leanOf(0, 0, 1);
  for (const bite of [0, 1]) for (const s of [-1, 1]) assert.ok(ellipses({ bite }).some(e => near(e.x, lean * 1.05 + s * 3.4) && near(e.y, -49 - .6) && near(e.rx, 2.4 + eyeGlow(bite) * 1.6)), `halo do olho ${s} golpe ${bite}`);
  const horns = record({}).filter(c => c.name === "quadraticCurveTo" && Math.abs(Math.abs(c.args[2] as number - lean * 1.05) - 13) < 1e-6 && near(c.args[3], -49 - 9));
  assert.equal(horns.length, 2, "uma ponta de chifre de cada lado");
});

test("oito cacos de gelo giram em volta: os de trás vêm antes do corpo, os da frente depois, e mais depressa no ataque", () => {
  assert.equal(ORBIT_SHARDS, 8);
  const shardBases = (bite: number, time: number): Array<{ x: number; y: number }> => record({ bite }, time).filter(c => c.name === "moveTo" && (c.args[0] as number) !== undefined).map(c => ({ x: c.args[0] as number, y: c.args[1] as number }));
  for (const [time, bite] of [[1, 0], [3.4, 0], [1, 1]] as const) {
    const s = Math.max(0, Math.min(1, bite)), moves = shardBases(bite, time);
    for (let i = 0; i < ORBIT_SHARDS; i++) {
      const a = time * .9 * (1 + s * 1.5) + i * (Math.PI * 2 / ORBIT_SHARDS) + SEED * 3;
      const front = Math.sin(a) >= 0, w = front ? 2.2 + s : 1.8 + s;
      assert.ok(moves.some(p => near(p.x, Math.cos(a) * (25 - s * 5) - w) && near(p.y, -30 - s * 9 + Math.sin(a) * 6)), `caco ${i} no tempo ${time} golpe ${bite}`);
    }
  }
  const alphas = (bite: number): number[] => record({ bite }, 1).filter(c => c.name === "set:fillStyle" && String(c.args[0]).startsWith("rgba(131,228,255,")).map(c => Number(String(c.args[0]).split(",")[3]!.replace(")", "")));
  const calm = alphas(0);
  assert.equal(calm.filter(a => near(a, .42)).length + calm.filter(a => near(a, .7)).length, ORBIT_SHARDS, "alfa dos cacos parados: .42 atrás, .7 na frente");
  const loud = alphas(.5);
  assert.equal(loud.filter(a => near(a, .42 + .15)).length + loud.filter(a => near(a, .7 + .125)).length, ORBIT_SHARDS, "no meio do ataque: +0,15 atrás, +0,125 na frente");
});

test("as lanças de gelo só aparecem no ataque (acima de 2 %): oito, que saem do coração e crescem com o golpe", () => {
  const lineWidths = (bite: number): number => record({ bite }).filter(c => c.name === "set:lineWidth" && near(c.args[0], 1.6)).length;
  assert.equal(lineWidths(.02), lineWidths(0), "golpe de 2 % ainda não irradia");
  assert.equal(lineWidths(.03) - lineWidths(0), 8, "oito lanças");
  for (const bite of [.03, .5, 1]) {
    const lines = record({ bite }).filter(c => c.name === "lineTo").map(c => ({ x: c.args[0] as number, y: c.args[1] as number }));
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + Math.PI / 8, len = 10 + bite * 9, x0 = leanOf(0, 0, 1) * .5 + Math.cos(a) * 8, y0 = -29 + Math.sin(a) * 10;
      assert.ok(lines.some(p => near(p.x, x0 + Math.cos(a) * len) && near(p.y, y0 + Math.sin(a) * len * .8)), `lança ${i} com golpe ${bite}`);
    }
  }
});

test("o desenho muda com a passada, o ataque, o tempo e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }));
  assert.notEqual(sig({ moving: 1, phase: 0 }), sig({ moving: 1, phase: 1.5 }));
  assert.notEqual(sig({ bite: 0 }), sig({ bite: 1 }));
  assert.notEqual(sig({ moving: 0 }, 1), sig({ moving: 0 }, 1.7));
  assert.equal(sig({ wound: 0 }), sig({ wound: .35 }));
  assert.notEqual(sig({ wound: .36 }), sig({ wound: 0 }));
  assert.notEqual(sig({ wound: .9 }), sig({ wound: .5 }));
});

test("as rachaduras crescem: três no corpo acima de 35 % de ferimento, duas na máscara acima de 60 %", () => {
  const strokes = (wound: number): number => record({ wound }).filter(c => c.name === "stroke").length;
  assert.equal(strokes(.36) - strokes(.3), 3); assert.equal(strokes(.61) - strokes(.6), 2);
});

test("a paleta é de gelo azul: corpo azul, cristais azul-gelo e olhos quase brancos", () => {
  const rgb = (hex: string): [number, number, number] => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
  const lum = (hex: string): number => { const [r, g, b] = rgb(hex); return r * .299 + g * .587 + b * .114; };
  assert.ok(rgb(CREATURE_PALETTE.base)[2] > rgb(CREATURE_PALETTE.base)[0] + 80);
  assert.ok(lum(CREATURE_PALETTE.light) > 220 && lum(CREATURE_PALETTE.dark) < 100);
  assert.ok(rgb(CREATURE_PALETTE.accent)[2] > 240 && rgb(CREATURE_PALETTE.accent)[2] > rgb(CREATURE_PALETTE.accent)[0] + 80);
  assert.ok(lum(CREATURE_PALETTE.eye) > 225);
});

test("o desenho usa a mesma vida cheia da ficha para medir o ferimento e a sombra do espírito", () => {
  const src = readFileSync("src/render/creatures/north/spirits/frostSpirit.ts", "utf8");
  assert.match(src, new RegExp(`const MAX_HP = ${frostSpirit.maxHp};`));
  assert.match(src, /creatureMotion\(actor, "frost-spirit", MAX_HP\)/);
  assert.match(src, /drawFrostSpirit\(surface, colors, t, motion\), 18\)/, "sombra de raio 18");
});
