import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { CREATURE_CATALOG } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS } from "../../src/monsters/behavior.ts";
import { frostBanshee } from "../../src/monsters/north/banshees/frost-banshee.ts";
import { drawFrostBanshee, hoverHeight, wail, HEM_POINTS, ORBIT_SHARDS, BODY_SCALE, CREATURE_PALETTE } from "../../src/render/creatures/north/banshees/frostBanshee.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING, mirrored } from "../../src/render/creatures/shared/facing.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Banshee da Geada redesenhada (ADR 0198): a ficha e o jeito de andar não mudam, só o desenho. */
type Pose = { moving?: number; wound?: number; bite?: number; phase?: number };
const SEED = .3;
const sig = (m: Pose, time = 1): string => { const r = new Recorder(); drawFrostBanshee(r.ctx, CREATURE_PALETTE, time, { seed: SEED, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }); return r.metrics().signature; };
type Call = { name: string; args: unknown[] };
const record = (m: Pose, time = 1): Call[] => {
  const calls: Call[] = [];
  const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { calls.push({ name, args }); return undefined; }, set: (_t, name: string, value: unknown) => { calls.push({ name: "set:" + name, args: [value] }); return true; } });
  drawFrostBanshee(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, time, { seed: SEED, phase: m.phase ?? 0, moving: m.moving ?? 0, bite: m.bite ?? 0, wound: m.wound ?? 0 });
  return calls;
};
const near = (a: unknown, b: number): boolean => typeof a === "number" && Math.abs(a - b) < 1e-6;
const ellipses = (m: Pose, time = 1): Array<{ x: number; y: number; rx: number; ry: number }> =>
  record(m, time).filter(c => c.name === "ellipse").map(c => ({ x: c.args[0] as number, y: c.args[1] as number, rx: c.args[2] as number, ry: c.args[3] as number }));
const accentAlphas = (m: Pose, time = 1): number[] => record(m, time).filter(c => c.name === "set:fillStyle" && String(c.args[0]).startsWith("rgba(143,227,255,")).map(c => Number(String(c.args[0]).split(",")[3]!.replace(")", "")));

test("a ficha e o jeito de andar continuam os mesmos (só o desenho muda)", () => {
  assert.equal(frostBanshee.name, "Banshee da Geada"); assert.equal(frostBanshee.maxHp, 155); assert.equal(frostBanshee.contactDamage, 37); assert.equal(frostBanshee.experience, 185);
  assert.equal(frostBanshee.special, "spectral-ice"); assert.equal(frostBanshee.range, 185); assert.equal(frostBanshee.status, "slow"); assert.equal(frostBanshee.statusSeconds, 3.5);
  assert.deepEqual(frostBanshee.loot.map(l => l.chance), [.35, .12]);
  assert.deepEqual(SPECIES_BEHAVIORS["frost-banshee"], { gait: "hover", pursuit: "cautious", cadence: 1.17, weave: 0.35 });
  assert.equal(CREATURE_CATALOG["frost-banshee"], frostBanshee);
});

test("o desenho é de frente: fora da tabela de lados, nunca espelha e é registrado", () => {
  assert.equal((NATURAL_FACING as Record<string, number>)["frost-banshee"], undefined);
  assert.equal(mirrored({ kind: "frost-banshee", hp: 1, facing: -1 }), false); assert.equal(mirrored({ kind: "frost-banshee", hp: 1, facing: 1 }), false);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "frost-banshee", hp: 155, id: "b", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 100);
  assert.ok(existsSync("src/render/creatures/north/banshees/frostBanshee.ts"));
  assert.ok(record({}).filter(c => c.name === "scale").every(c => (c.args[0] as number) > 0 && (c.args[1] as number) > 0), "nunca espelha (escala negativa)");
});

