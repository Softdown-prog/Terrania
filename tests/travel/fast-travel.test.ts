import test from "node:test";
import assert from "node:assert/strict";
import { OfflineSimulation } from "../../src/engine/OfflineSimulation.ts";
import { Inventory } from "../../src/engine/character/Inventory.ts";
import {
  DEFAULT_STATION, DISCOVERY_RADIUS, FARE_FULL_DISTANCE_TILES, FARE_MAX, FARE_MIN, MAX_LINKS, STATIONS, STATION_IDS,
  destinationsFrom, discoverNear, fareForDistance, fastTravel, isStationId, legDistanceTiles, legFare, normalizeStations, worthSaving,
  type StationId,
} from "../../src/engine/travel/fastTravel/index.ts";
import { canMoveOnSeed } from "../../src/world/collision.ts";
import { capitalPoint } from "../../src/world/center/capital/index.ts";
import { southPoint } from "../../src/world/southCity.ts";
import { VILLAGE_RESPAWN } from "../../src/world/village.ts";
import { loadLocalSave, saveLocal } from "../../src/storage/localSave.ts";

/** A viagem rápida entre cidades (ADR 0181): estações, preço por distância (500 a 600), estações conhecidas no save e a viagem de uma estação a outra. */
const SEED = 842136;
const known = (...ids: StationId[]): Set<StationId> => new Set(ids);
const traveler = (coins: number, stations: Set<StationId>, hp = 100) => {
  const inventory = new Inventory(); inventory.addCoins(coins);
  return { player: { x: 0, y: 0, hp }, inventory, stations };
};

test("as estações: três cidades, ligações nos dois sentidos, no máximo três destinos, e a chegada é um lugar onde o herói anda", () => {
  assert.deepEqual([...STATION_IDS], ["village", "capital", "south-city"]);
  assert.equal(DEFAULT_STATION, "village"); assert.equal(MAX_LINKS, 3);
  for (const id of STATION_IDS) {
    const station = STATIONS[id];
    assert.equal(station.id, id); assert.ok(station.name.length > 2);
    assert.ok(station.links.length >= 1 && station.links.length <= MAX_LINKS, id);
    assert.equal(new Set(station.links).size, station.links.length, "sem destino repetido");
    assert.equal(station.links.includes(id), false, "ninguém liga a si mesmo");
    for (const other of station.links) assert.equal(STATIONS[other].links.includes(id), true, `${id} ↔ ${other}`);
    assert.equal(canMoveOnSeed(station.at.x, station.at.y, SEED), true, `${id}: o herói anda onde chega`);
  }
  assert.deepEqual([STATIONS.village.at.x, STATIONS.village.at.y], [VILLAGE_RESPAWN.x, VILLAGE_RESPAWN.y]);
  assert.deepEqual({ ...STATIONS.capital.at }, { ...capitalPoint(-4, -1) }, "ao lado da praça, na rua"); assert.deepEqual({ ...STATIONS["south-city"].at }, { ...southPoint(0, 4) }, "perto do poço, na praça");
  assert.deepEqual([...STATIONS.village.links], ["capital", "south-city"]);
  assert.deepEqual([...STATIONS.capital.links], ["village"]); assert.deepEqual([...STATIONS["south-city"].links], ["village"]);
  assert.equal(isStationId("capital"), true); assert.equal(isStationId("lua"), false); assert.equal(isStationId(3), false); assert.equal(isStationId(undefined), false);
});

