import { expect, test, type Page } from "@playwright/test";
import { caveEntranceInCell } from "../../src/world/caves.ts";
import { MAP_VERSION } from "../../src/world/mapSize.ts";

/**
 * O companheiro dentro da caverna, no jogo de verdade (ADR 0141): quem tem um companheiro recrutado entra na caverna com ele; a marca verde-água dele aparece na tela da caverna
 * (e não aparece sem companheiro). Conta os pixels da cor da marca na captura do canvas.
 */
const SEED = 842136;

async function enterCave(page: Page, companion: string | null, android: boolean): Promise<void> {
  const entrance = caveEntranceInCell(0, 0, SEED)!;
  await page.addInitScript(({ x, y, companion, mapVersion }) => {
    localStorage.setItem("terrania-origins-v1", JSON.stringify({ mapVersion, seed: 842136, x, y, hp: 100, kills: 0, defeated: [], experience: 3000,
      ...(companion ? { companion: { heroClass: companion } } : {}) }));
    localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 2, effects: false, cameraMotion: false, questPanel: false }));
  }, { x: entrance.x, y: entrance.y, companion, mapVersion: MAP_VERSION });
  await page.goto("/jogar/?modo=solo");
  await expect(page.locator("canvas#game")).toBeVisible();
  const action = page.locator("#talkButton");
  await expect(action).toContainText("Entrar (E)");
  if (android) await action.tap(); else await action.click();
  await expect(page.locator("#coords")).toContainText("Subsolo");
  await page.waitForTimeout(900);
}
/** Pixels da captura perto do verde-água da marca do companheiro (#5fd6c2 e o tom médio #a4f0e0 da seta). */
async function markerPixels(page: Page): Promise<number> {
  const png = (await page.locator("canvas#game").screenshot()).toString("base64");
  return page.evaluate(async data => {
    const image = new Image(); image.src = "data:image/png;base64," + data; await image.decode();
    const canvas = document.createElement("canvas"); canvas.width = image.width; canvas.height = image.height;
    const ctx = canvas.getContext("2d")!; ctx.drawImage(image, 0, 0);
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i]!, g = d[i + 1]!, b = d[i + 2]!;
      if (r >= 70 && r <= 175 && g >= 200 && g <= 245 && b >= 175 && b <= 235 && g - r >= 55 && Math.abs(g - b) <= 40) n++;
    }
    return n;
  }, png);
}

for (const heroClass of ["archer", "knight"]) {
  test(`o companheiro ${heroClass} entra na caverna com o herói e aparece com a marca verde-água (desktop/Android)`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await enterCave(page, heroClass, info.project.name === "android");
    const withCompanion = await markerPixels(page);
    test.info().annotations.push({ type: "pixels da marca", description: String(withCompanion) });
    expect(withCompanion, "a marca do companheiro na caverna").toBeGreaterThan(60);
    await page.locator("canvas#game").screenshot({ path: test.info().outputPath(`caverna-companheiro-${heroClass}.png`) });
    await expect(page.locator("#companionLine")).toContainText("Companheiro:");
    expect(errors).toEqual([]);
  });
}

test("sem companheiro a caverna não mostra a marca verde-água (desktop/Android)", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await enterCave(page, null, info.project.name === "android");
  expect(await markerPixels(page), "sem companheiro").toBeLessThan(25);
  await expect(page.locator("#companionLine")).toHaveCount(0);
  expect(errors).toEqual([]);
});
