import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { drawWinterPine, drawWinterTrunk, WINTER_PINE_TIERS, WINTER_PINE_VARIANTS } from "../../src/render/north/trees/index.ts";
import { isSnowGround, paintSnowGround } from "../../src/render/north/terrain/snowGround.ts";
import { WorldRenderer } from "../../src/render/WorldRenderer.ts";
import { getTile } from "../../src/world/terrain.ts";
import type { Scenery } from "../../src/render/scenery.ts";
import { Recorder } from "../helpers/recordingContext.ts";
import { withDocument } from "../helpers/paintChunk.ts";

/** Detalhe do gelo do Norte (ADR 0201): pinheiro nevado, tronco sem grama e chão de neve sem grama nem flor. */
const SEED = 842136;
const metrics = (draw: (c: CanvasRenderingContext2D) => void) => { const r = new Recorder(); draw(r.ctx); return r.metrics(); };

test("o pinheiro nevado tem quatro formatos estáveis e equilibrados, com contorno escuro e neve clara", () => {
  const sigs = [0, 1, 2, 3].map(b => metrics(c => drawWinterPine(c, b)).signature);
  assert.equal(WINTER_PINE_VARIANTS, 4);
  assert.equal(new Set(sigs).size, 4, "cada formato é um desenho diferente");
  assert.deepEqual([0, 1, 2, 3].map(b => metrics(c => drawWinterPine(c, b)).signature), sigs, "estável");
  for (const b of [0, 1, 2, 3]) {
    const m = metrics(c => drawWinterPine(c, b));
    assert.equal(m.saves, m.restores);
    assert.ok(m.darkest < 0.2, "contorno escuro: " + m.darkest); assert.equal(m.lightest, 1, "neve branca");
    assert.ok(m.paintOps > 150 && m.colors >= 25 && m.gradients >= 2 * WINTER_PINE_TIERS, `rico: ${m.paintOps} ops, ${m.colors} cores, ${m.gradients} degradês`);
    assert.ok(m.height > 90 && m.height < 125, "altura: " + m.height);
  }
});

test("o pinheiro nevado cabe na folha de 120×140 com o pé em (60, 108): a copa sobe a uns 100 e abre uns 54", () => {
  const m = metrics(c => drawWinterPine(c, 0));
  assert.ok(m.width > 48 && m.width < 60, "largura: " + m.width);
  assert.ok(m.height < 108 + 10, "não passa do alto da folha");
});

test("o tronco nevado não tem verde (nem samambaia nem musgo) e tem o monte de neve no pé", () => {
  const colors: string[] = []; const r = new Recorder();
  const spy = new Proxy(r.ctx, { set(t, p, v) { if ((p === "fillStyle" || p === "strokeStyle") && typeof v === "string") colors.push(v); (t as unknown as Record<string | symbol, unknown>)[p] = v; return true; }, get(t, p) { const f = (t as unknown as Record<string | symbol, unknown>)[p]; return typeof f === "function" ? (f as (...a: unknown[]) => unknown).bind(t) : f; } });
  drawWinterTrunk(spy);
  for (const col of colors) { const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(col); if (m) assert.ok(!(parseInt(m[2]!, 16) > parseInt(m[1]!, 16) + 12 && parseInt(m[2]!, 16) > parseInt(m[3]!, 16) + 12), "verde: " + col); }
  assert.ok(colors.includes("#ffffff") && colors.includes("#e6f1f7"), "monte de neve no pé");
  const m = metrics(drawWinterTrunk); assert.equal(m.saves, m.restores); assert.ok(m.darkest < 0.2);
});

test("o chão de neve: só tundra e neve profunda em grama ou areia; nada de lago, trilha ou outros biomas", () => {
  for (const biome of ["tundra", "snowfield"]) for (const ground of ["grass", "sand"]) assert.equal(isSnowGround(biome, ground), true, biome + ground);
  for (const [biome, ground] of [["tundra", "water"], ["tundra", "path"], ["frozen-lake", "water"], ["meadow", "grass"], ["woodland", "forest"], ["dunes", "sand"], ["trail", "path"], ["snowfield", "forest"]] as const)
    assert.equal(isSnowGround(biome, ground), false, biome + ground);
});

