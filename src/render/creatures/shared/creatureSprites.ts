/**
 * Criaturas em 3D pré-renderizado (ADR 0224 piloto, ADR 0225 regra geral): o registro de quais espécies já têm folha de sprites e como a folha cabe no mundo.
 * Cada espécie tem um PNG 8×3 legado ou 8×4 V2 explícito (formato em `sprites/spriteCell.ts`) em `public/creatures/<espécie>.png`, gerado no Blender por `scripts/sprites3d`.
 * Espécie fora do registro, ou com a folha ainda carregando, usa o desenho por código dela (que continua existindo e registrado no contrato de arte).
 */
import type { CreatureKind } from "../../../actors/CreatureCatalog.ts";
import { CREATURE_CATALOG } from "../../../actors/CreatureCatalog.ts";
import type { RegionalCreatureVisual } from "../../regionalCreatures.ts";
import type { Palette } from "./southGeometry.ts";
import { creatureMotion } from "./creatureMotion.ts";
import { paintSpriteFrame, type SpriteLayout } from "./spriteFrame.ts";
import { spriteCell, spriteRows, SPRITE_COLUMNS, type SpriteLayoutVersion } from "../../sprites/spriteCell.ts";
import { loadSpriteSheet, type SpriteImage } from "../../sprites/spriteSheet.ts";

/** Como a folha de uma espécie cabe no mundo: o arquivo mais o `SpriteLayout` (célula, escala, pés, sombra e barra de vida). */
export interface CreatureSpriteSpec extends SpriteLayout {
  readonly sheet: string;
  /** Ausente = V1 legado. V2 exige folha 8×4 e nunca espelha o corpo. */
  readonly layoutVersion?: SpriteLayoutVersion;
  /** Coluna 0 exclusiva de repouso; o ciclo animado usa as colunas 1 a 5. */
  readonly separateIdle?: true;
}

