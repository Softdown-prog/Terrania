import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MountStable } from "../src/engine/mounts/MountStable.ts";
import { warhorseEntry } from "../src/engine/quests/journal/warhorse.ts";
import { questPanel } from "../src/engine/quests/journal/index.ts";
import { questGuide } from "../src/engine/quests/journal/guide.ts";
import { MOUNT_QUESTS } from "../src/world/mountQuests.ts";
import { STABLE_MASTER, WILD_HOOFPRINTS, WILD_WARHORSE } from "../src/world/mountLocations.ts";
import { VILLAGE_BOUNDS } from "../src/world/village.ts";
import { TILE_SIZE } from "../src/world/terrain.ts";
import { eronDialogue } from "../src/npcs/center/eron.ts";
import { MOUNT_MESSAGES } from "../src/game/messages/mountMessages.ts";
import { drawWorldAtlas } from "../src/render/terrain.ts";
import { spy } from "./helpers/spyContext.ts";

/** O garrano do Eron achável (ADR 0136): os textos dizem onde ele está de verdade, o painel da tela e o Atlas apontam o lugar da etapa atual. */
const read = (path: string): string => readFileSync(path, "utf8");
const stepsAt = (step: number) => { const stable = new MountStable({ stableTier: 1, ridingTier: 1, quest: { id: "warhorse", step, count: 0, killsAtStart: 0, gift: "Maçã Silvestre Doce" } } as never); return warhorseEntry(stable.view(0), 15); };

test("os textos dizem onde as coisas estão de verdade: as distâncias do texto são as da geometria, e o garrano fica DENTRO da vila", () => {
  const westOfEron = (place: { x: number }): number => Math.round((STABLE_MASTER.x - place.x) / TILE_SIZE);
  assert.equal(westOfEron(WILD_HOOFPRINTS), 3, "as marcas de cascos: 3 passos a oeste do estábulo"); assert.equal(westOfEron(WILD_WARHORSE), 6, "o garrano: 6 passos a oeste do estábulo");
  const quest = MOUNT_QUESTS.warhorse; const hint = (id: string) => quest.steps.find(step => step.id === id)!.hint;
  assert.match(hint("tracks"), /a 3 passos a oeste do estábulo do Eron/); assert.match(hint("calm"), /a 6 passos a oeste do estábulo do Eron/);
  assert.ok(WILD_WARHORSE.x / TILE_SIZE >= VILLAGE_BOUNDS.minX && WILD_WARHORSE.x / TILE_SIZE <= VILLAGE_BOUNDS.maxX, "o garrano está dentro da vila (não numa 'região Oeste')");
  assert.ok(WILD_HOOFPRINTS.x / TILE_SIZE >= VILLAGE_BOUNDS.minX && WILD_HOOFPRINTS.x / TILE_SIZE <= VILLAGE_BOUNDS.maxX);
  const all = [quest.introduction, quest.region, ...quest.steps.map(step => step.hint), ...eronDialogue(), MOUNT_MESSAGES["quest-started"], MOUNT_MESSAGES["halter-made"], stepsAt(0).summary].join(" | ");
  for (const wrong of [/Bosque Oeste/, /bosque a oeste/, /(?<!bord)a oeste da vila/, /oeste da vila\)/]) assert.equal(wrong.test(all), false, `o texto não diz mais ${wrong}`);
  assert.match(all, /borda oeste da vila/); assert.match(MOUNT_MESSAGES["quest-started"], /a 3 passos a oeste do estábulo/); assert.match(MOUNT_MESSAGES["halter-made"], /a 6 passos a oeste do estábulo/);
});

test("o painel da tela leva o lugar da etapa atual: as marcas de cascos, depois o garrano, depois o Eron; sem lugar fixo (os slimes), nada", () => {
  const panel = (step: number) => questPanel([stepsAt(step)], "warhorse");
  assert.deepEqual(panel(0).place, { x: WILD_HOOFPRINTS.x, y: WILD_HOOFPRINTS.y, label: "as marcas de cascos" });
  assert.equal(panel(1).place, undefined, "derrotar slimes não tem lugar fixo"); assert.equal("place" in panel(1), false);
  assert.equal(panel(2).place?.label, "Eron, no estábulo da vila"); assert.deepEqual(panel(3).place, { x: WILD_WARHORSE.x, y: WILD_WARHORSE.y, label: "o garrano" });
  assert.equal(panel(4).place?.label, "Eron, no estábulo da vila");
  assert.equal(questPanel([], null).place, undefined, "sem missão, sem lugar");
});

