import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { CHUNK_PIXELS, CHUNK_TILES, TILE_SIZE, getTile } from "../../src/world/terrain.ts";
import { COAST_WOBBLE, CRACK_DARK, CRACK_LIGHT, ICE_CLEAR, ICE_DEEP, ICE_FROST, LAKE_SIZE, LAKE_STEP, RIM, SNOW_BANK, frozenLakeLayerCanvas,
  cracksAt, lakeCoverage, lerpColor, shadeFrozenLake, wobbledCoverage, type LakeAt } from "../../src/render/north/terrain/frozenLake/index.ts";
import { paintChunk, withDocument } from "../helpers/paintChunk.ts";
import { Recorder } from "../helpers/recordingContext.ts";

/**
 * Lago congelado do Norte (ADR 0187): costa orgânica que segue a colisão, gelo com manchas grossas e finas, rachaduras
 * só longe da borda, monte de neve na margem e fio branco. O sombreamento é puro, então a forma se prova sem navegador.
 */
const SEED = 842136;
const luma = (r: number, g: number, b: number): number => (r * .2126 + g * .7152 + b * .0722) / 255;
const lakeAtChunk = (cx: number, cy: number): LakeAt => (lx, ly) => {
  const tile = getTile(cx * CHUNK_TILES + lx, cy * CHUNK_TILES + ly, SEED);
  return tile.ground === "water" && tile.biome === "frozen-lake";
};
/** Chunks de exemplo no Norte: dois só de gelo lado a lado, um com a costa e o vilarejo, sem gelo. */
const FULL = [-122, -440] as const, FULL_EAST = [-121, -440] as const, COAST = [-193, -440] as const, COAST_SOUTH = [-193, -439] as const, VILLAGE = [0, 0] as const;
const at = (data: Uint8ClampedArray, i: number, j: number): [number, number, number, number] => {
  const o = (j * LAKE_SIZE + i) * 4;
  return [data[o]!, data[o + 1]!, data[o + 2]!, data[o + 3]!];
};

test("cada assunto do gelo está no seu arquivo, na pasta do Norte", () => {
  assert.equal(existsSync(new URL("../../src/render/north/terrain/frozenLake/index.ts", import.meta.url)), true);
  const files = readdirSync(new URL("../../src/render/north/terrain/frozenLake/", import.meta.url)).map(f => f.replace(/\.ts$/, "")).sort();
  assert.deepEqual(files, ["coverage", "index", "layer", "palette", "shade"]);
});

test("os chunks de exemplo são o que dizem ser: gelo puro, costa e sem gelo", () => {
  const count = (c: readonly [number, number]): number => { let n = 0; const f = lakeAtChunk(...c); for (let y = 0; y < CHUNK_TILES; y++) for (let x = 0; x < CHUNK_TILES; x++) if (f(x, y)) n++; return n; };
  assert.equal(count(FULL), CHUNK_TILES * CHUNK_TILES);
  assert.equal(count(FULL_EAST), CHUNK_TILES * CHUNK_TILES);
  const coast = count(COAST);
  assert.ok(coast > 40 && coast < CHUNK_TILES * CHUNK_TILES - 40, `costa: ${coast}`);
  assert.equal(count(VILLAGE), 0);
});

test("a cobertura vale 1 dentro, 0 na terra e 0,5 exatamente na borda entre um tile de gelo e um de terra", () => {
  const half: LakeAt = lx => lx < 0;
  assert.equal(lakeCoverage(half, -3.5, 4.5), 1);
  assert.equal(lakeCoverage(half, 3.5, 4.5), 0);
  assert.equal(lakeCoverage(half, 0, 4.5), 0.5, "a costa passa pela borda do tile, onde fica a colisão");
  const spot: LakeAt = (lx, ly) => lx === 2 && ly === 2;
  assert.equal(lakeCoverage(spot, 2.5, 2.5), 1);
  assert.ok(lakeCoverage(spot, 3, 3) === 0.25 && lakeCoverage(spot, 3, 2.5) === 0.5, "o canto de um tile isolado é arredondado");
  assert.equal(lakeCoverage(() => false, 1.3, 7.7), 0);
});

