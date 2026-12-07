import { OfflineSimulation } from "../src/engine/OfflineSimulation.ts";
import { TapNavigator, clearPath } from "../src/engine/movement/TapNavigator.ts";

const step = 1 / 60;
const tolerance = 7;
const position = ({ x, y }) => ({ x, y });

export function runNavigation({ id, scenario, seed, target, maxTicks }) {
  const sim = new OfflineSimulation(seed);
  const navigator = new TapNavigator();
  const initial = position(sim.player);
  const path = [{ tick: 0, ...initial }];
  let ticks = 0;
  let plans = 0;
  let walkedUnits = 0;
  let reason;
  while (true) {
    const distance = Math.hypot(sim.player.x - target.x, sim.player.y - target.y);
    if (sim.awaitingRespawn) { reason = "defeated"; break; }
    if (distance <= tolerance && clearPath(sim.player, target, sim.collision)) {
      reason = "arrived";
      break;
    }
    if (ticks === maxTicks) { reason = "tick-budget"; break; }
    if (!navigator.target) {
      if (plans === 3) { reason = "stalled"; break; }
      plans++;
      if (!navigator.go(sim.player, target, sim.collision)) { reason = "no-route"; break; }
    }
    const before = position(sim.player);
    sim.update(step, navigator.direction(sim.player, step), false);
    ticks++;
    walkedUnits += Math.hypot(sim.player.x - before.x, sim.player.y - before.y);
    if (ticks % 15 === 0) path.push({ tick: ticks, ...position(sim.player) });
  }
  const final = position(sim.player);
  if (path.at(-1).tick !== ticks) path.push({ tick: ticks, ...final });
  return { schemaVersion: 1, missionId: id, scenario, seed, target, tolerance, initial, final,
    path, walkedUnits, ticks, maxTicks, plans, status: reason === "arrived" ? "passed" : "failed", reason };
}
