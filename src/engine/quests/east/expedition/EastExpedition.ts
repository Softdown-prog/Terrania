import { grutaDasMares } from "../../../../dungeons/east/gruta-das-mares.ts";
import { emptyEastExpedition, normalizeEastExpedition } from "./normalize.ts";
import type { EastExpeditionState } from "./questState.ts";

/** Uma expedição sem NPC fictício: entrar, alcançar o fundo e derrotar o chefe real. */
export class EastExpedition {
  private state: EastExpeditionState;
  constructor(saved?: unknown) {
    this.state = saved === undefined ? emptyEastExpedition() : normalizeEastExpedition(saved);
  }

  get view(): EastExpeditionState { return this.state; }
  snapshot(): EastExpeditionState { return this.state; }

  /** Chamar ao entrar na gruta ou ao mudar de andar. Outros temas não iniciam a missão. */
  noteFloor(dungeonId: string | null, floorIndex: number): boolean {
    if (dungeonId !== grutaDasMares.id || !Number.isSafeInteger(floorIndex) || floorIndex < 1)
      return false;
    const entered = true;
    const deepestFloor = this.state.deepestFloor || floorIndex === grutaDasMares.floors.length;
    if (this.state.entered === entered && this.state.deepestFloor === deepestFloor) return false;
    this.state = { ...this.state, entered, deepestFloor };
    return true;
  }

  /** Conta apenas a serpente que aparece como chefe desta masmorra, uma única vez. */
  noteDefeat(kind: string, isBoss: boolean, dungeonId: string | null): boolean {
    const finalFloor = grutaDasMares.floors.at(-1);
    if (!this.state.deepestFloor || this.state.bossDefeated ||
        dungeonId !== grutaDasMares.id || !isBoss ||
        !finalFloor || !("boss" in finalFloor) || kind !== finalFloor.boss) return false;
    this.state = { ...this.state, bossDefeated: true };
    return true;
  }
}