test("o preço: de 500 a 600 pela distância, em passos de 10; distância ruim cobra o mínimo", () => {
  assert.equal(FARE_MIN, 500); assert.equal(FARE_MAX, 600); assert.equal(FARE_FULL_DISTANCE_TILES, 8_000);
  assert.equal(fareForDistance(0), 500); assert.equal(fareForDistance(-5), 500); assert.equal(fareForDistance(NaN), 500); assert.equal(fareForDistance(Infinity), 500);
  assert.equal(fareForDistance(1), 500); assert.equal(fareForDistance(4_000), 550); assert.equal(fareForDistance(8_000), 600); assert.equal(fareForDistance(80_000), 600);
  assert.equal(fareForDistance(800), 510);
  let previous = 0;
  for (let tiles = 0; tiles <= 9_000; tiles += 250) {
    const fare = fareForDistance(tiles);
    assert.ok(fare >= FARE_MIN && fare <= FARE_MAX && fare % 10 === 0, String(tiles)); assert.ok(fare >= previous, "mais longe nunca é mais barato"); previous = fare;
  }
  assert.equal(legFare("village", "capital"), 510); assert.equal(legFare("capital", "village"), 510);
  assert.equal(legFare("village", "south-city"), 600);
  assert.ok(legDistanceTiles("village", "capital") > 700 && legDistanceTiles("village", "capital") < 900);
  assert.ok(legDistanceTiles("village", "south-city") > 7_700 && legDistanceTiles("village", "south-city") < 7_800);
  assert.equal(legDistanceTiles("capital", "capital"), 0);
});

test("os destinos do condutor: as ligações diretas, com preço e se o lugar já é conhecido", () => {
  assert.deepEqual(destinationsFrom("village", known("village")), [
    { id: "capital", name: "Concórdia", fare: 510, known: false }, { id: "south-city", name: "Poço Negro", fare: 600, known: false }]);
  assert.deepEqual(destinationsFrom("village", known("village", "south-city")).map(d => d.known), [false, true]);
  assert.deepEqual(destinationsFrom("capital", known("village", "capital")), [{ id: "village", name: "Vila da Travessia", fare: 510, known: true }]);
});

test("estações conhecidas: lixo vira só a Vila, ids repetidos somem, a ordem é a das estações, e o save só guarda quando há mais que a Vila", () => {
  assert.deepEqual(normalizeStations(undefined), ["village"]); assert.deepEqual(normalizeStations("capital"), ["village"]); assert.deepEqual(normalizeStations(null), ["village"]);
  assert.deepEqual(normalizeStations(["lua", 4, null, {}]), ["village"]);
  assert.deepEqual(normalizeStations(["south-city", "capital", "capital"]), ["village", "capital", "south-city"]);
  assert.deepEqual(normalizeStations(["capital"]), ["village", "capital"]);
  assert.equal(worthSaving(["village"]), false); assert.equal(worthSaving(["village", "capital"]), true); assert.equal(worthSaving([]), false);
});

test("descobrir a pé: chegar a 480 px da estação a deixa conhecida (a de fora não); devolve só as novas", () => {
  assert.equal(DISCOVERY_RADIUS, 480);
  const set = known("village"), capital = STATIONS.capital.at;
  assert.deepEqual(discoverNear(set, capital.x + DISCOVERY_RADIUS + 1, capital.y), []); assert.equal(set.has("capital"), false);
  assert.deepEqual(discoverNear(set, capital.x + DISCOVERY_RADIUS, capital.y), ["capital"]); assert.equal(set.has("capital"), true);
  assert.deepEqual(discoverNear(set, capital.x, capital.y), [], "já conhecida não volta");
  assert.deepEqual(discoverNear(set, NaN, 0), []); assert.equal(set.has("south-city"), false);
  assert.deepEqual(discoverNear(set, STATIONS["south-city"].at.x, STATIONS["south-city"].at.y), ["south-city"]);
});

