import { expect, test, type Page } from "@playwright/test";
import { NPCS } from "../../src/world/npcs.ts";
import { materialSalePrice, describeCoins } from "../../src/engine/character/coins/index.ts";

/**
 * "Vender tudo" no jogo de verdade (ADR 0138): o botão mostra o total, pede confirmação (estes materiais também são ingredientes dos elixires do Ixtal),
 * vende tudo o que a banca compra de uma vez e deixa o que ela não compra.
 */
const RARE = "Dente Dourado de Roedor", PEARL = "Pérola do Ventre do Verme", COMMON = "Rabo de Rato";
type Save = { inventory: { coins?: number; materials?: Record<string, number> } };

async function talkTo(page: Page, id: string, android: boolean, materials: Record<string, number>): Promise<void> {
  const npc = NPCS.find(n => n.id === id)!;
  await page.addInitScript(({ x, y, materials }) => {
    localStorage.setItem("terrania-origins-v1", JSON.stringify({
      seed: 842136, x, y, hp: 100, kills: 0, defeated: [], experience: 0,
      inventory: { gel: 0, potion: 0, questRewardClaimed: false, materials },
    }));
    localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 1, effects: false, cameraMotion: false, questPanel: false }));
  }, { x: npc.x, y: npc.y + 24, materials });
  await page.goto("/jogar/?modo=solo");
  await expect(page.locator("canvas#game")).toBeVisible();
  const button = page.getByRole("button", { name: "Conversar (E)" });
  if (android) await button.tap(); else await button.click();
}
const savedGame = (page: Page): Promise<Save> => page.evaluate(() => JSON.parse(localStorage.getItem("terrania-origins-v1") ?? "{}"));

test("Bazar: 'Vender tudo' mostra o total, pede confirmação e vende todos os raros de uma vez (desktop/Android)", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  const press = (l: ReturnType<typeof page.locator>) => info.project.name === "android" ? l.tap() : l.click();
  await talkTo(page, "south-zinha", info.project.name === "android", { [RARE]: 2, [PEARL]: 1, [COMMON]: 4 });
  const dialog = page.getByRole("dialog", { name: "Zinha Dedos-de-Cobre" });
  await expect(dialog).toBeVisible();
  const total = 2 * materialSalePrice(RARE)! + materialSalePrice(PEARL)!;
  await expect(dialog.locator("#sellAll")).toContainText(`Vender tudo: 3 itens por ${describeCoins(total)}`);
  // Primeiro clique só pergunta: nada é vendido.
  await press(dialog.locator("#sellAll"));
  await expect(dialog.locator("#sellAllConfirm")).toContainText("3 itens (2 tipos)");
  await expect(dialog.locator("#sellAllConfirm")).toContainText("elixires");
  expect((await savedGame(page)).inventory.coins ?? 0).toBe(0);
  // "Não, voltar" cancela e o botão original volta.
  await press(dialog.locator("#sellAllNo"));
  await expect(dialog.locator("#sellAllConfirm")).toHaveCount(0);
  await expect(dialog.locator("#sellAll")).toBeVisible();
  expect((await savedGame(page)).inventory.coins ?? 0).toBe(0);
  // Confirmar vende tudo o que o Bazar compra e deixa o saque comum.
  await press(dialog.locator("#sellAll"));
  await press(dialog.locator("#sellAllYes"));
  await expect(dialog.locator("#npcTradeFeedback")).toContainText(`Vendeu tudo: 3 itens (2 tipos) por ${describeCoins(total)}.`);
  const after = (await savedGame(page)).inventory;
  expect(after.coins).toBe(total);
  expect(after.materials).toEqual({ [COMMON]: 4 });
  await expect(dialog.locator("#sellAll")).toHaveCount(0);
  await expect(dialog.getByText("Você não tem nada que esta banca compre.")).toBeVisible();
  expect(errors).toEqual([]);
});

test("Ossuário: 'Vender tudo' vende só o saque comum e deixa o raro na bolsa (desktop/Android)", async ({ page }, info) => {
  const press = (l: ReturnType<typeof page.locator>) => info.project.name === "android" ? l.tap() : l.click();
  await talkTo(page, "south-marn", info.project.name === "android", { [RARE]: 2, [COMMON]: 4, "Guano Seco": 3 });
  const dialog = page.getByRole("dialog", { name: "Coletor Marn" });
  await expect(dialog).toBeVisible();
  const total = 4 * materialSalePrice(COMMON)! + 3 * materialSalePrice("Guano Seco")!;
  await expect(dialog.locator("#sellAll")).toContainText(`Vender tudo: 7 itens por ${describeCoins(total)}`);
  await press(dialog.locator("#sellAll"));
  await press(dialog.locator("#sellAllYes"));
  await expect(dialog.locator("#npcTradeFeedback")).toContainText("Vendeu tudo: 7 itens (2 tipos)");
  const after = (await savedGame(page)).inventory;
  expect(after.coins).toBe(total);
  expect(after.materials).toEqual({ [RARE]: 2 });
});
