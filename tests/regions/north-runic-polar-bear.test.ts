import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { CREATURE_CATALOG } from "../../src/monsters/catalog.ts";
import { SPECIES_BEHAVIORS } from "../../src/monsters/behavior.ts";
import { runicPolarBear } from "../../src/monsters/north/bears/runic-polar-bear.ts";
import { drawRunicPolarBear, runeGlow, POLAR_BEAR_BODY, CREATURE_PALETTE } from "../../src/render/creatures/north/bears/runicPolarBear.ts";
import { renderRegionalCreature } from "../../src/render/regionalCreatures.ts";
import { NATURAL_FACING, mirrored } from "../../src/render/creatures/shared/facing.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/** Urso Polar Rúnico redesenhado (ADR 0196): a ficha e o jeito de andar não mudam, só o desenho. */
const sig = (draw: (c: CanvasRenderingContext2D) => void): string => { const r = new Recorder(); draw(r.ctx); return r.metrics().signature; };
const pose = (m: { moving?: number; wound?: number; bite?: number; phase?: number }, time = 1): string =>
  sig(c => drawRunicPolarBear(c, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 1.4, moving: m.moving ?? .6, bite: m.bite ?? 0, wound: m.wound ?? 0 }));
const record = (m: { moving?: number; wound?: number; bite?: number; phase?: number }, time = 1): Array<{ name: string; args: unknown[] }> => {
  const calls: Array<{ name: string; args: unknown[] }> = [];
  const stub = new Proxy({}, { get: (_t, name: string) => name.startsWith("create") ? () => ({ addColorStop: () => undefined }) : (...args: unknown[]) => { calls.push({ name, args }); return undefined; }, set: (_t, name: string, value: unknown) => { calls.push({ name: "set:" + name, args: [value] }); return true; } });
  drawRunicPolarBear(stub as unknown as CanvasRenderingContext2D, CREATURE_PALETTE, time, { seed: .3, phase: m.phase ?? 0, moving: m.moving ?? 0, bite: m.bite ?? 0, wound: m.wound ?? 0 });
  return calls;
};

test("a ficha e o jeito de andar continuam os mesmos (só o desenho muda)", () => {
  assert.equal(runicPolarBear.name, "Urso Polar Rúnico"); assert.equal(runicPolarBear.maxHp, 340); assert.equal(runicPolarBear.contactDamage, 34); assert.equal(runicPolarBear.experience, 260);
  assert.equal(runicPolarBear.special, "rune-bite"); assert.equal(runicPolarBear.status, "freeze");
  assert.deepEqual(SPECIES_BEHAVIORS["runic-polar-bear"], { gait: "gallop", pursuit: "rush", cadence: 1.33, weave: 0.06 });
  assert.equal(CREATURE_CATALOG["runic-polar-bear"], runicPolarBear);
});

test("o desenho: olha para a direita (sem espelhar ao desenhar) e é registrado", () => {
  assert.equal(NATURAL_FACING["runic-polar-bear"], 1);
  assert.equal(mirrored({ kind: "runic-polar-bear", hp: 1, facing: -1 }), true); assert.equal(mirrored({ kind: "runic-polar-bear", hp: 1, facing: 1 }), false);
  const r = new Recorder();
  renderRegionalCreature(r.ctx, { kind: "runic-polar-bear", hp: 340, id: "b", moving: .5, motionPhase: 1 }, 0, 0, 1);
  assert.ok(r.metrics().paintOps > 100);
  assert.ok(existsSync("src/render/creatures/north/bears/runicPolarBear.ts"));
  assert.ok(!record({}).some(c => c.name === "scale"), "nunca espelha: o espelho é da tabela de lados");
});

test("o corpo é pesado: tronco peludo de ombros altos, pata larga e quatro patas na mesma passada", () => {
  assert.equal(POLAR_BEAR_BODY.torso.shaggy, true);
  assert.ok(POLAR_BEAR_BODY.torso.withers < POLAR_BEAR_BODY.torso.croup, "ombro mais alto que a garupa (y negativo: para cima)");
  assert.ok(POLAR_BEAR_BODY.frontLeg.widthTop >= 9 && POLAR_BEAR_BODY.rearLeg.widthTop >= POLAR_BEAR_BODY.frontLeg.widthTop, "pernas grossas, as de trás mais");
  assert.equal(POLAR_BEAR_BODY.frontLeg.foot, "paw"); assert.equal(POLAR_BEAR_BODY.rearLeg.foot, "paw");
});

