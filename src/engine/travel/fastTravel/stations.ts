import { capitalPoint } from "../../../world/center/capital/index.ts";
import { southPoint } from "../../../world/southCity.ts";
import { VILLAGE_RESPAWN } from "../../../world/village.ts";

/**
 * As estações da viagem rápida (ADR 0181): um condutor em cada cidade leva o herói a até três destinos ligados à sua estação. Hoje há três
 * cidades (a Vila da Travessia, a capital Concórdia e o Poço Negro); as das outras regiões entram aqui quando existirem, sem mudar o resto.
 * `at` é onde o herói chega; `links` são os destinos diretos (no máximo três) e a ligação vale nos dois sentidos.
 * Entre duas estações sem ligação direta o herói baldeia: viaja até a estação do meio, onde outro condutor leva ao destino seguinte.
 */
export type StationId = "village" | "capital" | "south-city";
export interface Station {
  readonly id: StationId;
  readonly name: string;
  readonly at: { readonly x: number; readonly y: number };
  readonly links: readonly StationId[];
}
/** O máximo de destinos que um condutor oferece. */
export const MAX_LINKS = 3;

export const STATIONS: Readonly<Record<StationId, Station>> = {
  village: { id: "village", name: "Vila da Travessia", at: { x: VILLAGE_RESPAWN.x, y: VILLAGE_RESPAWN.y }, links: ["capital", "south-city"] },
  capital: { id: "capital", name: "Concórdia", at: capitalPoint(-4, -1), links: ["village"] },
  "south-city": { id: "south-city", name: "Poço Negro", at: southPoint(0, 4), links: ["village"] },
};
export const STATION_IDS: readonly StationId[] = ["village", "capital", "south-city"];
/** A estação em que todo herói já começa conhecendo: a Vila. */
export const DEFAULT_STATION: StationId = "village";

export const isStationId = (value: unknown): value is StationId => typeof value === "string" && STATION_IDS.some(id => id === value);
