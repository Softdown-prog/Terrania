import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COMPANION_GUILDS, companionGuildClass, ARCHER_MASTER_ID, KNIGHT_MASTER_ID, MAGE_MASTER_ID, CAPITAL_NPCS, CAPITAL_NPC_DIALOGUES, CAPITAL_NPC_LOOKS, INNKEEPER_ID } from "../src/npcs/center/capital/index.ts";
import { npcCompanionOffer } from "../src/game/interactions.ts";
import { COMPANION_RECRUIT_PRICE } from "../src/engine/companion/recruit.ts";
import { dismissCompanion, recruitCompanion } from "../src/game/actions/companionActions.ts";
import { COMPANION_MESSAGES, companionCannotAffordMessage, companionRecruitedMessage } from "../src/game/messages/companionMessages.ts";
import { OfflineSimulation } from "../src/engine/OfflineSimulation.ts";
import type { ShopContext } from "../src/game/actions/shopContext.ts";
import { NPCS } from "../src/world/npcs.ts";
import { describeCoins } from "../src/engine/character/coins/index.ts";
import { Inventory } from "../src/engine/character/Inventory.ts";

const read = (path: string): string => readFileSync(path, "utf8");

function world(coins: number, heroClass = "knight"): { sim: OfflineSimulation; context: ShopContext; goTo: (id: string) => void } {
  const start = new OfflineSimulation(842136).snapshot();
  const sim = new OfflineSimulation(842136, { ...start, ...(heroClass === "knight" ? {} : { heroClass: heroClass as never }), inventory: { ...start.inventory, coins } });
  const context: ShopContext = { sim, hero: sim.player, inInterior: false, menuOpen: true, caveHeroDown: false };
  return { sim, context, goTo: id => { const n = NPCS.find(x => x.id === id)!; sim.player.x = n.x; sim.player.y = n.y; } };
}

test("as guildas da capital: Cavaleiros, Academia e Irmandade entregam o companheiro da sua vocação; o resto não entrega ninguém (o Druida ainda não tem guilda)", () => {
  assert.deepEqual(COMPANION_GUILDS, { [KNIGHT_MASTER_ID]: "knight", [MAGE_MASTER_ID]: "mage", [ARCHER_MASTER_ID]: "archer" });
  assert.equal(companionGuildClass(KNIGHT_MASTER_ID), "knight");
  assert.equal(companionGuildClass(MAGE_MASTER_ID), "mage");
  assert.equal(companionGuildClass(ARCHER_MASTER_ID), "archer");
  for (const other of [INNKEEPER_ID, "lina", "toren", "", "constructor", "__proto__", "toString", "hasOwnProperty"]) assert.equal(companionGuildClass(other), undefined, other);
});
test("a oferta da guilda: a vocação, o nome dela e o preço único; igual para qualquer vocação de herói", () => {
  assert.deepEqual(npcCompanionOffer(ARCHER_MASTER_ID), { heroClass: "archer", className: "Arqueiro", price: COMPANION_RECRUIT_PRICE });
  assert.deepEqual(npcCompanionOffer(MAGE_MASTER_ID), { heroClass: "mage", className: "Mago", price: COMPANION_RECRUIT_PRICE });
  assert.deepEqual(npcCompanionOffer(KNIGHT_MASTER_ID), { heroClass: "knight", className: "Cavaleiro", price: COMPANION_RECRUIT_PRICE });
  assert.equal(npcCompanionOffer("lina"), undefined);
  assert.equal(COMPANION_RECRUIT_PRICE, 200);
});
test("o Comandante da Ordem existe no mundo, com aparência e fala, e fica na rua ao lado do Salão (como os outros mestres)", () => {
  const commander = CAPITAL_NPCS.find(npc => npc.id === KNIGHT_MASTER_ID)!;
  assert.ok(commander && commander.kind === "character");
  assert.equal(NPCS.some(npc => npc.id === KNIGHT_MASTER_ID), true, "entra na lista de NPCs do mundo");
  assert.ok(CAPITAL_NPC_LOOKS[KNIGHT_MASTER_ID]);
  assert.ok(CAPITAL_NPC_DIALOGUES[KNIGHT_MASTER_ID]!.length >= 2);
  assert.match(CAPITAL_NPC_DIALOGUES[KNIGHT_MASTER_ID]!.join(" "), /dispens/i, "a fala conta que dá para dispensar");
});

