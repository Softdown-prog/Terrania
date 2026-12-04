import { runExpeditionQa } from "../src/qa/QaExpedition.ts";
import { runNaturalQa } from "../src/qa/QaNatural.ts";
import { runCombatQa } from "../src/qa/QaCombat.ts";
import { runCaveQa } from "../src/qa/QaCaves.ts";
import { runMageQa } from "../src/qa/QaMage.ts";
import { runQaBot } from "../src/qa/QaBot.ts";
function integerOption(name) {
  const item = process.argv.slice(2).find(arg => arg.startsWith(name + "="));
  if (!item) return undefined;
  const value = item.slice(name.length + 1);
  if (!/^\d+$/.test(value)) throw new Error("Argumento inválido: " + name);
  return Number(value);
}
try {
  const seed = integerOption("--seed");
  const maxTicks = integerOption("--ticks");
  const args = {};
  if (seed !== undefined) args.seed = seed;
  if (maxTicks !== undefined) args.maxTicks = maxTicks;
  const profiles = process.argv.slice(2).filter(arg => arg === "--profile" || arg.startsWith("--profile="));
  if (profiles.length && (profiles.length !== 1 || profiles[0] !== "--profile=knight-100"))
    throw new Error("Perfil de QA inválido: use --profile=knight-100");
  const exploration = runQaBot(args);
  const combat = runCombatQa(exploration.seed);
  const natural = runNaturalQa(exploration.seed);
  const expedition = runExpeditionQa({ seed: exploration.seed });
  const caves = runCaveQa(exploration.seed);
  const mage = runMageQa(exploration.seed);
  const scenarios = [exploration, combat, natural, expedition, caves, mage];
  const knight100 = profiles.length ? runCombatQa(exploration.seed, "knight-100") : undefined;
  if (knight100) scenarios.push(knight100);
  const status = scenarios.every(item => item.status === "passed")
    ? "passed" : scenarios.some(item => item.status === "failed")
      ? "failed" : "incomplete";
  const report = {
    schemaVersion: 7,
    botId: exploration.botId,
    seed: exploration.seed,
    status,
    exploration,
    combat,
    natural,
    expedition,
    caves,
    mage,
    ...(knight100 ? { knight100 } : {}),
  };
  process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  if (process.argv.includes("--strict") && status !== "passed")
    process.exitCode = 1;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 2;
}
