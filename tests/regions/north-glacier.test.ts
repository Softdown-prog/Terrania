import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { getTile, isWalkable } from "../../src/world/terrain.ts";
import { getTerrainProfile } from "../../src/world/terrainProfiles.ts";
import { GLACIER_MIN_NORTH, GLACIER_THRESHOLD, glacierNoise, isGlacier } from "../../src/world/north/glacier.ts";
import { ROCK_VARIANTS, drawMossRock, rockStyleFor } from "../../src/render/rocks/index.ts";
import { drawFrostRock, drawIceBlock, ICE_HEIGHT, ICE_SHEET } from "../../src/render/north/rocks/index.ts";
import { WorldRenderer } from "../../src/render/WorldRenderer.ts";
import type { Scenery } from "../../src/render/scenery.ts";
import { Recorder } from "../helpers/recordingContext.ts";
import { withDocument } from "../helpers/paintChunk.ts";

/** Geleiras do Norte (ADR 0200): manchas de blocos de gelo na neve profunda; bloqueiam como pedra, mas são gelo. */
const SEED = 842136;
const signature = (draw: (c: CanvasRenderingContext2D) => void): string => { const r = new Recorder(); draw(r.ctx); return r.metrics().signature; };

/** Amostra a neve do polo: x de −1500 a 1500, y de −7000 a −2500, a cada 7 tiles. */
function sample(visit: (tx: number, ty: number) => void): void {
  for (let ty = -7000; ty < -2500; ty += 7) for (let tx = -1500; tx < 1500; tx += 7) visit(tx, ty);
}

test("a geleira mora na pasta do mundo do Norte e o ruído é puro, de 0 a 1 e muda com a semente", () => {
  assert.equal(existsSync(new URL("../../src/world/north/glacier.ts", import.meta.url)), true);
  assert.equal(existsSync(new URL("../../src/render/north/rocks/iceBlock.ts", import.meta.url)), true);
  for (const [x, y] of [[0, 0], [-78, -4577], [300, -6000], [-1200, -3000]] as const) {
    const n = glacierNoise(x, y, SEED);
    assert.ok(n >= 0 && n <= 1, "faixa " + n);
    assert.equal(glacierNoise(x, y, SEED), n, "puro");
    assert.equal(isGlacier(x, y, SEED), n > GLACIER_THRESHOLD, "é geleira só acima do limiar");
  }
  assert.notEqual(glacierNoise(-78, -4577, SEED), glacierNoise(-78, -4577, SEED + 1), "a semente muda o ruído");
  assert.notEqual(glacierNoise(10, 10, SEED), glacierNoise(40, 10, SEED), "o ruído varia no espaço");
});

test("geleira só em neve profunda de areia, num Norte forte; sempre bloqueia e nunca tem árvore", () => {
  let glaciers = 0;
  sample((tx, ty) => {
    const tile = getTile(tx, ty, SEED);
    if (!tile.glacier) return;
    glaciers++;
    assert.equal(tile.glacier, true);
    assert.equal(tile.biome, "snowfield"); assert.equal(tile.ground, "sand");
    assert.equal(tile.rock, true, "bloqueia como pedra"); assert.equal(tile.tree, false);
    assert.equal(isWalkable(tx, ty, SEED), false);
    assert.ok(getTerrainProfile(tx, ty, SEED).weights.north > GLACIER_MIN_NORTH, "Norte forte");
    assert.equal(isGlacier(tx, ty, SEED), true);
  });
  assert.ok(glaciers > 500, "há geleiras na amostra: " + glaciers);
});