export const CREATURE_SPRITES: Readonly<Partial<Record<CreatureKind, CreatureSpriteSpec>>> = {
  "slime": { sheet: "/creatures/slime.png", cell: 96, pxPerUnit: 2.12, footX: 48, footY: 71, shadowRadius: 13, barY: -27, layoutVersion: 2 },
  // 128 px = 128 unidades do mundo (1 px por unidade): o gigante tem ~75 unidades de altura, o dobro do herói.
  "ice-giant": { sheet: "/creatures/ice-giant.png", cell: 128, pxPerUnit: 1, footX: 64, footY: 112, shadowRadius: 22, barY: -86, layoutVersion: 2 },
  // Lote 1 do Norte (ADR 0226): modelos medidos para ocupar o mesmo espaço do desenho antigo (ver receitas em scripts/sprites3d/recipes).
  "snow-hare": { sheet: "/creatures/snow-hare.png", cell: 112, pxPerUnit: 1.6, footX: 56, footY: 94, shadowRadius: 17, barY: -52, layoutVersion: 2 },
  "arctic-fox": { sheet: "/creatures/arctic-fox.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 120, shadowRadius: 24, barY: -50, layoutVersion: 2 },
  "blizzard-crow": { sheet: "/creatures/blizzard-crow.png", cell: 128, pxPerUnit: 1.5, footX: 64, footY: 97, shadowRadius: 18, barY: -52, layoutVersion: 2 },
  // Lote 2 do Norte (ADR 0227): yeti, mamute, urso polar e lobo glacial.
  "boreal-yeti": { sheet: "/creatures/boreal-yeti.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 130, shadowRadius: 22, barY: -70, layoutVersion: 2 },
  "tundra-mammoth": { sheet: "/creatures/tundra-mammoth.png", cell: 192, pxPerUnit: 1.5, footX: 96, footY: 136, shadowRadius: 30, barY: -54, layoutVersion: 2 },
  "runic-polar-bear": { sheet: "/creatures/runic-polar-bear.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 114, shadowRadius: 24, barY: -50, layoutVersion: 2 },
  "glacial-wolf": { sheet: "/creatures/glacial-wolf.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 113, shadowRadius: 24, barY: -50, layoutVersion: 2 },
  // Lote 3 do Norte (ADR 0229): morsa, foca-leopardo e troll de gelo.
  "brutal-walrus": { sheet: "/creatures/brutal-walrus.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 106, shadowRadius: 24, barY: -50, layoutVersion: 2 },
  "leopard-seal": { sheet: "/creatures/leopard-seal.png", cell: 192, pxPerUnit: 1.5, footX: 96, footY: 114, shadowRadius: 26, barY: -50, layoutVersion: 2 },
  "ice-troll": { sheet: "/creatures/ice-troll.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 130, shadowRadius: 24, barY: -80, layoutVersion: 2 },
  // Lote 4 do Norte (ADR 0231): golem de neve, fantasma da montanha e espectro do nevoeiro.
  "snow-golem": { sheet: "/creatures/snow-golem.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 126, shadowRadius: 24, barY: -78, layoutVersion: 2 },
  "mountain-ghost": { sheet: "/creatures/mountain-ghost.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 127, shadowRadius: 24, barY: -80, layoutVersion: 2 },
  "mist-specter": { sheet: "/creatures/mist-specter.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 122, shadowRadius: 24, barY: -80, layoutVersion: 2 },
  // Lote 5 do Norte (ADR 0232): dragão de gelo jovem e elemental de gelo.
  "ice-dragon": { sheet: "/creatures/ice-dragon.png", cell: 192, pxPerUnit: 1.5, footX: 96, footY: 133, shadowRadius: 32, barY: -62, layoutVersion: 2 },
  "ice-elemental": { sheet: "/creatures/ice-elemental.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 127, shadowRadius: 22, barY: -70, layoutVersion: 2 },
  // Lote 6 do Norte (ADR 0233): os humanoides (esquimós, bárbaros e cavaleiro congelado), todos sobre o esqueleto de pessoa `biped.py`.
  "eskimo-hunter": { sheet: "/creatures/eskimo-hunter.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72, layoutVersion: 2 },
  "eskimo-shaman": { sheet: "/creatures/eskimo-shaman.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72, layoutVersion: 2 },
  "snow-barbarian": { sheet: "/creatures/snow-barbarian.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72, layoutVersion: 2 },
  "snow-berserker": { sheet: "/creatures/snow-berserker.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72, layoutVersion: 2 },
  "snow-archer": { sheet: "/creatures/snow-archer.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72, layoutVersion: 2 },
  "frozen-knight": { sheet: "/creatures/frozen-knight.png", cell: 144, pxPerUnit: 1.5, footX: 72, footY: 122, shadowRadius: 14, barY: -72, layoutVersion: 2 },
  // Lote 7 do Norte (ADR 0234): os dois espíritos de gelo, a banshee e o espírito da geada (flutuam, sem pernas).
  "frost-banshee": { sheet: "/creatures/frost-banshee.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 122, shadowRadius: 24, barY: -80, layoutVersion: 2 },
  "frost-spirit": { sheet: "/creatures/frost-spirit.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 122, shadowRadius: 24, barY: -80, layoutVersion: 2 },
  // Lote 1 do Centro (ADR 0236): lobo cinzento, javali e rato gigante (andam de quatro, como as feras do Norte).
  "gray-wolf": { sheet: "/creatures/gray-wolf.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 113, shadowRadius: 24, barY: -50, layoutVersion: 2 },
  "wild-boar": { sheet: "/creatures/wild-boar.png", cell: 160, pxPerUnit: 1.42, footX: 80, footY: 113, shadowRadius: 24, barY: -50, layoutVersion: 2 },
  "giant-rat": { sheet: "/creatures/giant-rat.png", cell: 112, pxPerUnit: 1.4, footX: 56, footY: 94, shadowRadius: 17, barY: -52, layoutVersion: 2 },
  // Lote 2 do Centro (ADR 0238): morcego de caverna (voa), aranha das raízes, cobra-cipó e besouro de raiz.
  "cave-bat": { sheet: "/creatures/cave-bat.png", cell: 128, pxPerUnit: 1.8, footX: 64, footY: 115, shadowRadius: 16, barY: -62, layoutVersion: 2 },
  "root-spider": { sheet: "/creatures/root-spider.png", cell: 128, pxPerUnit: 1.4, footX: 64, footY: 92, shadowRadius: 20, barY: -50, layoutVersion: 2 },
  "vine-snake": { sheet: "/creatures/vine-snake.png", cell: 160, pxPerUnit: 1.55, footX: 80, footY: 101, shadowRadius: 26, barY: -44, layoutVersion: 2 },
  "root-beetle": { sheet: "/creatures/root-beetle.png", cell: 128, pxPerUnit: 1.5, footX: 64, footY: 85, shadowRadius: 21, barY: -48, layoutVersion: 2 },
  // Lote 3 do Centro (ADR 0250): slime de musgo (pulinhos), cogumelo andante, raiz-viva (elite, seis raízes) e ent ancião (chefe da Masmorra das Raízes).
  "moss-slime": { sheet: "/creatures/moss-slime.png", cell: 128, pxPerUnit: 2.3, footX: 64, footY: 94, shadowRadius: 20, barY: -40, layoutVersion: 2 },
  "walking-mushroom": { sheet: "/creatures/walking-mushroom.png", cell: 160, pxPerUnit: 2.15, footX: 80, footY: 126, shadowRadius: 18, barY: -58, layoutVersion: 2 },
  "living-root": { sheet: "/creatures/living-root.png", cell: 160, pxPerUnit: 2, footX: 80, footY: 118, shadowRadius: 24, barY: -53, layoutVersion: 2 },
  "elder-cave-ent": { sheet: "/creatures/elder-cave-ent.png", cell: 192, pxPerUnit: 2.2, footX: 96, footY: 162, shadowRadius: 26, barY: -73, layoutVersion: 2 },
  // Deserto do Sul (ADR 0264): Rato das Dunas pré-renderizado em quatro direções.
  "dune-rat": { sheet: "/creatures/dune-rat.png", cell: 96, pxPerUnit: 1.28, footX: 48, footY: 77, shadowRadius: 13, barY: -39, layoutVersion: 2 },
  "carrion-vulture": { sheet: "/creatures/carrion-vulture.png", cell: 140, pxPerUnit: 1, footX: 70, footY: 109, shadowRadius: 23, barY: -72, layoutVersion: 2, separateIdle: true },
  "dune-scout": { sheet: "/creatures/dune-scout.png", cell: 128, pxPerUnit: 128 / 108, footX: 64, footY: 100, shadowRadius: 12, barY: -64, layoutVersion: 2, separateIdle: true },
  "oasis-elf": { sheet: "/creatures/oasis-elf.png", cell: 144, pxPerUnit: 1.2, footX: 72, footY: 120, shadowRadius: 14, barY: -80, layoutVersion: 2, separateIdle: true },
  "desert-orc": { sheet: "/creatures/desert-orc.png", cell: 144, pxPerUnit: 144 / 126, footX: 72, footY: 117, shadowRadius: 24, barY: -96, layoutVersion: 2, separateIdle: true },
  "solar-scarab": { sheet: "/creatures/solar-scarab.png", cell: 120, pxPerUnit: 1.348314606741573, footX: 60, footY: 76, shadowRadius: 23, barY: -49, layoutVersion: 2 },
  "mirage-imp": { sheet: "/creatures/mirage-imp.png", cell: 102, pxPerUnit: 1, footX: 51, footY: 80, shadowRadius: 16, barY: -76, layoutVersion: 2 },
  "clay-troll": { sheet: "/creatures/clay-troll.png", cell: 116, pxPerUnit: 1, footX: 58, footY: 89, shadowRadius: 24, barY: -82, layoutVersion: 2 },
  "sand-goblin": { sheet: "/creatures/sand-goblin.png", cell: 96, pxPerUnit: 1, footX: 48, footY: 74, shadowRadius: 16, barY: -72, layoutVersion: 2 },
  "carrion-sandworm": { sheet: "/creatures/carrion-sandworm.png", cell: 148, pxPerUnit: 1, footX: 74, footY: 111, shadowRadius: 24, barY: -95, layoutVersion: 2 },
  "dune-scorpion": { sheet: "/creatures/dune-scorpion.png", cell: 120, pxPerUnit: 1, footX: 60, footY: 87, shadowRadius: 25, barY: -80, layoutVersion: 2 },
  "cactus-sprout": { sheet: "/creatures/cactus-sprout.png", cell: 96, pxPerUnit: 1.28, footX: 48, footY: 80, shadowRadius: 19, barY: -60, layoutVersion: 2 },
  "sand-beetle": { sheet: "/creatures/sand-beetle.png", cell: 64, pxPerUnit: 4, footX: 32, footY: 52, shadowRadius: 4.95, barY: -12.5, layoutVersion: 2 },
  "horned-viper": { sheet: "/creatures/horned-viper.png", cell: 112, pxPerUnit: 1.55, footX: 56, footY: 76, shadowRadius: 16, barY: -48, layoutVersion: 2 },
  // Pântano do Sul (ADR 0253): sapo batedor venenoso (pulos, língua), hidra de lodo (três pescoços) e ent apodrecido.
  "poison-scout-toad": { sheet: "/creatures/poison-scout-toad.png", cell: 128, pxPerUnit: 1.7, footX: 64, footY: 83, shadowRadius: 20, barY: -32, layoutVersion: 2 },
  "mire-hydra": { sheet: "/creatures/mire-hydra.png", cell: 192, pxPerUnit: 1.67, footX: 96, footY: 126, shadowRadius: 32, barY: -60, layoutVersion: 2 },
  "rotten-marsh-ent": { sheet: "/creatures/rotten-marsh-ent.png", cell: 192, pxPerUnit: 2.2, footX: 96, footY: 162, shadowRadius: 26, barY: -73, layoutVersion: 2 },
  // Leste: folha candidata CH Blender (ADR 0228).
  "tide-hunter-triton": { sheet: "/creatures/tide-hunter-triton.png", cell: 160, pxPerUnit: 1.35, footX: 80, footY: 122, shadowRadius: 21, barY: -79, layoutVersion: 2, separateIdle: true },
  "abyssal-octopus": { sheet: "/creatures/abyssal-octopus.png", cell: 160, pxPerUnit: 1.55, footX: 80, footY: 106, shadowRadius: 24, barY: -63, layoutVersion: 2, separateIdle: true },
  "storm-serpent": { sheet: "/creatures/storm-serpent.png", cell: 160, pxPerUnit: 1.55, footX: 80, footY: 110, shadowRadius: 22, barY: -58, layoutVersion: 2, separateIdle: true },
  "coral-crab": { sheet: "/creatures/coral-crab.png", cell: 160, pxPerUnit: 1.5, footX: 80, footY: 106, shadowRadius: 25, barY: -45, layoutVersion: 2 },
  // Oeste completo (ADR 0244): quatro vistas reais produzidas no CH Blender.
  "basalt-golem": { sheet: "/creatures/basalt-golem.png", cell: 240, pxPerUnit: 1.5, footX: 120, footY: 168, shadowRadius: 24, barY: -75, layoutVersion: 2 },
  "cliff-draconid": { sheet: "/creatures/cliff-draconid.png", cell: 192, pxPerUnit: 1.5, footX: 96, footY: 138, shadowRadius: 24, barY: -75, layoutVersion: 2 },
  "summit-griffin": { sheet: "/creatures/summit-griffin.png", cell: 192, pxPerUnit: 1.5, footX: 96, footY: 132, shadowRadius: 26, barY: -65, layoutVersion: 2 },
  "magma-salamander": { sheet: "/creatures/magma-salamander.png", cell: 192, pxPerUnit: 1.65, footX: 96, footY: 125, shadowRadius: 25, barY: -50, layoutVersion: 2 },
};

/** Desenha somente uma folha compatível com o registro; nunca adivinhar a versão pelas dimensões. */
export const paintCreatureSheet = (ctx: CanvasRenderingContext2D, image: SpriteImage, spec: CreatureSpriteSpec,
  actor: RegionalCreatureVisual, c: Pick<Palette, "accent">, sx: number, sy: number, time: number): boolean => {
  const version = spec.layoutVersion ?? 1;
  if (image.width !== SPRITE_COLUMNS * spec.cell || image.height !== spriteRows(version) * spec.cell) return false;
  const motion = creatureMotion(actor, actor.kind, CREATURE_CATALOG[actor.kind].maxHp);
  paintSpriteFrame(ctx, image, spec, spriteCell(motion, actor.vertical, actor.facing, version, spec.separateIdle), c, actor, sx, sy, time);
  return true;
};

/** Pinta a criatura pela folha 3D; devolve false se não registrada, carregando ou incompatível, para manter o desenho por código. */
export const renderSpriteCreature = (ctx: CanvasRenderingContext2D, actor: RegionalCreatureVisual, c: Pick<Palette, "accent">, sx: number, sy: number, time: number): boolean => {
  const spec = CREATURE_SPRITES[actor.kind];
  if (!spec) return false;
  const image = loadSpriteSheet(spec.sheet);
  if (!image) return false;
  return paintCreatureSheet(ctx, image, spec, actor, c, sx, sy, time);
};
