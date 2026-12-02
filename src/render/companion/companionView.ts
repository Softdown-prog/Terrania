import type { Companion } from "../../engine/companion/Companion.ts";
import { COMPANION_SPEED } from "../../engine/companion/Companion.ts";
import { startingGearFor } from "../../engine/character/Equipment.ts";
import type { BowId } from "../../engine/character/Bows.ts";
import type { CrookId } from "../../engine/character/Crooks.ts";
import type { StaffId } from "../../engine/character/Staves.ts";
import type { WeaponId } from "../../engine/character/Weapons.ts";
import type { HeroVisual } from "../actors.ts";

/**
 * Como o companheiro aparece no mundo (ADR 0139): a posição e uma "figura de herói" completa, para o MESMO desenho do herói (corpo da vocação, passos, arma na mão, golpe)
 * valer para ele, sem copiar o desenhista. Só leitura do que a simulação já calculou (`Companion`): nada de regra de jogo aqui.
 */
export interface CompanionView {
  readonly x: number;
  readonly y: number;
  readonly visual: HeroVisual;
  /** A vida dele de 0 a 1 (1 quando cheia ou desconhecida): a cena desenha a barrinha só quando falta vida (ADR 0143). */
  readonly health: number;
}

/** O que a vista precisa do companheiro (a classe `Companion` cumpre isto; os testes passam um objeto simples). */
export type CompanionPose = Pick<Companion, "heroClass" | "x" | "y" | "faceX" | "faceY" | "walkTime" | "moving" | "attackTime"> & { readonly profile: { readonly weaponId: string } } & Partial<Pick<Companion, "hp" | "maxHp">>;

/** O id interno do companheiro no desenho: separa as suavizações dele das do herói (o herói usa `self`). */
export const COMPANION_VISUAL_ID = "companion";

export function companionView(companion: CompanionPose): CompanionView {
  const weaponId = companion.profile.weaponId;
  const attacking = companion.attackTime > 0;
  const health = companion.hp !== undefined && companion.maxHp !== undefined && companion.maxHp > 0 ? Math.min(1, Math.max(0, companion.hp / companion.maxHp)) : 1;
  const speed = companion.moving > 0 ? COMPANION_SPEED : 0;
  const base: HeroVisual = {
    id: COMPANION_VISUAL_ID,
    heroClass: companion.heroClass,
    faceX: companion.faceX, faceY: companion.faceY,
    walkTime: companion.walkTime, attackTime: companion.attackTime,
    vx: speed > 0 ? companion.faceX * speed : 0, vy: speed > 0 ? companion.faceY * speed : 0,
    gear: startingGearFor(companion.heroClass),
  };
  switch (companion.heroClass) {
    // A pose de conjurar do Mago e do Druida usa o cajado/bordão em `attackStaff` só durante o golpe; o do arco, `attackBow`; o do Cavaleiro, a espada (`attackWeapon`).
    case "mage": return { x: companion.x, y: companion.y, health, visual: { ...base, equippedStaff: weaponId as StaffId, ...(attacking ? { attackStaff: weaponId as StaffId } : {}) } };
    case "druid": return { x: companion.x, y: companion.y, health, visual: { ...base, equippedCrook: weaponId as CrookId, ...(attacking ? { attackStaff: weaponId as CrookId } : {}) } };
    case "archer": return { x: companion.x, y: companion.y, health, visual: { ...base, equippedBow: weaponId as BowId, ...(attacking ? { attackBow: weaponId as BowId } : {}) } };
    default: return { x: companion.x, y: companion.y, health, visual: { ...base, equippedWeapon: weaponId as WeaponId, attackWeapon: weaponId as WeaponId } };
  }
}
