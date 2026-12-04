import { expect, test } from "@playwright/test";
import { NPCS } from "../../src/world/npcs.ts";
import { MAP_VERSION } from "../../src/world/mapSize.ts";
import { NEW_PLAYER_STATE } from "./support/returning-player.ts";

// armazenamento vazio + save gravado uma vez, num ponto livre da capital (ao lado do Comandante da Ordem)
test.use({ storageState: NEW_PLAYER_STATE });
const npc = NPCS.find(n => n.id === "capital-comandante-ordem")!;

/** A ordem do companheiro, no jogo de verdade (ADR 0142): o botão alterna Esperar/Seguir e a linha dele diz quando está esperando. */
test("o botão Esperar/Seguir muda a ordem do companheiro e a linha dele na tela (desktop/Android)", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(({ x, y, mapVersion }) => {
    if (!localStorage.getItem("terrania-origins-v1")) localStorage.setItem("terrania-origins-v1", JSON.stringify({ mapVersion, seed: 842136, x, y, hp: 100, kills: 0, defeated: [], experience: 3000, companion: { heroClass: "knight" } }));
    localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 2, effects: false, cameraMotion: false, questPanel: false }));
  }, { x: npc.x, y: npc.y - 24, mapVersion: MAP_VERSION });
  await page.goto("/jogar/?modo=solo");
  await expect(page.locator("canvas#game")).toBeVisible();
  const line = page.locator("#companionLine"), button = page.locator("#companionOrder");
  const press = async (): Promise<void> => { if (info.project.name === "android") await button.tap(); else await button.click(); };
  await expect(line).toHaveText(/^Companheiro: Cavaleiro \d+\/\d+$/);
  await expect(button).toHaveText("Esperar");
  await press();
  await expect(line).toHaveText(/^Companheiro: Cavaleiro \d+\/\d+ \(esperando\)$/);
  await expect(button).toHaveText("Seguir");
  await expect(button).toHaveAttribute("aria-label", "Mandar o companheiro seguir você");
  await press();
  await expect(line).toHaveText(/^Companheiro: Cavaleiro \d+\/\d+$/);
  await expect(button).toHaveText("Esperar");
  expect(errors).toEqual([]);
});

test("sem companheiro não há botão de ordem (desktop/Android)", async ({ page }) => {
  await page.addInitScript(({ x, y, mapVersion }) => {
    if (!localStorage.getItem("terrania-origins-v1")) localStorage.setItem("terrania-origins-v1", JSON.stringify({ mapVersion, seed: 842136, x, y, hp: 100, kills: 0, defeated: [], experience: 3000 }));
    localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 2, effects: false, cameraMotion: false, questPanel: false }));
  }, { x: npc.x, y: npc.y - 24, mapVersion: MAP_VERSION });
  await page.goto("/jogar/?modo=solo");
  await expect(page.locator("canvas#game")).toBeVisible();
  await expect(page.locator("#companionOrder")).toHaveCount(0);
});