test("a direção e a distância até o garrano, a partir do estábulo, são as do texto: 6 tiles a oeste, um pouco ao sul", () => {
  const eronTile = { x: Math.floor(STABLE_MASTER.x / TILE_SIZE), y: Math.floor(STABLE_MASTER.y / TILE_SIZE) };
  const guide = questGuide(eronTile, WILD_WARHORSE)!; assert.equal(guide.direction, "oeste"); assert.equal(guide.arrow, "←"); assert.ok(guide.tiles >= 5 && guide.tiles <= 7, "cerca de 6 tiles: " + guide.tiles);
  assert.match(guide.text, /^a \d tiles a oeste$/); assert.equal(questGuide(eronTile, WILD_HOOFPRINTS)!.direction, "oeste");
});

test("o Atlas marca o lugar da etapa: um ponto laranja com uma estrela só quando o lugar cabe na vista", () => {
  const g = globalThis as Record<string, unknown>;
  const draw = (quest: { x: number; y: number } | null) => spy(c => { const previous = g.document; g.document = { createElement: () => ({ width: 0, height: 0, getContext: () => c }) }; try { drawWorldAtlas(c, "nearby", 12, 3, 842136, 4, null, quest); } finally { if (previous === undefined) delete g.document; else g.document = previous; } });
  const without = draw(null), withQuest = draw({ x: 6, y: 5 });
  assert.ok(withQuest.raw.includes("#ff7a3d"), "a cor da missão aparece no desenho"); assert.equal(without.raw.includes("#ff7a3d"), false, "sem missão, não há ponto laranja");
  assert.ok((withQuest.calls.stroke ?? 0) > (without.calls.stroke ?? 0), "a estrela é traçada"); assert.ok((withQuest.calls.arc ?? 0) > (without.calls.arc ?? 0), "o ponto tem anel");
  const far = draw({ x: 9_000, y: 9_000 }); assert.equal(far.raw.includes("#ff7a3d"), false, "fora da vista, nada é desenhado");
  for (const bad of [{ x: Number.NaN, y: 1 }, { x: 1, y: Number.POSITIVE_INFINITY }]) assert.equal(draw(bad).raw.includes("#ff7a3d"), false);
});

test("a ligação: o HUD guarda o lugar e a direção (só na superfície), o painel e o Atlas os mostram, e o Atlas recebe o ponto", () => {
  const service = read("src/app/hud.service.ts"), page = read("src/app/game-page.html"), component = read("src/app/game-page.component.ts"), terrain = read("src/render/terrain.ts"), css = read("src/app/styles/quest-panel.css");
  assert.match(service, /readonly questPlace = signal<JournalPlace \| null>\(null\);/); assert.match(service, /readonly questGuide = computed<QuestGuide \| null>\(\(\) => \{ const place = this\.questPlace\(\); return place && !this\.cave\(\) \? questGuide\(this\.mapTile\(\), place\) : null; \}\);/);
  assert.match(service, /this\.questPlace\.set\(panel\.place \?\? null\);/);
  assert.match(page, /@if \(hud\.questGuide\(\); as guide\) \{\s*\n\s*<small id="questGuide" class="quest-guide">\{\{ guide\.arrow \}\} \{\{ hud\.questPlace\(\)!\.label \}\}: \{\{ guide\.text \}\}<\/small>/);
  assert.match(page, /<span id="atlasQuestPlace">★ Missão: \{\{ hud\.questPlace\(\)!\.label \}\}, \{\{ guide\.text \}\} \(ponto laranja no mapa\)<\/span>/);
  assert.match(component, /drawWorldAtlas\(ctx, scale, x, y, seed, sector, this\.atlasTarget\(\), place \? \{ x: place\.x \/ TILE_SIZE, y: place\.y \/ TILE_SIZE \} : null\);/);
  assert.match(terrain, /quest: \{ readonly x: number; readonly y: number \} \| null = null,/); assert.match(css, /\.quest-guide \{\s*\n\s*display: block;/);
  assert.match(css, /\.quest-guide \{[^}]*width: 0;\s*\n\s*min-width: 100%;/, "a linha de direção não alarga o painel (senão cobre a lista de batalha no celular)");
});
