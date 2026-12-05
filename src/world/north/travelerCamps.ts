import { TILE_SIZE } from "../terrain.ts";

/**
 * Pousos do Viajante (ADR 0216): acampamentos SEGUROS no Norte, em lugares FIXOS (iguais em qualquer mapa, como o Poço Negro), à beira da
 * estrada que sobe pelo meio do mapa. Ninguém mora neles. Dentro do círculo seguro os monstros da superfície não entram nem atacam
 * (entra no mesmo contrato das cidades, `protectedSurfaceTile`), e quem senta junto da fogueira recupera vida. Só dependem de
 * coordenadas: custo O(1) por consulta, sem semente e sem varrer o mundo.
 */
export interface TravelerSite { readonly id: string; readonly tileX: number; readonly tileY: number }
/**
 * Dois pousos: o primeiro na entrada do Norte forte (neve rasa e estrada), o segundo bem mais ao fundo, onde a neve é profunda e as
 * criaturas são as do degrau mais alto. A linha do chunk (16 tiles) fica entre 4 e 11 nos dois, como a dos acampamentos de gelo,
 * para a arte nunca atravessar a borda do bloco desenhado.
 */
export const TRAVELER_SITES: readonly TravelerSite[] = [
  { id: "north-traveler-camp:0", tileX: 6, tileY: -5_592 },
  { id: "north-traveler-camp:1", tileX: 6, tileY: -9_000 },
];
/** O terreno é limpo (sem árvore, pedra, geleira ou água) até este raio, em tiles, a partir do centro. */
export const TRAVELER_CLEAR_RADIUS = 9;
/** A zona segura: círculo de 7 tiles, que cobre todas as peças e deixa 2 tiles de neve limpa de folga. */
export const TRAVELER_SAFE_RADIUS = 7;
/** A fogueira, em pixels a partir do centro do pouso (a MESMA posição da peça `fire` no desenho e na colisão). */
export const TRAVELER_FIRE = { x: 0, y: 6 } as const;
/** Quem está a até 72 px da fogueira descansa: cura 6 de vida por segundo (cerca de 15 s do zero ao cheio para um herói de 90). */
export const TRAVELER_REST_RADIUS = 72;
export const TRAVELER_REST_PER_SECOND = 6;

const centerOf = (site: TravelerSite): { x: number; y: number } => ({ x: (site.tileX + 0.5) * TILE_SIZE, y: (site.tileY + 0.5) * TILE_SIZE });
const within = (tx: number, ty: number, radius: number): boolean => {
  if (!Number.isFinite(tx) || !Number.isFinite(ty)) return false;
  return TRAVELER_SITES.some(s => Math.abs(tx - s.tileX) <= radius && Math.abs(ty - s.tileY) <= radius && Math.hypot(tx - s.tileX, ty - s.tileY) <= radius);
};

/** O tile está na terra limpa em volta de um pouso? (o terreno usa isto para tirar árvore, pedra e água) */
export function nearTravelerCamp(tx: number, ty: number): boolean { return within(tx, ty, TRAVELER_CLEAR_RADIUS); }
/** O tile está na zona segura de um pouso? (entra em `protectedSurfaceTile`) */
export function travelerCampSafe(tx: number, ty: number): boolean { return within(tx, ty, TRAVELER_SAFE_RADIUS); }

/** O ponto (em pixels) está ao alcance da fogueira de algum pouso? */
export function restingByTravelerFire(x: number, y: number): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  return TRAVELER_SITES.some(s => {
    const c = centerOf(s);
    return Math.hypot(x - (c.x + TRAVELER_FIRE.x), y - (c.y + TRAVELER_FIRE.y)) <= TRAVELER_REST_RADIUS;
  });
}

/**
 * A vida depois de `dt` segundos de descanso. A vida do herói é inteira: sobe 1 ponto a cada 1/6 de segundo (6 por segundo), guardando o
 * resto em `elapsed`; nunca passa do máximo e nunca mexe em quem caiu (vida 0 ou menos). Fora da fogueira o resto zera.
 */
export function travelerRest(hp: number, maxHp: number, resting: boolean, accumulatedSeconds: number, dt: number): { hp: number; elapsed: number } {
  if (!resting || !(hp > 0) || !(hp < maxHp) || !(dt > 0) || !Number.isFinite(dt)) return { hp, elapsed: 0 };
  const step = 1 / TRAVELER_REST_PER_SECOND;
  let elapsed = accumulatedSeconds + dt;
  while (elapsed >= step - 1e-9 && hp < maxHp) { hp += 1; elapsed -= step; }
  return { hp, elapsed: hp >= maxHp || elapsed < 1e-9 ? 0 : elapsed };
}
