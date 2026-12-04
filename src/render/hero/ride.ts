/**
 * O herói montado (ADR 0092). Duas peças:
 * - `rideOf`: de onde o herói anda e olha tira o andar da montaria (fase da passada pela distância andada, movimento suavizado e o lado em que ela olha, que não
 *   volta a "direita" só porque o herói apertou para cima ou para baixo);
 * - `riderPose`: o que o corpo do herói faz em cima dela (sentado na sela: sobe e desce com o lombo, inclina para a frente, mãos na rédea, canela no estribo).
 * Matemática pura, sem Canvas; o desenho do herói (`renderHero`) e o da montaria (`renderMount`) leem os mesmos números, então andam juntos.
 */
import { smoothTo } from "../animation.ts";
import { smoothstep } from "../draw.ts";
import { mountBob, stepRide, type MountRide, type MountView } from "../creatures/shared/anatomy/gait.ts";

/** Quantas voltas de passada da montaria por volta do ciclo de caminhada do herói a pé (o cavalo tem passada mais longa que a do herói). */
export const RIDE_PHASE_PER_WALK = .9;
const finite = (n: number | undefined): number => n !== undefined && Number.isFinite(n) ? n : 0;

const facings = new Map<string, 1 | -1>();
/** O lado para onde a montaria olha: o do olhar do herói e, de frente ou de costas, o último lado (começa à direita). */
function facingOf(id: string, faceX: number): 1 | -1 {
  const last = facings.get(id) ?? 1;
  const next = faceX > .3 ? 1 : faceX < -.3 ? -1 : last;
  facings.delete(id); facings.set(id, next);
  if (facings.size > 32) { const first = facings.keys().next().value; if (first !== undefined) facings.delete(first); }
  return next;
}

const views = new Map<string, MountView>();
/**
 * Por onde a montaria é vista (ADR 0144): andando (ou olhando) quase reto para baixo da tela ela vem de frente; para cima, de costas; o resto, de lado. Com folga entre
 * entrar e sair da vista (o joystick passa por valores no meio): na faixa intermediária fica a vista de antes. Sem as duas vistas desenhadas (`axial` falso), sempre de lado.
 */
function viewOf(id: string, faceX: number, faceY: number, axial: boolean, quarter: boolean): MountView {
  if (!axial) return "side";
  const last = views.get(id) ?? "side";
  const next: MountView = quarter ? viewWithQuarters(last, faceX, faceY) : Math.abs(faceX) < .45 && faceY > .55 ? "front" : Math.abs(faceX) < .45 && faceY < -.55 ? "back"
    : Math.abs(faceX) > .6 || Math.abs(faceY) < .4 ? "side" : last;
  views.delete(id); views.set(id, next);
  if (views.size > 32) { const first = views.keys().next().value; if (first !== undefined) views.delete(first); }
  return next;
}
/** O ângulo do olhar com a vertical da tela, em graus: 0 reto para baixo ou para cima, 90 reto para o lado. */
const angleOf = (faceX: number, faceY: number): number => Math.atan2(Math.abs(faceX), Math.abs(faceY)) * 180 / Math.PI;
/**
 * Com as diagonais desenhadas (ADR 0165) a vista sai do ângulo do olhar: até 28° da vertical, de frente ou de costas; de 38° a 62°, em três quartos; a partir de 72°, de lado.
 * Entre uma faixa e outra fica a vista de antes, a não ser que ela já não combine com o sentido (para baixo ou para cima): então vale a mais próxima.
 */
function viewWithQuarters(last: MountView, faceX: number, faceY: number): MountView {
  const down = faceY > 0, angle = angleOf(faceX, faceY);
  if (Math.hypot(faceX, faceY) < .3) return last;
  const straight = down ? "front" : "back", quarter = down ? "frontSide" : "backSide";
  if (angle < 28 && Math.abs(faceY) > .3) return straight;
  if (angle >= 38 && angle <= 62) return quarter;
  if (angle > 72) return "side";
  const fits = last === "side" || last === straight || last === quarter;
  return fits ? last : angle < 45 ? straight : quarter;
}
export const resetRideMemory = (): void => { facings.clear(); views.clear(); };

export interface RideInput { readonly faceX: number; readonly faceY?: number | undefined; readonly walkTime: number; readonly vx?: number | undefined; readonly vy?: number | undefined }
/** O andar da montaria sob este herói (sem degraus: `renderMount` e `renderHero` os aplicam, cada um onde precisa). */
export function rideOf(player: RideInput, id: string, time: number | undefined, axial = false, quarter = false): MountRide {
  const speed = Math.hypot(finite(player.vx), finite(player.vy));
  const view = viewOf(id, finite(player.faceX), finite(player.faceY), axial, quarter);
  return {
    phase: finite(player.walkTime) * RIDE_PHASE_PER_WALK,
    moving: smoothTo("ride-m:" + id, smoothstep(speed / 70), time, 12),
    facing: facingOf(id, finite(player.faceX)),
    ...(view === "side" ? {} : { view }),
  };
}

export interface RiderPose {
  /** Deslocamento vertical do corpo (negativo = sobe): o do lombo da montaria. */
  readonly bob: number;
  /** Inclinação do tronco para a frente, em radianos. */
  readonly lean: number;
  /** Quanto as mãos sobem e descem na rédea (unidades). */
  readonly hand: number;
  /** O quanto a canela do lado da tela sobe e desce no estribo (unidades). */
  readonly leg: number;
}
/** A pose do cavaleiro na passada dada (a mesma que a montaria desenha). */
export function riderPose(ride: MountRide): RiderPose {
  const r = stepRide(ride), m = r.moving;
  return {
    bob: mountBob(r),
    lean: .05 * m,
    hand: Math.sin(r.phase * 2) * .5 * m,
    leg: Math.sin(r.phase * 2) * .6 * m,
  };
}
