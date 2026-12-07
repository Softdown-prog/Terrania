import { runNavigation } from "./navigation.mjs";
import { runCombatQa } from "../src/qa/QaCombat.ts";
import { parseMission } from "./contract.mjs";

/** Reutiliza integralmente o perfil de Cavaleiro 100; não inventa monstros naturais. */
export function runAutonomousMission(input) {
  const mission = parseMission(input);
  if (mission.scenario === "go-to") return runNavigation(mission);
  const combat = runCombatQa(mission.seed, "knight-100");
  const profileValid = combat.startingKnight?.heroClass === "knight" &&
    combat.startingKnight.level === 100;
  return {
    schemaVersion: 1,
    missionId: mission.id,
    scenario: mission.scenario,
    seed: mission.seed,
    status: profileValid ? combat.status : "failed",
    environment: "controlled-offline-encounters",
    combat,
    limitations: {
      naturalSpawnsTested: false,
      coordinatesTested: false,
      browserTested: false,
      productionTested: false,
      persistentQueue: false,
      twoHourWatchdog: false
    }
  };
}
