import { expect, test } from "@playwright/test";
import { rollCoinDrop } from "../../src/engine/character/coins/index.ts";
import { createQaKnight100 } from "../../src/qa/QaKnight100.ts";
import { NEW_PLAYER_STATE } from "./support/returning-player.ts";

test.use({ storageState: NEW_PLAYER_STATE });

test("Grifo natural do Oeste: perseguição, combate e saque persistem no solo", async ({ page }, info) => {
  const seed = 842136;
  // Este Grifo nasce na superfície em (-119824, -7376). O save posiciona
  // apenas o Cavaleiro quatro tiles a leste; não injeta monstro nem saque.
  const griffinId = "regional:842136:-235:-15:0";
  const coinId = griffinId + ":coin";
  const coins = rollCoinDrop("summit-griffin", griffinId);
  const knight = createQaKnight100(seed);
  knight.inventory.equipWeapon("astral", 100);
  await page.addInitScript(save => {
    const key = "terrania-origins-v1";
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(save));
    localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 1, cameraMotion: false }));
  }, { ...knight.snapshot(), x: -119696, y: -7376 });
  const time = new Date("2026-01-01T00:00:00Z");
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  await page.goto("/jogar/?modo=solo");

  const canvas = page.locator("canvas#game");
  const toggle = page.locator("#battleToggle");
  const activate = (element: typeof canvas) => info.project.name === "android" ? element.tap() : element.click();
  const readSave = () => page.evaluate(() => JSON.parse(localStorage.getItem("terrania-origins-v1")!));
  const row = page.locator(`.battle-entry[data-creature-id="${griffinId}"]`);
  const coords = page.locator("#coords");
  const waitForCanvas = () => expect.poll(async () => {
    await page.clock.runFor(32);
    return canvas.count();
  }, { intervals: [50] }).toBe(1);

  await waitForCanvas();
  if (await toggle.getAttribute("aria-expanded") !== "true") await activate(toggle);
  await expect.poll(async () => {
    await page.clock.runFor(32);
    return row.evaluateAll(rows => rows[0]?.getAttribute("aria-label") ?? "");
  }, { intervals: [50], message: "o Grifo gerado no Oeste aparece na Battle List" }).toContain("Selecionar Grifo das Cumeadas");
  const before = await coords.textContent();
  await activate(row);
  await page.clock.runFor(100);
  await expect(page.locator("#classicTarget")).toContainText("Grifo das Cumeadas");
  await expect.poll(async () => {
    await page.clock.runFor(240);
    return (await readSave()).defeated?.includes(griffinId);
  }, { intervals: [50], message: "o Cavaleiro persegue e derrota o Grifo natural" }).toBe(true);
  await expect(coords).not.toHaveText(before!);
  const materials = { "Pena Cinzenta Rara": 1, "Garra Afiada": 1, "Carne de Caça": 1 };
  const defeated = await readSave();
  expect(defeated.inventory.materials).toMatchObject(materials);
  const drop = defeated.drops.find((item: { id: string }) => item.id === coinId);
  if (drop) {
    const position = await page.evaluate(() => document.querySelector("#coords")!.textContent!);
    const [, tx, ty] = position.match(/X (-?\d+) · Y (-?\d+)/)!;
    const bounds = (await canvas.boundingBox())!;
    const offset = { x: bounds.width / 2 + drop.x - (Number(tx) * 32 + 16),
      y: bounds.height / 2 + drop.y - (Number(ty) * 32 + 16) };
    if (info.project.name === "android") await canvas.tap({ position: offset });
    else await canvas.click({ position: offset });
  }
  await expect.poll(async () => {
    await page.clock.runFor(160);
    return (await readSave()).inventory.coins;
  }, { intervals: [50], message: "as moedas do Grifo entram na carteira" }).toBe(coins);
  expect((await readSave()).drops).toEqual([]);
  await page.reload();
  await waitForCanvas();
  expect(await readSave()).toMatchObject({ inventory: { coins, materials }, drops: [] });
});
