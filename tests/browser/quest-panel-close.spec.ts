import { expect, test, type Page } from "@playwright/test";
import { NEW_PLAYER_STATE } from "./support/returning-player.ts";

/**
 * Fechar o painel da missão do alto da tela (ADR 0135): o botão × esconde o painel, a escolha fica salva e vale depois de recarregar, o menu Opções traz o painel de
 * volta ("Mostrar missão"), e ele reaparece sozinho quando o jogador marca outra missão com ★.
 */
test.use({ storageState: NEW_PLAYER_STATE });
const SEED = 842136;
const PREFS = "terrania-preferences-v1";
async function open(page: Page, save: Record<string, unknown> = {}, preferences: Record<string, unknown> = {}): Promise<string[]> {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(([data, prefs]) => {
    if (localStorage.getItem("terrania-origins-v1") === null) localStorage.setItem("terrania-origins-v1", JSON.stringify(data));
    if (localStorage.getItem("terrania-preferences-v1") === null) localStorage.setItem("terrania-preferences-v1", JSON.stringify(prefs));
  }, [{ seed: SEED, hp: 100, kills: 0, defeated: [], x: 16, y: 16, ...save }, { zoom: 1, effects: false, cameraMotion: false, ...preferences }] as const);
  await page.goto("/jogar/?modo=solo");
  await expect(page.locator("canvas#game")).toBeVisible();
  await page.waitForTimeout(400);
  return errors;
}
const savedPanel = (page: Page) => page.evaluate(key => (JSON.parse(localStorage.getItem(key) ?? "{}") as { questPanel?: boolean }).questPanel, PREFS);
const press = async (page: Page, locator: ReturnType<Page["locator"]>, info: { project: { name: string } }): Promise<void> => { if (info.project.name === "android") await locator.tap(); else await locator.click(); };

test("o × esconde o painel da missão, a escolha fica salva e o menu Opções o traz de volta (desktop/Android)", async ({ page }, info) => {
  const errors = await open(page);
  await expect(page.locator(".quest")).toBeVisible(); await expect(page.locator("#quest")).toHaveText("Proteja a clareira");
  await expect(page.locator("#questClose")).toBeVisible(); await expect(page.locator("#questClose")).toHaveAccessibleName("Esconder o painel da missão");
  await page.screenshot({ path: test.info().outputPath("painel-de-missao-aberto.png"), clip: { x: 0, y: 0, width: 520, height: 260 } });
  await press(page, page.locator("#questClose"), info);
  await expect(page.locator(".quest")).toHaveCount(0);
  await expect.poll(() => savedPanel(page)).toBe(false);
  await page.screenshot({ path: test.info().outputPath("painel-de-missao-fechado.png"), clip: { x: 0, y: 0, width: 520, height: 260 } });
  // o botão de trazer de volta mora no menu Opções
  await expect(page.locator("#showQuestPanel")).toBeHidden();
  await press(page, page.locator("#gameMenuButton"), info);
  await expect(page.locator("#showQuestPanel")).toBeVisible(); await expect(page.locator("#showQuestPanel")).toHaveText("Mostrar missão");
  // recarregar: continua escondido, e o botão continua à espera
  await page.reload(); await expect(page.locator("canvas#game")).toBeVisible();
  await expect(page.locator(".quest")).toHaveCount(0);
  await press(page, page.locator("#gameMenuButton"), info); await expect(page.locator("#showQuestPanel")).toBeVisible();
  await press(page, page.locator("#showQuestPanel"), info);
  await expect(page.locator(".quest")).toBeVisible(); await expect(page.locator("#quest")).toHaveText("Proteja a clareira");
  await expect.poll(() => savedPanel(page)).toBe(true);
  await press(page, page.locator("#gameMenuButton"), info); await expect(page.locator("#showQuestPanel")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("com o painel escondido, marcar outra missão com ★ o traz de volta, mostrando a marcada (desktop/Android)", async ({ page }, info) => {
  const errors = await open(page, { wellQuest: { heard: ["south-gorrak"], inspected: false, analyzed: false, reported: false } }, { questPanel: false });
  await expect(page.locator(".quest")).toHaveCount(0);
  await press(page, page.locator("#gameMenuButton"), info); await press(page, page.locator("#inventoryButton"), info); await press(page, page.locator("#inventoryTabQuests"), info);
  await press(page, page.locator('[data-quest="well"] .quest-track'), info);
  await page.locator("#inventoryDialog .dialog-x").click();
  await expect(page.locator(".quest")).toBeVisible(); await expect(page.locator("#quest")).toHaveText("A Água Escura");
  // fechar de novo e tocar no ★ da missão que JÁ é a do painel (nenhuma missão nova): o painel também volta, porque o jogador pediu para acompanhá-la
  await press(page, page.locator("#questClose"), info); await expect(page.locator(".quest")).toHaveCount(0);
  await press(page, page.locator("#gameMenuButton"), info); await press(page, page.locator("#inventoryButton"), info); await press(page, page.locator("#inventoryTabQuests"), info);
  await press(page, page.locator('[data-quest="well"] .quest-track'), info);
  await page.locator("#inventoryDialog .dialog-x").click();
  await expect(page.locator(".quest")).toBeVisible(); await expect(page.locator("#quest")).toHaveText("A Água Escura");
  expect(errors).toEqual([]);
});

test("quem abre o jogo com o painel escondido o vê escondido: uma missão que já estava em andamento não o traz de volta (desktop/Android)", async ({ page }) => {
  const errors = await open(page, {}, { questPanel: false });
  await page.waitForTimeout(800);
  await expect(page.locator(".quest")).toHaveCount(0);
  expect(errors).toEqual([]);
});
