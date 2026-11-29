import { expect, test, type Page } from "@playwright/test";
import { NEW_PLAYER_STATE } from "./support/returning-player.ts";

/**
 * O inventário do Druida no jogo de verdade (ADR 0128, lote D1c): um mundo de Druida (por um save) mostra os oito espaços
 * com os nomes dele, o Bordão de Galho no espaço da arma (com os números e o ícone), a barra de mana e nada de aljava, mochila nem espadas (as roupas de pele têm o `druid-gear`, ADR 0130).
 */
test.use({ storageState: NEW_PLAYER_STATE });
const KEY = "terrania-origins-v1";
const world = JSON.stringify({ mapVersion: 2, seed: 842136, x: 432, y: 48, hp: 90, kills: 0, defeated: [], experience: 0, heroClass: "druid", mana: 50, inventory: { gel: 0, potion: 0, questRewardClaimed: false } });

async function start(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(([key, value]) => { if (localStorage.getItem(key!) === null) localStorage.setItem(key!, value!); localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 1, effects: false, cameraMotion: false })); }, [KEY, world]);
  await page.goto("/jogar/?modo=solo");
  await expect(page.locator("canvas#game")).toBeVisible();
  return errors;
}

test("Druida: oito espaços com nomes próprios, o Bordão de Galho com os números e o ícone, e a mana na tela (desktop/Android)", async ({ page }, info) => {
  const errors = await start(page);
  const press = async (locator: ReturnType<typeof page.locator>): Promise<void> => { if (info.project.name === "android") await locator.tap(); else await locator.click(); };
  await expect(page.locator("#hpText")).toHaveText("90 / 90");
  await expect(page.locator("#manaText")).toHaveText("50 / 50");
  await press(page.locator("#gameMenuButton")); await press(page.locator("#inventoryButton"));
  await expect(page.locator("#inventoryTitle")).toHaveText("Inventário do druida");
  if (info.project.name === "android") await press(page.locator("#inventoryTabEquipment"));
  await expect(page.locator("[data-equipment-slot]")).toHaveCount(8);
  for (const [slot, label] of [["head", "Cocar"], ["neck", "Colar"], ["ring", "Anel"], ["chest", "Peitoral"], ["weapon", "Bordão"], ["shield", "Totem de mão"], ["legs", "Calça"], ["feet", "Botas"]] as const)
    await expect(page.locator(`[data-equipment-slot=${slot}] strong`)).toHaveText(label);
  for (const none of ["backpack", "ammo"]) await expect(page.locator(`[data-equipment-slot=${none}]`)).toHaveCount(0);
  await expect(page.locator("[data-equipment-slot=weapon] small")).toHaveText("Bordão de Galho");
  await expect(page.locator("[data-equipment-slot=weapon] app-item-icon")).toHaveAttribute("data-icon", "crook-branch");
  await expect(page.locator(".preview-eyebrow")).toHaveText("SEU DRUIDA");
  await expect(page.locator("#equipmentDefense")).toHaveText("Defesa 3");
  // o espaço da arma abre o painel do bordão, não o de espadas, cajados nem arcos
  await press(page.locator("[data-equipment-slot=weapon]"));
  await expect(page.locator("#selectedSlotTitle")).toContainText("Bordão");
  await expect(page.locator("#equippedWeapon")).toHaveText("Bordão de Galho");
  await expect(page.locator("#equippedCrookStats")).toHaveText("8 de dano · 1 s entre magias · 4 de mana · alcance de 5 tiles");
  await expect(page.locator("#equippedCrookEffect")).toHaveText("Efeito: dano simples");
  await expect(page.locator(".weapon-roster-caption")).toContainText("Bordões do druida · 4 de 11");
  await expect(page.locator(".crook-picker .sword-choice")).toHaveCount(4);
  for (const id of ["ivy", "willow", "moss"]) { await expect(page.locator(`#equip-slot-crook-${id}`)).toContainText("Bloqueado"); await expect(page.locator(`#equip-slot-crook-${id}`)).toBeDisabled(); }
  await expect(page.locator("#equip-slot-crook-branch")).toContainText("Equipado"); await expect(page.locator("#equip-slot-crook-branch")).toBeDisabled();
  await expect(page.locator("#equip-slot-crook-branch app-item-icon")).toHaveAttribute("data-icon", "crook-branch");
  for (const other of [".bow-picker", ".staff-picker"]) await expect(page.locator(other)).toHaveCount(0);
  await page.locator(".armory-panel").screenshot({ path: test.info().outputPath("inventario-do-druida.png") });
  expect(errors).toEqual([]);
});

test("Druida: a vocação vem do save e continua depois de recarregar, com a mana e a vida do Druida (desktop/Android)", async ({ page }) => {
  const errors = await start(page);
  await expect(page.locator("#manaText")).toBeVisible();
  await page.reload();
  await expect(page.locator("canvas#game")).toBeVisible();
  await expect(page.locator("#hpText")).toHaveText("90 / 90"); await expect(page.locator("#manaText")).toHaveText("50 / 50");
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? "{}") as { heroClass?: string }, KEY);
  expect(saved.heroClass).toBe("druid");
  expect(errors).toEqual([]);
});