test("o brilho das runas pulsa com o tempo e acende no golpe, no limite de zero e um", () => {
  assert.ok(Math.abs(runeGlow(0, 0, 0) - .38) < 1e-9, "sem golpe e na fase zero o brilho-base é 0,38");
  assert.ok(Math.abs(runeGlow(1, 0, 0) - .88) < 1e-9, "no golpe sobe 0,5");
  assert.ok(Math.abs(runeGlow(.5, 0, 0) - .63) < 1e-9, "meio golpe, meio acréscimo");
  let lo = 2, hi = -1; for (let t = 0; t < 6; t += .01) { const g = runeGlow(0, t, .3); lo = Math.min(lo, g); hi = Math.max(hi, g); }
  assert.ok(hi - lo > .22 && hi - lo < .26, `pulsa ±0,12: ${lo}..${hi}`);
  assert.ok(Math.abs(runeGlow(5, 0, 0) - .88) < 1e-9, "golpe acima de 1 conta como 1");
  assert.ok(Math.abs(runeGlow(-3, 0, 0) - .38) < 1e-9, "golpe negativo conta como zero");
  for (let t = 0; t < 6; t += .1) assert.ok(runeGlow(1, t, .3) <= 1 + 1e-9 && runeGlow(0, t, .3) >= 0);
  assert.ok(runeGlow(0, 1, .3) !== runeGlow(0, 1, .9), "cada indivíduo pulsa numa fase");
});

test("o desenho muda com a passada, a mordida e o ferimento, mas o ferimento leve não aparece", () => {
  assert.notEqual(pose({ moving: 0 }), pose({ moving: 1 }), "andando as patas e a cabeça mexem");
  assert.notEqual(pose({ moving: 1, phase: 0 }), pose({ moving: 1, phase: 1.5 }), "a passada avança");
  assert.notEqual(pose({ bite: 0 }), pose({ bite: 1 }), "a boca abre e as runas acendem");
  assert.notEqual(pose({ moving: 0 }, 1), pose({ moving: 0 }, 1.5), "as runas pulsam com o tempo");
  assert.equal(pose({ wound: 0 }), pose({ wound: .35 }));
  assert.notEqual(pose({ wound: .36 }), pose({ wound: 0 }));
  assert.notEqual(pose({ wound: .9 }), pose({ wound: .5 }));
});

test("na mordida a cabeça avança 1,4, a mandíbula gira 0,55 e as runas ficam mais brilhantes", () => {
  const headShift = (bite: number): number => record({ bite }).filter(c => c.name === "translate").find(c => Math.abs((c.args[0] as number) - bite * 1.4) < 1e-9 && (c.args[1] as number) !== 31)!.args[0] as number;
  assert.ok(Math.abs(headShift(1) - 1.4) < 1e-9 && headShift(0) === 0);
  const jaw = (bite: number): number | undefined => record({ bite }).find(c => c.name === "rotate")?.args[0] as number | undefined;
  assert.ok(Math.abs(jaw(1)! - .55) < 1e-9 && Math.abs(jaw(0)!) < 1e-9);
  const haloAlpha = (bite: number): string => String(record({ bite }).filter(c => c.name === "ellipse").length);
  assert.equal(haloAlpha(0), haloAlpha(.01), "o mesmo número de formas; só mudam o tamanho e a cor");
});

const near = (a: unknown, b: number): boolean => typeof a === "number" && Math.abs(a - b) < 1e-6;
const ellipses = (m: { bite?: number }): Array<{ x: number; y: number; rx: number; ry: number }> =>
  record({ ...m }, 1).filter(c => c.name === "ellipse").map(c => ({ x: c.args[0] as number, y: c.args[1] as number, rx: c.args[2] as number, ry: c.args[3] as number }));

test("quatro runas são gravadas (ombro, flanco, anca e testa) e o halo de cada uma cresce com o brilho", () => {
  for (const bite of [0, 1]) {
    const g = runeGlow(bite, 1, .3);
    for (const [x, y, size] of [[11, -30, 3.2], [-3, -27, 3.6], [-16, -28, 3], [29, -42, 2.2]] as const)
      assert.ok(ellipses({ bite }).some(e => near(e.x, x) && near(e.y, y) && near(e.rx, size * (1.5 + g))), `runa em ${x},${y} com halo de ${size * (1.5 + g)} (golpe ${bite})`);
  }
});

