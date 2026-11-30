import { expect, test, type Page } from "@playwright/test";

/**
 * O garrano do Eron achável (ADR 0136): com a missão na etapa das marcas de cascos, o painel da tela diz para onde e a que distância elas ficam, e o Atlas mostra o
 * ponto da etapa (e a linha de legenda); depois de avançar para o garrano, o guia aponta para ele. O garrano fica na borda oeste da vila, perto do estábulo do Eron.
 */
const SEED = 842136;
// a clareira já concluída (trainingKills 5 e prêmio pago) deixa a missão do garrano como a única em andamento, a que o painel acompanha
const mounts = (step: number) => ({ stableTier: 1, ridingTier: 1, quest: { id: "warhorse", step, count: 0, killsAtStart: 0, gift: "Maçã Silvestre Doce" } });
async function open(page: Page, step: number, x: number, y: number): Promise<string[]> {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(data => {
    localStorage.setItem("terrania-origins-v1", JSON.stringify(data));
    localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 1, effects: false, cameraMotion: false }));
  }, { seed: SEED, hp: 100, kills: 0, defeated: [], x, y, experience: 3_400, mounts: mounts(step), trainingKills: 5, inventory: { gel: 0, potion: 2, questRewardClaimed: true } });
  await page.goto("/jogar/?modo=solo");
  await expect(page.locator("canvas#game")).toBeVisible();
  await page.waitForTimeout(500);
  return errors;
}

test("etapa das marcas de cascos: o painel mostra a direção e a distância, e o Atlas o ponto da etapa (desktop/Android)", async ({ page }, info) => {
  const errors = await open(page, 0, 432, 48);
  await expect(page.locator("#quest")).toHaveText("O Garrano Fugitivo");
  await expect(page.locator("#questProgress")).toContainText("Examine as marcas de cascos (3 passos a oeste)");
  await expect(page.locator("#questGuide")).toBeVisible();
  await expect(page.locator("#questGuide")).toContainText("as marcas de cascos"); await expect(page.locator("#questGuide")).toContainText("tiles");
  await expect(page.locator("#questGuide")).toContainText("oeste");
  const tap = async (selector: string): Promise<void> => { if (info.project.name === "android") await page.locator(selector).tap(); else await page.locator(selector).click(); };
  await tap("#gameMenuButton"); await tap("#inventoryButton");
  await tap("#inventoryTabMap");
  await expect(page.locator("#atlasQuestPlace")).toBeVisible();
  await expect(page.locator("#atlasQuestPlace")).toContainText("★ Missão: as marcas de cascos");
  await expect(page.locator("#atlasQuestPlace")).toContainText("ponto laranja no mapa");
  await page.locator("#worldAtlasCanvas").screenshot({ path: test.info().outputPath("atlas-com-o-ponto-da-missao.png") });
  expect(errors).toEqual([]);
});

test("etapa de acalmar o garrano: o guia aponta para o garrano, que está a poucos tiles do estábulo (desktop/Android)", async ({ page }) => {
  const errors = await open(page, 3, 432, 48);
  await expect(page.locator("#questProgress")).toContainText("garrano");
  await expect(page.locator("#questGuide")).toContainText("o garrano"); await expect(page.locator("#questGuide")).toContainText("oeste");
  const text = (await page.locator("#questGuide").innerText()).match(/a (\d+) tiles/);
  expect(text, "o guia diz a distância em tiles").not.toBeNull();
  expect(Number(text![1]), "a poucos tiles do herói, que está junto ao estábulo (nada de região Oeste distante)").toBeLessThanOrEqual(10);
  expect(errors).toEqual([]);
});
