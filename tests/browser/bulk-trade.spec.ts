import { expect, test } from "@playwright/test";
import { NPCS } from "../../src/world/npcs.ts";
import { FOODS } from "../../src/engine/character/Food.ts";
import { describeCoins } from "../../src/engine/character/coins/index.ts";

/**
 * Comprar e trocar em quantidade com a Lina (ADR 0137), no jogo de verdade: o seletor − / número / + / máx, a sugestão "dá para trocar por N poções",
 * o "Trocar tudo", e uma sequência longa de cliques SEM fechar a janela (o relato do dono: "só dá 2 ou 3 vezes e aí tenho de fechar e abrir").
 */
async function openLina(page: import("@playwright/test").Page, inventory: object, press: (l: import("@playwright/test").Locator) => Promise<void>) {
  const lina = NPCS.find(npc => npc.id === "lina")!;
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(({ x, y, inventory }) => {
    localStorage.setItem("terrania-origins-v1", JSON.stringify({ seed: 842136, x, y, hp: 100, kills: 0, defeated: [], experience: 0, inventory }));
    localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 1, effects: false, cameraMotion: false, questPanel: false }));
  }, { x: lina.x, y: lina.y + 24, inventory });
  await page.goto("/jogar/?modo=solo");
  await expect(page.locator("canvas#game")).toBeVisible();
  await press(page.getByRole("button", { name: "Conversar (E)" }));
  const dialog = page.getByRole("dialog", { name: "Lina" });
  await expect(dialog).toBeVisible();
  return { dialog, errors };
}
const readSave = (page: import("@playwright/test").Page) => page.evaluate(() => JSON.parse(localStorage.getItem("terrania-origins-v1") ?? "{}") as
  { inventory: { gel?: number; coins?: number; potion?: number; food?: { apple?: number; bread?: number } } });

test("Lina: o seletor de quantidade compra de uma vez, o 'máx' vai ao limite e o texto conta quanto veio (desktop/Android)", async ({ page }, info) => {
  const press = async (locator: import("@playwright/test").Locator): Promise<void> => {
    if (info.project.name === "android") await locator.tap(); else await locator.click();
  };
  const { dialog, errors } = await openLina(page, { gel: 0, potion: 0, questRewardClaimed: false, coins: FOODS.apple.price * 30 + 5 }, press);
  const feedback = dialog.locator("#npcTradeFeedback");
  const qty = dialog.locator("#qty-apple");
  await expect(qty).toHaveValue("1");
  await expect(dialog.locator("#buy-apple")).toContainText(`Comprar 1 × Maçã · ${describeCoins(FOODS.apple.price)}`);
  await press(dialog.locator("#plus-apple"));
  await press(dialog.locator("#plus-apple"));
  await expect(qty).toHaveValue("3");
  await press(dialog.locator("#minus-apple"));
  await expect(qty).toHaveValue("2");
  await press(dialog.locator("#max-apple"));
  await expect(qty).toHaveValue("30");
  await expect(dialog.locator("#plus-apple")).toBeDisabled();
  await expect(dialog.locator("#max-apple")).toBeDisabled();
  await expect(dialog.locator("#buy-apple")).toContainText(`Comprar 30 × Maçã · ${describeCoins(FOODS.apple.price * 30)}`);
  await press(dialog.locator("#buy-apple"));
  await expect(feedback).toContainText("Lina entregou 30 × Maçã (você tem 30).");
  const save = await readSave(page);
  expect(save.inventory.food?.apple).toBe(30);
  expect(save.inventory.coins).toBe(5);
  // Sem moedas para outra maçã, o seletor some e o botão desliga.
  await expect(dialog.locator("#buy-apple")).toBeDisabled();
  await expect(dialog.locator("#qty-apple")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("Lina: a troca de gel mostra quantas poções dá, 'Trocar tudo' troca todas e uma troca longa não pede para fechar a janela (desktop/Android)", async ({ page }, info) => {
  const press = async (locator: import("@playwright/test").Locator): Promise<void> => {
    if (info.project.name === "android") await locator.tap(); else await locator.click();
  };
  const { dialog, errors } = await openLina(page, { gel: 14 + 3 * 8, potion: 0, questRewardClaimed: false, coins: 0 }, press);
  const feedback = dialog.locator("#npcTradeFeedback");
  await expect(dialog.locator("#potionSuggestion")).toContainText("Você tem 38 de gel: dá para trocar por 12 poções (36 de gel).");
  // Oito trocas seguidas, de uma em uma, sem fechar a janela: cada clique tem de funcionar e mostrar um texto novo.
  const seen = new Set<string>();
  for (let i = 1; i <= 8; i++) {
    await press(dialog.locator("#tradePotion"));
    await expect(feedback).toContainText(`você tem ${i} poções`);
    seen.add((await feedback.textContent()) ?? "");
  }
  expect(seen.size, "cada clique mostrou um texto diferente").toBe(8);
  await expect(dialog.locator("#potionSuggestion")).toContainText("Você tem 14 de gel: dá para trocar por 4 poções (12 de gel).");
  await press(dialog.locator("#tradeAllPotions"));
  await expect(feedback).toContainText("Lina trocou 12 de gel por 4 poções de cura (você tem 12 poções e 2 de gel).");
  const save = await readSave(page);
  expect(save.inventory).toMatchObject({ gel: 2, potion: 12 });
  // Com 2 de gel não dá nem uma poção: a sugestão e o seletor somem e a recusa explica.
  await expect(dialog.locator("#potionSuggestion")).toHaveCount(0);
  await expect(dialog.locator("#tradeAllPotions")).toHaveCount(0);
  await press(dialog.locator("#tradePotion"));
  await expect(feedback).toContainText("Você precisa de 3 unidades de gel para a troca.");
  expect(errors).toEqual([]);
});

test("Lina: digitar a quantidade vale, e passar do limite é cortado no máximo (desktop/Android)", async ({ page }, info) => {
  const press = async (locator: import("@playwright/test").Locator): Promise<void> => {
    if (info.project.name === "android") await locator.tap(); else await locator.click();
  };
  const { dialog, errors } = await openLina(page, { gel: 0, potion: 0, questRewardClaimed: false, coins: FOODS.bread.price * 7 }, press);
  const qty = dialog.locator("#qty-bread");
  await qty.fill("5"); await qty.dispatchEvent("change");
  await expect(dialog.locator("#buy-bread")).toContainText("Comprar 5 × Pão");
  await qty.fill("500"); await qty.dispatchEvent("change");
  await expect(qty).toHaveValue("7");
  await press(dialog.locator("#buy-bread"));
  await expect(dialog.locator("#npcTradeFeedback")).toContainText("Lina entregou 7 × Pão (você tem 7).");
  expect((await readSave(page)).inventory.food?.bread).toBe(7);
  expect(errors).toEqual([]);
});