test("o traço da runa e o halo ficam mais fortes com o brilho (transparência sobe junto)", () => {
  const alpha = (bite: number, name: string): number[] => record({ bite }, 1).filter(c => c.name === name && String(c.args[0]).startsWith("rgba(83,186,240,")).map(c => Number(String(c.args[0]).split(",")[3]!.replace(")", "")));
  const g0 = runeGlow(0, 1, .3), g1 = runeGlow(1, 1, .3);
  assert.ok(alpha(0, "set:strokeStyle").some(a => near(a, Math.round((.5 + g0 * .5) * 1000) / 1000)));
  assert.ok(alpha(1, "set:strokeStyle").some(a => near(a, Math.round((.5 + g1 * .5) * 1000) / 1000)));
  assert.ok(alpha(0, "set:fillStyle").some(a => near(a, Math.round((.14 + g0 * .22) * 1000) / 1000)));
  assert.ok(alpha(1, "set:fillStyle").some(a => near(a, Math.round((.14 + g1 * .22) * 1000) / 1000)));
});

test("a cabeça balança com a passada: sobe e desce até meio ponto da fase, mais o leve balanço de respiração", () => {
  const sway = Math.sin(1 * 1.6 + .3 * 5) * .3;
  const headY = (moving: number, phase: number): number => record({ bite: .5, moving, phase }, 1).filter(c => c.name === "translate").find(c => near(c.args[0], .7))!.args[1] as number;
  assert.ok(near(headY(1, Math.PI / 2), .6 + sway), "fase noventa graus, andando: 1,2 × 0,5");
  assert.ok(near(headY(0, Math.PI / 2), sway), "parado, só o balanço");
});

test("os dentes e a língua crescem com a mordida; a língua só aparece quando a boca abre", () => {
  const upperTeeth = (bite: number): number => record({ bite }, 1).filter(c => c.name === "lineTo" && near(c.args[0], 4.9)).map(c => c.args[1] as number).find(y => y < 0)!;
  assert.ok(near(upperTeeth(0), .4 - 1.8) && near(upperTeeth(1), .4 - 2.9), "dente de cima 1,8 fechado, 2,9 aberto");
  const tongue = (bite: number) => ellipses({ bite }).find(e => near(e.x, 7.4) && near(e.rx, 5));
  assert.equal(tongue(0), undefined);
  assert.ok(tongue(1) && near(tongue(1)!.y, 1.8) && near(tongue(1)!.ry, 2));
});

test("as cicatrizes crescem: três riscos acima de 35 % de ferimento, cinco acima de 60 %", () => {
  const strokes = (wound: number): number => record({ wound }).filter(c => c.name === "stroke").length;
  assert.equal(strokes(.36) - strokes(.3), 3); assert.equal(strokes(.61) - strokes(.6), 2);
});

test("o pelo é branco-azulado, as runas são azul-gelo e o olho é escuro", () => {
  const lum = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114; };
  const [r, , b] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.base.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(lum(CREATURE_PALETTE.base) > 200 && b > r, "branco azulado");
  assert.ok(lum(CREATURE_PALETTE.light) > lum(CREATURE_PALETTE.base) && lum(CREATURE_PALETTE.dark) < lum(CREATURE_PALETTE.base) - 50);
  const [ar, , ab] = [1, 3, 5].map(i => parseInt(CREATURE_PALETTE.accent.slice(i, i + 2), 16)) as [number, number, number];
  assert.ok(ab > 200 && ab > ar + 100, "runas azul-gelo");
  assert.ok(lum(CREATURE_PALETTE.eye) < 70);
});

test("o desenho usa a mesma vida cheia da ficha para medir o ferimento", () => {
  const src = readFileSync("src/render/creatures/north/bears/runicPolarBear.ts", "utf8");
  assert.match(src, new RegExp(`const MAX_HP = ${runicPolarBear.maxHp};`));
  assert.match(src, /creatureMotion\(actor, "runic-polar-bear", MAX_HP\)/);
  assert.match(src, /drawRunicPolarBear\(surface, colors, t, motion\), 28\)/, "sombra de raio 28 sob o corpo pesado");
});
