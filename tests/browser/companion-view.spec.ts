import { expect, test, type Page } from "@playwright/test";
import { MAP_VERSION } from "../../src/world/mapSize.ts";

/**
 * O companheiro desenhado no jogo de verdade (ADR 0139): um companheiro recrutado (no save) aparece ao lado do herói com a marca verde-água (anel no chão e seta sobre a cabeça),
 * e sem companheiro essa marca não existe. Conta os pixels da cor da marca na captura do canvas.
 */
async function open(page: Page, companion: string | null): Promise<string[]> {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(({ companion, mapVersion }) => {
    localStorage.setItem("terrania-origins-v1", JSON.stringify({ mapVersion, seed: 842136, x: 432, y: 48, hp: 100, kills: 0, defeated: [], experience: 40000,
      ...(companion ? { companion: { heroClass: companion } } : {}) }));
    localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 2, effects: false, cameraMotion: false, questPanel: false }));
  }, { companion, mapVersion: MAP_VERSION });
  await page.goto("/jogar/?modo=solo");
  await expect(page.locator("canvas#game")).toBeVisible();
  await page.waitForTimeout(2200);
  return errors;
}
/** Pixels da captura perto do verde-água da marca (#5fd6c2 e o tom médio #a4f0e0 da seta). */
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

for (const heroClass of ["knight", "mage", "archer", "druid"]) {
  test(`o companheiro ${heroClass} aparece ao lado do herói com a marca verde-água (desktop/Android)`, async ({ page }) => {
    const errors = await open(page, heroClass);
    const withCompanion = await markerPixels(page);
    test.info().annotations.push({ type: "pixels da marca", description: String(withCompanion) });
    expect(withCompanion, "a marca do companheiro na tela").toBeGreaterThan(60);
    await page.locator("canvas#game").screenshot({ path: test.info().outputPath(`companheiro-${heroClass}.png`) });
    expect(errors).toEqual([]);
  });
}

test("sem companheiro não há marca verde-água na tela (desktop/Android)", async ({ page }) => {
  const errors = await open(page, null);
  expect(await markerPixels(page), "sem companheiro a tela não tem a marca").toBeLessThan(15);
  expect(errors).toEqual([]);
});

test("o companheiro volta depois de recarregar a página (o save o guarda e o carrega) (desktop/Android)", async ({ page }) => {
  const errors = await open(page, "archer");
  expect(await markerPixels(page)).toBeGreaterThan(60);
  await page.reload();
  await expect(page.locator("canvas#game")).toBeVisible();
  await page.waitForTimeout(2200);
  expect(await markerPixels(page), "depois de recarregar").toBeGreaterThan(60);
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem("terrania-origins-v1") ?? "{}") as { companion?: { heroClass: string } });
  expect(save.companion).toEqual({ heroClass: "archer" });
  expect(errors).toEqual([]);
});