test("ela paira: altura de −7 com balanço de 1,6 que depende do tempo e do indivíduo", () => {
  for (const [t, s] of [[0, 0], [1, .3], [2.5, .9]] as const) assert.ok(near(hoverHeight(t, s), -7 + Math.sin(t * 1.8 + s * 4) * 1.6));
  let lo = 0, hi = -99; for (let t = 0; t < 8; t += .01) { const h = hoverHeight(t, .3); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  assert.ok(lo >= -8.6 - 1e-9 && hi <= -5.4 + 1e-9 && hi - lo > 3, `pairando entre ${lo} e ${hi}: nunca toca o chão`);
  assert.notEqual(hoverHeight(1, .3), hoverHeight(1, .7));
});

test("o desenho é reduzido a 74 % para caber sob a barra de vida e a altura de pairar também escala", () => {
  assert.equal(BODY_SCALE, .74);
  const calls = record({}, 1);
  assert.ok(calls.some(c => c.name === "scale" && near(c.args[0], .74) && near(c.args[1], .74)));
  const lean = Math.sin(1 * 1.1 + SEED * 3) * 1.2;
  assert.ok(calls.some(c => c.name === "translate" && near(c.args[0], lean * .3) && near(c.args[1], hoverHeight(1, SEED) * .74)), "o corpo todo se desloca 30 % da inclinação");
});

test("o lamento vai de 0 a 1 com o golpe, limitado nas pontas", () => {
  assert.equal(wail(0), 0); assert.equal(wail(.4), .4); assert.equal(wail(1), 1); assert.equal(wail(5), 1); assert.equal(wail(-3), 0);
});

test("a barra do vestido tem sete pontas, as ímpares caem e balançam com o tempo", () => {
  assert.equal(HEM_POINTS, 7);
  const hem = (m: Pose, time: number): Array<{ x: number; y: number }> => record(m, time).filter(c => c.name === "lineTo" && (c.args[1] as number) >= -12.5 && (c.args[1] as number) <= -3).map(c => ({ x: c.args[0] as number, y: c.args[1] as number }));
  const h = hem({}, 1);
  assert.equal(h.length, HEM_POINTS);
  h.forEach((p, i) => {
    const want = -12 + (i % 2 ? 6 + Math.sin(1 * 2.2 + i * 1.3 + SEED * 5) * 2.2 : 0);
    assert.ok(near(p.y, want), `ponta ${i}`); assert.ok(near(p.x, -22 + Math.sin(1 * 1.1 + SEED * 3) * 1.2 * 1.4 + i / 6 * 44), `x da ponta ${i}`);
  });
  assert.ok(hem({}, 1)[1]!.y !== hem({}, 2)[1]!.y, "balança com o tempo");
});

test("correndo ela se inclina: a barra se arrasta 2,4 com a fase da passada (1,4 vezes na ponta de baixo)", () => {
  const firstX = (m: Pose): number => record(m, 1).filter(c => c.name === "lineTo" && (c.args[1] as number) >= -12.5 && (c.args[1] as number) <= -3)[0]!.args[0] as number;
  const lean = (moving: number, phase: number): number => Math.sin(phase) * 2.4 * moving + Math.sin(1 * 1.1 + SEED * 3) * 1.2;
  for (const [moving, phase] of [[0, 0], [1, 1], [1, 2.2], [.5, 1]] as const) assert.ok(near(firstX({ moving, phase }), -22 + lean(moving, phase) * 1.4), `inclinação (${moving}, ${phase})`);
});

test("o rosto: boca de 1,7 por 1,2 que se abre no lamento até 3,1 por 6 e o brilho dos dois olhos acende", () => {
  const mouth = (bite: number) => ellipses({ bite }).find(e => near(e.x, 0) && near(e.y, -50.4));
  assert.ok(near(mouth(0)!.rx, 1.7) && near(mouth(0)!.ry, 1.2));
  assert.ok(near(mouth(1)!.rx, 3.1) && near(mouth(1)!.ry, 6) && near(mouth(.5)!.ry, 3.6));
  const glow = (bite: number): number => Math.max(0, Math.min(1, .5 + Math.sin(1 * 2.2 + SEED * 6) * .15 + bite * .35));
  for (const bite of [0, 1]) for (const s of [-1, 1]) assert.ok(ellipses({ bite }).some(e => near(e.x, s * 3.3) && near(e.y, -57.4) && near(e.rx, 2.6 + glow(bite) * 2)), `halo do olho ${s} golpe ${bite}`);
});

test("os braços: caídos para a frente em repouso e erguidos de mão aberta no lamento, cada lado no seu", () => {
  const hands = (bite: number): Array<{ ex: number; ey: number; hx: number; hy: number }> => record({ bite }, 1).filter(c => c.name === "quadraticCurveTo" && Math.abs(c.args[2] as number) >= 16 && (c.args[3] as number) > -64 && (c.args[3] as number) < -20 && Math.abs(c.args[0] as number) >= 14).map(c => ({ ex: c.args[0] as number, ey: c.args[1] as number, hx: c.args[2] as number, hy: c.args[3] as number }));
  for (const bite of [0, 1]) for (const side of [-1, 1]) {
    const want = { ex: side * (14 + bite * 10), ey: -34 - bite * 13, hx: side * (16 + bite * 14), hy: -25 - bite * 36 + Math.sin(1 * 2 + side) * 1.2 };
    assert.ok(hands(bite).some(h => near(h.ex, want.ex) && near(h.ey, want.ey) && near(h.hx, want.hx) && near(h.hy, want.hy)), `braço ${side} golpe ${bite}`);
  }
});

test("ondas de som só no lamento (acima de 2 %): três de cada lado, que se abrem 8 com o golpe", () => {
  const arcs = (bite: number): number[] => record({ bite }).filter(c => c.name === "arc").map(c => c.args[2] as number);
  assert.equal(arcs(.02).length, 0); assert.equal(arcs(0).length, 0);
  assert.equal(arcs(.03).length, 6);
  const full = arcs(1).sort((a, b) => a - b);
  assert.deepEqual(full.map(r => Math.round(r * 1000) / 1000), [21, 21, 27, 27, 33, 33]);
});

test("nove mechas de cabelo, cinco cacos girando e a coroa de cinco cristais crescem com o lamento", () => {
  assert.equal(ORBIT_SHARDS, 5);
  assert.equal(record({}).filter(c => c.name === "moveTo" && near(c.args[1], -61)).length, 9, "mechas");
  const calm = accentAlphas({ bite: 0 }), loud = accentAlphas({ bite: .5 });
  assert.equal(calm.length, ORBIT_SHARDS + 2 + 5 + 2, "cacos, dois no vestido, cinco na coroa, dois halos dos olhos");
  assert.equal(calm.filter(a => near(a, .45)).length, ORBIT_SHARDS, "alfa dos cacos parada");
  assert.equal(loud.filter(a => near(a, .65)).length, ORBIT_SHARDS, "alfa dos cacos no meio do lamento");
});

test("os cacos de gelo giram em volta dela: um volta e meia a cada quase 9 segundos, em cinco posições a 72 graus", () => {
  for (const [time, bite] of [[1, 0], [3.4, 0], [1, 1]] as const) {
    const moves = record({ bite }, time).filter(c => c.name === "moveTo").map(c => ({ x: c.args[0] as number, y: c.args[1] as number }));
    for (let i = 0; i < ORBIT_SHARDS; i++) {
      const a = time * .7 + i * (Math.PI * 2 / ORBIT_SHARDS) + SEED * 3;
      assert.ok(moves.some(p => near(p.x, Math.cos(a) * 27 - (1.6 + bite * 1.2)) && near(p.y, -32 + Math.sin(a) * 9)), `caco ${i} no tempo ${time}`);
    }
  }
});

test("o desenho muda com a passada, o lamento, o tempo e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(sig({ moving: 0 }), sig({ moving: 1 }));
  assert.notEqual(sig({ moving: 1, phase: 0 }), sig({ moving: 1, phase: 1.5 }));
  assert.notEqual(sig({ bite: 0 }), sig({ bite: 1 }));
  assert.notEqual(sig({ moving: 0 }, 1), sig({ moving: 0 }, 1.7));
  assert.equal(sig({ wound: 0 }), sig({ wound: .35 }));
  assert.notEqual(sig({ wound: .36 }), sig({ wound: 0 }));
  assert.notEqual(sig({ wound: .9 }), sig({ wound: .5 }));
});

