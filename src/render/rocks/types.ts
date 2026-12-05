/**
 * Estilos de pedra (ADR 0035). Cada estilo tem o seu pintor; o bioma do tile escolhe qual vai para o chão.
 * `moss` é a pedra de sempre (cinza com musgo); `sandstone` é a do deserto (estratos, erosão do vento, areia); `frost` é a do Norte (rocha azulada com neve); `ice` é o bloco de geleira do polo (ADR 0200).
 */
export type RockStyle = "moss" | "sandstone" | "frost" | "ice";

/** Quantos formatos cada estilo tem; a variação do tile escolhe um deles. */
export const ROCK_VARIANTS = 6;
