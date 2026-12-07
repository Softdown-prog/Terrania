/** Estado serializável da missão automática "O Eco das Marés". */
export interface EastExpeditionState {
  /** Uma entrada da Gruta das Marés foi visitada. */
  readonly entered: boolean;
  /** O herói alcançou o último andar da Gruta das Marés. */
  readonly deepestFloor: boolean;
  /** O chefe da Gruta das Marés caiu depois de alcançar o último andar. */
  readonly bossDefeated: boolean;
}