test("a viagem: recusa tudo o que não vale sem mudar nada; ao viajar cobra o trecho, leva o herói e conhece o destino", () => {
  const barely = traveler(1000, known("village", "capital"), .05);
  assert.equal(fastTravel(barely, "village", "capital"), "traveled", "com um fio de vida ainda viaja");
  const dead = traveler(1000, known("village", "capital"), 0);
  assert.equal(fastTravel(dead, "village", "capital"), "unavailable"); assert.equal(dead.inventory.coins, 1000);
  const notLinked = traveler(1000, known("village", "capital", "south-city"));
  assert.equal(fastTravel(notLinked, "capital", "south-city"), "not-linked", "sem ligação direta: baldeia pela Vila"); assert.equal(notLinked.inventory.coins, 1000);
  assert.equal(fastTravel(notLinked, "capital", "capital"), "not-linked"); assert.equal(fastTravel(notLinked, "lua" as StationId, "capital"), "not-linked");
  const unknown = traveler(1000, known("village"));
  assert.equal(fastTravel(unknown, "village", "capital"), "undiscovered"); assert.equal(unknown.inventory.coins, 1000); assert.equal(unknown.stations.has("capital"), false);
  const poor = traveler(509, known("village", "capital"));
  assert.equal(fastTravel(poor, "village", "capital"), "insufficient-coins"); assert.equal(poor.inventory.coins, 509); assert.deepEqual([poor.player.x, poor.player.y], [0, 0]);
  const exact = traveler(510, known("village", "capital"));
  assert.equal(fastTravel(exact, "village", "capital"), "traveled"); assert.equal(exact.inventory.coins, 0);
  assert.deepEqual([exact.player.x, exact.player.y], [STATIONS.capital.at.x, STATIONS.capital.at.y]);
  const south = traveler(700, known("village", "south-city"));
  assert.equal(fastTravel(south, "village", "south-city"), "traveled"); assert.equal(south.inventory.coins, 100);
  assert.deepEqual([south.player.x, south.player.y], [STATIONS["south-city"].at.x, STATIONS["south-city"].at.y]);
});

test("na simulação: o herói conhece a Vila, descobre a capital ao chegar perto, viaja pagando, e o companheiro vem junto", () => {
  const sim = new OfflineSimulation(SEED);
  assert.deepEqual([...sim.stations], ["village"]); assert.equal("stations" in sim.snapshot(), false, "o save não ganha campo à toa");
  assert.equal(sim.rideTo("village", "capital"), "undiscovered");
  sim.player.x = STATIONS.capital.at.x; sim.player.y = STATIONS.capital.at.y; sim.update(.05, { x: 0, y: 0 }, false);
  assert.equal(sim.stations.has("capital"), true, "chegou perto, conhece"); assert.deepEqual(sim.snapshot().stations, ["village", "capital"]);
  sim.player.x = STATIONS.village.at.x; sim.player.y = STATIONS.village.at.y;
  assert.equal(sim.rideTo("village", "capital"), "insufficient-coins");
  sim.inventory.addCoins(1000);
  assert.equal(sim.recruitCompanion("knight"), "recruited");
  assert.equal(sim.rideTo("village", "capital"), "traveled");
  assert.equal(sim.inventory.coins, 490); assert.deepEqual([sim.player.x, sim.player.y], [STATIONS.capital.at.x, STATIONS.capital.at.y]);
  assert.ok(Math.hypot(sim.companion!.x - sim.player.x, sim.companion!.y - sim.player.y) <= 100, "o companheiro chega junto");
});

test("o save guarda as estações: sobrevive a fechar e abrir, outro mundo não herda, e lixo vira só a Vila", () => {
  const sim = new OfflineSimulation(SEED); sim.stations.add("south-city");
  const saved = sim.snapshot();
  assert.deepEqual(saved.stations, ["village", "south-city"]);
  assert.deepEqual([...new OfflineSimulation(SEED, saved).stations], ["village", "south-city"]);
  assert.deepEqual([...new OfflineSimulation(SEED + 1, saved).stations], ["village"], "outro mundo não herda");
  assert.deepEqual([...new OfflineSimulation(SEED, { ...saved, stations: ["lua"] as never }).stations], ["village"]);
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage"), store = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => { store.set(key, value); } } });
  try {
    saveLocal(saved); assert.deepEqual(loadLocalSave()!.stations, ["village", "south-city"]);
    store.set("terrania-origins-v1", JSON.stringify({ seed: SEED, x: 16, y: 16, hp: 50, kills: 0, defeated: [], stations: ["lua", 7] }));
    assert.equal("stations" in loadLocalSave()!, false, "lixo vira só a Vila");
    store.set("terrania-origins-v1", JSON.stringify({ seed: SEED, x: 16, y: 16, hp: 50, kills: 0, defeated: [], stations: ["village"] }));
    assert.equal("stations" in loadLocalSave()!, false);
  } finally { if (original) Object.defineProperty(globalThis, "localStorage", original); else Reflect.deleteProperty(globalThis, "localStorage"); }
});
