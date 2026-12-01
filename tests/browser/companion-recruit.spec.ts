import { expect, test, type Locator, type Page } from "@playwright/test";
import { NPCS } from "../../src/world/npcs.ts";
import { MAP_VERSION } from "../../src/world/mapSize.ts";
import { describeCoins } from "../../src/engine/character/coins/index.ts";
import { COMPANION_RECRUIT_PRICE } from "../../src/engine/companion/recruit.ts";
import { NEW_PLAYER_STATE } from "./support/returning-player.ts";

// armazenamento vazio: o save inicial é o deste arquivo (gravado uma vez), e recarregar a página mantém o que o jogo salvou
test.use({ storageState: NEW_PLAYER_STATE });

/**
 * Recrutar o companheiro numa guilda da capital, no jogo de verdade (ADR 0140): conversar com o mestre, pagar o preço único, ver a linha do companheiro na tela,
 * dispensar de graça na conversa com uma guilda, e a recusa quando faltam moedas.
 */
type Save = { inventory: { coins?: number }; companion?: { heroClass: string } };
const savedGame = (page: Page): Promise<Save> => page.evaluate(() => JSON.parse(localStorage.getItem("terrania-origins-v1") ?? "{}"));

async function talk(page: Page, npcId: string, coins: number, android: boolean, companion?: string): Promise<{ dialog: Locator; press: (l: Locator) => Promise<void> }> {
  const npc = NPCS.find(n => n.id === npcId)!;
  await page.addInitScript(({ x, y, coins, companion, mapVersion }) => {
    // só grava o save inicial uma vez: ao recarregar a página, vale o que o jogo salvou (o companheiro recrutado)
    if (!localStorage.getItem("terrania-origins-v1")) localStorage.setItem("terrania-origins-v1", JSON.stringify({ mapVersion, seed: 842136, x, y, hp: 100, kills: 0, defeated: [], experience: 0,
      inventory: { gel: 0, potion: 0, questRewardClaimed: false, coins }, ...(companion ? { companion: { heroClass: companion } } : {}) }));
    localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 1, effects: false, cameraMotion: false, questPanel: false }));
  }, { x: npc.x, y: npc.y - 24, coins, companion: companion ?? null, mapVersion: MAP_VERSION });
  await page.goto("/jogar/?modo=solo");
  await expect(page.locator("canvas#game")).toBeVisible();
  const press = async (l: Locator): Promise<void> => { if (android) await l.tap(); else await l.click(); };
  await press(page.getByRole("button", { name: "Conversar (E)" }));
  const dialog = page.getByRole("dialog", { name: npc.name });
  await expect(dialog).toBeVisible();
  return { dialog, press };
}

test("Irmandade dos Arqueiros: recrutar o companheiro cobra o preço, mostra a linha na tela e dispensar é de graça (desktop/Android)", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  const { dialog, press } = await talk(page, "capital-mestre-arqueiro", COMPANION_RECRUIT_PRICE + 30, info.project.name === "android");
  await expect(dialog.locator("#companionRecruit")).toContainText(`Recrutar um companheiro Arqueiro · ${describeCoins(COMPANION_RECRUIT_PRICE)}`);
  await expect(dialog.locator("#companionRecruit")).toBeEnabled();
  await press(dialog.locator("#companionRecruit"));
  await expect(dialog.locator("#npcTradeFeedback")).toContainText("Companheiro Arqueiro recrutado");
  await expect(dialog.locator("#companionHave")).toContainText("Seu companheiro: Arqueiro");
  await expect(dialog.locator("#companionRecruit")).toHaveCount(0);
  let save = await savedGame(page);
  expect(save.companion).toEqual({ heroClass: "archer" });
  expect(save.inventory.coins).toBe(30);
  // Dispensar: de graça, e o companheiro some do save.
  await press(dialog.locator("#companionDismiss"));
  await expect(dialog.locator("#npcTradeFeedback")).toContainText("foi dispensado");
  await expect(dialog.locator("#companionRecruit")).toBeVisible();
  save = await savedGame(page);
  expect(save.companion).toBeUndefined();
  expect(save.inventory.coins).toBe(30);
  // Sem moedas para recrutar de novo: o botão desliga e a tela diz quanto falta.
  await expect(dialog.locator("#companionRecruit")).toBeDisabled();
  await expect(dialog.locator("#companionMissing")).toContainText(`Faltam ${describeCoins(COMPANION_RECRUIT_PRICE - 30)}`);
  expect(errors).toEqual([]);
});

test("Ordem dos Cavaleiros: o Comandante recruta o companheiro Cavaleiro, e a linha dele aparece na tela depois de fechar a conversa (desktop/Android)", async ({ page }, info) => {
  const { dialog, press } = await talk(page, "capital-comandante-ordem", COMPANION_RECRUIT_PRICE, info.project.name === "android");
  await expect(dialog.locator("#npcRole")).toContainText("Comandante da Ordem dos Cavaleiros");
  await press(dialog.locator("#companionRecruit"));
  await expect(dialog.locator("#npcTradeFeedback")).toContainText("Companheiro Cavaleiro recrutado");
  expect((await savedGame(page)).companion).toEqual({ heroClass: "knight" });
  await press(dialog.getByRole("button", { name: "Fechar conversa" }));
  await expect(dialog).toBeHidden();
  await expect(page.locator("#companionLine")).toContainText("Companheiro: Cavaleiro");
  // a linha da tela só informa: não tem botão de dispensar
  await expect(page.locator("#companionLine")).not.toHaveAttribute("role", "button");
});

test("Academia Arcana: sem moedas o botão fica desligado e a conversa diz quanto falta; sem companheiro não há linha na tela depois de recarregar (desktop/Android)", async ({ page }, info) => {
  const { dialog } = await talk(page, "capital-mestra-arcana", 50, info.project.name === "android");
  await expect(dialog.locator("#companionRecruit")).toBeDisabled();
  await expect(dialog.locator("#companionMissing")).toContainText(`Faltam ${describeCoins(COMPANION_RECRUIT_PRICE - 50)}`);
  await page.reload();
  await expect(page.locator("canvas#game")).toBeVisible();
  await expect(page.locator("#companionLine")).toHaveCount(0);
});

test("o companheiro recrutado volta com a linha na tela depois de recarregar (desktop/Android)", async ({ page }, info) => {
  const { dialog, press } = await talk(page, "capital-mestre-arqueiro", COMPANION_RECRUIT_PRICE, info.project.name === "android");
  await press(dialog.locator("#companionRecruit"));
  await expect(dialog.locator("#companionHave")).toBeVisible();
  await page.reload();
  await expect(page.locator("canvas#game")).toBeVisible();
  await expect(page.locator("#companionLine")).toContainText("Companheiro: Arqueiro");
});
