import type { CreatureDefinition } from "../../types.ts";
import type { SpeciesBehavior } from "../../behavior.ts";
import { hash2 } from "../../../world/random.ts";

/**
 * Fantasma da Montanha (lote L4 do Norte, ADR 0217): o espírito dos picos nevados, **some e reaparece**. Persegue o herói de perto e o toca com a mão gelada (golpe de 24, o herói fica lento
 * por 2,5 s). A cada ciclo de `GHOST_CYCLE_SECONDS` ele fica sólido por `GHOST_SOLID_SECONDS`, depois **esmaece** por `GHOST_FADE_SECONDS`, **reaparece em outro ponto**, a
 * `GHOST_RELOCATE_DISTANCE` px do herói, e leva mais `GHOST_FADE_SECONDS` para voltar a ser sólido. Enquanto esmaece ou volta ele é **intangível**: não ataca e os golpes passam por
 * ele (`takeHit` é ignorado); só o dano contínuo (queimadura, veneno) ainda o alcança. Anda pelo campo de neve, na superfície.
 */
export const mountainGhost = {
  name: "Fantasma da Montanha", maxHp: 150, contactDamage: 24, experience: 135,
  nature: "magical", special: "phase-blink", speed: 52, range: 30, interval: 1.8,
  status: "slow", statusSeconds: 2.5, region: "north", caveThemes: [],
  biomes: ["snowfield"],
  loot: [{ item: "Névoa Engarrafada", chance: .5 }, { item: "Lençol Gelado", chance: .3 }],
} satisfies CreatureDefinition;

/** Paira devagar e sem pressa, dando a volta no herói antes de chegar. */
export const mountainGhostBehavior = { gait: "float", pursuit: "flank", cadence: .62, weave: .22 } satisfies SpeciesBehavior;

/** Segundos sólido, com o golpe valendo. */
export const GHOST_SOLID_SECONDS = 5.5;
/** Segundos para esmaecer (e, depois, outros tantos para voltar). */
export const GHOST_FADE_SECONDS = 1;
/** O ciclo inteiro: sólido, esmaece, volta. */
export const GHOST_CYCLE_SECONDS = GHOST_SOLID_SECONDS + GHOST_FADE_SECONDS * 2;
/** Só reaparece junto de um herói que já o vê (a mesma distância em que a criatura persegue, em px); com o herói longe ele só esmaece e volta ao mesmo lugar, para não ser arrastado pelo mapa. */
export const GHOST_AWARE_DISTANCE = 245;
/** O mínimo de opacidade no ponto mais apagado (nunca some por completo: o jogador vê onde ele está). */
export const GHOST_MIN_OPACITY = .12;
/** A que distância do herói ele reaparece, em pixels. */
export const GHOST_RELOCATE_DISTANCE = 90;

export type GhostState = "solid" | "fading" | "returning";
export interface GhostPhase {
  readonly state: GhostState;
  /** Opacidade de 0.12 a 1 (só desenho). */
  readonly fade: number;
  /** Os golpes passam e ele não ataca. */
  readonly intangible: boolean;
  /** O número do ciclo (cresce de um em um): serve para reaparecer uma única vez por ciclo. */
  readonly cycle: number;
}

/**
 * Em que ponto do ciclo está o fantasma, dado o relógio dele (em segundos, só cresce). Sem timers e sem relógio real: o motor soma o `dt`. Relógio inválido (negativo, NaN, infinito) vira o
 * começo do ciclo, sólido.
 */
export function ghostPhase(clock: number): GhostPhase {
  if (!Number.isFinite(clock) || clock < 0) return { state: "solid", fade: 1, intangible: false, cycle: 0 };
  const cycle = Math.floor(clock / GHOST_CYCLE_SECONDS), t = clock - cycle * GHOST_CYCLE_SECONDS;
  if (t < GHOST_SOLID_SECONDS) return { state: "solid", fade: 1, intangible: false, cycle };
  const k = (t - GHOST_SOLID_SECONDS) / GHOST_FADE_SECONDS;
  if (k < 1) return { state: "fading", fade: 1 - (1 - GHOST_MIN_OPACITY) * k, intangible: true, cycle };
  return { state: "returning", fade: Math.min(1, GHOST_MIN_OPACITY + (1 - GHOST_MIN_OPACITY) * (k - 1)), intangible: true, cycle };
}

/** O ponto onde o fantasma reaparece: a `GHOST_RELOCATE_DISTANCE` do herói, num ângulo que só depende do indivíduo e do ciclo (`attempt` 1 gira meia volta, para o plano B). */
export function ghostReappearance(seed: number, cycle: number, heroX: number, heroY: number, attempt = 0): { x: number; y: number } {
  const angle = hash2(seed, cycle, 7331) * Math.PI * 2 + attempt * Math.PI;
  return { x: heroX + Math.cos(angle) * GHOST_RELOCATE_DISTANCE, y: heroY + Math.sin(angle) * GHOST_RELOCATE_DISTANCE };
}
