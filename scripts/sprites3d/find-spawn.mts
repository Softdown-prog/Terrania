// Acha, no mundo de verdade (semente 842136), onde uma espécie nasce na superfície com caminho livre até um herói parado a 230 px, à DIREITA da criatura (o record-fight.mjs anda para a esquerda).
// Uso:  npx tsx scripts/sprites3d/find-spawn.mts <espécie> [y mínimo] [y máximo] [x mínimo] [x máximo]   (y em TILES, não pixels; padrão -9000..9000, faixa estreita em x perto de 0)
// Inclui os bichos do Centro que andam longe da vila (javali, lobo, cogumelo; centerSurfaceSpawns). Espécies só de caverna não aparecem aqui. Saída: JSON {monster, hero} para passar ao record-fight.mjs.
import { regionalSurfaceSpawns } from "../../src/actors/RegionalMonster.ts";
import { centerSurfaceSpawns } from "../../src/actors/centerSpawns.ts";
import { SeedCollision } from "../../src/world/collision.ts";
import { clearPath } from "../../src/engine/movement/TapNavigator.ts";
import { CHUNK_TILES } from "../../src/world/terrain.ts";

const [kind, yMin = "-9000", yMax = "9000", xMin = "-1500", xMax = "1500"] = process.argv.slice(2);
if (!kind) { console.error("uso: find-spawn.mts <espécie> [yMin] [yMax] [xMin] [xMax]"); process.exit(1); }
const SEED = 842136, world = new SeedCollision(SEED);
const cy0 = Math.floor(Number(yMin) / CHUNK_TILES), cy1 = Math.floor(Number(yMax) / CHUNK_TILES);
const cx0 = Math.floor(Number(xMin) / CHUNK_TILES), cx1 = Math.floor(Number(xMax) / CHUNK_TILES);
for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) for (const m of [...regionalSurfaceSpawns(cx, cy, SEED), ...centerSurfaceSpawns(cx, cy, SEED)]) {
  if (m.kind !== kind) continue;
  for (const o of [{ x: 230, y: 0 }]) {
    const hero = { x: m.x + o.x, y: m.y + o.y };
    if (world.canMove(hero.x, hero.y) && clearPath(hero, m, world)) { console.log(JSON.stringify({ monster: { x: m.x, y: m.y }, hero })); process.exit(0); }
  }
}
console.error(`nenhum nascimento de superfície de "${kind}" com caminho livre`); process.exit(1);
