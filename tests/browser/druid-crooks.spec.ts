import { expect, test, type Page } from "@playwright/test";
import { experienceForLevel } from "../../src/engine/character/Experience.ts";
import { NEW_PLAYER_STATE } from "./support/returning-player.ts";

/**
 * Os bordões do Druida no jogo de verdade (ADR 0131, lote D3a): o inventário lista os quatro bordões; no nível 15 a Hera e o Salgueiro
 * ficam disponíveis e o Musgo (nível 20) bloqueado; trocar de bordão muda o nome, os números, o ícone do espaço e o save, e recarregar mantém.
 */
test.use({ storageState: NEW_PLAYER_STATE });
const KEY = "terrania-origins-v1";
const save = (level: number) => JSON.stringify({ mapVersion: 2, seed: 842136, x: 432, y: 48, hp: 90, kills: 0, defeated: [], experience: experienceForLevel(level), heroClass: "druid" });
type Saved = { inventory?: { crooks?: { equipped: string } } };
const readSave = (page: Page) => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? "{}") as Saved, KEY);

test("Druida nível 15: o inventário mostra os quatro bordões, troca para o Salgueiro e o save guarda (desktop/Android)", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(([key, value]) => { if (!localStorage.getItem(key!)) localStorage.setItem(key!, value!); localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 1, effects: false, cameraMotion: false })); }, [KEY, save(15)]);
  await page.goto("/jogar/?modo=solo");
  await expect(page.locator("canvas#game")).toBeVisible();
  const press = async (locator: ReturnType<typeof page.locator>): Promise<void> => { if (info.project.name === "android") await locator.tap(); else await locator.click(); };
  await press(page.locator("#gameMenuButton")); await press(page.locator("#inventoryButton"));
  if (info.project.name === "android") await press(page.locator("#inventoryTabEquipment"));
  await press(page.locator("[data-equipment-slot=weapon]"));
  await expect(page.locator(".crook-picker .sword-choice")).toHaveCount(4);
  await expect(page.locator("#equippedWeapon")).toHaveText("Bordão de Galho");
  await expect(page.locator("#equip-slot-crook-branch")).toContainText("Equipado");
  await expect(page.locator("#equip-slot-crook-ivy")).toContainText("Equipar"); await expect(page.locator("#equip-slot-crook-ivy")).toBeEnabled();
  await expect(page.locator("#equip-slot-crook-willow")).toContainText("Equipar"); await expect(page.locator("#equip-slot-crook-willow")).toBeEnabled();
  await expect(page.locator("#equip-slot-crook-moss")).toContainText("Bloqueado"); await expect(page.locator("#equip-slot-crook-moss")).toBeDisabled();
  await expect(page.locator("#equip-slot-crook-moss")).toContainText("Nível 20");
  await expect(page.locator("#equip-slot-crook-willow app-item-icon")).toHaveAttribute("data-icon", "crook-willow");
  await press(page.locator("#equip-slot-crook-willow"));
  await expect(page.locator("#inventoryFeedback")).toContainText("Bordão equipado");
  await expect(page.locator("#equippedWeapon")).toHaveText("Bordão de Salgueiro");
  await expect(page.locator("#equippedCrookStats")).toHaveText("21 de dano · 1.18 s entre magias · 18 de mana · alcance de 5 tiles");
  await expect(page.locator("#equippedCrookEffect")).toContainText("10%");
  await expect(page.locator("#equip-slot-crook-willow")).toContainText("Equipado"); await expect(page.locator("#equip-slot-crook-branch")).toContainText("Equipar");
  await expect(page.locator("[data-equipment-slot=weapon] small")).toHaveText("Bordão de Salgueiro");
  await expect(page.locator("[data-equipment-slot=weapon] app-item-icon")).toHaveAttribute("data-icon", "crook-willow");
  await expect.poll(async () => (await readSave(page)).inventory?.crooks?.equipped).toBe("willow");
  await page.locator(".armory-panel").screenshot({ path: test.info().outputPath("bordoes-do-druida.png") });
  await page.locator("#inventoryDialog .dialog-x").click();
  await page.reload();
  await expect(page.locator("canvas#game")).toBeVisible();
  await press(page.locator("#gameMenuButton")); await press(page.locator("#inventoryButton"));
  if (info.project.name === "android") await press(page.locator("#inventoryTabEquipment"));
  await expect(page.locator("[data-equipment-slot=weapon] small")).toHaveText("Bordão de Salgueiro");
  expect(errors).toEqual([]);
});

test("Druida nível 1: só o Bordão de Galho está disponível e os outros três ficam bloqueados (desktop/Android)", async ({ page }, info) => {
  await page.addInitScript(([key, value]) => { if (!localStorage.getItem(key!)) localStorage.setItem(key!, value!); localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 1, effects: false, cameraMotion: false })); }, [KEY, save(1)]);
  await page.goto("/jogar/?modo=solo");
  const press = async (locator: ReturnType<typeof page.locator>): Promise<void> => { if (info.project.name === "android") await locator.tap(); else await locator.click(); };
  await press(page.locator("#gameMenuButton")); await press(page.locator("#inventoryButton"));
  if (info.project.name === "android") await press(page.locator("#inventoryTabEquipment"));
  await press(page.locator("[data-equipment-slot=weapon]"));
  for (const id of ["ivy", "willow", "moss"]) { await expect(page.locator(`#equip-slot-crook-${id}`)).toContainText("Bloqueado"); await expect(page.locator(`#equip-slot-crook-${id}`)).toBeDisabled(); }
  await expect(page.locator("#equip-slot-crook-branch")).toContainText("Equipado");
});