test("a ondulação da costa é limitada: dentro continua gelo e longe do lago nunca vira gelo", () => {
  let maxWobble = 0; const differs = new Set<number>();
  for (let i = 0; i < 4000; i++) {
    const gx = (i % 80) * 0.77 - 2000, gy = Math.floor(i / 80) * 0.83 - 7000;
    const w = wobbledCoverage(0, gx, gy, SEED);
    maxWobble = Math.max(maxWobble, Math.abs(w));
    assert.ok(w < 0.5 && wobbledCoverage(1, gx, gy, SEED) > 0.5, "o miolo fica gelo e a terra fica terra");
    assert.equal(w, wobbledCoverage(0, gx, gy, SEED));
    differs.add(Math.round(w * 1000));
  }
  assert.equal(COAST_WOBBLE, 0.3);
  assert.ok(maxWobble <= COAST_WOBBLE * 1.3 && maxWobble > 0.08, "ondula de verdade, dentro do limite: " + maxWobble);
  assert.ok(differs.size > 200, "a ondulação varia pela posição");
  assert.notEqual(wobbledCoverage(0, -2000.4, -7000.4, SEED), wobbledCoverage(0, -2000.4, -7000.4, SEED + 1), "e pela semente");
});

test("as cores do gelo e o misturador", () => {
  assert.deepEqual(ICE_CLEAR, [0x5a, 0x9c, 0xbf]); assert.deepEqual(ICE_DEEP, [0x3b, 0x7d, 0xa6]); assert.deepEqual(ICE_FROST, [0xc6, 0xe4, 0xef]);
  assert.deepEqual(CRACK_LIGHT, [0xea, 0xf7, 0xfc]); assert.deepEqual(CRACK_DARK, [0x2b, 0x5a, 0x7a]);
  assert.deepEqual(SNOW_BANK, [0xd3, 0xe5, 0xf0]); assert.deepEqual(RIM, [0xf6, 0xfc, 0xff]);
  assert.deepEqual(lerpColor(ICE_CLEAR, ICE_FROST, 0), ICE_CLEAR);
  assert.deepEqual(lerpColor(ICE_CLEAR, ICE_FROST, 5), ICE_FROST);
  assert.deepEqual(lerpColor(ICE_CLEAR, ICE_FROST, Number.NaN), ICE_CLEAR);
  const mid = lerpColor(ICE_DEEP, ICE_FROST, 0.5);
  assert.ok(mid[0] > ICE_DEEP[0] && mid[0] < ICE_FROST[0]);
});

test("o sombreamento é puro e estável, e sem gelo por perto não pinta nada", () => {
  const first = shadeFrozenLake(...FULL, SEED, lakeAtChunk(...FULL));
  assert.equal(first.length, LAKE_SIZE * LAKE_SIZE * 4);
  assert.equal(LAKE_SIZE * LAKE_STEP, CHUNK_PIXELS);
  assert.deepEqual(shadeFrozenLake(...FULL, SEED, lakeAtChunk(...FULL)), first);
  assert.notDeepEqual(shadeFrozenLake(...FULL, SEED + 1, lakeAtChunk(...FULL)), first, "a semente muda as manchas e as rachaduras");
  assert.equal(shadeFrozenLake(...VILLAGE, SEED, lakeAtChunk(...VILLAGE)).every(v => v === 0), true, "transparente em chunk sem gelo");
});

test("no meio do lago o gelo é opaco, azul e claro, com manchas (nada é chapado) e rachaduras finas", () => {
  const data = shadeFrozenLake(...FULL, SEED, lakeAtChunk(...FULL));
  let min = 1, max = 0, cracks = 0, total = 0;
  for (let j = 8; j < LAKE_SIZE - 8; j++) for (let i = 8; i < LAKE_SIZE - 8; i++) {
    const [r, g, b, a] = at(data, i, j);
    assert.equal(a, 255, `${i},${j}`);
    assert.ok(b > r, `gelo azulado em ${i},${j}: ${r},${g},${b}`);
    const l = luma(r, g, b);
    min = Math.min(min, l); max = Math.max(max, l); total++;
    if (luma(r, g, b) > 0.7) cracks++;
  }
  assert.ok(max - min > 0.15, "o gelo não é chapado: " + (max - min));
  assert.ok(cracks > 20, "há rachaduras claras: " + cracks);
  assert.ok(cracks / total < 0.08, "e elas são finas: " + cracks / total);
});