test("a neve do polo tem de 3% a 12% de geleira, em manchas (vizinhos também são geleira)", () => {
  let snow = 0, ice = 0, pairs = 0, both = 0;
  sample((tx, ty) => {
    const t = getTile(tx, ty, SEED);
    if (t.biome === "snowfield" && t.ground === "sand" && getTerrainProfile(tx, ty, SEED).weights.north > GLACIER_MIN_NORTH) { snow++; if (t.glacier) ice++; }
  });
  const share = ice / snow;
  assert.ok(share > 0.03 && share < 0.12, "parcela: " + share.toFixed(3));
  for (let ty = -4600; ty < -4560; ty++) for (let tx = -90; tx < 90; tx++) if (getTile(tx, ty, SEED).glacier) { pairs++; if (getTile(tx + 1, ty, SEED).glacier) both++; }
  assert.ok(pairs > 20 && both / pairs > 0.5, `manchas: ${both}/${pairs}`);
});

test("fora do Norte, da tundra, do lago e do centro: nenhum tile tem a marca de geleira", () => {
  for (const [tx, ty] of [[0, 0], [5, 3], [-40, 20], [1200, 1200], [-1500, 40], [6000, 0], [0, 6000], [-6000, 0], [3, -3], [200, -150]] as const)
    assert.equal(getTile(tx, ty, SEED).glacier, undefined, `${tx},${ty}`);
  let tundra = 0, water = 0;
  sample((tx, ty) => {
    const t = getTile(tx, ty, SEED);
    if (t.biome === "tundra") { tundra++; assert.equal(t.glacier, undefined); }
    if (t.ground === "water") { water++; assert.equal(t.glacier, undefined); }
    if (t.ground === "path") assert.equal(t.glacier, undefined, "a estrada fica livre");
  });
  assert.ok(tundra > 100 && water > 100, "a amostra pegou tundra e lago");
});

test("o tile de geleira é o mesmo sem a marca: a marca só soma (chão, bioma e decoração não mudam)", () => {
  const t = getTile(-78, -4577, SEED), u = getTile(-78, -4577, SEED);
  assert.deepEqual(t, u);
  assert.equal(Object.keys(getTile(0, 0, SEED)).includes("glacier"), false, "tile comum não tem a chave");
});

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

test("o bloco de gelo tem seis formatos estáveis, equilibrados, diferentes da pedra e sem verde", () => {
  const sigs = [0, 1, 2, 3, 4, 5].map(v => signature(c => drawIceBlock(c, v)));
  assert.equal(new Set(sigs).size, ROCK_VARIANTS, "cada formato é um desenho diferente");
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(v => signature(c => drawIceBlock(c, v))), sigs, "estável");
  assert.notDeepEqual(sigs, [0, 1, 2, 3, 4, 5].map(v => signature(c => drawFrostRock(c, v))), "não é a pedra de neve");
  assert.notDeepEqual(sigs, [0, 1, 2, 3, 4, 5].map(v => signature(c => drawMossRock(c, v))), "nem a de musgo");
  for (const v of [0, 1, 2, 3, 4, 5]) {
    const r = new Recorder(); drawIceBlock(r.ctx, v);
    assert.equal(r.metrics().saves, r.metrics().restores, "formato " + v);
    for (const [red, green, blue] of colorsOf(c => drawIceBlock(c, v)))
      assert.ok(blue >= green - 2 && blue >= red, `formato ${v}: cor fora do azul ${red},${green},${blue}`);
  }
});

test("é gelo: azul profundo na sombra, azul claro na luz e branco de neve e de veio", () => {
  const colors = colorsOf(c => drawIceBlock(c, 0));
  const deep = colors.filter(([r, , b]) => b > 90 && r < 60).length;
  const light = colors.filter(([r, g, b]) => r > 190 && g > 225 && b > 245).length;
  const snow = colors.filter(([r, g, b]) => r > 225 && g > 240 && b > 245).length;
  assert.ok(deep >= 3, "azul profundo: " + deep);
  assert.ok(light >= 3, "gelo claro: " + light);
  assert.ok(snow >= 6, "neve e veios brancos: " + snow);
});

