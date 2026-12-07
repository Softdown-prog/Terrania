import type { SceneryPainter } from "../props/types.ts";
import { paintCampScenery } from "./camps/sceneryPainter.ts";
import { paintIceRuinScenery } from "./ruins/sceneryPainter.ts";
import { paintIpeAmarelo } from "./trees/sceneryPainter.ts";

/** Os tipos de cenário que só existem no Norte, cada um com o pintor que mora na sua pasta (ADR 0048). */
export const NORTH_SCENERY_PAINTERS: Readonly<Record<"north-camp" | "north-ruin" | "north-ipe", SceneryPainter>> = {
  "north-camp": paintCampScenery,
  "north-ruin": paintIceRuinScenery,
  "north-ipe": paintIpeAmarelo,
};