/** Centro da amostra (i, j) de um chunk, em tiles do mundo. */
const worldAt = (chunk: readonly [number, number], i: number, j: number): [number, number] =>
  [chunk[0] * CHUNK_TILES + ((i + 0.5) * LAKE_STEP) / TILE_SIZE, chunk[1] * CHUNK_TILES + ((j + 0.5) * LAKE_STEP) / TILE_SIZE];

test("as rachaduras são fios raros, puros e diferentes por semente; a clara e a escura não são a mesma rede", () => {
  let light = 0, dark = 0, both = 0, n = 0;
  for (let j = 0; j < 120; j++) for (let i = 0; i < 120; i++) {
    const gx = -2000 + i * 0.37, gy = -7000 + j * 0.37, c = cracksAt(gx, gy, SEED);
    n++; if (c.light > 0.5) light++; if (c.dark > 0.5) dark++; if (c.light > 0.5 && c.dark > 0.5) both++;
    assert.deepEqual(c, cracksAt(gx, gy, SEED));
    assert.ok(c.light >= 0 && c.light <= 1 && c.dark >= 0 && c.dark <= 1);
  }
  assert.ok(light / n > 0.002 && light / n < 0.06, `fios claros ${light / n}`);
  assert.ok(dark / n > 0.002 && dark / n < 0.06, `fios escuros ${dark / n}`);
  assert.ok(both < Math.min(light, dark) * 0.5, "as duas redes cruzam pouco");
  let differ = 0;
  for (let k = 0; k < 4000; k++) { const gx = -2000 + k * 0.173, gy = -7000 + k * 0.211; if (cracksAt(gx, gy, SEED).light !== cracksAt(gx, gy, SEED + 1).light) differ++; }
  assert.ok(differ > 150, "a semente muda onde ficam as rachaduras: " + differ);
});

test("onde há rachadura clara o gelo é bem mais claro, e onde há escura é mais escuro, só no miolo", () => {
  const data = shadeFrozenLake(...FULL, SEED, lakeAtChunk(...FULL));
  const stat = { lightHit: [0, 0], dark: [0, 0], none: [0, 0] };
  for (let j = 8; j < LAKE_SIZE - 8; j++) for (let i = 8; i < LAKE_SIZE - 8; i++) {
    const [gx, gy] = worldAt(FULL, i, j), c = cracksAt(gx, gy, SEED), [r, g, b] = at(data, i, j), l = luma(r, g, b);
    const bucket = c.light > 0.9 && c.dark < 0.05 ? stat.lightHit : c.dark > 0.9 && c.light < 0.05 ? stat.dark : c.light < 0.01 && c.dark < 0.01 ? stat.none : null;
    if (bucket) { bucket[0]! += l; bucket[1]!++; }
  }
  const mean = (b: number[]): number => b[0]! / b[1]!;
  assert.ok(stat.lightHit[1]! >= 5 && stat.dark[1]! >= 5 && stat.none[1]! > 5000, JSON.stringify(stat));
  assert.ok(mean(stat.lightHit) > mean(stat.none) + 0.1, `clara ${mean(stat.lightHit)} contra gelo liso ${mean(stat.none)}`);
  assert.ok(mean(stat.dark) < mean(stat.none) - 0.05, `escura ${mean(stat.dark)} contra gelo liso ${mean(stat.none)}`);
});