test("o bloco é bem mais alto que a pedra de neve: a ponta sobe a uns 40, dentro da folha (pé em 60)", () => {
  const ys = (draw: (c: CanvasRenderingContext2D) => void): number[] => { const ys: number[] = []; const r = new Recorder(); const spy = new Proxy(r.ctx, { get(t, p) { const v = (t as unknown as Record<string | symbol, unknown>)[p]; if (p === "lineTo" || p === "moveTo") return (x: number, y: number) => { ys.push(y); (v as (a: number, b: number) => void).call(t, x, y); }; return typeof v === "function" ? (v as (...x: unknown[]) => unknown).bind(t) : v; } }); draw(spy); return ys; };
  for (const v of [0, 1, 2, 3, 4, 5]) {
    const ice = Math.min(...ys(c => drawIceBlock(c, v))), rock = Math.min(...ys(c => drawFrostRock(c, v)));
    assert.ok(ice < rock - 15, `formato ${v}: ${ice} contra ${rock}`);
    assert.ok(ice >= -ICE_HEIGHT && ice <= -36, `formato ${v}: ponta em ${ice}`);
    assert.ok(ICE_HEIGHT < ICE_SHEET.anchorY, "cabe na folha");
  }
});

type Chunky = { chunk(cx: number, cy: number): { props: Scenery[] } };
const propsOf = (cx: number, cy: number): Scenery[] => withDocument(
  { createElement: () => ({ width: 0, height: 0, getContext: () => new Recorder().ctx }) },
  () => (new WorldRenderer(SEED) as unknown as Chunky).chunk(cx, cy).props.filter(p => p.kind === "rock"));

test("o renderizador põe o estilo gelo só nos tiles de geleira; o resto segue o bioma", () => {
  let ice = 0, other = 0;
  for (let cy = -290; cy < -284; cy++) for (let cx = -8; cx < 0; cx++) for (const p of propsOf(cx, cy)) {
    const tx = Math.floor((p.x - 16) / 32), ty = Math.floor((p.y - 23) / 32), tile = getTile(tx, ty, SEED);
    if (tile.glacier) { assert.equal(p.rockStyle, "ice"); ice++; }
    else { assert.equal(p.rockStyle, rockStyleFor(tile.biome)); other++; }
  }
  assert.ok(ice >= 20, "blocos de gelo na amostra: " + ice);
  assert.ok(other >= 1, "pedras comuns também: " + other);
});

test("a cena pinta o estilo gelo com o pintor do Norte e o terreno liga a geleira ao ruído único", () => {
  const scenery = readFileSync("src/render/scenery.ts", "utf8");
  assert.match(scenery, /style === "ice" \? drawIceBlock\(c, b\)/);
  const terrain = readFileSync("src/world/terrain.ts", "utf8");
  assert.match(terrain, /biome === 'snowfield' && ground === 'sand' && p\.weights\.north > GLACIER_MIN_NORTH && isGlacier\(tx, ty, seed\)/);
  assert.match(terrain, /const rock = glacier \|\|/);
  assert.match(terrain, /const tree = !cleared && !campClear && !glacier &&/);
  const renderer = readFileSync("src/render/WorldRenderer.ts", "utf8");
  assert.match(renderer, /tile\.glacier \? "ice" as const : rockStyleFor\(tile\.biome\)/);
});

