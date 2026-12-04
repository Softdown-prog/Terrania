import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { NPCS, NPC_LOOKS, NPC_TALK_RANGE, nearestNpc, npcDialogue } from "../../src/npcs/catalog.ts";
import { CAPITAL_CONDUCTOR_ID, CONDUCTORS, CONDUCTOR_DIALOGUES, CONDUCTOR_LOOKS, SOUTH_CONDUCTOR_ID, VILLAGE_CONDUCTOR_ID } from "../../src/npcs/travel/index.ts";
import { STATIONS, STATION_IDS, conductorStation } from "../../src/engine/travel/fastTravel/index.ts";
import { capitalPoint } from "../../src/world/center/capital/index.ts";
import { southPoint } from "../../src/world/southCity.ts";
import { canMoveOnSeed } from "../../src/world/collision.ts";

/** Os condutores da viagem rápida (ADR 0182): um por cidade, ao lado da estação, achados pelo catálogo, com visual e fala. */
const SEED = 842136;

test("três condutores, um por estação, com ids próprios, no catálogo e onde o herói pode andar", () => {
  assert.deepEqual(CONDUCTORS.map(n => n.id), [VILLAGE_CONDUCTOR_ID, CAPITAL_CONDUCTOR_ID, SOUTH_CONDUCTOR_ID]);
  assert.deepEqual([VILLAGE_CONDUCTOR_ID, CAPITAL_CONDUCTOR_ID, SOUTH_CONDUCTOR_ID], ["travel-village", "travel-capital", "travel-south"]);
  assert.equal(new Set(CONDUCTORS.map(n => n.id)).size, 3);
  for (const npc of CONDUCTORS) {
    assert.equal(npc.kind, "character"); assert.ok(npc.name.length > 4 && npc.role.length > 4);
    assert.equal(NPCS.some(other => other.id === npc.id), true, "está no catálogo");
    assert.equal(NPCS.filter(other => other.id === npc.id).length, 1);
    assert.equal(canMoveOnSeed(npc.x, npc.y, SEED), true, `${npc.id}: fica onde se anda`);
  }
});

test("onde cada um fica e como é: posições fixas ao lado das estações e a largura de cada corpo", () => {
  const at = (id: string) => CONDUCTORS.find(n => n.id === id)!;
  assert.deepEqual([at(VILLAGE_CONDUCTOR_ID).x, at(VILLAGE_CONDUCTOR_ID).y], [656, 64], "na rua do mercado da Vila");
  assert.deepEqual([at(CAPITAL_CONDUCTOR_ID).x, at(CAPITAL_CONDUCTOR_ID).y], [capitalPoint(-5, -1).x, capitalPoint(-5, -1).y], "uma casa ao lado da chegada, na rua");
  assert.deepEqual([at(SOUTH_CONDUCTOR_ID).x, at(SOUTH_CONDUCTOR_ID).y], [southPoint(-1, 4).x, southPoint(-1, 4).y], "na praça do Poço Negro");
  assert.deepEqual([CAPITAL_CONDUCTOR_ID, VILLAGE_CONDUCTOR_ID, SOUTH_CONDUCTOR_ID].map(id => CONDUCTOR_LOOKS[id]!.width), [1.04, 1.1, .98]);
  assert.deepEqual([VILLAGE_CONDUCTOR_ID, CAPITAL_CONDUCTOR_ID, SOUTH_CONDUCTOR_ID].map(id => CONDUCTOR_LOOKS[id]!.prop), ["whip", "scroll", "lantern"]);
});

test("cada condutor trabalha na sua estação: ao chegar, ele é o mais próximo e está ao alcance da conversa", () => {
  assert.equal(conductorStation(VILLAGE_CONDUCTOR_ID), "village"); assert.equal(conductorStation(CAPITAL_CONDUCTOR_ID), "capital"); assert.equal(conductorStation(SOUTH_CONDUCTOR_ID), "south-city");
  assert.equal(conductorStation("aela"), null); assert.equal(conductorStation("toString"), null); assert.equal(conductorStation(""), null);
  assert.deepEqual(new Set(CONDUCTORS.map(n => conductorStation(n.id))), new Set(STATION_IDS), "todas as estações têm condutor");
  for (const npc of CONDUCTORS) {
    const station = STATIONS[conductorStation(npc.id)!];
    assert.equal(Math.hypot(npc.x - station.at.x, npc.y - station.at.y) < NPC_TALK_RANGE - 20, true, `${npc.id}: ao lado da chegada`);
    assert.equal(nearestNpc(station.at.x, station.at.y)?.id, npc.id, `${npc.id}: quem recebe o herói`);
  }
});

test("visual e fala: cada condutor tem aparência no catálogo, falas próprias de três linhas que citam o preço e a conversa as encontra", () => {
  for (const npc of CONDUCTORS) {
    assert.strictEqual(NPC_LOOKS[npc.id], CONDUCTOR_LOOKS[npc.id]);
    const look = CONDUCTOR_LOOKS[npc.id]!;
    for (const color of [look.robe, look.trim, look.accent, look.skin, look.hair]) assert.match(color, /^#[0-9a-f]{6}$/);
    const lines = CONDUCTOR_DIALOGUES[npc.id]!;
    assert.equal(lines.length, 3); assert.ok(lines.every(line => line.length > 30));
    assert.match(lines.join(" "), /500 a 600/);
    assert.deepEqual(npcDialogue(npc, 0), lines);
  }
  assert.equal(new Set(CONDUCTORS.map(n => CONDUCTOR_LOOKS[n.id]!.robe)).size, 3, "cada um se veste de um jeito");
  assert.deepEqual(readdirSync("src/npcs/travel").sort(), ["conductors.ts", "index.ts"]);
});