test("perto da costa o gelo é liso: as rachaduras só começam longe da borda", () => {
  const sums = { crack: [0, 0], plain: [0, 0] };
  for (const chunk of [COAST, [-192, -440], [-185, -440], [-181, -440], [-153, -440], [-146, -440]] as const) {
    const lakeAt = lakeAtChunk(...chunk), data = shadeFrozenLake(...chunk, SEED, lakeAt);
    for (let j = 0; j < LAKE_SIZE; j++) for (let i = 0; i < LAKE_SIZE; i++) {
      const [r, g, b, a] = at(data, i, j);
      if (a < 250) continue;
      const tx = ((i + 0.5) * LAKE_STEP) / TILE_SIZE, ty = ((j + 0.5) * LAKE_STEP) / TILE_SIZE;
      const cov = wobbledCoverage(lakeCoverage(lakeAt, tx, ty), chunk[0] * CHUNK_TILES + tx, chunk[1] * CHUNK_TILES + ty, SEED);
      if (cov > 0.6) continue;
      const [gx, gy] = worldAt(chunk, i, j), c = cracksAt(gx, gy, SEED);
      const bucket = c.light > 0.3 ? sums.crack : c.light < 0.01 ? sums.plain : null;
      if (bucket) { bucket[0]! += luma(r, g, b); bucket[1]!++; }
    }
  }
  assert.ok(sums.crack[1]! >= 2 && sums.plain[1]! > 300, JSON.stringify(sums));
  assert.ok(Math.abs(sums.crack[0]! / sums.crack[1]! - sums.plain[0]! / sums.plain[1]!) < 0.08, "na faixa da borda o fio claro não aparece");
});

test("as rachaduras escuras também existem", () => {
  const data = shadeFrozenLake(...FULL, SEED, lakeAtChunk(...FULL));
  const base = lerpColor(ICE_CLEAR, ICE_DEEP, 0.7), floor = luma(...base) - 0.05;
  let dark = 0;
  for (let j = 8; j < LAKE_SIZE - 8; j++) for (let i = 8; i < LAKE_SIZE - 8; i++) { const [r, g, b] = at(data, i, j); if (luma(r, g, b) < floor) dark++; }
  assert.ok(dark > 10, "fios escuros no gelo: " + dark);
});

/** Primeira coluna de gelo (alfa pleno) numa linha, a partir da terra; o monte de neve nunca passa de 80 % de opacidade. */
const isIcePixel = (data: Uint8ClampedArray, i: number, j: number): boolean => at(data, i, j)[3] >= 250;

test("a costa fica perto da borda do tile (a colisão) e a terra longe do lago não recebe nada", () => {
  let boundaries = 0, farLand = 0, deepIce = 0;
  for (const chunk of [COAST, [-192, -440], [-185, -440], [-181, -440], [-153, -440], [-146, -440]] as const) {
    const lakeAt = lakeAtChunk(...chunk), data = shadeFrozenLake(...chunk, SEED, lakeAt);
    for (let ly = 0; ly < CHUNK_TILES; ly++) for (let lx = 0; lx < CHUNK_TILES; lx++) {
      const ci = Math.round(((lx + 0.5) * TILE_SIZE) / LAKE_STEP), cj = Math.round(((ly + 0.5) * TILE_SIZE) / LAKE_STEP);
      let around = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (lakeAt(lx + dx, ly + dy)) around++;
      if (lakeAt(lx, ly) && around === 9) { deepIce++; assert.ok(isIcePixel(data, ci, cj), `centro de gelo em ${chunk} ${lx},${ly}`); }
      if (!lakeAt(lx, ly) && around === 0) { farLand++; assert.equal(at(data, ci, cj)[3], 0, `terra seca em ${chunk} ${lx},${ly}`); }
      if (lakeAt(lx, ly) && !lakeAt(lx + 1, ly) && lakeAt(lx, ly - 1) && !lakeAt(lx + 1, ly - 1) && lakeAt(lx, ly + 1) && !lakeAt(lx + 1, ly + 1)) {
        const edge = ((lx + 1) * TILE_SIZE) / LAKE_STEP;
        let last = -1;
        for (let i = Math.max(0, Math.floor(edge) - 8); i < Math.min(LAKE_SIZE, Math.ceil(edge) + 8); i++) if (isIcePixel(data, i, cj)) last = i;
        assert.ok(last >= 0, `gelo na costa de ${chunk} ${lx},${ly}`);
        assert.ok(Math.abs((last + 1) * LAKE_STEP - (lx + 1) * TILE_SIZE) <= 14, `a costa de ${chunk} ${lx},${ly} está em ${(last + 1) * LAKE_STEP}, a borda em ${(lx + 1) * TILE_SIZE}`);
        boundaries++;
      }
    }
  }
  assert.ok(boundaries >= 3 && farLand >= 20 && deepIce >= 20, `${boundaries}/${farLand}/${deepIce}`);
});

