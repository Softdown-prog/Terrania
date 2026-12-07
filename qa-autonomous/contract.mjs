/** Contrato deliberadamente pequeno: coordenadas só serão aceitas quando o movimento existir. */
const keys = new Set(["schemaVersion", "id", "scenario", "seed"]);
export function parseMission(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    throw new TypeError("A missão precisa ser um objeto JSON");
  if (Object.keys(value).some(key => !keys.has(key)))
    throw new RangeError("Campo não implementado na missão (X/Y ainda não disponível)");
  if (value.schemaVersion !== 1 || value.scenario !== "knight-100-controlled")
    throw new RangeError("Versão ou cenário de QA não suportado");
  if (typeof value.id !== "string" || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(value.id))
    throw new RangeError("ID da missão inválido");
  if (!Number.isSafeInteger(value.seed) || value.seed < 0 || value.seed > 0xffffffff)
    throw new RangeError("seed precisa ser um uint32");
  return { schemaVersion: 1, id: value.id, scenario: value.scenario, seed: value.seed };
}