const rnd = (seed: number) => (i: number): number => { const x = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x); };
function ground(tundra: boolean, seed: number) {
  const r = new Recorder(); const fills: string[] = [], strokes: string[] = [];
  const spy = new Proxy(r.ctx, { set(t, p, v) { if (typeof v === "string") (p === "fillStyle" ? fills : p === "strokeStyle" ? strokes : []).push(v); (t as unknown as Record<string | symbol, unknown>)[p] = v; return true; }, get(t, p) { const f = (t as unknown as Record<string | symbol, unknown>)[p]; return typeof f === "function" ? (f as (...a: unknown[]) => unknown).bind(t) : f; } });
  paintSnowGround(spy, 0, 0, rnd(seed), tundra);
  return { fills, strokes, m: r.metrics() };
}

test("o chão de neve só usa tons de neve, gelo e palha: nunca grama verde nem flor", () => {
  for (let seed = 1; seed <= 30; seed++) for (const tundra of [true, false]) {
    const { fills, strokes } = ground(tundra, seed);
    for (const col of [...fills, ...strokes]) {
      const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(col), rgb = /^rgba?\((\d+),(\d+),(\d+)/.exec(col);
      const [r, g, b] = hex ? [parseInt(hex[1]!, 16), parseInt(hex[2]!, 16), parseInt(hex[3]!, 16)] : rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : [0, 0, 0];
      assert.ok(!(g > r + 25 && g > b + 25), "verde vivo: " + col);
      assert.ok(!(r > b + 60 && r > g + 30), "laranja ou vermelho: " + col);
    }
  }
});

test("sempre tem as cristas de vento (sombra azulada e fio de luz) e os brilhos de gelo; capim e seixo só na tundra, crosta só na neve profunda", () => {
  let tundraGrass = 0, snowCrust = 0, pebbles = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const t = ground(true, seed), s = ground(false, seed);
    for (const g of [t, s]) { assert.ok(g.strokes.includes("rgba(142,170,196,.34)") && g.strokes.includes("rgba(255,255,255,.62)"), "cristas"); assert.equal(g.fills.filter(f => f === "rgba(252,255,255,.7)").length + g.fills.filter(f => f === "rgba(196,232,250,.75)").length, 5, "cinco brilhos"); }
    if (t.strokes.includes("#a79d78")) tundraGrass++; if (t.fills.includes("#8c99a3")) pebbles++;
    assert.ok(!s.strokes.includes("#a79d78") && !s.fills.includes("#8c99a3"), "neve profunda não tem capim nem seixo");
    assert.ok(!t.fills.includes("rgba(186,218,238,.38)"), "tundra não tem crosta");
    if (s.fills.includes("rgba(186,218,238,.38)")) snowCrust++;
  }
  assert.ok(tundraGrass > 15 && tundraGrass < 45, "capim: " + tundraGrass);
  assert.ok(pebbles >= 2 && pebbles < 20, "seixos: " + pebbles);
  assert.ok(snowCrust > 8 && snowCrust < 40, "crosta: " + snowCrust);
});

type Chunky = { chunk(cx: number, cy: number): { props: Scenery[] } };
test("o renderizador marca como nevada só a árvore dos biomas gelados", () => {
  let snowy = 0;
  withDocument({ createElement: () => ({ width: 0, height: 0, getContext: () => new Recorder().ctx }) }, () => {
    const w = new WorldRenderer(SEED) as unknown as Chunky;
    for (let cy = -440; cy < -436; cy++) for (let cx = -194; cx < -186; cx++) for (const p of w.chunk(cx, cy).props.filter(q => q.kind === "tree")) {
      const t = getTile(Math.floor((p.x - 16) / 32), Math.floor((p.y - 23) / 32), SEED);
      assert.equal(p.snow, ["tundra", "snowfield", "frozen-lake"].includes(t.biome) ? true : undefined);
      if (p.snow) snowy++;
    }
    for (let cy = -2; cy < 2; cy++) for (let cx = -3; cx < 3; cx++) for (const p of w.chunk(cx, cy).props.filter(q => q.kind === "tree")) assert.equal(p.snow, undefined, "no Centro a árvore é a de sempre");
  });
  assert.ok(snowy >= 10, "árvores nevadas na amostra: " + snowy);
});

