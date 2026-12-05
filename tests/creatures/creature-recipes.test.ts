import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { CREATURE_SPRITES } from "../../src/render/creatures/shared/creatureSprites.ts";

/**
 * Receitas das criaturas 3D (ADR 0226): cada folha em `public/creatures/` tem uma receita em `scripts/sprites3d/recipes/<espécie>.recipe.json`
 * com escala, materiais, câmera (estúdio), resolução, registro e o carimbo do resultado (bytes e sha256). Quem for fazer a próxima criatura
 * (Claude, Codex ou pessoa) parte dessas receitas em vez de reinventar. Aqui a receita e o jogo não podem se afastar.
 */
const RECIPES = "scripts/sprites3d/recipes";
const STUDIO = "scripts/sprites3d/studio/terrania_creature_studio_v1.json";

type Recipe = {
  contract: string; assetId: string; studioPreset: string;
  model: { script: string; legacy?: boolean; rootScale: number; gait: string };
  stage: { box: number; targetZ: number };
  render: { resolution: number; samples: number };
  registry: Record<string, number>;
  scale: { growth: number | null; oldDrawingWidthUnits: number | null };
  materials: Record<string, { kind: string }>;
  outputs?: { sheet: string; bytes: number; sha256: string; bpy?: string };
};
const read = (kind: string): Recipe => JSON.parse(readFileSync(`${RECIPES}/${kind}.recipe.json`, "utf8")) as Recipe;
const kinds = Object.keys(CREATURE_SPRITES);

test("toda criatura em sprite tem receita, e toda receita tem criatura (nada solto)", () => {
  const files = readdirSync(RECIPES).filter((f) => f.endsWith(".recipe.json")).map((f) => f.replace(".recipe.json", "")).sort();
  assert.deepEqual(files, [...kinds].sort());
});

test("o estúdio é um só e a receita aponta para ele", () => {
  const studio = JSON.parse(readFileSync(STUDIO, "utf8")) as { id: string; camera: { elevationDegrees: number } };
  assert.equal(studio.id, "TERRANIA_CREATURE_STUDIO_V1");
  assert.equal(studio.camera.elevationDegrees, 28);
  for (const k of kinds) assert.equal(read(k).studioPreset, studio.id, k);
});

for (const kind of kinds) {
  test(`receita de ${kind}: o registro do jogo é exatamente o da receita`, () => {
    const r = read(kind);
    assert.equal(r.contract, "TERRANIA_CREATURE_RECIPE_V1");
    assert.equal(r.assetId, kind);
    assert.deepEqual(r.registry, {
      cell: CREATURE_SPRITES[kind as keyof typeof CREATURE_SPRITES]!.cell,
      pxPerUnit: CREATURE_SPRITES[kind as keyof typeof CREATURE_SPRITES]!.pxPerUnit,
      footX: CREATURE_SPRITES[kind as keyof typeof CREATURE_SPRITES]!.footX,
      footY: CREATURE_SPRITES[kind as keyof typeof CREATURE_SPRITES]!.footY,
      shadowRadius: CREATURE_SPRITES[kind as keyof typeof CREATURE_SPRITES]!.shadowRadius,
      barY: CREATURE_SPRITES[kind as keyof typeof CREATURE_SPRITES]!.barY,
    });
  });

  test(`receita de ${kind}: o carimbo bate com a folha em public/creatures (sha256)`, () => {
    const r = read(kind);
    assert.ok(r.outputs, `${kind}: falta o carimbo (rode scripts/sprites3d/stamp_recipe.py ${kind})`);
    assert.equal(r.outputs.sheet, `public/creatures/${kind}.png`);
    const data = readFileSync(r.outputs.sheet);
    assert.equal(data.length, r.outputs.bytes, `${kind}: o peso mudou; rode stamp_recipe.py`);
    assert.equal(createHash("sha256").update(data).digest("hex"), r.outputs.sha256, `${kind}: a folha mudou sem a receita ser recarimbada`);
    assert.ok(r.outputs.bpy, `${kind}: anote a versão do Blender`);
  });

  test(`receita de ${kind}: escala e fontes coerentes (script existe, resolução = 3 x célula, crescimento conferido)`, () => {
    const r = read(kind);
    assert.ok(existsSync(r.model.script), `${kind}: script ${r.model.script} não existe`);
    if (r.model.legacy) return; // piloto anterior ao kit: só documenta (ver legacyNote)
    assert.equal(r.render.resolution, r.registry.cell! * 3, `${kind}: render deve ser 3 x a célula (supersample do estúdio)`);
    assert.ok(r.render.samples >= 32, `${kind}: poucas amostras`);
    // o modelo cresce `cell / pxPerUnit / (box * 10)` vezes no jogo: o número da receita tem de ser esse
    const growth = r.registry.cell! / r.registry.pxPerUnit! / (r.stage.box * 10);
    assert.ok(r.scale.growth !== null && Math.abs(growth - r.scale.growth) < 0.01, `${kind}: crescimento ${growth.toFixed(2)} ≠ receita ${r.scale.growth}`);
    assert.ok((r.scale.oldDrawingWidthUnits ?? 0) > 0, `${kind}: anote a largura do desenho antigo (norma de escala)`);
    // o script lê a receita pelo kit (não repete números): sem número de escala escrito nele
    const src = readFileSync(r.model.script, "utf8");
    assert.match(src, new RegExp(`recipe\\('${kind}'\\)`), `${kind}: o script deve carregar a própria receita`);
    assert.match(src, /build\(R\)/, `${kind}: o script deve montar o estúdio com build(R)`);
    assert.doesNotMatch(src, /\bstage\(|\breport\(/, `${kind}: stage/report com números soltos no script: ponha na receita`);
    for (const key of Object.keys(r.materials)) assert.ok(["fur", "feather", "plain", "glow", "crystal"].includes(r.materials[key]!.kind), `${kind}: material ${key} de tipo desconhecido`);
  });
}