test("o monte de neve existe só na margem, junto do gelo, e é claro e meio transparente", () => {
  const lakeAt = lakeAtChunk(...COAST), data = shadeFrozenLake(...COAST, SEED, lakeAt);
  let bank = 0;
  for (let j = 0; j < LAKE_SIZE; j++) for (let i = 0; i < LAKE_SIZE; i++) {
    const [r, g, b, a] = at(data, i, j);
    if (a > 0 && a < 250) {
      bank++;
      if (a < 150) assert.ok(luma(r, g, b) > 0.8 && b >= r, `monte claro e azulado em ${i},${j}: ${r},${g},${b}`);
      const lx = Math.floor((i * LAKE_STEP) / TILE_SIZE), ly = Math.floor((j * LAKE_STEP) / TILE_SIZE);
      let near = false;
      for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) if (lakeAt(lx + dx, ly + dy)) { near = true; break; }
      assert.ok(near, `neve longe do gelo em ${lx},${ly}`);
    }
  }
  assert.ok(bank > 200, "há monte de neve na margem: " + bank);
});

test("o fio branco: a linha junto da costa é mais clara que a faixa logo dentro, e fina", () => {
  const data = shadeFrozenLake(...COAST, SEED, lakeAtChunk(...COAST));
  const nearest = (i: number, j: number, reach: number): boolean => {
    for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
      const x = i + dx, y = j + dy;
      if (x >= 0 && y >= 0 && x < LAKE_SIZE && y < LAKE_SIZE && at(data, x, y)[3] < 250) return true;
    }
    return false;
  };
  let ringSum = 0, ringN = 0, bandSum = 0, bandN = 0, ice = 0;
  for (let j = 0; j < LAKE_SIZE; j++) for (let i = 0; i < LAKE_SIZE; i++) {
    const [r, g, b, a] = at(data, i, j);
    if (a < 250) continue;
    ice++;
    if (nearest(i, j, 2)) { ringSum += luma(r, g, b); ringN++; }
    else if (nearest(i, j, 7)) { bandSum += luma(r, g, b); bandN++; }
  }
  assert.ok(ringN > 100 && bandN > 300, `${ringN}/${bandN}`);
  assert.ok(ringSum / ringN > bandSum / bandN + 0.03, `linha ${ringSum / ringN} contra faixa ${bandSum / bandN}`);
  assert.ok(ringN / ice < 0.2, "a linha é fina: " + ringN / ice);
});

test("chunks vizinhos se encaixam: o salto na emenda nunca passa do maior salto dentro do chunk", () => {
  const a = shadeFrozenLake(...FULL, SEED, lakeAtChunk(...FULL)), b = shadeFrozenLake(...FULL_EAST, SEED, lakeAtChunk(...FULL_EAST));
  const c = shadeFrozenLake(...COAST, SEED, lakeAtChunk(...COAST)), d = shadeFrozenLake(...COAST_SOUTH, SEED, lakeAtChunk(...COAST_SOUTH));
  const jump = (p: [number, number, number, number], q: [number, number, number, number]): number =>
    Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]), Math.abs(p[3] - q[3]));
  let inner = 0, seam = 0, innerV = 0, seamV = 0;
  for (let k = 0; k < LAKE_SIZE; k++) {
    for (let i = 0; i < LAKE_SIZE - 1; i++) { inner = Math.max(inner, jump(at(a, i, k), at(a, i + 1, k))); innerV = Math.max(innerV, jump(at(c, k, i), at(c, k, i + 1))); }
    seam = Math.max(seam, jump(at(a, LAKE_SIZE - 1, k), at(b, 0, k)));
    seamV = Math.max(seamV, jump(at(c, k, LAKE_SIZE - 1), at(d, k, 0)));
  }
  assert.ok(inner > 0 && innerV > 0, "o chunk tem variação");
  assert.ok(seam <= inner, `emenda horizontal ${seam} contra ${inner}`);
  assert.ok(seamV <= innerV, `emenda vertical ${seamV} contra ${innerV}`);
});

