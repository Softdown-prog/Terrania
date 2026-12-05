import type { CreatureDefinition } from "../types.ts";
import { borealYeti } from "./yetis/boreal-yeti.ts";
import { glacialWolf } from "./wolves/glacial-wolf.ts";
import { frostSpirit } from "./spirits/frost-spirit.ts";
import { tundraMammoth } from "./mammoths/tundra-mammoth.ts";
import { frostBanshee } from "./banshees/frost-banshee.ts";
import { runicPolarBear } from "./bears/runic-polar-bear.ts";
import { snowHare } from "./hares/snow-hare.ts";
import { arcticFox } from "./foxes/arctic-fox.ts";
import { blizzardCrow } from "./crows/blizzard-crow.ts";
import { brutalWalrus } from "./walruses/brutal-walrus.ts";
import { leopardSeal } from "./seals/leopard-seal.ts";
import { eskimoHunter } from "./eskimos/eskimo-hunter.ts";
import { eskimoShaman } from "./eskimos/eskimo-shaman.ts";
import { snowBarbarian } from "./barbarians/snow-barbarian.ts";
import { snowBerserker } from "./barbarians/snow-berserker.ts";
import { snowArcher } from "./barbarians/snow-archer.ts";
import { snowGolem } from "./golems/snow-golem.ts";
import { iceTroll } from "./trolls/ice-troll.ts";
import { iceElemental } from "./elementals/ice-elemental.ts";
import { mountainGhost } from "./ghosts/mountain-ghost.ts";
import { mistSpecter } from "./specters/mist-specter.ts";
import { frozenKnight } from "./knights/frozen-knight.ts";
import { iceGiant } from "./giants/ice-giant.ts";
import { iceDragon } from "./dragons/ice-dragon.ts";

/** Região Norte: apenas agrega fichas, sem duplicar IA e render. */
export const NORTH_MONSTERS = {
  "boreal-yeti": borealYeti,
  "glacial-wolf": glacialWolf,
  "frost-spirit": frostSpirit,
  "tundra-mammoth": tundraMammoth,
  "frost-banshee": frostBanshee,
  "runic-polar-bear": runicPolarBear,
  "snow-hare": snowHare,
  "arctic-fox": arcticFox,
  "blizzard-crow": blizzardCrow,
  "brutal-walrus": brutalWalrus,
  "leopard-seal": leopardSeal,
  "eskimo-hunter": eskimoHunter,
  "eskimo-shaman": eskimoShaman,
  "snow-barbarian": snowBarbarian,
  "snow-berserker": snowBerserker,
  "snow-archer": snowArcher,
  "snow-golem": snowGolem,
  "ice-troll": iceTroll,
  "ice-elemental": iceElemental,
  "mountain-ghost": mountainGhost,
  "mist-specter": mistSpecter,
  "frozen-knight": frozenKnight,
  "ice-giant": iceGiant,
  "ice-dragon": iceDragon,
} as const satisfies Readonly<Record<string, CreatureDefinition>>;
