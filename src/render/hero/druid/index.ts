import type { GearState } from "../../../engine/character/Equipment.ts";
import type { LegWear } from "../mage/gear/legwear.ts";
import type { MageWear } from "../mage/index.ts";
import type { HeroLook } from "../look.ts";
import { drawDruidHead } from "./head.ts";
import { DRUID_BODY as B, DRUID_PAL as P } from "./palette.ts";
import { drawDruidTorso } from "./torso.ts";

const none = (): void => undefined;

/**
 * A aparência do herói Druida (ADR 0129): túnica de couro curtido sem enfeite com gola e manto de pelo, cipó com folhas cruzando o peito, cinto de corda com a
 * cabaça, o rosto com a pintura de folhas, o cabelo comprido trançado e a coroa de cipó. Sem manto próprio nem chapéu por enquanto (o cocar vem com os conjuntos altos).
 */
export const DRUID_LOOK: HeroLook = {
  tunic: { light: P.hide.light, mid: P.hide.mid, dark: P.hide.dark },
  sleeve: P.sleeve, cuff: P.wrap, head: drawDruidHead,
  robe: none, cloak: none, torso: drawDruidTorso, hat: none,
};

/** Calça de couro esverdeado e **pés descalços**: a bota tem a cor da pele (o conjunto de botas vem com as roupas de pele). */
const DRUID_LEGWEAR: LegWear = { pants: "#5d6b3a", boots: B.skin.mid, bootsLight: B.skin.light };
/** O que o Druida veste, no formato que o desenho do herói lê (o mesmo do Mago e do Arqueiro; as peças avulsas vêm no lote D2b). */
export const DRUID_WEAR: MageWear = { look: DRUID_LOOK, legwear: DRUID_LEGWEAR, book: null, ring: null, pendant: null };
export function druidWear(_gear: GearState | undefined): MageWear { return DRUID_WEAR; }
export { DRUID_BODY, DRUID_PAL } from "./palette.ts";