test("recrutar: ao lado do mestre de cada guilda, o companheiro da vocação dela chega e o preço é cobrado uma vez", () => {
  for (const [guild, heroClass] of Object.entries(COMPANION_GUILDS)) {
    const w = world(COMPANION_RECRUIT_PRICE + 7);
    w.goTo(guild);
    const result = recruitCompanion(w.context);
    assert.equal(result.changed, true, guild);
    assert.equal(w.sim.companion?.heroClass, heroClass, guild);
    assert.equal(w.sim.inventory.coins, 7, "cobrou exatamente o preço");
    assert.match(result.message, new RegExp("Companheiro .* recrutado por " + describeCoins(COMPANION_RECRUIT_PRICE)));
    const className = { knight: "Cavaleiro", mage: "Mago", archer: "Arqueiro" }[heroClass]!;
    assert.equal(result.message, companionRecruitedMessage({ className, paid: describeCoins(COMPANION_RECRUIT_PRICE), weapon: w.sim.companion!.profile.weapon }), guild + ": o nome da vocação e a arma na mensagem");
  }
});
test("recrutar: a vocação do herói não importa (um Cavaleiro recruta um Mago na Academia)", () => {
  const w = world(COMPANION_RECRUIT_PRICE, "knight");
  w.goTo(MAGE_MASTER_ID);
  assert.equal(recruitCompanion(w.context).changed, true);
  assert.equal(w.sim.companion?.heroClass, "mage");
  const mage = world(COMPANION_RECRUIT_PRICE, "mage");
  mage.goTo(KNIGHT_MASTER_ID);
  assert.equal(recruitCompanion(mage.context).changed, true);
  assert.equal(mage.sim.companion?.heroClass, "knight");
});
test("recrutar: sem moedas suficientes nada é cobrado e o texto diz quanto falta", () => {
  const w = world(COMPANION_RECRUIT_PRICE - 1);
  w.goTo(ARCHER_MASTER_ID);
  const result = recruitCompanion(w.context);
  assert.deepEqual(result, { message: companionCannotAffordMessage(describeCoins(1)), changed: false });
  assert.equal(w.sim.companion, null);
  assert.equal(w.sim.inventory.coins, COMPANION_RECRUIT_PRICE - 1);
  const exact = world(COMPANION_RECRUIT_PRICE);
  exact.goTo(ARCHER_MASTER_ID);
  assert.equal(recruitCompanion(exact.context).changed, true, "o preço exato basta");
  assert.equal(exact.sim.inventory.coins, 0);
});
test("recrutar: já ter um companheiro recusa sem cobrar", () => {
  const w = world(COMPANION_RECRUIT_PRICE * 3);
  w.goTo(ARCHER_MASTER_ID);
  assert.equal(recruitCompanion(w.context).changed, true);
  const second = recruitCompanion(w.context);
  assert.deepEqual(second, { message: COMPANION_MESSAGES.already, changed: false });
  assert.equal(w.sim.inventory.coins, COMPANION_RECRUIT_PRICE * 2, "só o primeiro foi pago");
  assert.equal(w.sim.companion?.heroClass, "archer");
});
test("recrutar só vale ao lado do mestre, com o diálogo aberto, fora de interior e vivo", () => {
  const w = world(COMPANION_RECRUIT_PRICE * 2);
  const tooFar = { message: COMPANION_MESSAGES["too-far"], changed: false };
  assert.deepEqual(recruitCompanion(w.context), tooFar, "longe de todos");
  w.goTo(INNKEEPER_ID);
  assert.deepEqual(recruitCompanion(w.context), tooFar, "a hospedeira não recruta");
  w.goTo(ARCHER_MASTER_ID);
  assert.deepEqual(recruitCompanion({ ...w.context, menuOpen: false }), tooFar, "menu fechado");
  assert.deepEqual(recruitCompanion({ ...w.context, inInterior: true }), tooFar, "em interior");
  w.sim.player.hp = 0;
  assert.deepEqual(recruitCompanion(w.context), { message: COMPANION_MESSAGES.unavailable, changed: false }, "herói caído");
  assert.equal(w.sim.inventory.coins, COMPANION_RECRUIT_PRICE * 2, "as recusas não cobraram nada");
  assert.equal(w.sim.companion, null);
});
test("dispensar é de graça, vale ao lado de qualquer mestre de guilda e depois recrutar de novo custa de novo", () => {
  const w = world(COMPANION_RECRUIT_PRICE * 2);
  w.goTo(ARCHER_MASTER_ID);
  assert.deepEqual(dismissCompanion(w.context), { message: COMPANION_MESSAGES.none, changed: false }, "sem companheiro");
  recruitCompanion(w.context);
  assert.equal(w.sim.inventory.coins, COMPANION_RECRUIT_PRICE);
  w.goTo(KNIGHT_MASTER_ID);
  assert.deepEqual(dismissCompanion(w.context), { message: COMPANION_MESSAGES.dismissed, changed: true });
  assert.equal(w.sim.companion, null);
  assert.equal(w.sim.inventory.coins, COMPANION_RECRUIT_PRICE, "dispensar não devolve nem cobra");
  assert.equal(recruitCompanion(w.context).changed, true);
  assert.equal(w.sim.inventory.coins, 0, "o segundo recrutamento foi pago de novo");
  assert.equal(w.sim.companion?.heroClass, "knight");
});
test("dispensar só vale ao lado de um mestre de guilda, com o diálogo aberto e fora de interior", () => {
  const w = world(COMPANION_RECRUIT_PRICE);
  w.goTo(ARCHER_MASTER_ID);
  recruitCompanion(w.context);
  const tooFar = { message: COMPANION_MESSAGES["too-far"], changed: false };
  w.goTo(INNKEEPER_ID);
  assert.deepEqual(dismissCompanion(w.context), tooFar);
  w.goTo(ARCHER_MASTER_ID);
  assert.deepEqual(dismissCompanion({ ...w.context, menuOpen: false }), tooFar);
  assert.deepEqual(dismissCompanion({ ...w.context, inInterior: true }), tooFar);
  assert.ok(w.sim.companion, "nenhuma recusa dispensou");
});
test("o companheiro recrutado vai para o save e volta (e o dinheiro gasto também)", () => {
  const w = world(COMPANION_RECRUIT_PRICE + 50);
  w.goTo(MAGE_MASTER_ID);
  recruitCompanion(w.context);
  const saved = w.sim.snapshot();
  assert.deepEqual(saved.companion, { heroClass: "mage" });
  assert.equal(new Inventory(saved.inventory).coins, 50);
});
test("as mensagens contam o que aconteceu", () => {
  assert.equal(companionRecruitedMessage({ className: "Arqueiro", paid: "2 Cripta Coin", weapon: "Arco de Caça" }),
    "Companheiro Arqueiro recrutado por 2 Cripta Coin. Ele segue você, luta ao seu lado com Arco de Caça e cresce junto com você.");
  assert.equal(companionCannotAffordMessage("1 Terrania Gold"), "Faltam 1 Terrania Gold para recrutar o companheiro.");
});

