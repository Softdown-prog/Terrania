// Gera scripts/sprites3d/loot/looks.json: as combinações forma + paleta que o jogo usa nos itens de monstro (ADR 0242).
// Uso: node --experimental-strip-types scripts/sprites3d/dump-loot-looks.mts > scripts/sprites3d/loot/looks.json
import { CREATURE_CATALOG } from "../../src/actors/CreatureCatalog.ts";
import { lootLook } from "../../src/app/loot-icons.ts";

const names = [...new Set(Object.values(CREATURE_CATALOG).flatMap(c => c.loot.map(l => l.item)))].sort();
const looks = new Map<string, { shape: string; palette: { a: string; b: string; c: string }; names: string[] }>();
for (const name of names) {
  const l = lootLook(name);
  const key = `${l.shape}|${l.palette.a}|${l.palette.b}|${l.palette.c}`;
  if (!looks.has(key)) looks.set(key, { shape: l.shape, palette: { ...l.palette }, names: [] });
  looks.get(key)!.names.push(name);
}
console.log(JSON.stringify({ names: names.length, looks: [...looks.values()] }, null, 1));