test("a camada do chunk devolve null sem gelo por perto e sem Canvas completo, e é montada com o sombreamento", () => {
  const recorders: Recorder[] = [];
  const full = (r: Recorder): CanvasRenderingContext2D => new Proxy(r.ctx, { get(t, p) {
    if (p === "createImageData") return (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });
    const v = (t as unknown as Record<string | symbol, unknown>)[p]; return typeof v === "function" ? (v as (...x: unknown[]) => unknown).bind(t) : v; } });
  const doc = { createElement: () => { const r = new Recorder(); recorders.push(r); return { width: 0, height: 0, getContext: () => full(r) }; } };
  assert.equal(withDocument(doc, () => frozenLakeLayerCanvas(...VILLAGE, SEED, lakeAtChunk(...VILLAGE))), null);
  assert.equal(recorders.length, 0, "nem cria canvas sem gelo");
  const noImageData = { createElement: () => ({ width: 0, height: 0, getContext: () => ({}) }) };
  assert.equal(withDocument(noImageData, () => frozenLakeLayerCanvas(...FULL, SEED, lakeAtChunk(...FULL))), null);
  const edgeOnly: LakeAt = (lx, ly) => lx === -2 && ly === 5;
  assert.notEqual(withDocument(doc, () => frozenLakeLayerCanvas(0, 0, SEED, edgeOnly)), null);
  const outer: LakeAt = (lx, ly) => lx === -3 && ly === 5;
  assert.equal(withDocument(doc, () => frozenLakeLayerCanvas(0, 0, SEED, outer)), null, "mais longe que a margem não conta");
});

test("o chunk com gelo ganha a camada sobre o chão; sem gelo ela nunca é montada", () => {
  const lake = paintChunk(...COAST, SEED), village = paintChunk(...VILLAGE, SEED);
  const shade = [...shadeFrozenLake(...COAST, SEED, lakeAtChunk(...COAST)).slice(0, 64)].join(",");
  assert.ok(lake.puts.map(p => p.join(",")).includes(shade), "o sombreamento do gelo é gravado");
  assert.equal(village.puts.some(p => p.join(",") === shade), false);
  const layerDraws = (r: typeof lake): number => r.draws.filter(d => d.args.length === 2 && d.args[0] === 0 && d.args[1] === 0 && d.alpha === 1).length;
  assert.equal(layerDraws(village), 0);
  assert.ok(layerDraws(lake) >= 1, "e a camada é desenhada no chunk, com opacidade plena");
});

test("o terreno usa a camada do gelo, sem juncos, vitória-régia nem ondas no lago congelado", () => {
  const source = readFileSync("src/render/terrain.ts", "utf8");
  assert.match(source, /frozenLakeLayerCanvas\(cx, cy, seed,/);
  assert.match(source, /t\.ground === "water" && t\.biome === "frozen-lake"/);
  assert.ok(source.indexOf("frozenLakeLayerCanvas(") < source.indexOf("drawDetails(ctx, grid, x, y,"), "a camada vem antes dos detalhes por tile");
  assert.match(source, /tile\.ground === "water" && tile\.biome === "frozen-lake"\) return;/, "a água genérica (ovais, onda, vitória-régia) não é pintada no gelo");
  assert.match(source, /grid\.at\(lx \+ dx, ly \+ dy\)\.biome === "frozen-lake"\) return;/, "nem o junco da margem");
  const renderer = readFileSync("src/render/WorldRenderer.ts", "utf8");
  assert.match(renderer, /tile\.ground === "water" && tile\.biome !== "frozen-lake"/, "o gelo não ondula nem faz espuma");
});
