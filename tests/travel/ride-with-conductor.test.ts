import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OfflineSimulation } from "../../src/engine/OfflineSimulation.ts";
import { rideWithConductor } from "../../src/game/actions/travelActions.ts";
import { TRAVEL_REFUSED, TRAVEL_TOO_FAR, TRAVEL_UNAVAILABLE, travelDone } from "../../src/game/messages/travel.ts";
import { npcOffer } from "../../src/game/interactions.ts";
import type { ShopContext } from "../../src/game/actions/shopContext.ts";
import { CAPITAL_CONDUCTOR_ID, CONDUCTORS, SOUTH_CONDUCTOR_ID, VILLAGE_CONDUCTOR_ID } from "../../src/npcs/travel/index.ts";
import { STATIONS, legFare } from "../../src/engine/travel/fastTravel/index.ts";

/** Viajar com o condutor (ADR 0183): a ação do jogo, a oferta na conversa e a ligação com a tela. */
const SEED = 842136;
function world(at: "village" | "capital" | "south-city" = "village") {
  const sim = new OfflineSimulation(SEED);
  const context = (extra: Partial<ShopContext> = {}): ShopContext => ({ sim, hero: sim.player, inInterior: false, menuOpen: true, caveHeroDown: false, ...extra });
  sim.player.x = STATIONS[at].at.x; sim.player.y = STATIONS[at].at.y;
  return { sim, context };
}

test("a oferta na conversa: cada condutor oferece a viagem da sua estação, de graça na conversa, e mais ninguém", () => {
  assert.deepEqual(npcOffer(VILLAGE_CONDUCTOR_ID), { item: "travel", price: 0, station: "village" });
  assert.deepEqual(npcOffer(CAPITAL_CONDUCTOR_ID), { item: "travel", price: 0, station: "capital" });
  assert.deepEqual(npcOffer(SOUTH_CONDUCTOR_ID), { item: "travel", price: 0, station: "south-city" });
  for (const id of ["aela", "toren", "lina", "stablemaster", "capital-sacerdotisa", "south-rukh", "square"]) assert.notEqual(npcOffer(id)?.item, "travel", id);
  assert.equal(CONDUCTORS.every(npc => npcOffer(npc.id, "mage")?.item === "travel"), true, "vale para qualquer vocação");
});

test("recusas sem mudar nada: longe do condutor, conversa fechada, dentro de um prédio, herói caído", () => {
  const { sim, context } = world(); sim.stations.add("capital"); sim.inventory.addCoins(2000);
  const far = world(); far.sim.player.x += 2000; far.sim.stations.add("capital"); far.sim.inventory.addCoins(2000);
  assert.deepEqual(rideWithConductor(far.context(), "capital"), { message: TRAVEL_TOO_FAR, changed: false });
  assert.deepEqual(rideWithConductor(context({ menuOpen: false }), "capital"), { message: TRAVEL_TOO_FAR, changed: false });
  assert.deepEqual(rideWithConductor(context({ inInterior: true }), "capital"), { message: TRAVEL_TOO_FAR, changed: false });
  sim.player.hp = 0;
  assert.deepEqual(rideWithConductor(context(), "capital"), { message: TRAVEL_UNAVAILABLE, changed: false });
  assert.equal(sim.inventory.coins, 2000); assert.equal(sim.player.x, STATIONS.village.at.x);
});

test("as recusas do motor viram falas: lugar desconhecido, sem ligação direta e sem moedas", () => {
  const unknown = world(); unknown.sim.inventory.addCoins(2000);
  assert.deepEqual(rideWithConductor(unknown.context(), "capital"), { message: TRAVEL_REFUSED.undiscovered, changed: false });
  const poor = world(); poor.sim.stations.add("capital");
  assert.deepEqual(rideWithConductor(poor.context(), "capital"), { message: TRAVEL_REFUSED["insufficient-coins"], changed: false });
  const capital = world("capital"); capital.sim.stations.add("south-city"); capital.sim.inventory.addCoins(2000);
  assert.deepEqual(rideWithConductor(capital.context(), "south-city"), { message: TRAVEL_REFUSED["not-linked"], changed: false });
  assert.equal(capital.sim.inventory.coins, 2000);
  assert.equal(new Set(Object.values(TRAVEL_REFUSED)).size, 4); assert.ok(Object.values(TRAVEL_REFUSED).every(line => line.length > 20));
});

test("a viagem feita: cobra o trecho, leva o herói, avisa com o nome do destino e o preço, e dá para voltar pelo outro condutor", () => {
  const { sim, context } = world(); sim.stations.add("capital"); sim.inventory.addCoins(2000);
  const result = rideWithConductor(context(), "capital");
  assert.deepEqual(result, { message: travelDone("capital", 510), changed: true });
  assert.match(result.message, /Concórdia/); assert.match(result.message, /5 Cripta Coin e 10 Terrania Gold/);
  assert.equal(sim.inventory.coins, 2000 - legFare("village", "capital"));
  assert.deepEqual([sim.player.x, sim.player.y], [STATIONS.capital.at.x, STATIONS.capital.at.y]);
  const barely = world(); barely.sim.stations.add("capital"); barely.sim.inventory.addCoins(600); barely.sim.player.hp = .05;
  assert.equal(rideWithConductor(barely.context(), "capital").changed, true, "com um fio de vida ainda viaja");
  const back = rideWithConductor(context(), "village");
  assert.equal(back.changed, true); assert.deepEqual([sim.player.x, sim.player.y], [STATIONS.village.at.x, STATIONS.village.at.y]);
  assert.equal(sim.inventory.coins, 2000 - 2 * 510);
  // a baldeação: do Poço Negro à capital, passando pela Vila, dois condutores, duas passagens
  const long = world("south-city"); long.sim.stations.add("capital"); long.sim.inventory.addCoins(3000);
  assert.equal(rideWithConductor(long.context(), "capital").changed, false, "sem ligação direta");
  assert.equal(rideWithConductor(long.context(), "village").changed, true); assert.equal(rideWithConductor(long.context(), "capital").changed, true);
  assert.equal(long.sim.inventory.coins, 3000 - 600 - 510);
});

test("a ligação com a tela e o jogo: lista de destinos no HTML, callbacks no HUD e no jogo", () => {
  const html = readFileSync("src/app/game-page.html", "utf8"), hud = readFileSync("src/app/hud.service.ts", "utf8"), game = readFileSync("src/game/Game.ts", "utf8"), ui = readFileSync("src/ui/GameUi.ts", "utf8");
  assert.match(html, /offer\.item === 'travel'/); assert.match(html, /hud\.travelOptions\(offer\.station \?\? 'village'\)/); assert.match(html, /hud\.travelTo\(destination\.id\)/);
  assert.match(html, /\[disabled\]="!destination\.known \|\| hud\.coins\(\) < destination\.fare"/);
  assert.match(hud, /travelTo\(to: StationId\): void \{ this\.npcTradeFeedback\.set\(this\.travelCallback\(to\)\); \}/);
  assert.match(hud, /destinationsFrom\(station, new Set\(this\.knownStations\(\)\)\)/);
  assert.match(game, /this\.hud\.onTravel\(/); assert.match(game, /this\.hud\.updateStations\(\[\.\.\.this\.sim\.stations\]\)/);
  assert.match(game, /this\.travel\.stopMotion\(\); this\.hud\.setJourney\(null\);/);
  assert.match(ui, /onTravel\(callback: \(to: StationId\) => string\): void;/); assert.match(ui, /'travel'; price: number; station\?: StationId/);
});
