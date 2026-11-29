import type { OfflineSimulation } from "../engine/OfflineSimulation.ts";
import type { HeroClassLook } from "../render/actors.ts";

/**
 * Como o herói aparece no mundo (ADR 0131): a vocação e a arma que ele segura, lidas da simulação. A superfície, a caverna e as casas pedem a mesma coisa, então a conta mora aqui.
 * Antes só o cajado seguia a simulação; o arco do Arqueiro era sempre desenhado como o de Caça, mesmo com outro equipado (defeito achado ao ligar o bordão).
 */
export function heroClassLook(sim: Pick<OfflineSimulation, "heroClass" | "equippedStaff" | "equippedBow" | "equippedCrook">): HeroClassLook {
  return { heroClass: sim.heroClass, equippedStaff: sim.equippedStaff, equippedBow: sim.equippedBow, equippedCrook: sim.equippedCrook };
}
