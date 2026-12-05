import test from "node:test";
import assert from "node:assert/strict";
import { DEEP_START_TILES, EXTREME_START_TILES, LEVEL_BANDS, distanceFromVillage, levelBandAt, suggestedLevelAt } from "../../src/world/levelBand.ts";
import { MAP_EDGE_TILES, REGION_BLEND_END_TILES, REGION_BLEND_START_TILES, SOUTH_CITY_DISTANCE_TILES } from "../../src/world/mapSize.ts";

/** A escada de dificuldade por distância (ADR 0185). */
test("a tabela: cinco faixas coladas, de 0 à borda, níveis de 1 a 100 sem buraco", () => {
  assert.deepEqual(LEVEL_BANDS.map(b => [b.id, b.from, b.to, b.minLevel, b.maxLevel]), [
    ["travessia", 0, 1900, 1, 20], ["mistura", 1900, 4850, 20, 40], ["regiao", 4850, 9000, 40, 70],
    ["profundo", 9000, 12500, 70, 90], ["extremo", 12500, 15625, 90, 100]]);
  assert.deepEqual(LEVEL_BANDS.map(b => b.danger), ["baixo", "médio", "alto", "muito alto", "extremo"]);
  for (let i = 1; i < LEVEL_BANDS.length; i++) {
    assert.equal(LEVEL_BANDS[i]!.from, LEVEL_BANDS[i - 1]!.to, "sem buraco entre faixas");
    assert.equal(LEVEL_BANDS[i]!.minLevel, LEVEL_BANDS[i - 1]!.maxLevel, "o nível continua de onde parou");
  }
  assert.equal(REGION_BLEND_START_TILES, 1900); assert.equal(REGION_BLEND_END_TILES, 4850); assert.equal(MAP_EDGE_TILES, 15625);
  assert.equal(DEEP_START_TILES, 9000); assert.equal(EXTREME_START_TILES, 12500);
});

test("a distância é a maior entre |x| e |y|; número inválido conta como a Vila", () => {
  assert.equal(distanceFromVillage(300, -1200), 1200);
  assert.equal(distanceFromVillage(-800, 50), 800);
  assert.equal(distanceFromVillage(NaN, 40), 0); assert.equal(distanceFromVillage(5, Infinity), 0);
});

test("a faixa em cada ponto, com as bordas exatas (a de baixo é inclusiva, a de cima não)", () => {
  assert.equal(levelBandAt(0, 0).id, "travessia");
  assert.equal(levelBandAt(1899, 0).id, "travessia");
  assert.equal(levelBandAt(1900, 0).id, "mistura");
  assert.equal(levelBandAt(0, -4849).id, "mistura");
  assert.equal(levelBandAt(0, -4850).id, "regiao");
  assert.equal(levelBandAt(8999, 8999).id, "regiao");
  assert.equal(levelBandAt(9000, 0).id, "profundo");
  assert.equal(levelBandAt(12499, 0).id, "profundo");
  assert.equal(levelBandAt(12500, 0).id, "extremo");
  assert.equal(levelBandAt(15625, 15625).id, "extremo", "na borda");
  assert.equal(levelBandAt(99999, 0).id, "extremo", "além da borda vale o extremo");
  assert.equal(levelBandAt(NaN, NaN).id, "travessia");
});

test("o nível sugerido sobe em linha reta dentro de cada faixa e continua entre elas", () => {
  assert.equal(suggestedLevelAt(0, 0), 1);
  assert.equal(suggestedLevelAt(950, 0), 11, "metade da primeira faixa");
  assert.equal(suggestedLevelAt(1900, 0), 20);
  assert.equal(suggestedLevelAt(3375, 0), 30, "metade da segunda (1900 a 4850)");
  assert.equal(suggestedLevelAt(4850, 0), 40);
  assert.equal(suggestedLevelAt(6925, 0), 55, "metade da terceira");
  assert.equal(suggestedLevelAt(9000, 0), 70);
  assert.equal(suggestedLevelAt(10750, 0), 80);
  assert.equal(suggestedLevelAt(12500, 0), 90);
  assert.equal(suggestedLevelAt(15625, 0), 100);
  assert.equal(suggestedLevelAt(30000, 0), 100, "nunca passa de 100");
  let last = 0;
  for (let d = 0; d <= 16000; d += 25) {
    const level = suggestedLevelAt(d, 0);
    assert.ok(level >= last, `o nível não pode descer (${d})`); assert.ok(level >= 1 && level <= 100);
    last = level;
  }
});

test("o Poço Negro, a cidade do Sul, fica no coração da região (faixa 40 a 70), como o plano diz", () => {
  const band = levelBandAt(0, SOUTH_CITY_DISTANCE_TILES);
  assert.equal(band.id, "regiao");
  const level = suggestedLevelAt(0, SOUTH_CITY_DISTANCE_TILES);
  assert.ok(level >= 40 && level <= 70, `nível ${level}`);
});
