import type { Gait, SpeciesBehavior } from "./behavior.ts";
import { hash2 } from "../world/random.ts";

/**
 * A ronda de quem não viu o herói (ADR 0175): em vez de ficar parada como estátua, a criatura passeia perto do lugar onde nasceu — anda um pouco para um lado, para, anda para outro —
 * e, se foi longe perseguindo alguém, volta para casa. É uma função pura do tempo e da semente da criatura: sem sorteio de verdade, sem relógio real, e a colisão continua sendo do motor.
 */

/** Até onde a ronda se afasta do ponto de nascimento (em pixels), por jeito de andar. 0 = fica parada (plantas, raízes, quem vive enterrado). */
export const PATROL_RADIUS: Readonly<Record<Gait, number>> = {
  stomp: 96, stride: 128, lumber: 80, gallop: 150, scuttle: 96, skitter: 128,
  slither: 96, crawl: 64, hover: 140, float: 140, flap: 170, hop: 96, burrow: 0,
};
/** A ronda é mais lenta que a perseguição: este é o fator sobre a velocidade da ficha. */
export const PATROL_SPEED = .38;
/** O trecho andado ocupa esta parte de cada ciclo; o resto é parada (olhar em volta). */
const WALK_PART = .5;
/** Quantos ciclos, em média, a criatura descansa inteiros. */
const REST_CHANCE = .3;

export interface PatrolStep { readonly x: number; readonly y: number; readonly pace: number }
const STILL: PatrolStep = { x: 0, y: 0, pace: 0 };

/** O raio de ronda da espécie: o próprio campo `roam` do comportamento, ou o do jeito de andar. */
export function patrolRadius(spec: SpeciesBehavior): number {
  return Math.max(0, spec.roam ?? PATROL_RADIUS[spec.gait]);
}

/** A duração de um ciclo da criatura (anda e para): de 3,6 a 6,4 segundos, de acordo com a semente dela. */
export function patrolPeriod(seed: number): number {
  return 3.6 + hash2(seed, 0, 911) * 2.8;
}

/**
 * O passo da ronda neste instante. `awayX`/`awayY` é o vetor da criatura até o ponto de nascimento. Fora do raio, ela volta para casa sem parar; dentro, sorteia (pela semente e pelo ciclo) a direção de cada passeio.
 * Devolve um vetor unitário e o ritmo, ou parada quando é hora de olhar em volta.
 */
export function patrolStep(seed: number, elapsed: number, awayX: number, awayY: number, spec: SpeciesBehavior): PatrolStep {
  const radius = patrolRadius(spec);
  if (!(radius > 0) || !Number.isFinite(elapsed) || !Number.isFinite(awayX) || !Number.isFinite(awayY)) return STILL;
  const homeDistance = Math.hypot(awayX, awayY);
  if (homeDistance > radius) return { x: awayX / homeDistance, y: awayY / homeDistance, pace: 1 };
  const period = patrolPeriod(seed), cycle = Math.floor(elapsed / period), into = elapsed / period - cycle;
  if (into >= WALK_PART || hash2(seed, cycle, 917) < REST_CHANCE) return STILL;
  const angle = hash2(seed, cycle, 919) * Math.PI * 2;
  const x = Math.cos(angle), y = Math.sin(angle);
  // Perto da borda do raio, o passeio é puxado para casa, para não encostar sempre no limite.
  const pull = Math.max(0, homeDistance / radius - .6) / .4;
  if (pull <= 0 || homeDistance < .001) return { x, y, pace: 1 };
  const bx = x + awayX / homeDistance * pull * 1.5, by = y + awayY / homeDistance * pull * 1.5, norm = Math.hypot(bx, by);
  return norm < .001 ? STILL : { x: bx / norm, y: by / norm, pace: 1 };
}
