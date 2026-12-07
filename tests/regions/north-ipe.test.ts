import test from "node:test";
import assert from "node:assert/strict";
import { isNorthTransitionIpe } from "../../src/world/north/ipeAmarelo.ts";
import { getTile, isWalkable } from "../../src/world/terrain.ts";
import { getRegionWeights } from "../../src/world/regions.ts";

const forestTree = { tree: true, biome: "woodland" as const, ground: "forest" as const };
test("ipê só substitui a aparência de árvores já presentes, nunca cria colisão nova", () => {
  for (const bad of [
    { ...forestTree, tree: false },
    { ...forestTree, ground: "path" as const },
    { ...forestTree, biome: "snowfield" as const },
  ]) assert.equal(isNorthTransitionIpe(0, -3000, 7, bad), false);
  for (const [tx,ty] of [[0,0],[0,-7000],[7000,-2800],[0,2800]] as const)
    assert.equal(isNorthTransitionIpe(tx,ty,7,forestTree),false);
});
test("ipês são determinísticos e ficam no norte da faixa de mistura, em árvores reais", () => {
  const seed = 12345, found: Array<[number,number]> = [];
  for (let ty=-3400;ty<=-2250;ty+=9)
    for (let tx=-400;tx<=400;tx+=21) {
      const tile = getTile(tx,ty,seed);
      const a=isNorthTransitionIpe(tx,ty,seed,tile),b=isNorthTransitionIpe(tx,ty,seed,tile);
      assert.equal(a,b);
      if (a) {
        found.push([tx,ty]);
        assert.equal(tile.tree,true);
        assert.equal(isWalkable(tx,ty,seed),false);
        const w=getRegionWeights(tx,ty);
        assert.ok(w.north>=.04 && w.center>=.6);
      }
    }
  assert.ok(found.length>0,"a faixa norte da região central contém ipês alcançáveis");
});