test("o desenho do bloco tem todas as peças: cristais de trás, o principal e os da frente, sombra, avental, gelo pendurado, neve e faíscas (contagem exata)", () => {
  /** [paintOps, fills, strokes, gradientes, moveTo, lineTo]: 4 cristais nos formatos 0 e 3, 5 nos demais. */
  const expected: Record<number, number[]> = { 0: [86, 63, 23, 8, 61, 132], 3: [86, 63, 23, 8, 61, 132], 1: [102, 74, 28, 10, 74, 162], 2: [102, 74, 28, 10, 74, 162], 4: [102, 74, 28, 10, 74, 162], 5: [102, 74, 28, 10, 74, 162] };
  for (const v of [0, 1, 2, 3, 4, 5]) {
    const r = new Recorder(); const n = { moveTo: 0, lineTo: 0 };
    const spy = new Proxy(r.ctx, { get(t, p) { const f = (t as unknown as Record<string | symbol, unknown>)[p]; if (p === "moveTo" || p === "lineTo") return (...a: number[]) => { n[p]++; (f as (...x: number[]) => void).apply(t, a); }; return typeof f === "function" ? (f as (...x: unknown[]) => unknown).bind(t) : f; } });
    drawIceBlock(spy, v);
    const m = r.metrics();
    assert.deepEqual([m.paintOps, m.fills, m.strokes, m.gradients, n.moveTo, n.lineTo], expected[v], "formato " + v);
    assert.ok(m.width > 60 && m.width < 66, "o avental de gelo alarga o desenho: " + m.width);
    assert.ok(m.colors >= 25, "paleta rica: " + m.colors);
  }
});

test("o formato muda de verdade com a variação: a ponta mais alta pende para um lado nos pares e para o outro nos ímpares, e sobe a alturas diferentes", () => {
  const tips = [0, 1, 2, 3, 4, 5].map(v => {
    let tip: [number, number] = [0, 0]; const r = new Recorder();
    const spy = new Proxy(r.ctx, { get(t, p) { const f = (t as unknown as Record<string | symbol, unknown>)[p]; if (p === "moveTo" || p === "lineTo") return (x: number, y: number) => { if (y < tip[1]) tip = [x, y]; (f as (a: number, b: number) => void).call(t, x, y); }; return typeof f === "function" ? (f as (...x: unknown[]) => unknown).bind(t) : f; } });
    drawIceBlock(spy, v);
    return tip;
  });
  const mean = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
  assert.ok(mean([1, 3, 5].map(i => tips[i]![0])) > mean([0, 2, 4].map(i => tips[i]![0])) + 3, "os ímpares pendem para a direita");
  assert.ok(new Set(tips.map(t => t[1].toFixed(3))).size >= 5, "alturas diferentes: " + tips.map(t => t[1].toFixed(2)).join(" "));
});

test("o gelo claro tem tom azulado (não é branco): há a cor do gelo iluminado", () => {
  const colors = colorsOf(c => drawIceBlock(c, 0));
  assert.ok(colors.some(([r, g, b]) => r > 200 && r < 230 && g > 235 && b > 250), "gelo claro #d9f3ff");
});

test("o ruído fixa os números: valores de referência em três lugares da neve", () => {
  assert.deepEqual([[-78, -4577], [300, -6000], [-1200, -3000]].map(([x, y]) => Number(glacierNoise(x!, y!, SEED).toFixed(4))), [0.7262, 0.3173, 0.5649]);
});

test("na borda do Norte (peso 0,42 a 0,6) a neve fica livre mesmo onde o ruído pediria gelo", () => {
  let candidates = 0;
  for (let ty = -4400; ty < -1500; ty += 3) for (let tx = -1500; tx < 1500; tx += 3) {
    const t = getTile(tx, ty, SEED), w = getTerrainProfile(tx, ty, SEED).weights.north;
    if (t.biome === "snowfield" && t.ground === "sand" && w > 0.42 && w <= GLACIER_MIN_NORTH && isGlacier(tx, ty, SEED)) { candidates++; assert.equal(t.glacier, undefined, `${tx},${ty}`); }
  }
  assert.ok(candidates >= 5, "candidatos na borda: " + candidates);
});

test("as assinaturas do bloco de gelo estão fixadas: qualquer mudança de forma, posição ou cor pede revisão do desenho (ADR 0201)", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(v => signature(c => drawIceBlock(c, v))), ["e3ee060", "d99ad0f0", "bcb6f7e8", "7be6a414", "b2b07d1e", "ead797a2"]);
});
