/** Lago congelado do Norte (ADR 0187): cores, cobertura da costa, sombreamento e a camada do chunk. Só reexporta. */
export { CRACK_DARK, CRACK_LIGHT, ICE_CLEAR, ICE_DEEP, ICE_FROST, RIM, SNOW_BANK, lerpColor, type Rgb } from "./palette.ts";
export { COAST_WOBBLE, lakeCoverage, wobbledCoverage, type LakeAt } from "./coverage.ts";
export { CRACK_WIDTH, LAKE_SIZE, cracksAt, LAKE_STEP, shadeFrozenLake } from "./shade.ts";
export { frozenLakeLayerCanvas } from "./layer.ts";
