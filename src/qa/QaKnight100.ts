import { OfflineSimulation } from "../engine/OfflineSimulation.ts";
import { GEAR, gearIdsFor, gearUnlocked } from "../engine/character/Equipment.ts";
import { experienceForLevel, levelForExperience } from "../engine/character/Experience.ts";

/** Perfil de treino em memória. Em empate de defesa, conserva a primeira peça do catálogo. */
export function createQaKnight100(seed: number): OfflineSimulation {
  const fresh = new OfflineSimulation(seed, undefined, "knight").snapshot();
  const sim = new OfflineSimulation(seed, { ...fresh, experience: experienceForLevel(100) });
  sim.player.hp = sim.player.maxHp;
  const level = levelForExperience(sim.experience);
  for (const id of gearIdsFor("knight")) {
    const { slot, defense } = GEAR[id];
    if (slot === "ammo" || !gearUnlocked(id, level)) continue;
    const current = sim.inventory.gear[slot];
    if (current === undefined || defense > GEAR[current].defense) sim.inventory.equipGear(slot, id, level);
  }
  return sim;
}