test("a ligação: a conversa com a guilda mostra o recrutamento, o dispensar e a linha do companheiro na tela", () => {
  const page = read("src/app/game-page.html"), service = read("src/app/hud.service.ts"), game = read("src/game/Game.ts"), ui = read("src/ui/GameUi.ts");
  assert.match(game, /this\.hud\.onCompanionRecruit\(\(\) => this\.shop\(recruitCompanion\)\);/);
  assert.match(game, /this\.hud\.onCompanionDismiss\(\(\) => this\.shop\(dismissCompanion\)\);/);
  assert.match(game, /this\.hud\.showNpcDialogue\(npc\.name, npc\.role, extra\.length \? \[\.\.\.lines, \.\.\.extra\] : lines, offer, npcCompanionOffer\(npc\.id\)\);/);
  assert.match(game, /this\.hud\.updateCompanion\(companion \? \{ heroClass: companion\.heroClass, className: heroClassSheet\(companion\.heroClass\)\.name, weapon: companion\.profile\.weapon, order: companion\.order, hp: Math\.ceil\(companion\.hp\), maxHp: companion\.maxHp, down: companion\.down \} : null\);/);
  assert.match(service, /recruitCompanion\(\): void \{ this\.npcTradeFeedback\.set\(this\.companionRecruitCallback\(\)\); \}/);
  assert.match(service, /dismissCompanion\(\): void \{ this\.npcTradeFeedback\.set\(this\.companionDismissCallback\(\)\); \}/);
  assert.match(service, /this\.npcCompanionOffer\.set\(companionOffer \?\? null\);/);
  assert.match(ui, /showNpcDialogue\(name: string, role: string, lines: readonly string\[\], offer\?: NpcOffer, companionOffer\?: CompanionOffer\): void;/);
  assert.match(page, /@if \(hud\.npcCompanionOffer\(\); as guild\) \{/);
  assert.match(page, /id="companionRecruit" type="button" class="secondary-button" \[disabled\]="hud\.coins\(\) < guild\.price" \(click\)="hud\.recruitCompanion\(\)">Recrutar um companheiro \{\{ guild\.className \}\} · \{\{ hud\.coinText\(guild\.price\) \}\}/);
  assert.match(page, /id="companionDismiss" type="button" class="secondary-button" \(click\)="hud\.dismissCompanion\(\)">Dispensar o companheiro \(sem custo\)/);
  assert.match(page, /@if \(!hud\.npcOffer\(\)\) \{\s*\n\s*<p id="npcTradeFeedback"/, "o aviso aparece também para quem só recruta (o Comandante não vende nada)");
  assert.match(page, /<small id="companionLine" class="companion-line">Companheiro: \{\{ companion\.className \}\} \{\{ companion\.down \? \x27\(caiu\)\x27 : companion\.hp \+ \x27\/\x27 \+ companion\.maxHp \}\}\{\{ !companion\.down && companion\.order === \x27wait\x27 \? \x27 \(esperando\)\x27 : \x27\x27 \}\}<\/small>/);
  assert.doesNotMatch(page, /companionLine[^>]*\(click\)/, "a linha da tela só informa: dispensar é na guilda, para um toque distraído não custar dinheiro");
});

test("os textos exatos que o jogador lê", () => {
  assert.equal(COMPANION_MESSAGES.already, "Você já tem um companheiro. Dispense-o primeiro para recrutar outro.");
  assert.equal(COMPANION_MESSAGES.dismissed, "O companheiro foi dispensado e voltou ao salão da guilda.");
  assert.equal(COMPANION_MESSAGES.none, "Você não tem um companheiro para dispensar.");
  assert.equal(COMPANION_MESSAGES.unavailable, "Você não pode fazer isso agora.");
  assert.match(COMPANION_MESSAGES["too-far"], /Ordem dos Cavaleiros, Academia Arcana ou Irmandade dos Arqueiros/);
});
test("a ligação (2): a tela guarda o companheiro que o jogo manda e só mostra o aviso de moedas quando elas não bastam", () => {
  const page = read("src/app/game-page.html"), service = read("src/app/hud.service.ts");
  assert.match(service, /updateCompanion\(companion: CompanionHud \| null\): void \{\s+const now = this\.companion\(\);[\s\S]*?this\.companion\.set\(companion\);\s+\}/);
  assert.match(page, /@if \(hud\.coins\(\) < guild\.price\) \{\s*\n\s*<p id="companionMissing" class="dialog-note">Faltam \{\{ hud\.coinText\(guild\.price - hud\.coins\(\)\) \}\}\.<\/p>/);
});
