import type { OfflineSimulation } from "../engine/OfflineSimulation.ts";
import { TapNavigator, type Point } from "../engine/movement/TapNavigator.ts";

const DT = 1 / 60;
const SEGMENT_TICKS = 480;
const STEPS = [0, Math.PI / 6, -Math.PI / 6, Math.PI / 3, -Math.PI / 3] as const;
export const MAX_SEARCH_SEGMENTS = 4;
const distance = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Expande só a busca do bot, não o A* do jogo. Cada perna vai até um ponto
 * intermediário caminhável; os alvos são novamente avaliados após o movimento.
 */
export function scoutSurfaceSegment(
  sim: OfflineSimulation,
  minimumDistance: number,
  excluded: ReadonlySet<string>,
  step: (input: Point) => boolean,
  remainingTicks = SEGMENT_TICKS,
): boolean {
  if (remainingTicks <= 0) return false;
  const start = { x: sim.player.x, y: sim.player.y };
  const distant = [...sim.slimes.values()]
    .filter(mob => distance(start, mob) >= minimumDistance && !excluded.has(mob.id))
    .sort((a, b) => distance(start, a) - distance(start, b) || a.id.localeCompare(b.id))
    .slice(0, 4);
  const navigator = new TapNavigator();
  for (const mob of distant) {
    const angle = Math.atan2(mob.y - start.y, mob.x - start.x);
    for (const offset of STEPS) {
      const point = {
        x: start.x + 256 * Math.cos(angle + offset),
        y: start.y + 256 * Math.sin(angle + offset),
      };
      if (!navigator.go(start, point, sim.collision)) continue;
      for (let i = 0; i < Math.min(SEGMENT_TICKS, remainingTicks) && navigator.target; i++) {
        if (step(navigator.direction(sim.player, DT))) return true;
      }
      return distance(start, sim.player) > 32;
    }
  }
  return false;
}
