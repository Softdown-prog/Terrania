/**
 * Contornar o obstáculo (ADR 0205): a perseguição é em linha reta, então um pinheiro, uma pedra ou uma geleira exatamente entre a criatura e o herói a deixava
 * empacada, empurrando o obstáculo sem sair do lugar. Agora, se ela quer andar e quase não sai do lugar por `BLOCKED_AFTER` segundos, vira 90° para um lado durante
 * `DETOUR_SECONDS` (o lado de saída vem do id da criatura; cada empaque seguido dura mais e, depois de duas tentativas, troca de lado) e depois volta a perseguir. Puro, sem relógio nem acaso.
 */
export const BLOCKED_AFTER = .3;
export const DETOUR_SECONDS = .9;
/** Andou menos que esta fração do que queria andar = empacada. */
export const MIN_PROGRESS = .2;

/** Quantos desvios seguidos tenta para o mesmo lado antes de tentar o outro (um obstáculo largo pede um desvio inteiro para um lado só). */
export const TRIES_PER_SIDE = 2;
/** Cada desvio seguido sem sucesso dura mais, até este teto, para contornar obstáculos largos. */
export const MAX_DETOUR_SECONDS = 3;

export interface DetourState { blocked: number; left: number; side: 1 | -1; fails: number }

export function newDetour(seed: number): DetourState { return { blocked: 0, left: 0, side: Math.abs(Math.floor(seed)) % 2 ? 1 : -1, fails: 0 }; }

/** O passo de perseguição já girado para o lado do desvio, quando há desvio em andamento (gasta tempo dele). */
export function detourStep(state: DetourState, step: { x: number; y: number }, dt: number): { x: number; y: number } {
  if (state.left <= 0) return step;
  state.left = Math.max(0, state.left - dt);
  return { x: -step.y * state.side, y: step.x * state.side };
}

/** Conta o que andou **na direção do alvo** (a projeção do deslocamento, para o balanço de lado não contar como avanço) contra o que queria andar: empacada o bastante, começa um desvio para o outro lado do último. */
export function noteProgress(state: DetourState, moved: number, wanted: number, dt: number): void {
  if (state.left > 0 || !(wanted > 0)) { state.blocked = 0; return; }
  if (moved >= wanted * MIN_PROGRESS) { state.blocked = 0; state.fails = 0; return; }
  state.blocked += dt;
  if (state.blocked < BLOCKED_AFTER) return;
  state.blocked = 0; state.fails++;
  state.left = Math.min(MAX_DETOUR_SECONDS, DETOUR_SECONDS * (1 + (state.fails - 1) * .5));
  if (state.fails > 1 && (state.fails - 1) % TRIES_PER_SIDE === 0) state.side = state.side === 1 ? -1 : 1;
}
