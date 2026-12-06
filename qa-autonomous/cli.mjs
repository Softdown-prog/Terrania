import { readFileSync } from "node:fs";
import { runAutonomousMission } from "./runner.mjs";

// Um processo por missão: saída JSON para a fila/runner coletar futuramente.
try {
  if (process.argv.length > 3) throw new RangeError("Uso: cli.mjs [missao.json]");
  const source = process.argv[2] ?? new URL("./examples/knight-100.json", import.meta.url);
  const mission = JSON.parse(readFileSync(source, "utf8"));
  const report = runAutonomousMission(mission);
  process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  if (report.status !== "passed") process.exitCode = 1;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 2;
}