test("a cena escolhe o pinheiro nevado só quando é pinheiro e está no gelo, com sprites próprios; o terreno chama o chão de neve", () => {
  const scenery = readFileSync("src/render/scenery.ts", "utf8");
  assert.match(scenery, /const winter = pine && prop\.snow === true, wb = bucket\(\(prop\.variant - 0\.9\) \/ 0\.1, WINTER_PINE_VARIANTS\)/);
  assert.match(scenery, /sprite\("trunk-winter", 50, 46, 25, 40, drawWinterTrunk\)/);
  assert.match(scenery, /sprite\("crown-winter" \+ wb, 120, 140, 60, 108/);
  const terrain = readFileSync("src/render/terrain.ts", "utf8");
  assert.match(terrain, /if \(isSnowGround\(tile\.biome, tile\.ground\)\) \{/);
  assert.match(terrain, /paintSnowGround\(ctx, x, y, r, tile\.biome === "tundra"\)/);
  assert.doesNotMatch(terrain, /rgba\(252,255,255,\.48\)/, "o pontilhado antigo saiu");
});

/** Todas as cores usadas em preenchimentos, traços e paradas de degradê. */
function paletteOf(draw: (c: CanvasRenderingContext2D) => void): Set<string> {
  const seen = new Set<string>(), r = new Recorder();
  const spy = new Proxy(r.ctx, {
    set(t, p, v) { if ((p === "fillStyle" || p === "strokeStyle") && typeof v === "string") seen.add(v); (t as unknown as Record<string | symbol, unknown>)[p] = v; return true; },
    get(t, p) {
      if (p === "createLinearGradient") return (...a: number[]) => { const g = (t as unknown as { createLinearGradient: (...x: number[]) => { addColorStop: (o: number, c: string) => void } }).createLinearGradient(...a); const add = g.addColorStop.bind(g); g.addColorStop = (o, c) => { seen.add(c); add(o, c); }; return g; };
      const f = (t as unknown as Record<string | symbol, unknown>)[p]; return typeof f === "function" ? (f as (...x: unknown[]) => unknown).bind(t) : f;
    },
  });
  draw(spy);
  return seen;
}

test("o pinheiro nevado tem a contagem exata de peças por formato (seis camadas, agulhas, neve, pico) e as cores-chave", () => {
  const expected: Record<number, number[]> = { 0: [186, 47, 139, 12, 182, 29, 58.82, 104.56], 1: [187, 48, 139, 12, 183, 29, 58.13, 104.08], 2: [186, 47, 139, 12, 182, 29, 56.72, 105.48], 3: [185, 46, 139, 12, 181, 29, 54.84, 105.48] };
  assert.equal(WINTER_PINE_TIERS, 6);
  for (const b of [0, 1, 2, 3]) {
    const m = metrics(c => drawWinterPine(c, b));
    assert.deepEqual([m.paintOps, m.fills, m.strokes, m.gradients, m.curves, m.colors, Number(m.width.toFixed(2)), Number(m.height.toFixed(2))], expected[b], "formato " + b);
  }
  const palette = paletteOf(c => drawWinterPine(c, 0));
  for (const col of ["#c9dcea", "#eef6fb", "#ffffff", "#2d4a38", "#3f8a68", "#143a37", "#245347"]) assert.ok(palette.has(col), "cor " + col);
  const m = metrics(drawWinterTrunk);
  assert.deepEqual([m.paintOps, m.fills, m.strokes, m.gradients, m.curves, m.colors], [16, 6, 10, 1, 8, 12]);
});

test("a assinatura de cada desenho está fixada: qualquer mudança de forma, posição ou cor aparece aqui e pede revisão do desenho", () => {
  assert.deepEqual([0, 1, 2, 3].map(b => metrics(c => drawWinterPine(c, b)).signature), ["9341b607", "39347b88", "c8917743", "49fc597c"]);
  assert.equal(metrics(drawWinterTrunk).signature, "caef9e83");
});

test("o chão de neve tem a contagem exata de peças em 60 sorteios (cristas, brilhos, capim, seixo, crosta)", () => {
  const sum = (tundra: boolean): number[] => {
    let ops = 0, fills = 0, strokes = 0, curves = 0;
    for (let s = 1; s <= 60; s++) { const r = new Recorder(); paintSnowGround(r.ctx, 0, 0, rnd(s), tundra); const m = r.metrics(); ops += m.paintOps; fills += m.fills; strokes += m.strokes; curves += m.curves; }
    return [ops, fills, strokes, curves];
  };
  const glints = (tundra: boolean): number[] => { let a = 0, b = 0; for (let s = 1; s <= 60; s++) { const g = ground(tundra, s); a += g.fills.filter(f => f === "rgba(252,255,255,.7)").length; b += g.fills.filter(f => f === "rgba(196,232,250,.75)").length; } return [a, b]; };
  assert.deepEqual(glints(true), [180, 120], "três brilhos brancos e dois azulados por tile");
  assert.deepEqual(glints(false), [180, 120]);
  assert.deepEqual(sum(true), [885, 497, 388, 585]);
  assert.deepEqual(sum(false), [580, 340, 240, 280]);
});
