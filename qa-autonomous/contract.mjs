const keys = new Set(["schemaVersion", "id", "scenario", "seed"]);
export function parseMission(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    throw new TypeError("A missão precisa ser um objeto JSON");
  const navigation = value.scenario === "go-to";
  const allowed = navigation ? new Set([...keys, "target", "maxTicks"]) : keys;
  if (Object.keys(value).some(key => !allowed.has(key)))
    throw new RangeError("Campo não implementado na missão");
  if (value.schemaVersion !== 1 || (!navigation && value.scenario !== "knight-100-controlled"))
    throw new RangeError("Versão ou cenário de QA não suportado");
  if (typeof value.id !== "string" || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(value.id))
    throw new RangeError("ID da missão inválido");
  if (!Number.isSafeInteger(value.seed) || value.seed < 0 || value.seed > 0xffffffff)
    throw new RangeError("seed precisa ser um uint32");
  if (navigation) {
    const { target, maxTicks } = value;
    if (!target || typeof target !== "object" || Array.isArray(target) ||
        Object.keys(target).some(key => key !== "x" && key !== "y") ||
        !Number.isSafeInteger(target.x) || !Number.isSafeInteger(target.y))
      throw new RangeError("target requer coordenadas inteiras seguras x e y");
    if (!Number.isSafeInteger(maxTicks) || maxTicks < 1 || maxTicks > 3600)
      throw new RangeError("maxTicks precisa ser um inteiro entre 1 e 3600");
    return { ...value, target: { x: target.x, y: target.y } };
  }
  return { schemaVersion: 1, id: value.id, scenario: value.scenario, seed: value.seed };
}