test("as rachaduras crescem: três no peito acima de 35 % de ferimento, duas no rosto acima de 60 %", () => {
  const strokes = (wound: number): number => record({ wound }).filter(c => c.name === "stroke").length;
  assert.equal(strokes(.36) - strokes(.3), 3); assert.equal(strokes(.61) - strokes(.6), 2);
});

test("a paleta é de gelo pálido: corpo azul claro, cristais azul-gelo e olhos quase brancos", () => {
  const rgb = (hex: string): [number, number, number] => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
  const lum = (hex: string): number => { const [r, g, b] = rgb(hex); return r * .299 + g * .587 + b * .114; };
  assert.ok(rgb(CREATURE_PALETTE.base)[2] > rgb(CREATURE_PALETTE.base)[0] + 40);
  assert.ok(lum(CREATURE_PALETTE.light) > 220 && lum(CREATURE_PALETTE.dark) < 90);
  assert.ok(rgb(CREATURE_PALETTE.accent)[2] > 240 && rgb(CREATURE_PALETTE.accent)[2] > rgb(CREATURE_PALETTE.accent)[0] + 80);
  assert.ok(lum(CREATURE_PALETTE.eye) > 235);
});

test("o desenho usa a mesma vida cheia da ficha para medir o ferimento e a sombra do espectro", () => {
  const src = readFileSync("src/render/creatures/north/banshees/frostBanshee.ts", "utf8");
  assert.match(src, new RegExp(`const MAX_HP = ${frostBanshee.maxHp};`));
  assert.match(src, /creatureMotion\(actor, "frost-banshee", MAX_HP\)/);
  assert.match(src, /drawFrostBanshee\(surface, colors, t, motion\), 20\)/, "sombra de raio 20");
});
