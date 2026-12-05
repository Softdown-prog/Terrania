import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { getTile } from "../../src/world/terrain.ts";
import { ROCK_VARIANTS, drawMossRock, rockStyleFor, rockVariant } from "../../src/render/rocks/index.ts";
import { drawFrostRock } from "../../src/render/north/rocks/index.ts";
import { WorldRenderer } from "../../src/render/WorldRenderer.ts";
import type { Scenery } from "../../src/render/scenery.ts";
import { Recorder } from "../helpers/recordingContext.ts";
import { withDocument } from "../helpers/paintChunk.ts";

/** Pedra do Norte (ADR 0188): rocha azulada com neve em cima e no pé, sem musgo. */
const SEED = 842136;
const signature = (draw: (c: CanvasRenderingContext2D) => void): string => { const r = new Recorder(); draw(r.ctx); return r.metrics().signature; };

/** Todas as cores usadas em preenchimentos e traços (inclusive paradas de gradiente), como [r, g, b]. */
function colorsOf(draw: (c: CanvasRenderingContext2D) => void): Array<[number, number, number]> {
  const recorder = new Recorder(), seen: Array<[number, number, number]> = [];
  const note = (value: unknown): void => {
    if (typeof value !== "string") return;
    const hex = /^#([0-9a-f]{6})/i.exec(value), rgb = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(value);
    if (hex) seen.push([parseInt(hex[1]!.slice(0, 2), 16), parseInt(hex[1]!.slice(2, 4), 16), parseInt(hex[1]!.slice(4, 6), 16)]);
    else if (rgb) seen.push([Number(rgb[1]), Number(rgb[2]), Number(rgb[3])]);
  };
  const spy = new Proxy(recorder.ctx, {
    get(t, p) {
      if (p === "createLinearGradient" || p === "createRadialGradient")
        return (...a: number[]) => { const g = (t as unknown as Record<string, (...x: number[]) => { addColorStop: (o: number, c: string) => void }>)[p as string]!(...a); const add = g.addColorStop.bind(g); g.addColorStop = (o, c) => { note(c); add(o, c); }; return g; };
      const v = (t as unknown as Record<string | symbol, unknown>)[p];
      return typeof v === "function" ? (v as (...x: unknown[]) => unknown).bind(t) : v;
    },
    set(t, p, v) { if (p === "fillStyle" || p === "strokeStyle") note(v); (t as unknown as Record<string | symbol, unknown>)[p] = v; return true; },
  });
  draw(spy);
  return seen;
}

test("a pedra do Norte mora na pasta do Norte, com o seu índice", () => {
  assert.equal(existsSync(new URL("../../src/render/north/rocks/frostRock.ts", import.meta.url)), true);
  const files = readdirSync(new URL("../../src/render/north/rocks/", import.meta.url)).map(f => f.replace(/\.ts$/, "")).sort();
  assert.deepEqual(files, ["frostRock", "iceBlock", "index"]);
});

test("seis formatos diferentes, estáveis, equilibrados e sem nenhum verde (nem musgo)", () => {
  const sigs = [0, 1, 2, 3, 4, 5].map(v => signature(c => drawFrostRock(c, v)));
  assert.equal(new Set(sigs).size, ROCK_VARIANTS, "cada formato é um desenho diferente");
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(v => signature(c => drawFrostRock(c, v))), sigs, "estável");
  assert.notDeepEqual(sigs, [0, 1, 2, 3, 4, 5].map(v => signature(c => drawMossRock(c, v))), "não é a pedra de musgo");
  for (const v of [0, 1, 2, 3, 4, 5]) {
    const r = new Recorder(); drawFrostRock(r.ctx, v);
    assert.equal(r.metrics().saves, r.metrics().restores, "formato " + v);
    for (const [red, green, blue] of colorsOf(c => drawFrostRock(c, v)))
      assert.ok(!(green > red + 6 && green > blue + 6), `formato ${v}: cor esverdeada ${red},${green},${blue}`);
  }
});

test("é rocha com neve: tem cores bem claras (neve) e azuladas (rocha), e o azul vence o vermelho", () => {
  const colors = colorsOf(c => drawFrostRock(c, 0));
  const snow = colors.filter(([r, g, b]) => r > 225 && g > 235 && b > 240).length;
  const rock = colors.filter(([r, g, b]) => b > r + 10 && r < 120).length;
  assert.ok(snow >= 6, "neve: " + snow);
  assert.ok(rock >= 3, "rocha azulada: " + rock);
  assert.ok(colors.every(([r, , b]) => b >= r - 2), "nenhuma cor mais vermelha que azul");
});

test("o estilo do Norte vale só nos biomas gelados", () => {
  for (const biome of ["tundra", "snowfield", "frozen-lake"] as const) assert.equal(rockStyleFor(biome), "frost", biome);
  for (const biome of ["meadow", "woodland", "trail", "highlands", "stone-peak", "volcanic", "beach", "island", "open-sea", "black-lake", "oasis"] as const)
    assert.notEqual(rockStyleFor(biome), "frost", biome);
});

type Chunky = { chunk(cx: number, cy: number): { props: Scenery[] } };
const propsOf = (cx: number, cy: number): Scenery[] => withDocument(
  { createElement: () => ({ width: 0, height: 0, getContext: () => new Recorder().ctx }) },
  () => (new WorldRenderer(SEED) as unknown as Chunky).chunk(cx, cy).props.filter(p => p.kind === "rock"));

test("o renderizador põe o estilo do Norte nas pedras da neve e da tundra, e o da pedra segue o bioma do tile", () => {
  let frost = 0;
  for (let cy = -440; cy < -436; cy++) for (let cx = -194; cx < -186; cx++) for (const p of propsOf(cx, cy)) {
    const tx = Math.floor((p.x - 16) / 32), ty = Math.floor((p.y - 23) / 32);
    const tile = getTile(tx, ty, SEED);
    assert.equal(p.rockStyle, tile.glacier ? "ice" : rockStyleFor(tile.biome));
    assert.equal(p.variant, rockVariant(tx, ty, SEED));
    if (p.rockStyle === "frost") frost++;
  }
  assert.ok(frost >= 5, "pedras de neve na amostra: " + frost);
});

test("a cena pinta o estilo do Norte com o pintor do Norte e um sprite próprio", () => {
  const source = readFileSync("src/render/scenery.ts", "utf8");
  assert.match(source, /style === "frost" \? drawFrostRock\(c, b\)/);
  assert.match(source, /`rock-\$\{style\}-\$\{b\}`/);
});

test("a pedra tem a mesma contagem de peças nos seis formatos (facetas, estratos, neve em tufos, geada) e assinaturas fixadas (ADR 0201)", () => {
  for (const v of [0, 1, 2, 3, 4, 5]) {
    const m = new Recorder(); drawFrostRock(m.ctx, v); const x = m.metrics();
    assert.deepEqual([x.paintOps, x.fills, x.strokes, x.gradients, x.curves, x.colors], [34, 22, 12, 3, 24, 30], "formato " + v);
  }
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(v => signature(c => drawFrostRock(c, v))), ["1dd23a26", "4ef7d69b", "b6712dd2", "974e4ffa", "c4fa11fc", "bec05759"]);
});
