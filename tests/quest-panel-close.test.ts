import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { questPanelReveal } from "../src/engine/quests/journal/panelReveal.ts";

/** Fechar o painel da missão do alto da tela (ADR 0135): a regra de quando ele volta sozinho e a ligação do botão, da escolha salva e do menu Opções. */
const read = (path: string): string => readFileSync(path, "utf8");

test("o painel escondido só volta quando a missão mostrada muda para outra: não ao abrir o jogo, não quando a missão acaba", () => {
  assert.equal(questPanelReveal(undefined, "clearing"), false, "ao abrir o jogo (ainda não olhou), a escolha do jogador vale");
  assert.equal(questPanelReveal(undefined, null), false);
  assert.equal(questPanelReveal("clearing", "clearing"), false, "a mesma missão, atualizando o progresso: não volta");
  assert.equal(questPanelReveal("clearing", "well"), true, "outra missão passou a ser a do painel: volta");
  assert.equal(questPanelReveal(null, "warhorse"), true, "uma missão nova depois de um tempo sem nenhuma: volta");
  assert.equal(questPanelReveal("clearing", null), false, "a missão acabou e o painel ficou sem missão: não volta");
  assert.equal(questPanelReveal(null, null), false);
});

test("a ligação: o painel tem o botão ×, some quando escondido, a escolha vai nas preferências do navegador e o menu Opções o traz de volta", () => {
  const page = read("src/app/game-page.html"), service = read("src/app/hud.service.ts"), component = read("src/app/game-page.component.ts"), ui = read("src/ui/GameUi.ts"), css = read("src/app/styles/quest-panel.css");
  assert.match(page, /@if \(hud\.preferences\(\)\.questPanel\) \{\s*\n\s*<div class="quest">\s*\n\s*<button id="questClose" class="quest-close" type="button" aria-label="Esconder o painel da missão"[^>]*\(click\)="hideQuestPanel\(\)">×<\/button>/);
  assert.match(page, /<span id="questProgress">\{\{ hud\.questProgress\(\) \}\}<\/span>\s*\n\s*<\/div>\s*\n\s*@if \(hud\.questGuide\(\); as guide\) \{[\s\S]*?\n\s*\}\s*\n\s*<\/div>\s*\n\s*\}/, "o painel inteiro some, não só o botão (a direção da etapa fica dentro dele)");
  assert.match(page, /@if \(!hud\.preferences\(\)\.questPanel\) \{\s*\n\s*<button id="showQuestPanel" type="button" \(click\)="showQuestPanel\(\)">Mostrar missão<\/button>/);
  assert.match(component, /hideQuestPanel\(\): void \{ this\.hud\.setQuestPanel\(false\); \}/); assert.match(component, /showQuestPanel\(\): void \{ this\.toolsExpanded\.set\(false\); this\.hud\.setQuestPanel\(true\); \}/);
  assert.match(ui, /questPanel: boolean;/); assert.match(service, /questPanel: true \}\);/); assert.match(service, /questPanel: typeof saved\.questPanel === 'boolean' \? saved\.questPanel : true,/, "sem a escolha salva, o painel aparece");
  assert.match(service, /setQuestPanel\(visible: boolean\): void \{\s*\n\s*if \(this\.preferences\(\)\.questPanel !== visible\) this\.changePreferences\(\{ \.\.\.this\.preferences\(\), questPanel: visible \}\);/);
  assert.match(service, /if \(questPanelReveal\(this\.shownQuestId, shown\)\) this\.setQuestPanel\(true\);\s*\n\s*this\.shownQuestId = shown;/);
  assert.match(service, /trackQuest\(id: string\): void \{ this\.trackedQuestId\.set\(id\); this\.setQuestPanel\(true\); this\.updateJournal\(this\.journal\(\)\); \}/, "marcar com ★ também traz o painel de volta");
  assert.match(css, /\.quest \{\s*\n\s*position: relative;/); assert.match(css, /\.quest-close \{\s*\n\s*pointer-events: auto;/, "o cabeçalho ignora cliques: o botão precisa reativar o dele"); assert.match(css, /\.quest-close \{[\s\S]*?position: absolute;[\s\S]*?width: 26px;/); assert.match(css, /@media \(pointer: coarse\) \{\s*\n\s*\.quest-close \{\s*\n\s*width: 36px;/, "no toque o botão é maior");
});
